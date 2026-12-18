import type { Selection } from '../domain/selection'
import type { AiExplainer } from './port/AiExplainer'
import type { ExplanationView } from './port/ExplanationView'

/** 使用者按下「請 AI 解釋」或「重試」：送出一次，先顯示載入中，結果或失敗再更新；已顯示的辭典解釋與機器翻譯不動。 */
export async function requestAiExplanation(
  explainer: AiExplainer,
  selection: Selection,
  nativeLanguage: string,
  view: ExplanationView,
  isCurrent: () => boolean,
): Promise<void> {
  view.setAi({ kind: 'loading' })
  const outcome = await explainer.explain({
    text: selection.text,
    sentence: selection.sentence,
    language: selection.language,
    nativeLanguage,
  })
  if (!isCurrent()) {
    return
  }
  view.setAi(
    outcome.status === 'ok'
      ? { kind: 'result', text: outcome.value.explanation }
      : { kind: 'failed' },
  )
}
