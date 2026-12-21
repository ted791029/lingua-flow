/** 字幕段中一個字的位置（字元位置）與出現時間；結束時間是下一個字的開始或段尾（R-01）。 */
export class WordTiming {
  constructor(
    readonly char: number,
    readonly ms: number,
    private readonly endMs: number,
  ) {}

  getStartTime(): number {
    return this.ms
  }

  getEndTime(): number {
    return this.endMs
  }
}
