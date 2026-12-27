/** 一次發音的結果（20261225-153844/FR-015、FR-016）。 */
export enum PronunciationResult {
  SPOKEN = 'spoken',
  /** 被重新念、換卡片或離開打斷，不算失敗。 */
  STOPPED = 'stopped',
  NO_VOICE = 'noVoice',
  OFFLINE = 'offline',
  FAILED = 'failed',
}
