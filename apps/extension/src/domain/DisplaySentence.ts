import {
  Language,
  Word,
  type DisplaySentence as CoreDisplaySentence,
} from 'core'
import type { SubtitleSentence } from './SubtitleSentence'
import { segmentByIntl, type TextSegment } from './textSegment'
import type { TranslationUnit } from './TranslationUnit'
import type { WordTiming } from './WordTiming'

/** 括號內的音效說明與音符：跟讀判定有沒有對白、比對聽到的內容時都不算。 */
export const SOUND_DESCRIPTIONS =
  /\([^)]*\)|\[[^\]]*\]|（[^）]*）|【[^】]*】|[♩♪♫♬]/gu

/** 最後一個字的估計長度：每個字元的毫秒數與下限（20261221-205519/R-05）。 */
const WORD_MS_PER_CHAR = 100
const CJK_WORD_MS_PER_CHAR = 200
const MIN_WORD_MS = 400
const CJK_CODES = new Set(['ja', 'zh', 'ko'])

/** 只標示聲音的成對括號內容與音樂符號。 */
const SOUND_MARKERS =
  /\[[^\]]*\]|\([^)]*\)|（[^）]*）|【[^】]*】|［[^］]*］|[♩♪♫♬♭♯]/g
/** 說出的字：字母或數字。 */
const SPOKEN_CHAR = /[\p{L}\p{N}]/u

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
  /** 說完的時間；原文與最後一個字的時間都不會變，只算一次。 */
  private speechEnd: number | undefined

  constructor(
    readonly text: string,
    readonly startMs: number,
    readonly endMs: number,
    /** 所屬字幕句在字幕軌中的順序。 */
    readonly sentenceIndex: number,
    private readonly language: string,
    private readonly subtitleSentence: SubtitleSentence,
    /** 這條的翻譯；和同一個字幕句的其他條共用，或只屬於這條。 */
    private readonly translationUnit: TranslationUnit,
    /** 這條在所屬字幕句原文中的起始位置（字元）。 */
    private readonly offset: number = 0,
    /** 有每個字時間的字幕中，最後一個字的時間；`char` 為它在這條原文中的位置。 */
    private readonly lastWord: WordTiming | null = null,
    /** 這條原文第 `index` 個字元說出的時間（毫秒）。 */
    private readonly timeAt: (index: number) => number = () => startMs,
    /** 這條在翻譯單位中是第幾條。 */
    private readonly unitIndex: number = 0,
  ) {}

  getSubtitleSentence(): SubtitleSentence {
    return this.subtitleSentence
  }

  getTranslationUnit(): TranslationUnit {
    return this.translationUnit
  }

  /** 這條顯示的母語翻譯：自己的、整句中對應的一段，或各條共用的整句；還沒有翻譯時為 null。 */
  getTranslation(): string | null {
    return this.translationUnit.getTranslation(this.unitIndex)
  }

  /** 和 `other` 顯示同一段翻譯。 */
  sharesTranslationWith(other: DisplaySentence): boolean {
    return (
      this.translationUnit === other.translationUnit &&
      this.translationUnit.partOf(this.unitIndex) ===
        other.translationUnit.partOf(other.unitIndex)
    )
  }

  /** 這一條結束到下一條開始的秒數。 */
  gapTo(next: DisplaySentence): number {
    return (next.startMs - this.endMs) / 1000
  }

  /** 去掉音效說明與音符後還有文字或數字。 */
  hasDialogue(): boolean {
    return /[\p{L}\p{N}]/u.test(this.text.replace(SOUND_DESCRIPTIONS, ' '))
  }

  /** 這條說完的時間（毫秒）：有最後一個字的開始時間時，以它加上估計長度，不超過結束時間。 */
  speechEndMs(): number {
    this.speechEnd ??=
      this.lastWord === null ? this.endMs : this.estimatedEndOf(this.lastWord)
    return this.speechEnd
  }

  private estimatedEndOf(lastWord: WordTiming): number {
    const perChar = CJK_CODES.has(this.getLanguage().getCode())
      ? CJK_WORD_MS_PER_CHAR
      : WORD_MS_PER_CHAR
    const length = this.wordTextAt(lastWord.char).replace(
      /[^\p{L}\p{N}]/gu,
      '',
    ).length
    return Math.min(
      this.endMs,
      lastWord.getStartTime() + Math.max(MIN_WORD_MS, length * perChar),
    )
  }

  /** 原文中從 `char` 開始的那個字。 */
  private wordTextAt(char: number): string {
    let at = 0
    for (const segment of segmentByIntl(this.text, this.language)) {
      if (at === char) {
        return segment.text
      }
      at += segment.text.length
    }
    return ''
  }

  /** 原文有說話或歌詞的內容；只有聲音標示或音樂符號時為否。 */
  isSpoken(): boolean {
    return SPOKEN_CHAR.test(this.withoutMarkers())
  }

  /** 第一個說出的字的時間（毫秒）；開頭沒有聲音標示時就是出現時間。 */
  speechStartTime(): number {
    const masked = this.withoutMarkers()
    const index = masked.search(SPOKEN_CHAR)
    if (index < 0 || masked.slice(0, index) === this.text.slice(0, index)) {
      return this.startMs
    }
    return this.timeAt(index)
  }

  /** 聲音標示以同樣長度的空白取代，字元位置不變。 */
  private withoutMarkers(): string {
    return this.text.replace(SOUND_MARKERS, (marker) =>
      ' '.repeat(marker.length),
    )
  }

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
