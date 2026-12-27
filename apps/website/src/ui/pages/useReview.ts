import { useEffect, useRef, useState } from 'react'
import {
  localDateTime,
  ReviewSession,
  type Pronunciation,
  type ReviewCard,
} from 'core'
import { reviewApi, type ReviewChoice } from '../../adapter/api/reviewApi'
import { vocabularyApi } from '../../adapter/api/vocabularyApi'
import type { Website } from '../Website'

/**
 * 一次進入複習的流程：取得卡片、翻面、保存選擇、詢問改成已熟練、結果，以及發音、填寫翻譯與查看解釋。
 * 離開頁面、換卡片後才回來的回應不更新畫面（20261225-153844/UI-02）。
 */
export function useReview(website: Website, pronunciation: Pronunciation) {
  // 每次進入都是一次新的複習
  const [session] = useState(() => new ReviewSession())
  const alive = useRef(true)
  const loadTurn = useRef(0)
  /** 重新發音、換卡片時遞增，較早那次發音的結果捨棄。 */
  const speechTurn = useRef(0)
  /** 保存失敗時沿用的同一次選擇。 */
  const pending = useRef<ReviewChoice | null>(null)
  /** 進入時沒有卡片顯示說明，改成已熟練後沒有卡片顯示結果。 */
  const loadMode = useRef<'enter' | 'continue'>('enter')

  const silence = () => {
    speechTurn.current += 1
    pronunciation.stop()
    website.showPronunciation(null)
  }

  /** 離開目前的卡片：停止發音、收起解釋。 */
  const leaveCard = () => {
    silence()
    website.closeExplanation()
    pending.current = null
  }

  const showSummary = () => {
    leaveCard()
    const { reviewStatus } = website.view()
    if (reviewStatus !== null) {
      website.showReviewSummary(session, reviewStatus)
    }
  }

  const showNext = (next: ReviewCard | null) => {
    if (next === null) {
      showSummary()
    } else {
      leaveCard()
      website.showReviewFront(next)
    }
  }

  const load = async (mode: 'enter' | 'continue') => {
    loadMode.current = mode
    loadTurn.current += 1
    const turn = loadTurn.current
    website.showReviewLoading()
    const reply = await reviewApi.next()
    if (!alive.current || turn !== loadTurn.current) {
      return
    }
    if (reply.status !== 'ok') {
      website.showReviewLoadFailure(reply.reason)
      return
    }
    const { status, nextCard } = reply.value
    website.showReviewStatus(status)
    if (nextCard === null && mode === 'enter') {
      website.showNothingToReview(status)
    } else {
      showNext(nextCard)
    }
  }

  const loadSettings = async () => {
    const reply = await vocabularyApi.settings()
    if (alive.current && reply.status === 'ok') {
      website.applySettings(reply.value)
    }
  }

  useEffect(() => {
    alive.current = true
    void load('enter')
    void loadSettings()
    return () => {
      alive.current = false
      pronunciation.stop()
      website.closeExplanation()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在進入複習時執行
  }, [website, pronunciation])

  /** 詢問改成已熟練，直到使用者選擇繼續，或更改成功。 */
  const askToMaster = async (card: ReviewCard, streak: number) => {
    leaveCard()
    let choice = await website.askToMaster(card, streak)
    while (choice === 'master') {
      const reply = await vocabularyApi.setStatus(card.entry.id, 'mastered')
      if (!alive.current) {
        return
      }
      // 已在別處刪除時不算失敗
      if (reply.status === 'ok' || reply.reason === 'entry_not_found') {
        await load('continue')
        return
      }
      choice = await website.showMasterFailure(reply.reason)
    }
    if (choice === 'stop') {
      showSummary()
    } else {
      // 停在詢問時可能已有忘記的卡片到時間或跨日，重新取得
      await load('continue')
    }
  }

  const submit = async (card: ReviewCard, choice: ReviewChoice) => {
    pending.current = choice
    const { remembered } = choice
    website.showReviewSave({ kind: 'saving', remembered })
    const reply = await reviewApi.answer(choice)
    if (!alive.current || pending.current !== choice) {
      return
    }
    if (reply.status !== 'ok') {
      website.showReviewSave({
        kind: 'failed',
        remembered,
        reason: reply.reason,
      })
      return
    }
    const { counted, streak, worthMastering, status, nextCard } = reply.value
    if (counted) {
      session.add(card, remembered)
    }
    website.showReviewStatus(status)
    if (counted && worthMastering) {
      await askToMaster(card, streak ?? 0)
    } else {
      showNext(nextCard)
    }
  }

  return {
    flip: () => website.showReviewBack(),

    answer(remembered: boolean): void {
      const { review } = website.view()
      if (
        review.kind !== 'card' ||
        review.side !== 'back' ||
        review.save.kind !== 'idle'
      ) {
        return
      }
      void submit(review.card, {
        id: crypto.randomUUID(),
        entryId: review.card.entry.id,
        remembered,
        answerCount: review.card.answerCount,
        answeredAt: localDateTime(Date.now()),
      })
    },

    retrySave(): void {
      const { review } = website.view()
      if (
        review.kind === 'card' &&
        review.save.kind === 'failed' &&
        pending.current !== null
      ) {
        void submit(review.card, pending.current)
      }
    },

    /** 今天先到這裡；詢問中選它等於繼續複習後停止。 */
    stop(): void {
      if (website.view().review.kind === 'ask') {
        website.chooseMaster('stop')
      } else {
        showSummary()
      }
    },

    retryLoad: () => void load(loadMode.current),

    async speak(): Promise<void> {
      const { review } = website.view()
      if (
        review.kind !== 'card' ||
        !pronunciation.isAvailable(review.card.entry.language)
      ) {
        return
      }
      speechTurn.current += 1
      const turn = speechTurn.current
      website.showPronunciation(null)
      const result = await pronunciation.pronounce(
        review.card.entry.text,
        review.card.entry.language,
      )
      if (alive.current && turn === speechTurn.current) {
        website.showPronunciation(result)
      }
    },

    async saveTranslation(
      entryId: number,
      translation: string,
    ): Promise<string | null> {
      const reply = await vocabularyApi.setTranslation(entryId, translation)
      if (reply.status !== 'ok') {
        return reply.reason
      }
      if (alive.current) {
        website.showReviewTranslation(
          entryId,
          reply.value.translation,
          reply.value.translationLanguage,
        )
      }
      return null
    },

    async toggleExplanation(): Promise<void> {
      const { review, explanation } = website.view()
      if (review.kind !== 'card') {
        return
      }
      if (explanation !== null) {
        website.closeExplanation()
        return
      }
      // 母語可能在別處改過
      await loadSettings()
      const current = website.view()
      if (
        alive.current &&
        current.explanation === null &&
        current.review.kind === 'card' &&
        current.review.card.entry.id === review.card.entry.id &&
        current.review.card.answerCount === review.card.answerCount
      ) {
        website.openExplanation(current.review.card.entry)
      }
    },
  }
}

export type ReviewActions = ReturnType<typeof useReview>
