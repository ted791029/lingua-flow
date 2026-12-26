/**
 * 單聲道 48 kHz 取樣的平均響度（LUFS），依 ITU-R BS.1770：K 加權的兩級濾波，
 * 400 毫秒區塊、重疊 75%，絕對與相對閘門。
 * 量測腳本也把這個函式送進瀏覽器執行，所以不得使用函式外的任何變數。
 */
export function integratedLoudness(samples: ArrayLike<number>): number {
  const biquad = (
    input: Float64Array,
    b: number[],
    a: number[],
  ): Float64Array => {
    const output = new Float64Array(input.length)
    let x1 = 0
    let x2 = 0
    let y1 = 0
    let y2 = 0
    for (let i = 0; i < input.length; i += 1) {
      const x = input[i]
      const y = b[0] * x + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2
      x2 = x1
      x1 = x
      y2 = y1
      y1 = y
      output[i] = y
    }
    return output
  }
  // 兩級濾波器的係數只適用於 48 kHz
  const shelved = biquad(
    Float64Array.from(samples),
    [1.53512485958697, -2.69169618940638, 1.19839281085285],
    [-1.69065929318241, 0.73248077421585],
  )
  const weighted = biquad(
    shelved,
    [1, -2, 1],
    [-1.99004745483398, 0.99007225036621],
  )
  const blocks: number[] = []
  for (let start = 0; start + 19200 <= weighted.length; start += 4800) {
    let sum = 0
    for (let i = start; i < start + 19200; i += 1) {
      sum += weighted[i] * weighted[i]
    }
    blocks.push(sum / 19200)
  }
  const lufs = (power: number) => -0.691 + 10 * Math.log10(power)
  const mean = (values: number[]) =>
    values.reduce((total, value) => total + value, 0) / values.length
  const audible = blocks.filter((power) => lufs(power) > -70)
  const gate = lufs(mean(audible)) - 10
  return lufs(mean(audible.filter((power) => lufs(power) > gate)))
}
