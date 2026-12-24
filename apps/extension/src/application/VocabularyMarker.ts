import { Language, type ShadowingStatus, type VocabularyItem } from 'core'
import { isSameLanguage } from '../domain/captionTrack'
import type { DisplaySentence } from '../domain/DisplaySentence'
import type { SubtitleSentence } from '../domain/SubtitleSentence'
import { findHighlights } from '../domain/highlightMatcher'
import type { PluginSwitch } from '../domain/PluginSwitch'
import type { LanguagePreference } from './port/LanguagePreference'
import type { MarkedWords } from './port/MarkedWords'
import type { MarkScreen } from './port/MarkScreen'

/**
 * 標色：單字庫的項目在字幕出現時，依狀態標示在畫面上；只標示字幕語言是當前學習語言的字幕。
 * 以字幕句比對（日文是分詞後的詞），片語橫跨兩條顯示句時，兩條各自標示屬於它的部分。
 */
export class VocabularyMarker {
  constructor(
    private readonly pluginSwitch: PluginSwitch,
    private readonly settings: LanguagePreference,
    private readonly vocabulary: MarkedWords,
    private readonly screen: MarkScreen,
    private readonly shadowing: ShadowingStatus,
  ) {}

  /** 加入或切換成功：之後的標示改用服務回傳的項目。 */
  update(item: VocabularyItem): void {
    this.vocabulary.store(item)
  }

  /** 標示字幕句中屬於這條顯示句的部分；字幕句還沒切好詞（日文分詞中）時不標示。 */
  highlight(
    sentence: SubtitleSentence,
    displaySentence: DisplaySentence,
    language: string,
  ): void {
    const sentenceSegments = sentence.readySegments(language)
    if (sentenceSegments === null || this.shadowing.isActive()) {
      return
    }
    const learning = this.settings.getLearningLanguage()
    if (
      !this.pluginSwitch.isEnabled() ||
      learning === null ||
      !isSameLanguage(language, learning)
    ) {
      return
    }
    const entries = this.vocabulary.markedEntries(new Language(learning))
    const { segments, sourceIndex } =
      displaySentence.projectSegments(sentenceSegments)
    for (const { entry, ...range } of findHighlights(
      entries,
      sentenceSegments,
      language,
    )) {
      // 屬於這條顯示句的片段，頭尾不是詞的（標點、空白）不標示
      const inside = sourceIndex.flatMap((source, position) =>
        source >= range.first && source <= range.last ? [position] : [],
      )
      const isWordAt = (position: number | undefined) =>
        position !== undefined && segments[position]?.isWord === true
      while (inside.length > 0 && !isWordAt(inside[0])) {
        inside.shift()
      }
      while (inside.length > 0 && !isWordAt(inside[inside.length - 1])) {
        inside.pop()
      }
      const first = inside[0]
      const last = inside[inside.length - 1]
      if (first !== undefined && last !== undefined) {
        this.screen.mark(entry.getText(), entry.getMasteryStatus(), {
          kind: range.kind,
          first,
          last,
        })
      }
    }
  }
}
