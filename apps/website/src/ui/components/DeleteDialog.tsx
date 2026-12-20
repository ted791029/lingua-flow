import { useEffect, useRef } from 'react'
import { vocabularyStrings as text } from '../strings'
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
          {text.deleteTitle(entry.text)}
        </h2>
        <p id="web-delete-detail" data-testid="web-delete-detail">
          {text.deleteDetail}
        </p>
        {state.kind === 'failed' && (
          <div className={shared.error} role="alert">
            <div className={shared.errorTitle} data-testid="web-delete-error">
              {text.deleteFailed}
            </div>
            <div
              className={shared.errorDetail}
              data-testid="web-delete-error-detail"
            >
              {state.reason}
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
            {text.deleteCancel}
          </button>
          {state.kind === 'failed' ? (
            <button
              type="button"
              className={shared.danger}
              data-testid="web-delete-retry"
              aria-label={text.deleteRetryName}
              onClick={onConfirm}
            >
              {text.deleteRetry}
            </button>
          ) : (
            <button
              type="button"
              className={shared.danger}
              data-testid="web-delete-confirm"
              disabled={busy}
              onClick={onConfirm}
            >
              {busy ? text.deleting : text.deleteConfirm}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
