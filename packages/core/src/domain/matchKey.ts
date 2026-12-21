/** 單字的比對鍵（R-04）：Unicode NFC 正規化、轉小寫、連續空白合併為一個空白。 */
export function matchKey(text: string): string {
  return text.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim()
}
