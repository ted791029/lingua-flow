import { useEffect, useRef } from 'react'
import { Text, useText } from '../interfaceTexts'
import { failureDetail } from '../failures'
import type { Confirmation } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './DeleteDialog.module.css'

/** 刪除確認視窗（UI-06）：開啟時焦點在「取消」，Esc 與「取消」關閉，失敗時維持開啟並顯示「重試」。 */
export function DeleteDialog({
  confirmation,
  onConfirm,
  onCancel,
}: {
  readonly confirmation: Confirmation
  readonly onConfirm: () => void
  readonly onCancel: () => void
}) {
  const t = useText()
  const { entry, state } = confirmation
  const cancel = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    cancel.current?.focus()
  }, [])
  const busy = state.kind === 'busy'
  return (
    <div className={styles.veil}>
      <div
        className={`${shared.striped} ${styles.dialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="web-delete-title"
        aria-describedby="web-delete-detail"
        data-testid="web-delete-dialog"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !busy) {
            onCancel()
          }
        }}
      >
        <h2
          id="web-delete-title"
          className={styles.title}
          data-testid="web-delete-title"
        >
          <Text
            code="website.vocabulary.delete.title"
            values={{ text: entry.text }}
          />
        </h2>
        <p id="web-delete-detail" data-testid="web-delete-detail">
          <Text code="website.vocabulary.delete.detail" />
        </p>
        {state.kind === 'failed' && (
          <div className={shared.error} role="alert">
            <div className={shared.errorTitle} data-testid="web-delete-error">
              <Text code="website.vocabulary.delete.failed" />
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-delete-error-detail"
            >
              <Text code={failureDetail(state.reason)} />
            </div>
          </div>
        )}
        <div className={`${shared.row} ${styles.actions}`}>
          <button
            ref={cancel}
            type="button"
            data-testid="web-delete-cancel"
            disabled={busy}
            onClick={onCancel}
          >
            <Text code="website.vocabulary.delete.cancel" />
          </button>
          {state.kind === 'failed' ? (
            <button
              type="button"
              className={shared.danger}
              data-testid="web-delete-retry"
              aria-label={t('website.vocabulary.delete.retryName')}
              onClick={onConfirm}
            >
              <Text code="common.retry" />
            </button>
          ) : (
            <button
              type="button"
              className={shared.danger}
              data-testid="web-delete-confirm"
              disabled={busy}
              onClick={onConfirm}
            >
              <Text
                code={
                  busy
                    ? 'website.vocabulary.delete.deleting'
                    : 'website.vocabulary.delete.confirm'
                }
              />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
