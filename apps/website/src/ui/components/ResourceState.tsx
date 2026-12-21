import type { ReactNode } from 'react'
import type { ResourceState as State } from '../hooks/useApiResource'
import shared from '../styles/shared.module.css'

interface Props<T> {
  readonly state: State<T>
  readonly loadingText: string
  readonly errorTitle: string
  readonly retryLabel: string
  readonly retryName: string
  readonly onRetry: () => void
  /** 各元素的 data-testid：載入中、錯誤標題、錯誤說明、重試按鈕。 */
  readonly testIds: {
    readonly loading: string
    readonly error: string
    readonly detail: string
    readonly retry: string
  }
  /** 佔住整頁內容區時加上的外框樣式。 */
  readonly className?: string
  readonly children: (value: T) => ReactNode
}

/** 一項資料的載入中、失敗（附重試）與成功的呈現（NFR-014）：成功時才呼叫 `children`。 */
export function ResourceState<T>({
  state,
  loadingText,
  errorTitle,
  retryLabel,
  retryName,
  onRetry,
  testIds,
  className = '',
  children,
}: Props<T>) {
  if (state.kind === 'loading') {
    return (
      <div className={`${shared.state} ${className}`}>
        <p role="status" data-testid={testIds.loading}>
          {loadingText}
        </p>
      </div>
    )
  }
  if (state.kind === 'failed') {
    return (
      <div className={`${shared.state} ${className}`} role="alert">
        <div className={shared.stateTitle} data-testid={testIds.error}>
          {errorTitle}
        </div>
        <div className={shared.stateDetail} data-testid={testIds.detail}>
          {state.reason}
        </div>
        <button
          type="button"
          data-testid={testIds.retry}
          aria-label={retryName}
          onClick={onRetry}
        >
          {retryLabel}
        </button>
      </div>
    )
  }
  return <>{children(state.value)}</>
}
