import { interceptCaptionRequests } from '../adapter/youtube/captionInterceptor'
import { YouTube } from '../adapter/youtube/YouTube'

// 頁面環境的腳本：取得字幕與播放器狀態，以 window.postMessage 交給內容腳本（R-08、R-09）
export default defineUnlistedScript(() => {
  try {
    interceptCaptionRequests()
    new YouTube().watchPlayer()
    // 讓頁面知道攔截已就緒（假頁面等到它才請求第一份字幕）
    document.documentElement.setAttribute('data-linguaflow-page', '')
  } catch {
    // 攔截失敗時只停用插件，不影響 YouTube（NFR-009）
  }
})
