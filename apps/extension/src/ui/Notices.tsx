import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Text, useInterfaceTexts, useText } from './interfaceTexts'
import type { PluginView } from './PluginUi'
import { setScrollable } from './scrollable'
import { conditionText } from './shadowingTexts'

const TITLE = 'lf-notice-title'

/** 播放器左上角的提示：服務、YouTube 字幕與跟讀暫停作用；放不下時在提示區內捲動（20261225-153802/UI-02）。 */
export function Notices({
  view,
  onDismiss,
}: {
  readonly view: PluginView
  readonly onDismiss: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const t = useText()
  const texts = useInterfaceTexts()
  const { serviceNotice, notice } = view
  const { suspended } = view.shadowing
  const condition = suspended === null ? null : conditionText(texts, suspended)

  // 提示、介面語言或播放器大小改變後重新判定要不要捲動
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) {
      return
    }
    const fit = () => {
      const overflowing = element.scrollHeight > element.clientHeight + 1
      setScrollable(
        element,
        overflowing
          ? (element.querySelector(`.${TITLE}`)?.textContent ?? '')
          : null,
      )
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    return () => observer.disconnect()
  }, [serviceNotice, notice, suspended, texts])

  return (
    <div className="lf-notices" data-testid="ext-notices" ref={ref}>
      {serviceNotice !== null && (
        <NoticeBox
          testId="ext-service-notice"
          className="lf-service-notice"
          title={
            <Text
              code={
                serviceNotice === 'unreachable'
                  ? 'extension.notice.unreachable'
                  : 'extension.notice.serviceError'
              }
            />
          }
          detail={
            <Text
              code={
                serviceNotice === 'unreachable'
                  ? 'extension.notice.unreachableDetail'
                  : 'extension.notice.serviceErrorDetail'
              }
            />
          }
        >
          <button
            type="button"
            className="lf-notice-close"
            data-testid="ext-service-notice-close"
            aria-label={t('extension.notice.closeName')}
            onClick={onDismiss}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </NoticeBox>
      )}
      {notice !== null && (
        <NoticeBox
          testId="ext-caption-notice"
          title={<Text code={`extension.notice.${notice}`} />}
          detail={<Text code={`extension.notice.${notice}Detail`} />}
        />
      )}
      {condition !== null && (
        <NoticeBox
          testId="ext-shadowing-notice"
          title={<Text code="extension.shadowing.paused" />}
          detail={
            <Text
              code="extension.shadowing.pausedDetail"
              values={{
                reason: (
                  <span data-testid="ext-shadowing-paused-reason">
                    <Text {...condition.reason} />
                  </span>
                ),
                howTo: <Text {...condition.howTo} />,
              }}
            />
          }
        />
      )}
    </div>
  )
}

/** 一則提示：標題與說明，`children` 為標題前的關閉鈕。 */
function NoticeBox({
  testId,
  className = '',
  title,
  detail,
  children,
}: {
  readonly testId: string
  readonly className?: string
  readonly title: ReactNode
  readonly detail: ReactNode
  readonly children?: ReactNode
}) {
  return (
    <div
      className={`lf-notice ${className}`.trimEnd()}
      data-testid={testId}
      role="status"
    >
      {children}
      <div className={TITLE} data-testid={`${testId}-title`}>
        {title}
      </div>
      <div data-testid={`${testId}-detail`}>{detail}</div>
    </div>
  )
}
