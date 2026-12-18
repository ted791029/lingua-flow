import { Link } from 'react-router'

/** 尚未選擇學習語言的提示與前往設定頁的連結（UI-06、UI-07 共用）。 */
export function LanguagePrompt({
  title,
  detail,
  linkLabel,
  titleTestId,
  linkTestId,
  mutedClassName,
}: {
  readonly title: string
  readonly detail: string
  readonly linkLabel: string
  readonly titleTestId: string
  readonly linkTestId: string
  readonly mutedClassName?: string
}) {
  return (
    <div>
      <div data-testid={titleTestId}>{title}</div>
      <p className={mutedClassName}>{detail}</p>
      <Link to="/settings" data-testid={linkTestId}>
        {linkLabel}
      </Link>
    </div>
  )
}
