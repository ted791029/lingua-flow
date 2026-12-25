import type { ReactNode } from 'react'
import type { InterfaceTextCode } from 'core'
import type { ResourceState as State } from '../hooks/useApiResource'
import { failureDetail } from '../failures'
import { Text, useText } from '../interfaceTexts'
import shared from '../styles/shared.module.css'

interface Props<T> {
  readonly state: State<T>
  readonly errorTitle: InterfaceTextCode
  readonly retryName: InterfaceTextCode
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
  errorTitle,
  retryName,
  onRetry,
  testIds,
  className = '',
  children,
}: Props<T>) {
  const t = useText()
  if (state.kind === 'loading') {
    return (
      <div className={`${shared.state} ${className}`}>
        <p role="status" data-testid={testIds.loading}>
          <Text code="common.loading" />
        </p>
      </div>
    )
  }
  if (state.kind === 'failed') {
    return (
      <div className={`${shared.state} ${className}`} role="alert">
        <div className={shared.stateTitle} data-testid={testIds.error}>
          <Text code={errorTitle} />
        </div>
        <div className={shared.stateDetail} data-testid={testIds.detail}>
          <Text code={failureDetail(state.reason)} />
        </div>
        <button
          type="button"
          data-testid={testIds.retry}
          aria-label={t(retryName)}
          onClick={onRetry}
        >
          <Text code="common.retry" />
        </button>
      </div>
    )
  }
  return <>{children(state.value)}</>
}
