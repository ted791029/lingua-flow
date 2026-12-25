import { Link } from 'react-router'
import { Text } from '../interfaceTexts'
import type { Website } from '../Website'
import shared from '../styles/shared.module.css'
import styles from './LanguagePrompt.module.css'

/** 尚未選擇學習語言的提示與前往設定頁的連結（UI-05、UI-06 共用）：首頁放在卡片中，單字庫頁佔住內容區。 */
export function LanguagePrompt({
  prompt,
  testIds,
  layout,
}: {
  readonly prompt: ReturnType<Website['showChooseLanguagePrompt']>
  readonly testIds: {
    readonly title: string
    readonly detail: string
    readonly link: string
  }
  readonly layout: 'card' | 'page'
}) {
  return (
    <div
      className={
        layout === 'card' ? styles.card : `${shared.box} ${styles.page}`
      }
    >
      <div className={styles.title} data-testid={testIds.title}>
        <Text {...prompt.title} />
      </div>
      <p className={styles.detail} data-testid={testIds.detail}>
        <Text {...prompt.detail} />
      </p>
      <Link
        to="/settings"
        className={shared.buttonLink}
        data-testid={testIds.link}
      >
        <Text {...prompt.linkLabel} />
      </Link>
    </div>
  )
}
