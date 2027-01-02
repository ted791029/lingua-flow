import '@fontsource/courier-prime/400.css'
import '@fontsource/courier-prime/700.css'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { InterfaceTextKeeper, Pronunciation } from 'core'
import { ServiceInterfaceTextSource } from './adapter/api/interfaceTextsApi'
import { BrowserSpeechSynthesizer } from './adapter/speech/browser/BrowserSpeechSynthesizer'
import { storedInterfaceTexts } from './adapter/storage/interfaceTextsStore'
import { InterfaceTextProvider } from './ui/interfaceTexts'
import { Layout } from './ui/Layout'
import { HomePage } from './ui/pages/HomePage'
import { ReviewPage } from './ui/pages/ReviewPage'
import { PronunciationProvider, voicePreference } from './ui/pronunciation'
import { SettingsPage } from './ui/pages/SettingsPage'
import { VocabularyPage } from './ui/pages/VocabularyPage'
import './ui/styles/tokens.css'
import './ui/styles/languages.css'
import './ui/styles/base.css'

// 組裝：首頁、單字庫、複習與設定共用左側選單的版面；`/stats` 與不存在的路徑轉到首頁 `/`（UI 契約「共用約定」）
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '/vocabulary', element: <VocabularyPage /> },
      { path: '/review', element: <ReviewPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

const interfaceTexts = new InterfaceTextKeeper(
  new ServiceInterfaceTextSource(),
  storedInterfaceTexts(),
)
// 取得介面文字後才繪製，不先顯示另一種語言；取不到時用這個瀏覽器上次取得的，從未取得過時用繁體中文
await interfaceTexts.refresh()

const pronunciation = new Pronunciation(
  new BrowserSpeechSynthesizer(),
  voicePreference,
)

const root = document.getElementById('root')
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <InterfaceTextProvider value={interfaceTexts}>
        <PronunciationProvider value={pronunciation}>
          <RouterProvider router={router} />
        </PronunciationProvider>
      </InterfaceTextProvider>
    </StrictMode>,
  )
}
