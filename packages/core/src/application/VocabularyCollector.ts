import type { ServiceOutcome } from '../domain/explanation'
import type {
  VocabularyCandidate,
  VocabularyItem,
  VocabularyStatus,
} from '../domain/vocabulary'
import type {
  AddUnavailableReason,
  SaveOperation,
  VocabularyActionDisplay,
} from './port/VocabularyActionDisplay'
import type { ShadowingStatus } from './port/ShadowingStatus'
import type { VocabularyService } from './port/VocabularyService'

/**
 * 單字庫的收集：先提出（offer）選取的候選並顯示能做的操作，再以指定的狀態加入（add），
 * 或候選已在單字庫時切換狀態（switchStatus），結果顯示在畫面上。
 */
export class VocabularyCollector {
  private candidate: VocabularyCandidate | null = null

  constructor(
    private readonly service: VocabularyService,
    private readonly display: VocabularyActionDisplay,
    /** 跟讀作用中不提出也不加入；網站沒有跟讀，不給定。 */
    private readonly shadowing?: ShadowingStatus,
  ) {}

  /**
   * 提出選取的候選：已在單字庫時顯示它的狀態；不能加入時顯示原因；其餘顯示將存的翻譯。
   * 候選的翻譯還沒查到時為 null。
   */
  offer(
    candidate: VocabularyCandidate,
    unavailable: readonly AddUnavailableReason[] = [],
  ): void {
    if (this.shadowing?.isActive() === true) {
      return
    }
    this.candidate = candidate
    this.display.showAddUnavailable(unavailable)
    const existing = candidate.getExisting()
    if (existing !== null) {
      this.display.showEntryStatus(existing.status)
    } else if (unavailable.length === 0) {
      this.display.showTranslationToSave(candidate.getTranslation())
    }
  }

  /** 以 `status` 加入；內容其實已在單字庫時，服務不更改並回覆它實際的狀態。 */
  add(
    status: VocabularyStatus,
    isCurrent: () => boolean,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    const candidate = this.candidate
    if (
      this.shadowing?.isActive() === true ||
      candidate === null ||
      candidate.getExisting() !== null
    ) {
      return Promise.resolve({ status: 'error' })
    }
    return this.send(
      'add',
      () =>
        this.service.add({
          text: candidate.getText(),
          type: candidate.getEntryType(),
          language: candidate.getLanguage(),
          status,
          example: candidate.getSentence(),
        }),
      isCurrent,
    )
  }

  /** 切換時附上這次的顯示句與字幕是否為自動翻譯，是否存為例句由服務決定。 */
  switchStatus(
    status: VocabularyStatus,
    isCurrent: () => boolean,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    const candidate = this.candidate
    const existing = candidate?.getExisting() ?? null
    if (candidate === null || existing === null || existing.status === status) {
      return Promise.resolve({ status: 'error' })
    }
    return this.send(
      'switch',
      () =>
        this.service.setStatus(existing.id, status, {
          original: candidate.getSentence(),
          autoTranslated: candidate.isAutoTranslated(),
        }),
      isCurrent,
    )
  }

  /** 送出後顯示結果；面板已關閉或改選其他內容時（`isCurrent` 為 false）照常完成但不再更新畫面。 */
  private async send(
    operation: SaveOperation,
    run: () => Promise<ServiceOutcome<VocabularyItem>>,
    isCurrent: () => boolean,
  ): Promise<ServiceOutcome<VocabularyItem>> {
    const outcome = await run().catch((): ServiceOutcome<VocabularyItem> => ({
      status: 'unreachable',
    }))
    if (isCurrent()) {
      if (outcome.status === 'ok') {
        this.display.showEntryStatus(
          outcome.value.status,
          operation === 'switch'
            ? 'switched'
            : outcome.created === false
              ? 'alreadyAdded'
              : 'added',
        )
      } else {
        this.display.showSaveFailure(
          operation,
          outcome.status,
          outcome.status === 'error' ? outcome.message : undefined,
        )
      }
    }
    return outcome
  }
}
