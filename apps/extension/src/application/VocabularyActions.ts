import {
  EntryType,
  VocabularyCandidate,
  type DictionaryExplanation,
  type ExplanationDisplay,
  type Selection,
  type VocabularyCollector,
  type VocabularyItem,
  type VocabularyStatus,
} from 'core'
import { canChooseStatus, type AddArea } from '../domain/addEligibility'
import { primaryLanguage } from '../domain/captionTrack'

export interface VocabularyActionsPorts {
  readonly collector: VocabularyCollector
  readonly display: Pick<ExplanationDisplay, 'showLoading'>
  /** 依目前的設定與單字庫判定選取的內容能做的操作；設定還在取得中時為 null。 */
  readonly areaOf: (
    selection: Selection,
    autoTranslated: boolean,
  ) => AddArea | null
  /** 加入或切換成功後，服務回傳的單字庫項目。 */
  readonly onSaved: (item: VocabularyItem) => void
}

/** 解釋面板的加入區：以選取的內容提出候選，依按下的狀態加入或切換，失敗時可以重試。 */
export class VocabularyActions {
  private target: {
    readonly selection: Selection
    readonly autoTranslated: boolean
  } | null = null
  /** 辭典的結果；還在查詢時為 undefined，不必查詢時為 null。 */
  private explanation: DictionaryExplanation | null | undefined
  /** 選取其他內容或關閉時遞增，先前的加入或切換結果就不再更新面板（單字庫仍更新）。 */
  private generation = 0
  private lastStatus: VocabularyStatus | null = null

  constructor(private readonly ports: VocabularyActionsPorts) {}

  /** 改以新選取的內容為對象；面板顯示後再以 {@link offer} 提出候選。 */
  select(selection: Selection, autoTranslated: boolean): void {
    this.generation += 1
    this.target = { selection, autoTranslated }
    this.explanation = undefined
    this.lastStatus = null
  }

  /** 面板關閉。 */
  clear(): void {
    this.generation += 1
    this.target = null
    this.lastStatus = null
  }

  /** 辭典查詢完成：將存的翻譯以它為準。 */
  lookedUp(explanation: DictionaryExplanation | null): void {
    this.explanation = explanation
    this.offer()
  }

  /** 提出候選並顯示能做的操作；單字庫、學習語言或辭典的結果改變時重新提出。 */
  offer(): void {
    const { target } = this
    if (target === null) {
      return
    }
    const { selection, autoTranslated } = target
    const area = this.ports.areaOf(selection, autoTranslated)
    if (area === null) {
      return
    }
    this.ports.collector.offer(
      new VocabularyCandidate({
        text: selection.text,
        sentence: selection.sentence,
        language: primaryLanguage(selection.language),
        autoTranslated,
        entryType:
          selection.type === 'word' ? EntryType.WORD : EntryType.PHRASE,
        existing: area.entry,
        translation:
          this.explanation === undefined
            ? null
            : (this.explanation?.getResult().translationToSave ?? ''),
        headword: this.explanation?.getHeadword(),
        dictionaryReading: this.explanation?.getReading(),
      }),
      area.reasons,
    )
  }

  /** 按下加入區的按鈕：選取的內容不在單字庫時以該狀態加入，已在單字庫時切換為該狀態。 */
  choose(status: VocabularyStatus): void {
    const { target } = this
    if (target === null) {
      return
    }
    const area = this.ports.areaOf(target.selection, target.autoTranslated)
    if (
      area === null ||
      !canChooseStatus(area) ||
      area.entry?.status === status
    ) {
      return
    }
    this.lastStatus = status
    this.generation += 1
    const generation = this.generation
    const isCurrent = () => generation === this.generation
    this.ports.display.showLoading('save')
    void (
      area.entry === null
        ? this.ports.collector.add(status, isCurrent)
        : this.ports.collector.switchStatus(status, isCurrent)
    ).then((outcome) => {
      if (outcome.status === 'ok') {
        // 先前已送出的操作仍會完成並更新標色
        this.ports.onSaved(outcome.value)
      }
    })
  }

  /** 加入或切換失敗時按「重試」。 */
  retrySaving(): void {
    if (this.lastStatus !== null) {
      this.choose(this.lastStatus)
    }
  }
}
