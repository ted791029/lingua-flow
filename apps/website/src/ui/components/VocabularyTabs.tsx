import type { KeyboardEvent } from 'react'
import type { VocabularyType } from 'core'
import { Text, useText } from '../interfaceTexts'
import type { Website } from '../Website'
import styles from './VocabularyTabs.module.css'

const TEST_IDS: Record<VocabularyType, string> = {
  word: 'web-vocab-tab-words',
  phrase: 'web-vocab-tab-phrases',
}

/** 單字與片語的分頁標籤列（UI-06）：標籤名稱後顯示符合目前條件的筆數，左右方向鍵切到另一個分頁。 */
export function VocabularyTabs({
  selected,
  tabs,
  onSelect,
}: {
  readonly selected: VocabularyType
  readonly tabs: ReturnType<Website['showTabCounts']>
  readonly onSelect: (tab: VocabularyType, focus: boolean) => void
}) {
  const t = useText()
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      onSelect(selected === 'word' ? 'phrase' : 'word', true)
    }
  }
  return (
    <div
      className={styles.tabs}
      role="tablist"
      aria-label={t('website.vocabulary.tabs.name')}
      data-testid="web-vocab-tabs"
    >
      {tabs.map((tab) => (
        <button
          key={tab.type}
          type="button"
          role="tab"
          id={`web-vocab-tab-${tab.type}`}
          className={styles.tab}
          data-testid={TEST_IDS[tab.type]}
          aria-selected={selected === tab.type}
          aria-controls={`web-vocab-panel-${tab.type}`}
          tabIndex={selected === tab.type ? 0 : -1}
          onClick={() => onSelect(tab.type, false)}
          onKeyDown={onKeyDown}
        >
          <Text {...tab.label} />
          <span className={styles.count} data-testid="web-vocab-tab-count">
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  )
}
