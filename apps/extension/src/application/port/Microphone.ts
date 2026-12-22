/** 使用者電腦的麥克風，包含瀏覽器的麥克風權限（20261221-205519/R-01）。 */
export interface Microphone {
  hasPermission(): Promise<boolean>
  /** 由瀏覽器詢問使用者，允許時回傳 true；已經拒絕或沒有麥克風時不詢問，直接回傳 false。 */
  requestPermission(): Promise<boolean>
  isAvailable(): Promise<boolean>
}
