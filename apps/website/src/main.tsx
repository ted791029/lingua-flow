import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { SettingsPage } from './ui/pages/SettingsPage'
import { StatsPage } from './ui/pages/StatsPage'
import { VocabularyPage } from './ui/pages/VocabularyPage'
import './ui/styles/tokens.css'
import './ui/styles/base.css'

// 組裝：三頁共用一個單頁應用程式；`/` 與不存在的路徑轉到 `/vocabulary`（UI 契約「共用約定」）
const router = createBrowserRouter([
  { path: '/settings', element: <SettingsPage /> },
  { path: '/vocabulary', element: <VocabularyPage /> },
  { path: '/stats', element: <StatsPage /> },
  { path: '*', element: <Navigate to="/vocabulary" replace /> },
])

const root = document.getElementById('root')
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}
