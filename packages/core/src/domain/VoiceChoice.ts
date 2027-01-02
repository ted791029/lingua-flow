/** 使用者對一種學習語言選的語音；沒有選時為「自動」（20261230-233556/FR-017）。 */
export class VoiceChoice {
  constructor(
    private readonly voiceId: string | null,
    private readonly voiceName: string | null,
  ) {}

  static automatic(): VoiceChoice {
    return new VoiceChoice(null, null)
  }

  isAutomatic(): boolean {
    return this.voiceId === null
  }

  getVoiceId(): string | null {
    return this.voiceId
  }

  getVoiceName(): string | null {
    return this.voiceName
  }
}
