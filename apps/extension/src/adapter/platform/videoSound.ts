// 接入影片聲音與輸出的正式版；建置模式 `test` 時換成 adapter/platform-test/videoSound.ts（20261225-154448/R-05）

export type VideoSoundKind = 'original' | 'blurred'

/** 把影片的聲音接進音訊圖，回傳來源節點；接入後影片的聲音只能經過音訊圖（20261225-154448/R-02）。 */
export function connectVideoSource(
  context: AudioContext,
  video: HTMLMediaElement,
): MediaElementAudioSourceNode {
  return context.createMediaElementSource(video)
}

/** 把影片聲音音訊圖的最後一個節點接到輸出。 */
export function connectVideoSoundOutput(node: AudioNode): void {
  node.connect(node.context.destination)
}

/** 告知目前是原聲或模糊（只有測試版需要知道）；正式版不做事。 */
export function reportVideoSound(kind: VideoSoundKind): void {
  void kind
  // 正式版沒有觀察者
}

/** 建立影片聲音的讀值（只有測試版有）；正式版不做事。 */
export function prepareVideoSoundOutput(): void {
  // 正式版沒有觀察者
}
