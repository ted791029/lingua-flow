/** 跟讀的開關是否開啟；跟讀暫停作用期間仍回答開啟（20261225-154448/FR-017）。 */
export interface ShadowingSwitch {
  isEnabled(): boolean
}
