import type { Player } from '../../application/port/Player'

const VIDEO_SELECTOR = 'video.html5-main-video'

/** 內容腳本端的播放器：讀取與操作 YouTube 的主 `video` 元素。 */
export class VideoPlayer implements Player {
  private video(): HTMLVideoElement | null {
    return document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR)
  }

  positionMs(): number | null {
    const video = this.video()
    return video === null ? null : video.currentTime * 1000
  }

  isPaused(): boolean {
    return this.video()?.paused ?? true
  }

  pause(): void {
    this.video()?.pause()
  }

  play(): void {
    void this.video()?.play()
  }

  onPlay(listener: () => void): void {
    // 影片元素在換影片時不變；`play` 事件不冒泡，所以在 document 以 capture 接收
    document.addEventListener(
      'play',
      (event) => {
        if (
          event.target instanceof HTMLVideoElement &&
          event.target.matches(VIDEO_SELECTOR)
        ) {
          listener()
        }
      },
      true,
    )
  }
}
