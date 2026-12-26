import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createBlurGraph } from '../../../apps/extension/src/adapter/video-sound/blurGraph'
import { E2E_DIR } from '../support/env'
import { integratedLoudness } from './loudness'
import { expect, report, test } from './support'

// SC-003（模糊前後的平均響度差與破音）
const SPEECH_DIR = join(E2E_DIR, 'perf', 'speech')
const SPEECH_FILES = ['en-1.wav', 'en-2.wav', 'zh-1.wav']
const INPUT_LUFS = [-14, -18, -23]
/** SC-003：模糊後與原聲的平均響度最多相差幾分貝。 */
const MAX_DIFFERENCE_DB = 4
/** 量測的模糊程度：1%，之後每 5% 一次到 100%。 */
const LEVELS = [1, ...Array.from({ length: 20 }, (_, i) => (i + 1) * 5)]
/** 這些程度之間，2 kHz 以上留下的能量要隨程度遞減。 */
const HIGH_BAND_LEVELS = [1, 20, 50, 80, 100]

// 與其他量測相同，使用完整版的 Chromium
test.use({ channel: 'chromium' })

test('響度計算對已知響度的訊號正確', () => {
  // 單聲道 1 kHz 正弦波的響度是峰值（dBFS）減 3.01
  const amplitude = 10 ** ((-18 + 3.01) / 20)
  const sine = Float32Array.from(
    { length: 48000 * 10 },
    (_, i) => amplitude * Math.sin((2 * Math.PI * 1000 * i) / 48000),
  )
  const measured = integratedLoudness(sine)
  // 後面接同樣長度的無聲：閘門要把無聲排除，響度不變
  const padded = new Float32Array(sine.length * 2)
  padded.set(sine)
  const gated = integratedLoudness(padded)
  report('響度計算檢查', {
    sine: Number(measured.toFixed(3)),
    sineWithSilence: Number(gated.toFixed(3)),
  })
  expect(Math.abs(measured + 18)).toBeLessThanOrEqual(0.1)
  expect(Math.abs(gated + 18)).toBeLessThanOrEqual(0.1)
})

test('模糊前後的平均響度差與峰值', async ({ page }) => {
  const missing = SPEECH_FILES.filter(
    (file) => !existsSync(join(SPEECH_DIR, file)),
  )
  expect(
    missing,
    `缺少說話的聲音 ${missing.join('、')}，先執行 tests/e2e/perf/speech/make.ps1`,
  ).toEqual([])

  await page.evaluate(`window.createBlurGraph = ${createBlurGraph}`)
  await page.evaluate(`window.integratedLoudness = ${integratedLoudness}`)
  const results = []
  for (const file of SPEECH_FILES) {
    const data = readFileSync(join(SPEECH_DIR, file)).toString('base64')
    const measured = await page.evaluate(
      async ({ base64, targets, levels }) => {
        const scope = window as unknown as {
          createBlurGraph: typeof createBlurGraph
          integratedLoudness: typeof integratedLoudness
        }
        const rate = 48000
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
        const decoded = await new OfflineAudioContext(
          1,
          1,
          rate,
        ).decodeAudioData(bytes.buffer)
        const speech = decoded.getChannelData(0)
        const fileLufs = scope.integratedLoudness(speech)
        const peakDb = (samples: Float32Array) =>
          20 * Math.log10(samples.reduce((p, s) => Math.max(p, Math.abs(s)), 0))
        // 2 kHz 以上的能量（分貝）：8 階 Butterworth 高通後取均方
        const highBandDb = (samples: Float32Array) => {
          const w = (2 * Math.PI * 2000) / rate
          let filtered = Float64Array.from(samples)
          for (const q of [0.5098, 0.6013, 0.9, 2.5629]) {
            const alpha = Math.sin(w) / (2 * q)
            const b = (1 + Math.cos(w)) / 2 / (1 + alpha)
            const a1 = (-2 * Math.cos(w)) / (1 + alpha)
            const a2 = (1 - alpha) / (1 + alpha)
            const next = new Float64Array(filtered.length)
            for (let i = 0; i < filtered.length; i++) {
              next[i] =
                b *
                  (filtered[i] -
                    2 * (filtered[i - 1] ?? 0) +
                    (filtered[i - 2] ?? 0)) -
                a1 * (next[i - 1] ?? 0) -
                a2 * (next[i - 2] ?? 0)
            }
            filtered = next
          }
          const sum = filtered.reduce((total, s) => total + s * s, 0)
          return 10 * Math.log10(sum / filtered.length)
        }
        // 聲音晚 0.1 秒開始，讓切到模糊路徑的 20 毫秒漸變在出聲前完成
        const lead = rate / 10

        const results = []
        for (const target of targets) {
          const gain = 10 ** ((target - fileLufs) / 20)
          const input = speech.map((sample) => sample * gain)
          // `blurLevel` 在開始前設定，沒給代表從沒調整過的原聲；`zeroAt` 是算繪到第幾秒時調回 0
          const render = async (blurLevel?: number, zeroAt?: number) => {
            const context = new OfflineAudioContext(
              1,
              lead + input.length + lead,
              rate,
            )
            const buffer = context.createBuffer(1, input.length, rate)
            buffer.copyToChannel(input, 0)
            const source = context.createBufferSource()
            source.buffer = buffer
            const graph = scope.createBlurGraph(context)
            source.connect(graph.input)
            graph.output.connect(context.destination)
            if (blurLevel !== undefined) graph.setBlurLevel(blurLevel)
            source.start(lead / rate)
            if (zeroAt !== undefined) {
              void context.suspend(zeroAt).then(() => {
                graph.setBlurLevel(0)
                return context.resume()
              })
            }
            const rendered = await context.startRendering()
            return rendered.getChannelData(0).subarray(lead)
          }
          const original = await render()
          const originalLufs = scope.integratedLoudness(original)
          // 前半段模糊 50%，中途調回 0：切回之後要和原聲的同一段相同
          const half = Math.floor(input.length / 2)
          const zero = await render(50, (lead + half) / rate)
          // 切回的 20 毫秒漸變之後才比較
          const from = half + rate / 10
          const zeroDifference =
            scope.integratedLoudness(zero.subarray(from)) -
            scope.integratedLoudness(original.subarray(from))
          // 切回之前確實模糊過：2 kHz 以上的能量比原聲的同一段少
          const beforeHighBandDb =
            highBandDb(zero.subarray(0, half)) -
            highBandDb(original.subarray(0, half))
          const blurred: Float32Array[] = []
          // 分批同時算繪，避免一次佔用太多記憶體
          for (let i = 0; i < levels.length; i += 7) {
            const batch = levels.slice(i, i + 7)
            blurred.push(
              ...(await Promise.all(batch.map((level) => render(level)))),
            )
          }
          results.push({
            target,
            seconds: decoded.duration,
            zeroDifference,
            beforeHighBandDb,
            levels: blurred.map((samples, i) => ({
              level: levels[i],
              difference: scope.integratedLoudness(samples) - originalLufs,
              peakDb: peakDb(samples),
              highBandDb: highBandDb(samples),
            })),
          })
        }
        return results
      },
      { base64: data, targets: INPUT_LUFS, levels: LEVELS },
    )
    results.push(...measured.map((result) => ({ file, ...result })))
  }

  for (const result of results) {
    const label = `${result.file} 輸入 ${result.target} LUFS`
    expect.soft(result.seconds, `${label} 的長度`).toBeGreaterThanOrEqual(20)
    expect
      .soft(Math.abs(result.zeroDifference), `${label} 程度 0 的響度差`)
      .toBeLessThanOrEqual(0.1)
    expect
      .soft(result.beforeHighBandDb, `${label} 調回 0 之前的 2 kHz 以上能量`)
      .toBeLessThan(-10)
    for (const { level, difference, peakDb } of result.levels) {
      expect
        .soft(Math.abs(difference), `${label} 程度 ${level} 的響度差`)
        .toBeLessThanOrEqual(MAX_DIFFERENCE_DB)
      expect.soft(peakDb, `${label} 程度 ${level} 的峰值`).toBeLessThan(0)
    }
    const highBand = result.levels.filter(({ level }) =>
      HIGH_BAND_LEVELS.includes(level),
    )
    for (let i = 1; i < highBand.length; i++) {
      expect
        .soft(
          highBand[i].highBandDb,
          `${label} 程度 ${highBand[i].level} 的 2 kHz 以上能量`,
        )
        .toBeLessThan(highBand[i - 1].highBandDb)
    }
  }

  const round = (value: number) => Number(value.toFixed(2))
  for (const [i, level] of LEVELS.entries()) {
    const measured = results.map((result) => result.levels[i])
    const differences = measured.map((m) => m.difference)
    const highBand = measured.map((m) => m.highBandDb)
    report(`SC-003 程度 ${level}`, {
      differenceDb: `${round(Math.min(...differences))}～${round(Math.max(...differences))}`,
      maxPeakDb: round(Math.max(...measured.map((m) => m.peakDb))),
      highBandDb: `${round(Math.min(...highBand))}～${round(Math.max(...highBand))}`,
    })
  }
  report('SC-003 程度 0', {
    maxDifferenceDb: Math.max(
      ...results.map((result) => Math.abs(result.zeroDifference)),
    ),
    beforeHighBandDb: `${round(Math.min(...results.map((r) => r.beforeHighBandDb)))}～${round(Math.max(...results.map((r) => r.beforeHighBandDb)))}`,
  })
})
