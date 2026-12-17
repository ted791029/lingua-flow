import { useEffect, useRef, useState } from 'react'
import { vocabularyStrings as text } from '../strings'
import styles from './TranslationEditor.module.css'

/** 修改或填寫單字庫項目翻譯的輸入框（UI-06）；空白不送出，失敗時保留輸入。 */
export function TranslationEditor({
  entryText,
  initial,
  onSave,
  onClose,
}: {
  readonly entryText: string
  readonly initial: string
  /** 回傳 null 表示成功；字串是失敗的原因。 */
  readonly onSave: (translation: string) => Promise<string | null>
  readonly onClose: (saved: boolean) => void
}) {
  const [value, setValue] = useState(initial)
  const [error, setError] = useState<
    | { readonly kind: 'blank' }
    | { readonly kind: 'failed'; readonly reason: string }
    | null
  >(null)
  const [saving, setSaving] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
  }, [])

  const save = async () => {
    const trimmed = value.trim()
    if (trimmed === '') {
      setError({ kind: 'blank' })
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
      setError({ kind: 'failed', reason })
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
        aria-describedby={
          error !== null ? `web-translation-error-${entryText}` : undefined
        }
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
      <button
        type="button"
        className={styles.button}
        data-testid="web-vocab-translation-save"
        aria-label={text.saveName}
        disabled={saving}
        onClick={() => void save()}
      >
        {saving ? text.saving : text.save}
      </button>
      <button
        type="button"
        className={styles.button}
        data-testid="web-vocab-translation-cancel"
        aria-label={text.cancelName}
        disabled={saving}
        onClick={() => onClose(false)}
      >
        {text.cancel}
      </button>
      {error !== null && (
        <div className={styles.error} id={`web-translation-error-${entryText}`}>
          <div data-testid="web-vocab-translation-error">
            {error.kind === 'blank' ? text.blankTranslation : text.saveFailed}
          </div>
          <div data-testid="web-vocab-translation-error-detail">
            {error.kind === 'blank'
              ? text.blankTranslationDetail
              : error.reason}
          </div>
          {error.kind === 'failed' && (
            <button
              type="button"
              className={styles.button}
              data-testid="web-vocab-translation-retry"
              aria-label={text.saveRetryName}
              onClick={() => void save()}
            >
              {text.itemRetry}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
