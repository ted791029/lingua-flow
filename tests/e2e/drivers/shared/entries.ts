// 測試直接呼叫服務讀取單字庫中的一筆（只讀得到當前學習語言的項目）。
import { api } from './ApiClient'

export interface Entry {
  readonly id: number
  readonly text: string
  readonly type: 'word' | 'phrase'
  readonly language: string
  readonly status: 'memorizing' | 'mastered'
  readonly translation: string | null
  readonly examples: ReadonlyArray<{ readonly original: string }>
}

/** 這個文字的單字庫項目；含空格的是片語。 */
export async function entryOf(text: string): Promise<Entry> {
  const type = text.includes(' ') ? 'phrase' : 'word'
  const path = `/api/vocabulary?type=${type}&search=${encodeURIComponent(text)}`
  const result = await api.get(path)
  if (result.status !== 200) {
    throw new Error(`GET ${path} 回應 ${result.status}`)
  }
  const entry = (result.body as { items: Entry[] }).items.find(
    (item) => item.text === text,
  )
  if (entry === undefined) {
    throw new Error(`單字庫沒有 ${text}`)
  }
  return entry
}

/** 翻譯與指定的不同時改成指定的翻譯。 */
export async function ensureTranslation(
  text: string,
  translation: string,
): Promise<void> {
  const entry = await entryOf(text)
  if (entry.translation === translation) {
    return
  }
  const result = await api.put(`/api/vocabulary/${entry.id}/translation`, {
    translation,
  })
  if (result.status !== 200) {
    throw new Error(`改 ${text} 的翻譯回應 ${result.status}`)
  }
}

/** 不在當前學習語言的項目時，暫時切換學習語言讀取，讀完設回。 */
export async function entryOfAnyLanguage(text: string): Promise<Entry> {
  const { learningLanguage } = await api.settings()
  if (!/[぀-ヿ㐀-鿿]/.test(text) || learningLanguage === 'ja') {
    return entryOf(text)
  }
  await setLearningLanguage('ja')
  try {
    return await entryOf(text)
  } finally {
    await setLearningLanguage(learningLanguage)
  }
}

export async function setLearningLanguage(
  language: string | null,
): Promise<void> {
  const result = await api.put('/api/settings/learning-language', {
    learningLanguage: language,
  })
  if (result.status !== 200) {
    throw new Error(`切換學習語言為 ${language} 回應 ${result.status}`)
  }
}

export interface EntryRow {
  language: string
  text: string
  translation: string
  status: 'memorizing' | 'mastered'
  examples: string[]
}

/** 「單字庫另有下列項目」：逐筆以服務加入，例句依序累加，翻譯與表格相同。 */
export async function addEntries(
  rows: readonly EntryRow[],
  now: string,
): Promise<void> {
  const { learningLanguage } = await api.settings()
  for (const row of rows) {
    await setLearningLanguage(row.language)
    const [first, ...rest] = row.examples
    const added = await api.post('/api/vocabulary', {
      text: row.text,
      type: 'word',
      language: row.language,
      status: row.status,
      example: { original: first },
      now,
    })
    if (added.status !== 201) {
      throw new Error(`加入 ${row.text} 回應 ${added.status}`)
    }
    const { id } = await entryOf(row.text)
    for (const original of rest) {
      for (const body of [
        { status: 'mastered' },
        {
          status: 'memorizing',
          example: { original },
          autoTranslated: false,
        },
      ]) {
        const result = await api.put(`/api/vocabulary/${id}/status`, body)
        if (result.status !== 200) {
          throw new Error(`加入 ${row.text} 的例句回應 ${result.status}`)
        }
      }
    }
    if (row.translation !== '') {
      await ensureTranslation(row.text, row.translation)
    } else if ((await entryOf(row.text)).translation !== null) {
      throw new Error(`${row.text} 應該沒有翻譯`)
    }
  }
  await setLearningLanguage(learningLanguage)
}
