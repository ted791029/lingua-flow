import { forwardRef, Fragment, useRef } from 'react'
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import type { HighlightMark } from '../domain/highlightMatcher'
import type { WordRange } from '../application/selectWord'
import { charsPerLine } from '../domain/SubtitleSentence'
import type { TextSegment } from '../domain/textSegment'
import type { PluginUi, SubtitleView } from './PluginUi'
import { languageName, statusName, strings } from './strings'

function TranslationRow({
  translation,
}: {
  readonly translation: SubtitleView['translation']
}) {
  switch (translation.kind) {
    case 'none':
      return null
    case 'text':
      return (
        <div
          className="lf-translation"
          data-testid="ext-subtitle-translation"
          lang={translation.language}
        >
          {translation.text}
        </div>
      )
    case 'preparing':
      return (
        <Status
          title={strings.preparingTitle}
          detail={strings.preparingDetail}
        />
      )
    case 'awaitingGesture':
      return (
        <Status
          title={strings.preparingTitle}
          detail={strings.awaitingGestureDetail}
        />
      )
    case 'unavailable':
      return (
        <Status
          title={strings.unavailableTitle}
          detail={strings.unavailableDetail(
            languageName(translation.sourceLanguage),
            languageName(translation.nativeLanguage),
          )}
        />
      )
    case 'failed':
      return (
        <Status title={strings.failedTitle} detail={strings.failedDetail} />
      )
    case 'noNative':
      return (
        <Status
          title={strings.noNativeTitle}
          detail={strings.noNativeDetail}
          action={
            <a
              className="lf-caption-button"
              data-testid="ext-subtitle-open-settings"
              href={strings.settingsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {strings.openSettings}
            </a>
          }
        />
      )
    case 'noSettings':
      return (
        <Status
          title={strings.noSettingsTitle}
          detail={strings.noSettingsDetail}
        />
      )
  }
}

function Status({
  title,
  detail,
  action,
}: {
  readonly title: string
  readonly detail: string
  readonly action?: ReactNode
}) {
  return (
    <div className="lf-status">
      <div data-testid="ext-subtitle-status">{title}</div>
      <div
        className="lf-status-detail"
        data-testid="ext-subtitle-status-detail"
      >
        {detail}
      </div>
      {action}
    </div>
  )
}

interface SubtitleOverlayProps {
  readonly subtitle: SubtitleView
  /** 拖曳中涵蓋的詞：即時標示為選取中。 */
  readonly dragSelection: WordRange | null
  readonly ui: PluginUi
  /** 點選一個詞或拖曳選取相連的詞（位置為片段清單中的順序）。 */
  readonly onSelect: (first: number, last: number) => void
}

/** 滑鼠事件經過的詞在片段清單中的順序；不在詞上時為 null。 */
export function wordIndexOf(event: MouseEvent): number | null {
  for (const target of event.composedPath()) {
    if (target instanceof HTMLElement && target.dataset.lfIndex !== undefined) {
      return Number(target.dataset.lfIndex)
    }
  }
  return null
}

/** 原文超過一行的字數上限時斷成長度相近的兩行：回傳第二行開頭的詞的順序，不必斷行時為 -1。 */
function lineBreakIndex(
  segments: readonly TextSegment[],
  original: string,
  language: string,
): number {
  if (original.length <= charsPerLine(language)) {
    return -1
  }
  const middle = original.length / 2
  let offset = 0
  let best = -1
  let nearest = Number.POSITIVE_INFINITY
  segments.forEach((segment, index) => {
    const distance = Math.abs(offset - middle)
    if (index > 0 && segment.isWord && distance < nearest) {
      nearest = distance
      best = index
    }
    offset += segment.text.length
  })
  return best
}

/** 原文：詞是可點選的元素，其餘（空白與標點）維持純文字，整句的文字內容仍等於原文。 */
function OriginalText({
  subtitle,
  dragSelection,
  ui,
  onSelect,
}: SubtitleOverlayProps) {
  const anchor = useRef(0)
  const segments = subtitle.segments
  if (segments === null) {
    return <>{subtitle.original}</>
  }
  const startDrag = (index: number, event: ReactMouseEvent) => {
    if (event.button !== 0) {
      return
    }
    // 不讓瀏覽器選取頁面上的文字
    event.preventDefault()
    anchor.current = index
    ui.showDragSelection(index, index)
    const move = (moveEvent: MouseEvent) => {
      const over = wordIndexOf(moveEvent)
      // 拖曳中換成另一條顯示句時已取消，不再標示
      if (over !== null && ui.view().dragSelection !== null) {
        ui.showDragSelection(anchor.current, over)
      }
    }
    const up = () => {
      document.removeEventListener('mousemove', move, true)
      document.removeEventListener('mouseup', up, true)
      const range = ui.endDragSelection()
      if (range !== null) {
        onSelect(range.first, range.last)
      }
    }
    document.addEventListener('mousemove', move, true)
    document.addEventListener('mouseup', up, true)
  }
  const wordStatus = new Map<number, HighlightMark['status']>()
  const phrases = new Map<number, HighlightMark>()
  for (const mark of subtitle.marks) {
    if (mark.kind === 'word') {
      wordStatus.set(mark.first, mark.status)
    } else {
      phrases.set(mark.first, mark)
    }
  }
  // 片語標示包住它的各詞；片語之間不重疊
  const groups: Array<{
    readonly phrase: HighlightMark | null
    readonly indexes: number[]
  }> = []
  for (let index = 0; index < segments.length; index += 1) {
    const phrase = phrases.get(index)
    if (phrase === undefined) {
      groups.push({ phrase: null, indexes: [index] })
    } else {
      groups.push({
        phrase,
        indexes: Array.from(
          { length: phrase.last - phrase.first + 1 },
          (_, n) => phrase.first + n,
        ),
      })
      index = phrase.last
    }
  }
  const breakIndex = lineBreakIndex(
    segments,
    subtitle.original,
    subtitle.language,
  )
  return (
    <>
      {groups.map((group) => {
        const parts = group.indexes.map((index) => {
          const segment = segments[index]
          if (segment === undefined) {
            return null
          }
          if (!segment.isWord) {
            return segment.text
          }
          const status = wordStatus.get(index)
          const word = (
            <span
              key={index}
              className="lf-word"
              data-testid="ext-subtitle-word"
              data-lf-index={index}
              data-status={status}
              data-selecting={
                dragSelection !== null &&
                index >= dragSelection.first &&
                index <= dragSelection.last
                  ? 'true'
                  : undefined
              }
              data-selected={
                subtitle.selected !== null &&
                index >= subtitle.selected.first &&
                index <= subtitle.selected.last
                  ? 'true'
                  : undefined
              }
              title={status === undefined ? undefined : statusName(status)}
              onMouseDown={(event) => startDrag(index, event)}
            >
              {segment.text}
            </span>
          )
          return index === breakIndex ? (
            <Fragment key={index}>
              <br />
              {word}
            </Fragment>
          ) : (
            word
          )
        })
        return group.phrase === null ? (
          <Fragment key={group.indexes[0]}>{parts}</Fragment>
        ) : (
          <span
            key={group.indexes[0]}
            className="lf-phrase"
            data-testid="ext-subtitle-phrase"
            data-status={group.phrase.status}
            title={statusName(group.phrase.status)}
          >
            {parts}
          </span>
        )
      })}
    </>
  )
}

/** 目前句的原文與母語翻譯（UI-02）。 */
export const SubtitleOverlay = forwardRef<HTMLDivElement, SubtitleOverlayProps>(
  function SubtitleOverlay(props, ref) {
    const { subtitle } = props
    return (
      <div
        className={
          subtitle.gap === true ? 'lf-subtitle lf-subtitle-gap' : 'lf-subtitle'
        }
        data-testid="ext-subtitle"
        ref={ref}
      >
        {subtitle.gap !== true && (
          <div
            className="lf-original"
            data-testid="ext-subtitle-original"
            lang={subtitle.language}
          >
            <OriginalText {...props} />
          </div>
        )}
        <TranslationRow translation={subtitle.translation} />
      </div>
    )
  },
)
