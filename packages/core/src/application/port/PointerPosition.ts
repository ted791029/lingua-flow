import type { Selection } from '../../domain/selection'
import type { Word } from '../../domain/Word'

/** 滑鼠目前的位置，由畫面回答；畫面與字幕改變後，答案以目前畫面上的內容為準。 */
export interface PointerPosition {
  /** 滑鼠是否在選取的內容（單字，或片語的所有詞）或解釋面板上；選取的詞已不在畫面上時只看解釋面板。 */
  isPointerOnSelectionOrPanel(selection: Selection): boolean
  /** 滑鼠是否還在這個詞上；字幕換成下一條後，原本的詞已不在畫面上，答否。 */
  isPointerOnWord(word: Word): boolean
}
