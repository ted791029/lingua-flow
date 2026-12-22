/** 跟讀是否正在作用：開啟中且沒有暫停作用。作用期間停用停在詞上、點選與拖曳查詢，以及滑鼠暫停（20261221-205519/UI-02）。 */
export interface ShadowingStatus {
  isActive(): boolean
}
