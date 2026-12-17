import type {
  ServiceOutcome,
  VocabularyItem,
  VocabularyStatus,
  VocabularyType,
} from 'core'

export interface AddVocabularyRequest {
  readonly text: string
  readonly type: VocabularyType
  readonly language: string
  readonly status: VocabularyStatus
  /** 加入時的原句。 */
  readonly example: string
}

/** 單字庫的 port：由服務加入單字（翻譯由服務依辭典決定）或切換狀態。 */
export interface VocabularyService {
  add(request: AddVocabularyRequest): Promise<ServiceOutcome<VocabularyItem>>
  setStatus(
    id: number,
    status: VocabularyStatus,
  ): Promise<ServiceOutcome<VocabularyItem>>
}
