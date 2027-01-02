// 插件隨附的字型（20261218-234241/R-07）：Courier Prime（400、700）與 Source Sans 3（400、600、700）取自 @fontsource 套件，
// 只用 latin 與 latin-ext 子集；KK 音標的 θ 另外要希臘文子集（只用 400）。Shadow Root 內的 @font-face 不會生效，所以把 woff2 讀成 ArrayBuffer，
// 以 FontFace 註冊到頁面的 document.fonts；以 ArrayBuffer 建立不經過網址載入，不受 YouTube 頁面 CSP 的 font-src 限制。
// 家族名稱加上 `LinguaFlow ` 前綴，避免和 YouTube 自己的同名字型互相影響；tokens.css 引用的就是加前綴的名稱。
import courierLatin400 from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2?url'
import courierLatin700 from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2?url'
import courierLatinExt400 from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff2?url'
import courierLatinExt700 from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-normal.woff2?url'
import sansLatin400 from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2?url'
import sansLatin600 from '@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2?url'
import sansLatin700 from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2?url'
import sansLatinExt400 from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-400-normal.woff2?url'
import sansLatinExt600 from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-600-normal.woff2?url'
import sansLatinExt700 from '@fontsource/source-sans-3/files/source-sans-3-latin-ext-700-normal.woff2?url'
import sansGreek400 from '@fontsource/source-sans-3/files/source-sans-3-greek-400-normal.woff2?url'

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'

const GREEK =
  'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF'

interface FontFile {
  readonly family: string
  readonly weight: string
  readonly unicodeRange: string
  readonly url: string
}

const FONT_FILES: readonly FontFile[] = [
  {
    family: 'LinguaFlow Courier Prime',
    weight: '400',
    unicodeRange: LATIN,
    url: courierLatin400,
  },
  {
    family: 'LinguaFlow Courier Prime',
    weight: '400',
    unicodeRange: LATIN_EXT,
    url: courierLatinExt400,
  },
  {
    family: 'LinguaFlow Courier Prime',
    weight: '700',
    unicodeRange: LATIN,
    url: courierLatin700,
  },
  {
    family: 'LinguaFlow Courier Prime',
    weight: '700',
    unicodeRange: LATIN_EXT,
    url: courierLatinExt700,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '400',
    unicodeRange: LATIN,
    url: sansLatin400,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '400',
    unicodeRange: LATIN_EXT,
    url: sansLatinExt400,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '400',
    unicodeRange: GREEK,
    url: sansGreek400,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '600',
    unicodeRange: LATIN,
    url: sansLatin600,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '600',
    unicodeRange: LATIN_EXT,
    url: sansLatinExt600,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '700',
    unicodeRange: LATIN,
    url: sansLatin700,
  },
  {
    family: 'LinguaFlow Source Sans 3',
    weight: '700',
    unicodeRange: LATIN_EXT,
    url: sansLatinExt700,
  },
]

async function readBytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) {
    const binary = atob(url.slice(url.indexOf(',') + 1))
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes.buffer
  }
  const response = await fetch(browser.runtime.getURL(url as never))
  return response.arrayBuffer()
}

/** 讀取插件內的字型檔並註冊到頁面的 document.fonts；某個字型讀取失敗時略過，改用字型堆疊的後備字型。 */
export async function registerFonts(): Promise<void> {
  await Promise.all(
    FONT_FILES.map(async (file) => {
      try {
        const face = new FontFace(file.family, await readBytes(file.url), {
          weight: file.weight,
          unicodeRange: file.unicodeRange,
          display: 'swap',
        })
        document.fonts.add(face)
        await face.load()
      } catch {
        // 字型讀不到時不影響字幕與面板的功能
      }
    }),
  )
}
