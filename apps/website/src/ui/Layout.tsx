import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { navStrings as text } from './strings'
import styles from './Layout.module.css'

const LINKS = [
  { to: '/', testId: 'web-nav-home', label: text.home, end: true },
  {
    to: '/vocabulary',
    testId: 'web-nav-vocabulary',
    label: text.vocabulary,
    end: false,
  },
  {
    to: '/settings',
    testId: 'web-nav-settings',
    label: text.settings,
    end: false,
  },
] as const

/** 目前路由的頁名，頁名同時是分頁標題的開頭（20261218-234241/UI-04「分頁標題」）。 */
function pageName(pathname: string): string {
  const current = LINKS.find((link) =>
    link.end ? pathname === link.to : pathname.startsWith(link.to),
  )
  return current?.label ?? text.home
}

/** 網站共用版面：左側選單（720px 以下排在內容上方）與內容區。 */
export function Layout() {
  const { pathname } = useLocation()
  const name = pageName(pathname)
  useEffect(() => {
    document.title = `${name}${text.titleSuffix}`
  }, [name])

  return (
    <div className={styles.shell}>
      <header className={styles.sidebar}>
        <span className={styles.brand} data-testid="web-brand">
          {text.brand}
        </span>
        <nav
          className={styles.nav}
          aria-label={text.navName}
          data-testid="web-nav"
        >
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              data-testid={link.testId}
            >
              {link.label}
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
