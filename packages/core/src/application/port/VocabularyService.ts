import type { ServiceOutcome } from '../../domain/explanation'
import type {
  VocabularyItem,
  VocabularyStatus,
  VocabularyType,
} from '../../domain/vocabulary'

export interface AddVocabularyRequest {
  readonly text: string
  readonly type: VocabularyType
  readonly language: string
  readonly status: VocabularyStatus
  /** 加入時的原句。 */
  readonly example: string
}

/** 切換狀態時附上的顯示句，以及它所在的字幕是否為 YouTube 自動翻譯。 */
export interface StatusExample {
  readonly original: string
  readonly autoTranslated: boolean
}

/** 單字庫的 port：由服務加入單字（翻譯由服務依辭典決定）或切換狀態。 */
export interface VocabularyService {
  add(request: AddVocabularyRequest): Promise<ServiceOutcome<VocabularyItem>>
  setStatus(
    id: number,
    status: VocabularyStatus,
    example: StatusExample,
  ): Promise<ServiceOutcome<VocabularyItem>>
}
