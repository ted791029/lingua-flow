import { Language } from 'core'

/** 影片目前的音軌：語言與是否為 YouTube 自動配音（R-09）。 */
export class AudioTrack {
  constructor(
    private readonly language: string,
    private readonly autoDubbed: boolean,
  ) {}

  isAutoDubbed(): boolean {
    return this.autoDubbed
  }

  getLanguage(): Language {
    return new Language(this.language)
  }
}
