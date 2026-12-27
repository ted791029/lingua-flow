import { useSyncExternalStore } from 'react'
import type { ReviewStatus } from 'core'
import { reviewApi } from '../adapter/api/reviewApi'

/** 側邊選單「複習」旁的今天到期張數（20261225-153844/R-08）；不顯示時為 null。 */
let count: number | null = null
/** 較早送出、較晚回來的結果捨棄。 */
let sequence = 0
const listeners = new Set<() => void>()

function update(next: number | null): void {
  count = next
  for (const listener of listeners) {
    listener()
  }
}

/** 以取得的張數更新；取得失敗、尚未選擇學習語言或 0 張時不顯示數字。 */
export function showDueCount(status: ReviewStatus | null): void {
  sequence += 1
  update(
    status === null || status.language === null || status.dueCount === 0
      ? null
      : status.dueCount,
  )
}

/** 重新取得張數；取得前保留原本的數字。 */
export async function refreshDueCount(): Promise<void> {
  sequence += 1
  const mine = sequence
  const reply = await reviewApi.status()
  if (mine === sequence) {
    showDueCount(reply.status === 'ok' ? reply.value : null)
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDueCount(): number | null {
  return useSyncExternalStore(subscribe, () => count)
}
