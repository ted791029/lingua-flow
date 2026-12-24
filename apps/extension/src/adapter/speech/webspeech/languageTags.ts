/** 學習語言的預設辨識語言標籤；不在表中的語言視為辨識服務不支援（20261221-205519/R-03）。 */
const DEFAULT_TAGS: ReadonlyMap<string, string> = new Map(
  [
    'en-US',
    'ja-JP',
    'ko-KR',
    'fr-FR',
    'de-DE',
    'es-ES',
    'pt-BR',
    'it-IT',
    'nl-NL',
    'ru-RU',
    'uk-UA',
    'pl-PL',
    'cs-CZ',
    'sk-SK',
    'sl-SI',
    'hr-HR',
    'hu-HU',
    'ro-RO',
    'bg-BG',
    'el-GR',
    'tr-TR',
    'sv-SE',
    'nb-NO',
    'da-DK',
    'fi-FI',
    'lt-LT',
    'hi-IN',
    'bn-BD',
    'mr-IN',
    'ta-IN',
    'te-IN',
    'kn-IN',
    'th-TH',
    'vi-VN',
    'id-ID',
  ].map((tag) => [tag.slice(0, 2), tag]),
)

/** Google 的 Web Speech API 示範頁另外列出的地區：字幕軌是這些標籤時直接使用。 */
const REGIONAL_TAGS: readonly string[] = [
  'en-AU',
  'en-CA',
  'en-IN',
  'en-KE',
  'en-TZ',
  'en-GH',
  'en-NZ',
  'en-NG',
  'en-ZA',
  'en-PH',
  'en-GB',
  'es-AR',
  'es-BO',
  'es-CL',
  'es-CO',
  'es-CR',
  'es-EC',
  'es-SV',
  'es-US',
  'es-GT',
  'es-HN',
  'es-MX',
  'es-NI',
  'es-PA',
  'es-PY',
  'es-PE',
  'es-PR',
  'es-DO',
  'es-UY',
  'es-VE',
  'pt-PT',
  'it-CH',
  'bn-IN',
  'ta-SG',
  'ta-LK',
  'ta-MY',
]

const LISTED: ReadonlyMap<string, string> = new Map(
  [...DEFAULT_TAGS.values(), ...REGIONAL_TAGS].map((tag) => [
    tag.toLowerCase(),
    tag,
  ]),
)

/** 字幕語言標籤對應的辨識語言標籤；辨識服務不支援時為 null。 */
export function recognitionTagOf(subtitleTag: string): string | null {
  const tag = subtitleTag.replaceAll('_', '-')
  const listed = LISTED.get(tag.toLowerCase())
  if (listed !== undefined) {
    return listed
  }
  const [primary = '', ...rest] = tag.split('-')
  const code = primary.toLowerCase()
  if (code === 'zh') {
    const parts = rest.map((part) => part.toUpperCase())
    if (parts.includes('HK')) {
      return 'yue-Hant-HK'
    }
    return parts.includes('HANT') || parts.includes('TW')
      ? 'cmn-Hant-TW'
      : 'cmn-Hans-CN'
  }
  // 挪威語的字幕軌也可能標為 no
  return DEFAULT_TAGS.get(code === 'no' ? 'nb' : code) ?? null
}
