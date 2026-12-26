import type { NoiseKind } from '../platform/noiseAudio'

/** 噪音相對於一般影片人聲基準（音檔的平均響度）的振幅倍率（NFR-006）。 */
export const TYPE_BOOST: Readonly<Record<NoiseKind, number>> = {
  cafe: 1.3,
}
