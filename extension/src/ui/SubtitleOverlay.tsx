import { forwardRef, Fragment, useRef } from 'react'
import type {
  SubtitleView,
  TranslationView,
} from '../application/translateSubtitles'
import type { SelectionType, VocabularyStatus } from 'core'
import type { HighlightMark } from '../domain/highlightMatcher'
import { selectedText } from '../application/selectWord'
import { languageName, statusName, strings } from './strings'

function TranslationRow({
  translation,
}: {
  readonly translation: TranslationView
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
        <Status title={strings.noNativeTitle} detail={strings.noNativeDetail} />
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
}: {
  readonly title: string
  readonly detail: string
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
    </div>
  )
}

interface SubtitleOverlayProps {
  readonly subtitle: NonNullable<SubtitleView['subtitle']>
  /** 點選一個詞或拖曳選取片語。 */
  readonly onSelect: (text: string, type: SelectionType) => void
}

/** 原文：詞是可點選的元素，其餘（空白與標點）維持純文字，整句的文字內容仍等於原文。 */
function OriginalText({
  subtitle,
  onSelect,
}: {
  readonly subtitle: SubtitleOverlayProps['subtitle']
  readonly onSelect: SubtitleOverlayProps['onSelect']
}) {
  const start = useRef<number | null>(null)
  const segments = subtitle.segments
  if (segments === null) {
    return <>{subtitle.original}</>
  }
  const release = (index: number) => {
    const from = start.current
    start.current = null
    if (from === null) {
      return
    }
    const range = { first: Math.min(from, index), last: Math.max(from, index) }
    if (range.first === range.last) {
      onSelect(segments[range.first].text, 'word')
    } else {
      onSelect(selectedText(segments, range), 'phrase')
    }
  }
  const wordStatus = new Map<number, string>()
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
  return (
    <>
      {groups.map((group) => {
        const parts = group.indexes.map((index) => {
          const segment = segments[index]
          if (!segment.isWord) {
            return segment.text
          }
          const status = wordStatus.get(index)
          return (
            <span
              key={index}
              className="lf-word"
              data-testid="ext-subtitle-word"
              data-status={status}
              title={
                status === undefined
                  ? undefined
                  : statusName(status as VocabularyStatus)
              }
              onMouseDown={() => {
                start.current = index
              }}
              onMouseUp={() => release(index)}
            >
              {segment.text}
            </span>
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
  function SubtitleOverlay({ subtitle, onSelect }, ref) {
    return (
      <div className="lf-subtitle" data-testid="ext-subtitle" ref={ref}>
        <div
          className="lf-original"
          data-testid="ext-subtitle-original"
          lang={subtitle.language}
        >
          <OriginalText subtitle={subtitle} onSelect={onSelect} />
        </div>
        <TranslationRow translation={subtitle.translation} />
      </div>
    )
  },
)
