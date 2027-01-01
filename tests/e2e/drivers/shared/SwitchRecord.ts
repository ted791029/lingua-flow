import type { Page } from '@playwright/test'

/** 「切換紀錄」（快速切換的 dsl.md）：時間是頁面的 `performance.now()`，位置是秒。 */
export interface SwitchRecord {
  readonly startTime: number
  readonly startPosition: number
  readonly startPaused: boolean
  readonly startHint: string | null
  readonly seeks: readonly {
    readonly t: number
    readonly position: number
    /** 跳轉當下畫面上的插件原文。 */
    readonly text: string | null
  }[]
  readonly pauses: readonly number[]
  readonly captions: readonly {
    readonly t: number
    readonly text: string | null
    readonly position: number
  }[]
  /** 開始紀錄時的插件翻譯列文字。 */
  readonly startTranslation: string | null
  /** 插件翻譯列文字的每次改變；`null` 表示翻譯列不存在。 */
  readonly translations: readonly {
    readonly t: number
    readonly text: string | null
    readonly position: number
  }[]
  /** YouTube 原本的字幕容器可見與否的變化，第一筆是開始時的狀態。 */
  readonly native: readonly { readonly t: number; readonly visible: boolean }[]
  readonly hints: readonly {
    readonly t: number
    readonly text: string | null
  }[]
  readonly maxHints: number
  readonly hintOutsideStatus: boolean
}

/** 同一時間讀到的畫面狀態。 */
export interface ScreenSample {
  readonly now: number
  readonly position: number
  readonly paused: boolean
  readonly text: string | null
  readonly nativeText: string
  readonly hint: string | null
}

export interface KeyBaseline {
  readonly view: { readonly yaw: number; readonly pitch: number } | null
  readonly received: Readonly<Record<'a' | 's' | 'd', number>>
}

interface Recorder {
  record(): SwitchRecord
  sample(): ScreenSample
  stop(): void
}

type RecorderWindow = Window & {
  __switchRecorder?: Recorder
  __fakeYoutube: { receivedKeys: Record<'a' | 's' | 'd', number> }
}

/** 在頁面內執行：重新開始一份紀錄，回傳同一時間的視角與按鍵次數。 */
function installRecorder(): KeyBaseline {
  const page = window as unknown as RecorderWindow
  page.__switchRecorder?.stop()
  const media = document.querySelector<HTMLVideoElement>(
    'video.html5-main-video',
  ) as HTMLVideoElement

  const findAll = (testId: string): Element[] => {
    const found: Element[] = []
    const visit = (root: Document | ShadowRoot) => {
      found.push(...root.querySelectorAll(`[data-testid="${testId}"]`))
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot !== null) {
          visit(element.shadowRoot)
        }
      }
    }
    visit(document)
    return found
  }
  const originalText = () =>
    findAll('ext-subtitle-original')[0]?.textContent ?? null
  const translationText = () =>
    findAll('ext-subtitle-translation')[0]?.textContent ?? null
  const hintText = () =>
    findAll('ext-quick-switch-hint')[0]?.textContent ?? null
  const nativeVisible = () =>
    document
      .querySelector('.ytp-caption-window-container')
      ?.checkVisibility({ visibilityProperty: true, opacityProperty: true }) ??
    false

  const startTime = performance.now()
  const seeks: { t: number; position: number; text: string | null }[] = []
  const pauses: number[] = []
  const captions: { t: number; text: string | null; position: number }[] = []
  const translations: { t: number; text: string | null; position: number }[] =
    []
  const native = [{ t: startTime, visible: nativeVisible() }]
  const hints: { t: number; text: string | null }[] = []
  const startPosition = media.currentTime
  const startPaused = media.paused
  const startHint = hintText()
  let lastText = originalText()
  let lastHint = startHint
  const startTranslation = translationText()
  let lastTranslation = startTranslation
  let maxHints = findAll('ext-quick-switch-hint').length
  let hintOutsideStatus = false
  let frame = 0

  const observe = () => {
    const t = performance.now()
    const text = originalText()
    if (text !== lastText) {
      lastText = text
      captions.push({ t, text, position: media.currentTime })
    }
    const translation = translationText()
    if (translation !== lastTranslation) {
      lastTranslation = translation
      translations.push({ t, text: translation, position: media.currentTime })
    }
    const shown = findAll('ext-quick-switch-hint')
    maxHints = Math.max(maxHints, shown.length)
    if (
      shown.some(
        (hint) =>
          hint.closest('[data-testid="ext-quick-switch-status"]') === null,
      )
    ) {
      hintOutsideStatus = true
    }
    const hint = hintText()
    if (hint !== lastHint) {
      lastHint = hint
      hints.push({ t, text: hint })
    }
    const visible = nativeVisible()
    if (visible !== native[native.length - 1].visible) {
      native.push({ t, visible })
    }
  }
  const tick = () => {
    observe()
    frame = requestAnimationFrame(tick)
  }
  const onSeeking = () => {
    seeks.push({
      t: performance.now(),
      position: media.currentTime,
      text: originalText(),
    })
  }
  const onPause = () => {
    pauses.push(performance.now())
  }
  media.addEventListener('seeking', onSeeking)
  media.addEventListener('pause', onPause)
  frame = requestAnimationFrame(tick)

  page.__switchRecorder = {
    record: () => ({
      startTime,
      startPosition,
      startPaused,
      startHint,
      startTranslation,
      seeks,
      pauses,
      captions,
      translations,
      native,
      hints,
      maxHints,
      hintOutsideStatus,
    }),
    sample: () => ({
      now: performance.now(),
      position: media.currentTime,
      paused: media.paused,
      text: originalText(),
      nativeText:
        document.querySelector('.ytp-caption-segment')?.textContent ?? '',
      hint: hintText(),
    }),
    stop: () => {
      cancelAnimationFrame(frame)
      media.removeEventListener('seeking', onSeeking)
      media.removeEventListener('pause', onPause)
    },
  }

  const view = (
    document.getElementById('movie_player') as unknown as {
      getSphericalProperties?: () => { yaw: number; pitch: number }
    }
  ).getSphericalProperties?.()
  return {
    view: view === undefined ? null : { yaw: view.yaw, pitch: view.pitch },
    received: { ...page.__fakeYoutube.receivedKeys },
  }
}

/** 以 CDP 帶 `userGesture: false` 開始紀錄，不讓瀏覽器在動作之前就當成使用者已操作頁面。 */
export async function startSwitchRecord(page: Page): Promise<KeyBaseline> {
  const session = await page.context().newCDPSession(page)
  try {
    const { result, exceptionDetails } = await session.send(
      'Runtime.evaluate',
      {
        expression: `(${installRecorder.toString()})()`,
        userGesture: false,
        returnByValue: true,
      },
    )
    if (exceptionDetails !== undefined) {
      throw new Error(
        `無法開始切換紀錄：${exceptionDetails.exception?.description ?? exceptionDetails.text}`,
      )
    }
    return result.value as KeyBaseline
  } finally {
    await session.detach()
  }
}

export function readSwitchRecord(page: Page): Promise<SwitchRecord> {
  return page.evaluate(() => {
    const recorder = (window as unknown as RecorderWindow).__switchRecorder
    if (recorder === undefined) {
      throw new Error('沒有切換紀錄')
    }
    return recorder.record()
  })
}

export function sampleScreen(page: Page): Promise<ScreenSample> {
  return page.evaluate(() => {
    const recorder = (window as unknown as RecorderWindow).__switchRecorder
    if (recorder === undefined) {
      throw new Error('沒有切換紀錄')
    }
    return recorder.sample()
  })
}
