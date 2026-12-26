import { expect } from '@playwright/test'
import { loadVideoByTitle } from '../../support/fakeYoutube'
import { playUntouched, withUntouchedPage } from './UntouchedPage'
import { videoPageOf } from './VideoDriver'
import type { World } from './World'

const MAIN_VIDEO = 'video.html5-main-video'
/** 假頁面播放器右側的空白（播放器佔 x 8～968，搜尋框在上緣）。 */
const LINK_POINT = { x: 1100, y: 300 }

/**
 * 在影片分頁點一個以新分頁開啟影片的連結，讓瀏覽器把使用者的操作帶到新分頁；新分頁成為影片分頁，
 * 之後不點按、不按鍵（dsl.md「點連結，在新分頁開啟影片」）。
 */
export async function openVideoByLinkInNewTab(
  world: World,
  title: string,
): Promise<void> {
  const video = loadVideoByTitle(title)
  const { context } = world.browser
  await world.youtube.install(context, [video])
  const source = videoPageOf(world)
  const url = `https://www.youtube.com/watch?v=${video.videoId}`
  await withUntouchedPage(source, (evaluate) =>
    evaluate(`{
      const link = document.createElement('a')
      link.href = ${JSON.stringify(url)}
      link.target = '_blank'
      link.textContent = 'link'
      link.style.cssText = 'position:fixed;z-index:2147483647;width:60px;height:30px;left:${LINK_POINT.x - 30}px;top:${LINK_POINT.y - 15}px'
      document.body.append(link)
    }`),
  )
  const opened = context.waitForEvent('page')
  await source.mouse.click(LINK_POINT.x, LINK_POINT.y)
  const page = await opened
  world.videoPage = page
  world.currentVideo = video
  await page.waitForURL(url)
  await withUntouchedPage(page, async (evaluate) => {
    await playUntouched(evaluate)
    expect(
      await evaluate<boolean>('navigator.userActivation.hasBeenActive'),
      '使用者還沒有在新分頁操作過',
    ).toBe(false)
    expect(
      await evaluate<boolean>(`document.querySelector('${MAIN_VIDEO}').muted`),
      '瀏覽器准許新分頁直接發出聲音，影片沒有靜音',
    ).toBe(false)
  })
}
