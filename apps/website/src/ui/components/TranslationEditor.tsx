import { useEffect, useId, useRef, useState } from 'react'
import { vocabularyStrings as text } from '../strings'
import type { ErrorNotice, Website } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './TranslationEditor.module.css'

/** 修改或填寫單字庫項目翻譯的輸入框（UI-06）；空白不送出，失敗時保留輸入。 */
export function TranslationEditor({
  website,
  entryText,
  initial,
  onSave,
  onClose,
}: {
  readonly website: Website
  readonly entryText: string
  readonly initial: string
  /** 回傳 null 表示成功；字串是失敗的原因。 */
  readonly onSave: (translation: string) => Promise<string | null>
  readonly onClose: (saved: boolean) => void
}) {
  const [value, setValue] = useState(initial)
  const [error, setError] = useState<{
    readonly notice: ErrorNotice
    /** 可以重試：儲存失敗時；翻譯是空白時要先輸入。 */
    readonly retryable: boolean
  } | null>(null)
  const [saving, setSaving] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const errorId = useId()
  useEffect(() => {
    input.current?.focus()
  }, [])

  const save = async () => {
    setError(null)
    const trimmed = value.trim()
    if (trimmed === '') {
      setError({
        notice: website.showError(text.blankTranslation),
        retryable: false,
      })
      return
    }
    if (trimmed === initial.trim()) {
      onClose(false)
      return
    }
    setSaving(true)
    const reason = await onSave(trimmed)
    setSaving(false)
    if (reason === null) {
      onClose(true)
    } else {
      setError({
        notice: website.showFailure(text.saveFailed, reason),
        retryable: true,
      })
    }
  }

  return (
    <div
      className={styles.editor}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !saving) {
          onClose(false)
        }
      }}
    >
      <input
        ref={input}
        className={styles.input}
        data-testid="web-vocab-translation-input"
        aria-label={text.translationInputName(entryText)}
        aria-invalid={error !== null}
        aria-describedby={error !== null ? errorId : undefined}
        value={value}
        disabled={saving}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            void save()
          }
        }}
      />
      <div className={`${shared.row} ${styles.actions}`}>
        <button
          type="button"
          className={shared.primary}
          data-testid="web-vocab-translation-save"
          aria-label={text.saveName}
          disabled={saving}
          onClick={() => void save()}
        >
          {saving ? text.saving : text.save}
        </button>
        <button
          type="button"
          data-testid="web-vocab-translation-cancel"
          aria-label={text.cancelName}
          disabled={saving}
          onClick={() => onClose(false)}
        >
          {text.cancel}
        </button>
      </div>
      {error !== null && (
        <div className={shared.error} role="alert" id={errorId}>
          <div
            className={shared.errorTitle}
            data-testid="web-vocab-translation-error"
          >
            {error.notice.title}
          </div>
          <div
            className={shared.errorDetail}
            data-testid="web-vocab-translation-error-detail"
          >
            {error.notice.detail}
          </div>
          {error.retryable && (
            <div className={`${shared.row} ${styles.actions}`}>
              <button
                type="button"
                data-testid="web-vocab-translation-retry"
                aria-label={text.saveRetryName}
                onClick={() => void save()}
              >
                {text.itemRetry}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
