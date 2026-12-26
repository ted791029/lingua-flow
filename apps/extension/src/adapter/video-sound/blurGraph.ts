/** 影片聲音的音訊圖：來源接 `input`，`output` 接到輸出。 */
export interface BlurGraph {
  readonly input: AudioNode
  readonly output: AudioNode
  /**
   * 0 是原聲，1～100 是模糊程度，越大越模糊；不建立也不拆除節點。
   * 0 只切回原聲路徑，截止頻率與補償維持不變。
   */
  setBlurLevel(blurLevel: number): void
}

/**
 * 建立原聲與模糊兩條路徑，一開始是原聲（20261225-154448/R-01）。
 * 量測腳本把這個函式送進瀏覽器以 `OfflineAudioContext` 執行，所以不得使用函式外的任何變數。
 */
export function createBlurGraph(context: BaseAudioContext): BlurGraph {
  // 補償（頻率 Hz、分貝），依截止頻率的對數內插
  const boostPoints: [[number, number], ...[number, number][]] = [
    [8000, 0],
    [2000, 0.4],
    [1000, 1.35],
    [700, 2.4],
    [500, 3.7],
    [400, 5],
    [350, 5.6],
    [300, 6.3],
    [250, 7.2],
    [200, 9.3],
  ]
  // 低通濾波器的 Q 以分貝表示；兩個串接合成 4 階 Butterworth
  const stageQ = [-5.33, 2.32]
  // 抵銷限幅節點自動補上的音量
  const trimDb = -1.71
  const rampSeconds = 0.02
  const amplitude = (db: number) => 10 ** (db / 20)
  const cutoffFor = (level: number) =>
    8000 * Math.exp((-0.1274 * level) / (1 + 0.0306 * level))
  const boostDbFor = (hz: number) => {
    let [highHz, highDb] = boostPoints[0]
    for (const [lowHz, lowDb] of boostPoints.slice(1)) {
      if (hz >= lowHz) {
        const ratio = Math.log(highHz / hz) / Math.log(highHz / lowHz)
        return highDb + (lowDb - highDb) * ratio
      }
      highHz = lowHz
      highDb = lowDb
    }
    return highDb
  }
  const createGain = (value: number) => {
    const node = context.createGain()
    node.gain.value = value
    return node
  }

  const input = createGain(1)
  const output = createGain(1)

  const originalGain = createGain(1)
  input.connect(originalGain)
  originalGain.connect(output)

  let tail: AudioNode = input
  const filters: BiquadFilterNode[] = []
  for (const q of stageQ) {
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoffFor(0)
    filter.Q.value = q
    tail.connect(filter)
    tail = filter
    filters.push(filter)
  }
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -3
  limiter.knee.value = 0
  limiter.ratio.value = 20
  limiter.attack.value = 0
  limiter.release.value = 0.1
  const boost = createGain(amplitude(boostDbFor(cutoffFor(0))))
  const trim = createGain(amplitude(trimDb))
  const blurredGain = createGain(0)
  tail.connect(boost)
  boost.connect(limiter)
  limiter.connect(trim)
  trim.connect(blurredGain)
  blurredGain.connect(output)

  const ramp = (param: AudioParam, target: number) => {
    const now = context.currentTime
    const current = param.value
    param.cancelScheduledValues(now)
    param.setValueAtTime(current, now)
    param.linearRampToValueAtTime(target, now + rampSeconds)
  }

  return {
    input,
    output,
    setBlurLevel(blurLevel) {
      const blurred = blurLevel > 0
      if (blurred) {
        const cutoffHz = cutoffFor(blurLevel)
        for (const filter of filters) ramp(filter.frequency, cutoffHz)
        ramp(boost.gain, amplitude(boostDbFor(cutoffHz)))
      }
      ramp(originalGain.gain, blurred ? 0 : 1)
      ramp(blurredGain.gain, blurred ? 1 : 0)
    },
  }
}
