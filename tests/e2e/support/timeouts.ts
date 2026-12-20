/** 前往網址（`page.goto`、重新整理）的逾時（毫秒）；`actionTimeout` 管不到這類等待。 */
export const NAVIGATION_TIMEOUT_MS = 15_000

/** 呼叫後端 API 與測試控制通道的逾時（毫秒）。 */
export const HTTP_TIMEOUT_MS = 10_000

/** 確認服務連不連得上時，單次請求的逾時（毫秒）；比插件等待服務的時限長一點即可。 */
export const REACHABILITY_TIMEOUT_MS = 3_000

/** 等待後端啟動的總時限與每次探測的逾時、間隔（毫秒）。 */
export const BACKEND_START_TIMEOUT_MS = 120_000
export const BACKEND_PROBE_TIMEOUT_MS = 1_000
export const BACKEND_PROBE_INTERVAL_MS = 500

/** 暖機請求的逾時（毫秒）；第一次呼叫要等後端載入類別與連線。 */
export const WARM_UP_TIMEOUT_MS = 30_000

/** 量測畫面前等待畫面上的請求結束的逾時（毫秒）。 */
export const CAPTURE_IDLE_TIMEOUT_MS = 10_000
