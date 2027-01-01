/** 去掉換人說話的符號（連續兩個以上的 `>` 或 `＞`）：API 存的例句可以有這個符號，比對前先去掉。 */
export function withoutSpeakerMarks(text: string): string {
  return text
    .replace(/[>＞]{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
