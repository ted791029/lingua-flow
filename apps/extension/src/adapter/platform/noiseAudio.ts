// 背景噪音讀取音檔與輸出聲音的正式版；建置模式 `test` 時換成 adapter/platform-test/noiseAudio.ts（20261223-190509/R-05）

export type NoiseKind = 'white' | 'cafe' | 'street' | 'rain'

/** 讀取插件內的音檔。 */
export async function loadNoiseData(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`讀取噪音音檔失敗：${response.status}`)
  }
  return response.arrayBuffer()
}

/** 把噪音的最後一個節點接到輸出；回傳的函式用來拆除。 */
export function connectNoiseOutput(
  node: GainNode,
  kind: NoiseKind,
): () => void {
  void kind // 只有測試版需要知道種類
  node.connect(node.context.destination)
  return () => node.disconnect()
}

/** 建立噪音輸出的讀值（只有測試版有）；正式版不做事。 */
export function prepareNoiseOutput(): void {
  // 正式版沒有觀察者
}
