import { useEffect, useId, useRef, useState } from 'react'
import { Text, useText } from '../interfaceTexts'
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
  onSavingChange,
}: {
  readonly website: Website
  readonly entryText: string
  readonly initial: string
  /** 回傳 null 表示成功；字串是失敗的原因。 */
  readonly onSave: (translation: string) => Promise<string | null>
  readonly onClose: (saved: boolean) => void
  /** 儲存開始與結束時通知；複習頁儲存中停用操作列。 */
  readonly onSavingChange?: (saving: boolean) => void
}) {
  const t = useText()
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
        notice: website.showError('website.vocabulary.translation.blank'),
        retryable: false,
      })
      return
    }
    if (trimmed === initial.trim()) {
      onClose(false)
      return
    }
    setSaving(true)
    onSavingChange?.(true)
    const reason = await onSave(trimmed)
    setSaving(false)
    onSavingChange?.(false)
    if (reason === null) {
      onClose(true)
    } else {
      setError({
        notice: website.showFailure(
          'website.vocabulary.translation.saveFailed',
          reason,
        ),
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
        aria-label={t('website.vocabulary.translation.inputName', {
          text: entryText,
        })}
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
          aria-label={t('website.vocabulary.translation.saveName')}
          disabled={saving}
          onClick={() => void save()}
        >
          <Text
            code={
              saving ? 'common.saving' : 'website.vocabulary.translation.save'
            }
          />
        </button>
        <button
          type="button"
          data-testid="web-vocab-translation-cancel"
          aria-label={t('website.vocabulary.translation.cancelName')}
          disabled={saving}
          onClick={() => onClose(false)}
        >
          <Text code="website.vocabulary.translation.cancel" />
        </button>
      </div>
      {error !== null && (
        <div className={shared.error} role="alert" id={errorId}>
          <div
            className={shared.errorTitle}
            data-testid="web-vocab-translation-error"
          >
            <Text {...error.notice.title} />
          </div>
          <div
            className={shared.errorDetail}
            data-testid="web-vocab-translation-error-detail"
          >
            <Text {...error.notice.detail} />
          </div>
          {error.retryable && (
            <div className={`${shared.row} ${styles.actions}`}>
              <button
                type="button"
                data-testid="web-vocab-translation-retry"
                aria-label={t('website.vocabulary.translation.retryName')}
                onClick={() => void save()}
              >
                <Text code="common.retry" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
