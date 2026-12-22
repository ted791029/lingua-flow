import type { CharRange } from '../../domain/AnswerComparison'
import type { AnswerComparer } from '../../application/port/AnswerComparer'

/** 內容腳本請背景服務比對辨識內容與原文的訊息類型（分詞與數字念法的資料只在背景服務載入，R-04）。 */
export const COMPARE_MESSAGE = 'linguaflow:compare-answer'

/** 內容腳本端：經背景服務比對；背景服務沒有回應時視為比對失敗。 */
export class BackgroundAnswerComparer implements AnswerComparer {
  async unrecognizedWords(
    originals: readonly string[],
    heardText: string,
    language: string,
  ): Promise<CharRange[][]> {
    const missed = (await chrome.runtime.sendMessage({
      type: COMPARE_MESSAGE,
      originals,
      heardText,
      language,
    })) as CharRange[][] | null | undefined
    if (!missed) {
      throw new Error('比對失敗')
    }
    return missed
  }
}
