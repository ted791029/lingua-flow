/** 跟讀結果中翻譯的狀況；不是 READY 時在翻譯的位置顯示提示。 */
export enum TranslationStatus {
  READY = 'READY',
  PREPARING = 'PREPARING',
  NATIVE_LANGUAGE_UNSET = 'NATIVE_LANGUAGE_UNSET',
  UNSUPPORTED = 'UNSUPPORTED',
  FAILED = 'FAILED',
}
