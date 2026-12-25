import {
  createContext,
  Fragment,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from 'react'
import type {
  InterfaceTextCode,
  InterfaceTextKeeper,
  InterfaceTexts,
  InterfaceTextValues,
} from 'core'

const KeeperContext = createContext<InterfaceTextKeeper | null>(null)

/** 一個影片頁共用的介面文字。 */
export const InterfaceTextProvider = KeeperContext.Provider

export function useInterfaceTextKeeper(): InterfaceTextKeeper {
  const keeper = useContext(KeeperContext)
  if (keeper === null) {
    throw new Error('畫面沒有放在 InterfaceTextProvider 中')
  }
  return keeper
}

/** 目前的介面文字；換介面語言時重新渲染。 */
export function useInterfaceTexts(): InterfaceTexts {
  const keeper = useInterfaceTextKeeper()
  return useSyncExternalStore(keeper.subscribe, keeper.currentTexts)
}

/** 取得一段文字的函式，用在屬性與選單的選項；其他看得到的文字用 {@link Text}，才會標示補上的語言。 */
export function useText(): (
  code: InterfaceTextCode,
  values?: InterfaceTextValues,
) => string {
  const texts = useInterfaceTexts()
  return (code, values) => texts.display(code, values)
}

/** 標在以其他語言補上的文字上：實際的語言與記號；拉丁文字依記號沿用所在角色的字型（styles/languages.css）。 */
interface FilledAttributes {
  readonly lang?: string
  readonly 'data-filled'?: true
}

function filledAttributes(
  texts: InterfaceTexts,
  code: InterfaceTextCode,
): FilledAttributes {
  const language = texts.textOf(code).getLanguage().getTag()
  return language === texts.interfaceLanguage().getTag()
    ? {}
    : { lang: language, 'data-filled': true }
}

/** 不能用 {@link Text} 的看得到的文字（選項、輸入框的提示等）所在的元素要加上的屬性。 */
export function useFilledAttributes(): (
  code: InterfaceTextCode,
) => FilledAttributes {
  const texts = useInterfaceTexts()
  return (code) => filledAttributes(texts, code)
}

/**
 * 顯示一段介面文字；變動內容可以是元素，它的位置由翻譯決定。
 * 這段文字是以其他語言補上時標示它的語言，字型才會正確（20261225-153802/R-05）。
 */
export function Text({
  code,
  values = {},
}: {
  readonly code: InterfaceTextCode
  readonly values?: Readonly<Record<string, ReactNode>>
}) {
  const texts = useInterfaceTexts()
  const text = texts.textOf(code)
  const parts = text.displayParts<ReactNode>(values)
  const content = parts.every((part) => typeof part === 'string')
    ? parts.join('')
    : parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)
  const filled = filledAttributes(texts, code)
  return filled.lang === undefined ? (
    <>{content}</>
  ) : (
    <span {...filled}>{content}</span>
  )
}

/** 介面語言的標籤，同時標示在元件所在的 Shadow DOM 宿主上（20261225-153802/UI-01）。 */
export function useInterfaceLanguage(
  ref: RefObject<HTMLElement | null>,
): string {
  const tag = useInterfaceTexts().interfaceLanguage().getTag()
  useLayoutEffect(() => {
    const root = ref.current?.getRootNode()
    if (root instanceof ShadowRoot && root.host instanceof HTMLElement) {
      root.host.lang = tag
    }
  }, [ref, tag])
  return tag
}
