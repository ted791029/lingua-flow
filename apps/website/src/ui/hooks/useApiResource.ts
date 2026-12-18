import { useCallback, useEffect, useState } from 'react'

/** 讀取一項資料的結果：成功帶值，失敗帶要顯示給使用者的原因。 */
export type ResourceResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: string }

export type ResourceState<T> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly reason: string }
  | { readonly kind: 'ready'; readonly value: T }

export interface ApiResource<T> {
  readonly state: ResourceState<T>
  /** 重新讀取：回到載入中再讀一次。 */
  readonly retry: () => void
  /** 以已知的新值取代目前的資料（例如儲存成功後的回應）。 */
  readonly replace: (value: T) => void
}

/**
 * 網站各頁統一的載入、成功與失敗處理（NFR-014）：`load` 或 `deps` 改變時回到載入中重新讀取，
 * 離開頁面或再次讀取時忽略較早送出的回應。
 */
export function useApiResource<T>(
  load: () => Promise<ResourceResult<T>>,
  deps: readonly unknown[],
): ApiResource<T> {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<{
    readonly key: string
    readonly state: ResourceState<T>
  } | null>(null)
  // 讀取的條件（deps 與重試次數）一變，目前的結果就算過期，回到載入中
  const key = `${attempt}|${JSON.stringify(deps)}`

  useEffect(() => {
    let active = true
    void load().then((result) => {
      if (active) {
        setSettled({
          key,
          state: result.ok
            ? { kind: 'ready', value: result.value }
            : { kind: 'failed', reason: result.reason },
        })
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load 由呼叫端以 deps 控制何時重新讀取
  }, [key])

  const retry = useCallback(() => setAttempt((count) => count + 1), [])
  const replace = useCallback(
    (value: T) =>
      setSettled((current) => ({
        key: current?.key ?? key,
        state: { kind: 'ready', value },
      })),
    [key],
  )
  const state: ResourceState<T> =
    settled !== null && settled.key === key
      ? settled.state
      : { kind: 'loading' }
  return { state, retry, replace }
}

/** 把 adapter 回傳的 `{ status: 'ok', value }` 或 `{ status: 'failed', reason }` 轉成讀取結果。 */
export function fromReply<T>(reply: {
  readonly status: string
  readonly value?: T
  readonly reason?: string
}): ResourceResult<T> {
  return reply.status === 'ok'
    ? { ok: true, value: reply.value as T }
    : { ok: false, reason: reply.reason ?? '' }
}
