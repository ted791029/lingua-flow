/** 同時執行的 worker 數；每個 worker 約用 1.3 GB 記憶體（後端、假服務、瀏覽器與 worker 程序）。 */
const DEFAULT_WORKERS = 3

/**
 * 同時執行的 worker 數：環境變數 `E2E_WORKERS` 有值時採用，沒有時為 {@link DEFAULT_WORKERS}。
 * 電腦忙碌時等待可能逾時：失敗的 Example 以 `E2E_WORKERS=1 npx playwright test --last-failed` 單獨重跑，仍失敗才算失敗。
 */
export function workerCount(): number {
  const given = process.env.E2E_WORKERS
  if (given === undefined || given === '') {
    return DEFAULT_WORKERS
  }
  const count = Number(given)
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`E2E_WORKERS 必須是 1 以上的整數，目前是「${given}」`)
  }
  return count
}
