import type { NoiseKind } from '../platform/noiseAudio'

/** 各種類相對於一般影片人聲基準（音檔的平均響度）的振幅倍率（NFR-006）。 */
export const TYPE_BOOST: Readonly<Record<NoiseKind, number>> = {
  white: 1.5,
  cafe: 1.3,
  street: 1.5,
  rain: 1.5,
}
