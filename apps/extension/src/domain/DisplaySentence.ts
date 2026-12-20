import {
  Language,
  Word,
  type DisplaySentence as CoreDisplaySentence,
} from 'core'
import { segmentByIntl, type TextSegment } from './textSegment'

/**
 * 顯示句：字幕句依兩行與 7 秒上限切成的一條，在第一個字說出時出現（R-01）。
 * 開始與結束以毫秒表示（startMs、endMs 供依時間找句子使用）。
 */
export class DisplaySentence implements CoreDisplaySentence {
  private words: readonly Word[] | undefined
  /** 原文的片段（詞，與詞之間的空白與標點）；分詞完成後由畫面端提供。 */
  private segments: readonly TextSegment[] | undefined
  /** 每個片段各一個 Word，順序與片段相同；畫面上滑鼠下的詞就是其中的一個。 */
  private parts: readonly Word[] = []

  constructor(
    readonly text: string,
    readonly startMs: number,
    readonly endMs: number,
    /** 所屬字幕句在字幕軌中的順序；翻譯以字幕句為單位。 */
    readonly sentenceIndex: number,
    private readonly language: string,
    /** 這條在所屬字幕句原文中的起始位置（字元）。 */
    private readonly offset: number = 0,
  ) {}

  startTime(): number {
    return this.startMs
  }

  endTime(): number {
    return this.endMs
  }

  getOriginal(): string {
    return this.text
  }

  getLanguage(): Language {
    return new Language(this.language)
  }

  /** 原文的詞（不含空白與標點），以 `Intl.Segmenter` 切詞；日文在畫面端以分詞器切詞（R-12）。 */
  getWords(): readonly Word[] {
    this.words ??= segmentByIntl(this.text, this.language)
      .filter((segment) => segment.isWord)
      .map((segment) => new Word(segment.text))
    return this.words
  }

  /**
   * 這條顯示句的片段：取字幕句切好的片段中落在這條範圍內的部分（跨過邊界的片段只留範圍內的字），
   * `sourceIndex` 為每個片段在字幕句片段清單中的順序。
   */
  projectSegments(sentenceSegments: readonly TextSegment[]): {
    readonly segments: readonly TextSegment[]
    readonly sourceIndex: readonly number[]
  } {
    const from = this.offset
    const to = this.offset + this.text.length
    const segments: TextSegment[] = []
    const sourceIndex: number[] = []
    let at = 0
    sentenceSegments.forEach((segment, index) => {
      const start = Math.max(at, from)
      const end = Math.min(at + segment.text.length, to)
      if (start < end) {
        segments.push({
          text: segment.text.slice(start - at, end - at),
          isWord: segment.isWord,
        })
        sourceIndex.push(index)
      }
      at += segment.text.length
    })
    return { segments, sourceIndex }
  }

  getLanguageTag(): string {
    return this.language
  }

  /** 採用分詞完成的片段（日文由分詞器切詞）；同一份片段重複提供時不改變已建立的詞。 */
  useSegments(segments: readonly TextSegment[]): void {
    // 每次畫面計算都會重新切出片段：內容相同時沿用原本的詞，滑鼠下的詞才不會換掉
    if (
      this.segments !== undefined &&
      this.segments.length === segments.length &&
      this.segments.every(
        (segment, index) =>
          segment.text === segments[index]?.text &&
          segment.isWord === segments[index]?.isWord,
      )
    ) {
      return
    }
    this.segments = segments
    this.parts = segments.map((segment) => new Word(segment.text))
    this.words = this.parts.filter(
      (_, index) => segments[index]?.isWord === true,
    )
  }

  /** 每個片段各一個 Word（含空白與標點），順序與片段相同；還沒有片段時為空。 */
  getParts(): readonly Word[] {
    return this.parts
  }

  /** 詞在片段清單中的序號；不在這條顯示句時為 -1。 */
  partIndex(word: Word): number {
    return this.parts.indexOf(word)
  }

  /** 片段清單中第 `index` 個的詞。 */
  partAt(index: number): Word | undefined {
    return this.parts[index]
  }

  /** 從 `from` 到 `to`（含頭尾，不分先後）之間相連的詞，詞與詞之間的空白與標點照原文保留；任一個詞不在這條顯示句時沒有詞。 */
  wordsBetween(from: Word, to: Word): readonly Word[] {
    const first = this.parts.indexOf(from)
    const last = this.parts.indexOf(to)
    if (first < 0 || last < 0) {
      return []
    }
    return this.parts.slice(Math.min(first, last), Math.max(first, last) + 1)
  }
}
