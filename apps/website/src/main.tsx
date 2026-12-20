import '@fontsource/courier-prime/400.css'
import '@fontsource/courier-prime/700.css'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { Layout } from './ui/Layout'
import { HomePage } from './ui/pages/HomePage'
import { SettingsPage } from './ui/pages/SettingsPage'
import { VocabularyPage } from './ui/pages/VocabularyPage'
import './ui/styles/tokens.css'
import './ui/styles/base.css'

// 組裝：首頁、單字庫與設定共用左側選單的版面；`/stats` 與不存在的路徑轉到首頁 `/`（UI 契約「共用約定」）
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '/vocabulary', element: <VocabularyPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

const root = document.getElementById('root')
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}
