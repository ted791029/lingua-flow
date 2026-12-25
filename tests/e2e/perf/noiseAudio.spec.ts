import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TYPE_BOOST } from '../../../apps/extension/src/adapter/noise/typeBoost'
import {
  openSettings,
  setSetting,
} from '../drivers/modules/字幕/PluginSettingsDriver'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import { ROOT_DIR } from '../support/env'
import { expect, report, startFrom, test } from './support'

// SC-004（循環接點）、SC-009（平均響度）、SC-007（不連外部網站）
const AUDIO_DIR = join(
  ROOT_DIR,
  'apps',
  'extension',
  'src',
  'adapter',
  'noise',
  'audio',
)
const TYPES = ['white', 'cafe', 'street', 'rain'] as const
const NAMES = ['白噪音', '咖啡廳人聲', '街道', '雨聲'] as const
const BASELINE_LUFS = -18
/** 噪音音量與 YouTube 音量都為 100% 時，比人聲基準高多少分貝（SC-009）。 */
const ABOVE_BASELINE_DB = { white: 3.5, cafe: 2.3, street: 3.5, rain: 3.5 }
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', 'www.youtube.com']

test('循環沒有無聲間隔、各種噪音的平均響度', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  const loudness: number[] = []
  for (const type of TYPES) {
    const data = readFileSync(join(AUDIO_DIR, `${type}.ogg`)).toString('base64')
    const measured = await page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
      const decoder = new OfflineAudioContext(1, 1, 48000)
      const buffer = await decoder.decodeAudioData(bytes.buffer)

      const context = new OfflineAudioContext(1, 48000 * 600, 48000)
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.connect(context.destination)
      source.start()
      const looped = (await context.startRendering()).getChannelData(0)
      // 超過 10 毫秒的無聲間隔
      let run = 0
      let gaps = 0
      for (const sample of looped) {
        run = Math.abs(sample) < 1e-4 ? run + 1 : 0
        if (run === 481) gaps += 1
      }

      // ITU-R BS.1770：K 加權的兩級濾波（48 kHz 的係數），400 毫秒區塊、重疊 75%，絕對與相對閘門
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
      const shelved = biquad(
        Float64Array.from(buffer.getChannelData(0)),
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
      const integrated = lufs(
        mean(audible.filter((power) => lufs(power) > gate)),
      )
      return { gaps, integrated, seconds: buffer.duration }
    }, data)
    // 輸出的響度 = 音檔的響度 + 該種類的加大倍率
    const output = measured.integrated + 20 * Math.log10(TYPE_BOOST[type])
    if (type !== 'cafe') loudness.push(output)
    report(`SC-004/009 ${type}`, {
      gaps: measured.gaps,
      fileLufs: Number(measured.integrated.toFixed(2)),
      outputLufs: Number(
        (measured.integrated + 20 * Math.log10(TYPE_BOOST[type])).toFixed(2),
      ),
      seconds: Number(measured.seconds.toFixed(3)),
    })
    expect(measured.gaps, `${type} 的無聲間隔`).toBe(0)
    expect(
      Math.abs(output - BASELINE_LUFS - ABOVE_BASELINE_DB[type]),
      `${type} 與目標響度的差`,
    ).toBeLessThanOrEqual(1)
  }
  expect(Math.max(...loudness) - Math.min(...loudness)).toBeLessThanOrEqual(2)
})

test('實際輸出有套用各種類的加大倍率', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await setSetting(world, '背景噪音', true)
  const output = page.getByTestId('ext-noise-output')
  // 白噪音的音量幾乎不起伏：輸出的均方根 ÷ 使用者音量 ÷ 音檔的均方根就是實際的倍率
  await expect(output).toHaveAttribute('data-noise-type', 'white')
  await expect(output).toHaveAttribute('data-noise-gain', '0.3')
  await expect
    .poll(async () => Number(await output.getAttribute('data-noise-level')))
    .toBeGreaterThan(0)
  const data = readFileSync(join(AUDIO_DIR, 'white.ogg')).toString('base64')
  const fileRms = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    const buffer = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(
      bytes.buffer,
    )
    const samples = buffer.getChannelData(0)
    let sum = 0
    for (const sample of samples) sum += sample * sample
    return Math.sqrt(sum / samples.length)
  }, data)
  await page.waitForTimeout(500)
  const level = Number(await output.getAttribute('data-noise-level'))
  const boost = level / 0.3 / fileRms
  report('SC-009 實際倍率', { boost: Number(boost.toFixed(3)) })
  expect(Math.abs(20 * Math.log10(boost / 1.5))).toBeLessThanOrEqual(1)
})

test('播放噪音時不連外部網站', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await setSetting(world, '背景噪音', true)
  for (const [index, name] of NAMES.entries()) {
    await page
      .getByTestId('ext-settings-noise-type')
      .selectOption({ label: name })
    await expect(page.getByTestId('ext-noise-output')).toHaveAttribute(
      'data-noise-type',
      TYPES[index],
    )
  }
  const external = world.requests.filter((address) => {
    const url = new URL(address)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      !LOCAL_HOSTS.includes(url.hostname)
    )
  })
  report('SC-007 外部請求', {
    external: external.length,
    total: world.requests.length,
  })
  expect(external).toEqual([])
})
