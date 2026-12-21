import type { ServiceOutcome } from '../../domain/explanation'
import type { ExplanationContext } from '../../domain/ExplanationContext'

export interface AiExplanationRequest {
  readonly text: string
  readonly sentence: string
  readonly language: string
  readonly nativeLanguage: string
  readonly context?: ExplanationContext
}

/** 請 AI 解釋的 port：只有使用者按下時才送出選取的內容、原句、字幕語言與母語（NFR-011）。 */
export interface AiExplainer {
  explain(
    request: AiExplanationRequest,
  ): Promise<ServiceOutcome<{ readonly explanation: string }>>
}
