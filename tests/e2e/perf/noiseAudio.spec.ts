import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TYPE_BOOST } from '../../../apps/extension/src/adapter/noise/typeBoost'
import { selectInterference } from '../drivers/modules/聽力干擾/InterferenceDriver'
import { openSettings } from '../drivers/modules/字幕/PluginSettingsDriver'
import { videoPageOf } from '../drivers/shared/VideoDriver'
import { ROOT_DIR } from '../support/env'
import { integratedLoudness } from './loudness'
import { expect, report, startFrom, test } from './support'

// 循環接點、平均響度（20261225-154448 的 SC-004、NFR-003）與不連外部網站（SC-007）
const AUDIO_DIR = join(
  ROOT_DIR,
  'apps',
  'extension',
  'src',
  'adapter',
  'noise',
  'audio',
)
const AUDIO_FILE = join(AUDIO_DIR, 'cafe.ogg')
const BASELINE_LUFS = -18
/** 噪音音量與 YouTube 音量都為 100% 時，比人聲基準高多少分貝（SC-004）。 */
const ABOVE_BASELINE_DB = 2.3
const LOCAL_HOSTS = ['127.0.0.1', 'localhost', 'www.youtube.com']

test('循環沒有無聲間隔、咖啡廳人聲的平均響度', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await page.evaluate(`window.integratedLoudness = ${integratedLoudness}`)
  const data = readFileSync(AUDIO_FILE).toString('base64')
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

    const { integratedLoudness } = window as unknown as {
      integratedLoudness(samples: Float32Array): number
    }
    const integrated = integratedLoudness(buffer.getChannelData(0))
    return { gaps, integrated, seconds: buffer.duration }
  }, data)
  // 輸出的響度 = 音檔的響度 + 加大倍率
  const output = measured.integrated + 20 * Math.log10(TYPE_BOOST.cafe)
  report('SC-004 cafe', {
    gaps: measured.gaps,
    fileLufs: Number(measured.integrated.toFixed(2)),
    outputLufs: Number(output.toFixed(2)),
    seconds: Number(measured.seconds.toFixed(3)),
  })
  expect(measured.gaps, '無聲間隔').toBe(0)
  expect(
    Math.abs(output - BASELINE_LUFS - ABOVE_BASELINE_DB),
    `輸出 ${output.toFixed(2)} LUFS 與目標響度的差`,
  ).toBeLessThanOrEqual(1)
})

test('實際輸出有套用加大倍率', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await selectInterference(world, '噪音')
  const output = page.getByTestId('ext-noise-output')
  await expect(output).toHaveAttribute('data-noise-type', 'cafe')
  await expect(output).toHaveAttribute('data-noise-gain', '0.3')
  await expect
    .poll(async () => Number(await output.getAttribute('data-noise-level')))
    .toBeGreaterThan(0)
  const data = readFileSync(AUDIO_FILE).toString('base64')
  const file = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    const buffer = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(
      bytes.buffer,
    )
    const samples = buffer.getChannelData(0)
    let sum = 0
    for (const sample of samples) sum += sample * sample
    return {
      rms: Math.sqrt(sum / samples.length),
      seconds: buffer.duration,
    }
  }, data)
  // 人聲的音量起伏大：取樣一整個循環，輸出的均方根 ÷ 使用者音量 ÷ 音檔的均方根就是實際的倍率
  const level = await output.evaluate(
    (element, milliseconds) =>
      new Promise<number>((resolve) => {
        const startedAt = performance.now()
        let sum = 0
        let count = 0
        const timer = setInterval(() => {
          sum += Number(element.dataset.noiseLevel) ** 2
          count += 1
          if (performance.now() - startedAt >= milliseconds) {
            clearInterval(timer)
            resolve(Math.sqrt(sum / count))
          }
        }, 50)
      }),
    file.seconds * 1000,
  )
  const boost = level / 0.3 / file.rms
  report('SC-004 實際倍率', { boost: Number(boost.toFixed(3)) })
  expect(
    Math.abs(20 * Math.log10(boost / TYPE_BOOST.cafe)),
    `實際倍率 ${boost.toFixed(3)}`,
  ).toBeLessThanOrEqual(1)
})

test('播放噪音時不連外部網站', async ({ world }) => {
  await startFrom(world, '觀看英文影片')
  const page = videoPageOf(world)
  await openSettings(world)
  await selectInterference(world, '噪音')
  await expect(page.getByTestId('ext-noise-output')).toHaveAttribute(
    'data-noise-type',
    'cafe',
  )
  // 多播放一段時間，讓播放期間的請求也被記錄
  await page.waitForTimeout(3000)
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
