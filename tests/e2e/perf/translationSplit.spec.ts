import { registerHooks } from 'node:module'
import { expect, test } from '@playwright/test'

// 產品的 core 套件匯入 JSON 時沒有寫 import attribute（打包工具不需要）：Node 直接載入時在這裡補上，
// 再以動態匯入載入產品程式（靜態匯入會早於這個設定）
registerHooks({
  load: (url, context, nextLoad) =>
    nextLoad(
      url,
      url.endsWith('.json')
        ? { ...context, importAttributes: { type: 'json' } }
        : context,
    ),
})

let splitTranslation: typeof import('../../../apps/extension/src/domain/translationSplit').splitTranslation

test.beforeAll(async () => {
  const src = '../../../apps/extension/src'
  ;({ splitTranslation } = await import(`${src}/domain/translationSplit`))
})

/** 整句翻譯照標點分給各條（20261230-233539/FR-059）；中文、日文與泰文的長句取自 Chrome 內建翻譯的實際結果。 */
const textsOf = (
  whole: string,
  anchors: readonly string[],
  language = 'zh-Hant',
) => splitTranslation(whole, anchors, language)?.map(({ text }) => text) ?? null

test('每條只得到自己對應的那一段', () => {
  expect(
    textsOf(
      '身為一名心理學家，我有自己的信念和想法，這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。',
      [
        '身為一名心理學家，',
        '我有自己的信念和想法',
        '這讓收到這樣憤怒的電子郵件變得不那麼痛苦。',
      ],
    ),
  ).toEqual([
    '身為一名心理學家，',
    '我有自己的信念和想法，',
    '這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。',
  ])
})

test('相鄰的兩條分不開時共用同一段', () => {
  const parts = splitTranslation(
    '你認為如果你被觸發，你的神經系統已經回到你小時候有 20,000 條可怕的評論？',
    [
      '你認為如果你被觸發，',
      '你的神經系統已經',
      '回到你小時候有 20,000 條可怕的評論？',
    ],
    'zh-Hant',
  )
  expect(parts?.map(({ part }) => part)).toEqual([0, 1, 1])
  expect(parts?.[1]?.text).toBe(
    '你的神經系統已經回到你小時候有 20,000 條可怕的評論？',
  )
  expect(parts?.[2]?.text).toBe(parts?.[1]?.text)
})

test('翻譯中間沒有標點時不分開', () => {
  expect(
    textsOf('現在很多小朋友每天晚上都很喜歡看好笑的動物影片。', [
      '許多小朋友真的很喜歡看好笑的',
      '動物影片每天晚上。',
    ]),
  ).toBeNull()
})

test('翻譯的順序和英文相反時不分開', () => {
  expect(
    textsOf('即使你五分鐘前不需要它們，你突然覺得需要那雙鞋。', [
      '你突然覺得需要那雙鞋',
      '即使你五分鐘前不需要它們。',
    ]),
  ).toBeNull()
})

test('內容對不上時不分開', () => {
  expect(
    textsOf('今天天氣很好，我們去公園散步。', ['他昨晚沒睡', '所以遲到了']),
  ).toBeNull()
})

test('數字中間的逗號不切開，各段接起來等於整句', () => {
  const whole = '這棟房子賣了 1,250,000 元，比我們預期的還要多。'
  const texts = textsOf(whole, [
    '這棟房子賣了 1,250,000 元',
    '比我們預期的還要多。',
  ])
  expect(texts).toEqual(['這棟房子賣了 1,250,000 元，', '比我們預期的還要多。'])
  expect(texts?.join('')).toBe(whole)
})

test('以空白分詞的母語逐詞比對，只有字母相似時不分開', () => {
  expect(
    textsOf(
      'Me gusta leer, pero no tengo tiempo.',
      ['Me gusta leer', 'pero no tengo tiempo.'],
      'es',
    ),
  ).toEqual(['Me gusta leer,', 'pero no tengo tiempo.'])
  expect(
    textsOf(
      'Me gusta leer, pero no tengo tiempo.',
      ['El tren sale tarde', 'en la gran estación.'],
      'es',
    ),
  ).toBeNull()
})

test('日文的翻譯在「、」後面切開', () => {
  expect(
    textsOf(
      'RSD は潜在的に ADHD の左翼形の特徴であり、まだ比較的知られていないため、',
      [
        'RSD は潜在的に少し左翼形の特徴であるため',
        'ADHDであり、まだ比較的知られていない、',
      ],
      'ja',
    ),
  ).toEqual([
    'RSD は潜在的に ADHD の左翼形の特徴であり、',
    'まだ比較的知られていないため、',
  ])
})

test('中文的頓號只分隔列舉的詞，不切開', () => {
  expect(
    textsOf('我喜歡蘋果、香蕉和橘子。', ['我喜歡蘋果', '香蕉和橘子。']),
  ).toBeNull()
})

test('泰文的翻譯在空格切開', () => {
  expect(
    textsOf(
      'พวกเขาจะไม่แบ่งปันสิ่งที่อ่อนแอ ดังนั้นคุณจะไม่พัฒนาการเชื่อมต่อ',
      ['พวกเขาจะไม่แบ่งปันสิ่งที่อ่อนแอ', 'ดังนั้นคุณจะไม่พัฒนาการเชื่อมต่อ'],
      'th',
    ),
  ).toEqual(['พวกเขาจะไม่แบ่งปันสิ่งที่อ่อนแอ', 'ดังนั้นคุณจะไม่พัฒนาการเชื่อมต่อ'])
})

test('阿拉伯文的翻譯在「،」後面切開', () => {
  expect(
    textsOf(
      'أحب القراءة كثيرا، لكن ليس لدي وقت.',
      ['أحب القراءة كثيرا', 'لكن ليس لدي وقت.'],
      'ar',
    ),
  ).toEqual(['أحب القراءة كثيرا،', 'لكن ليس لدي وقت.'])
})
