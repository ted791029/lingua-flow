import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { defineConfig } from 'wxt'

// 固定的公開金鑰讓插件識別碼固定（R-16），後端以它檢查 Origin
const EXTENSION_KEY =
  'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0llI95X8OrsQh40JqU95z6+AXTVDeCrYUpqttIiToPCuApEnEX8e6XoQbADiGQ/O9WhqEPRGMyFwsLnpWfB1sdsbN7tzy4K/ApX6TolQntLu1fQ4G412C8DpKHWWPZfLUPi5WB2lrl7+M1hxIhaiMluu0wsC8TtzKgruox1ANF9/BYMbKSOY5ew1e9LUYWWhOp0K79uXBP6H6mWJPK/eRYcBWi20MvsC2yzUleslKET2cR31ToDs5tnUejsVdtDpJlpvRB0CMwVvIdzuq24SJiPVdQrdAuObPajxQYM98Zjx9hFf8173rG9WMFvj8hOeJ6PPDXaLHgSakXAT/HamrwIDAQAB'

const SERVICE_ORIGIN = 'http://127.0.0.1:8080/*'
// 測試版的服務轉送器，與 src/adapter/platform-test/relayEndpoint.ts 的 RELAY_BASE_URL 一致
const RELAY_ORIGIN = 'http://127.0.0.1:18080/*'

const src = (path: string) => resolve(__dirname, 'src', path)

// 正式版的可替換 adapter；建置模式 `test` 時換成 platform-test/ 的假模組（R-17、R-20）
const PLATFORM = src('adapter/platform/index.ts')
const TRANSLATOR = src('adapter/translator/chrome/ChromeTranslator.ts')
const TEST_REPLACEMENTS = new Map([
  [PLATFORM, src('adapter/platform-test/index.ts')],
  [TRANSLATOR, src('adapter/platform-test/fakeTranslator.ts')],
])

const normalize = (path: string) => path.replace(/\\/g, '/').toLowerCase()

function testAdaptersPlugin(): Plugin {
  const replacements = new Map(
    [...TEST_REPLACEMENTS].map(([from, to]) => [normalize(from), to] as const),
  )
  return {
    name: 'linguaflow:test-adapters',
    enforce: 'pre',
    async resolveId(source, importer) {
      const direct = replacements.get(normalize(source))
      if (direct !== undefined) {
        return direct
      }
      const resolved = await this.resolve(source, importer, { skipSelf: true })
      return resolved === null
        ? null
        : (replacements.get(normalize(resolved.id)) ?? null)
    },
  }
}

// 背景噪音的音檔隨插件打包（20261223-190509/R-04）：建置時複製到插件的 noise/
const NOISE_AUDIO = src('adapter/noise/audio')

// 日文分詞的辭典檔隨插件打包（R-12）：建置時從套件複製到插件的 dict/
const KUROMOJI_DICT = resolve(
  __dirname,
  '..',
  '..',
  'node_modules',
  '@sglkc',
  'kuromoji',
  'dict',
)

export default defineConfig({
  srcDir: 'src',
  hooks: {
    'build:publicAssets': (_wxt, files) => {
      for (const name of readdirSync(KUROMOJI_DICT)) {
        files.push({
          absoluteSrc: resolve(KUROMOJI_DICT, name),
          relativeDest: `dict/${name}`,
        })
      }
      for (const name of readdirSync(NOISE_AUDIO)) {
        files.push({
          absoluteSrc: resolve(NOISE_AUDIO, name),
          relativeDest: `noise/${name}`,
        })
      }
    },
  },
  modules: ['@wxt-dev/module-react'],
  alias: {
    '#platform': PLATFORM,
    '#translator': TRANSLATOR,
  },
  vite: (env) =>
    env.mode === 'test' ? { plugins: [testAdaptersPlugin()] } : {},
  manifest: (env) => ({
    name: 'LinguaFlow',
    key: EXTENSION_KEY,
    permissions: ['storage', 'alarms'],
    host_permissions: [
      'https://www.youtube.com/*',
      SERVICE_ORIGIN,
      ...(env.mode === 'test' ? [RELAY_ORIGIN] : []),
    ],
    web_accessible_resources: [
      {
        resources: ['page.js'],
        matches: ['https://www.youtube.com/*'],
      },
      // 內容腳本把字型檔讀成 ArrayBuffer 註冊到頁面（20261218-234241/R-07），只開放給 YouTube
      {
        resources: ['assets/*.woff2'],
        matches: ['https://www.youtube.com/*'],
      },
      // 內容腳本讀取噪音音檔（20261223-190509/R-03），只開放給 YouTube
      {
        resources: ['noise/*.ogg'],
        matches: ['https://www.youtube.com/*'],
      },
    ],
  }),
})
