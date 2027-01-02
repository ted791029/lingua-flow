/** 標音的種類，由內容的語言決定：英文的 KK 音標、日文的平假名讀音。 */
export enum TranscriptionKind {
  KK = 'kk',
  HIRAGANA = 'hiragana',
}

/** 念法的時態或詞性。 */
export enum TranscriptionLabel {
  PRESENT = 'present',
  PAST = 'past',
  NOUN = 'noun',
  VERB = 'verb',
  ADJECTIVE = 'adjective',
  ADVERB = 'adverb',
}

/** 服務回覆的標音（契約的 Transcription）。 */
export interface TranscriptionData {
  readonly kind: `${TranscriptionKind}`
  readonly readings: ReadonlyArray<{
    readonly text: string
    readonly label: `${TranscriptionLabel}` | null
  }>
}

/** 一種念法。 */
export class TranscriptionReading {
  constructor(
    private readonly text: string,
    private readonly label: TranscriptionLabel | null,
  ) {}

  getText(): string {
    return this.text
  }

  /** 分不出時態或詞性時為 null。 */
  getLabel(): TranscriptionLabel | null {
    return this.label
  }
}

/** 一個單字或片語的標音：依顯示順序的每種念法。 */
export class Transcription {
  constructor(
    private readonly readings: readonly TranscriptionReading[],
    private readonly kind: TranscriptionKind,
  ) {}

  static from(data: TranscriptionData): Transcription {
    return new Transcription(
      data.readings.map(
        (reading) =>
          new TranscriptionReading(
            reading.text,
            reading.label as string | null as TranscriptionLabel | null,
          ),
      ),
      data.kind as string as TranscriptionKind,
    )
  }

  getReadings(): readonly TranscriptionReading[] {
    return this.readings
  }

  getKind(): TranscriptionKind {
    return this.kind
  }
}
