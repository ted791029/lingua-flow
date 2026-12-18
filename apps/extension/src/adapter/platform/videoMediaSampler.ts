import type {
  MediaSample,
  MediaSampler,
} from '../../application/port/MediaSampler'

/** 正式版的媒體取樣：讀取播放器的 `video` 元素；元素由呼叫者提供（YouTube 的選擇器集中在 adapter/youtube/）。 */
export class VideoMediaSampler implements MediaSampler {
  constructor(private readonly findVideo: () => HTMLVideoElement | null) {}

  sample(): MediaSample | null {
    const video = this.findVideo()
    if (video === null) {
      return null
    }
    return {
      positionSeconds: video.currentTime,
      playbackRate: video.playbackRate,
      paused: video.paused,
    }
  }
}
