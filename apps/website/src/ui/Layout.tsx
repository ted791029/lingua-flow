import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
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
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              data-testid={link.testId}
            >
              <Text code={link.label} />
            </NavLink>
          ))}
        </nav>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  )
}
