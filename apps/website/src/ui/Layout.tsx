import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { refreshDueCount, useDueCount } from './dueCount'
import { Text, useInterfaceTexts, useText } from './interfaceTexts'
import styles from './Layout.module.css'

const LINKS = [
  {
    to: '/',
    testId: 'web-nav-home',
    label: 'website.nav.home',
    end: true,
  },
  {
    to: '/vocabulary',
    testId: 'web-nav-vocabulary',
    label: 'website.nav.vocabulary',
    end: false,
  },
  {
    to: '/review',
    testId: 'web-nav-review',
    label: 'website.nav.review',
    end: false,
  },
  {
    to: '/settings',
    testId: 'web-nav-settings',
    label: 'website.nav.settings',
    end: false,
  },
] as const

/** 目前路由的頁名，頁名同時是分頁標題的開頭（20261218-234241/UI-04「分頁標題」）。 */
function pageName(pathname: string) {
  const current = LINKS.find((link) =>
    link.end ? pathname === link.to : pathname.startsWith(link.to),
  )
  return current?.label ?? 'website.nav.home'
}

/** 網站共用版面：左側選單（720px 以下排在內容上方）與內容區。 */
export function Layout() {
  const { pathname } = useLocation()
  const t = useText()
  const language = useInterfaceTexts().interfaceLanguage().getTag()
  const title = t('website.documentTitle', { page: t(pageName(pathname)) })
  useEffect(() => {
    document.documentElement.lang = language
    document.title = title
  }, [language, title])

  // 打開網站、切換頁面與分頁重新顯示時更新到期張數；複習中改用取得卡片與保存選擇一併取得的張數
  const dueCount = useDueCount()
  useEffect(() => {
    if (pathname !== '/review') {
      void refreshDueCount()
    }
  }, [pathname])
  useEffect(() => {
    const refreshWhenShown = () => {
      if (document.visibilityState === 'visible') {
        void refreshDueCount()
      }
    }
    document.addEventListener('visibilitychange', refreshWhenShown)
    return () =>
      document.removeEventListener('visibilitychange', refreshWhenShown)
  }, [])

  return (
    <div className={styles.shell}>
      <header className={styles.sidebar}>
        <span className={styles.brand} data-testid="web-brand">
          LinguaFlow
        </span>
        <nav
          className={styles.nav}
          aria-label={t('website.nav.name')}
          data-testid="web-nav"
        >
          {LINKS.map((link) => {
            const due = link.to === '/review' ? dueCount : null
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                data-testid={link.testId}
                aria-label={
                  due === null
                    ? undefined
                    : t('website.nav.reviewWithDue', { count: due })
                }
              >
                {link.to === '/review' ? (
                  <span data-testid="web-nav-review-label">
                    <Text code={link.label} />
                  </span>
                ) : (
                  <Text code={link.label} />
                )}
                {due !== null && (
                  <span
                    className={styles.count}
                    data-testid="web-nav-review-count"
                  >
                    {due}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  )
}
