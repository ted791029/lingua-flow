import { toRecord } from '../domain/studyRecord'
import { StudyTimer, type StudyChunk } from '../domain/studyTimer'
import type { StudyTimeFlusher } from './flushStudyTime'
import type { Clock } from './port/Clock'
import type { MediaSampler } from './port/MediaSampler'
import type { StudyTimeOutbox } from './port/StudyTimeOutbox'

/** 取樣與交給暫存、補送的間隔（R-13）：每秒取樣、每 5 秒暫存、每 30 秒補送。 */
const SAMPLE_MS = 1000
const STORE_MS = 5000
const FLUSH_MS = 30_000

/** 目前是否計時，以及計入哪個語言。 */
export interface TimingConditions {
  readonly counting: boolean
  readonly language: string | null
}

/** 內容腳本的學習時間計時：每秒取樣、定時暫存與補送，暫停與條件改變時立即交出累計的時間。 */
export class StudyTimeTracker {
  private readonly timer = new StudyTimer()
  private wasPaused = false

  constructor(
    private readonly ports: {
      readonly clock: Clock
      readonly sampler: MediaSampler
      readonly outbox: StudyTimeOutbox
      readonly flusher: StudyTimeFlusher
      readonly conditions: () => TimingConditions
      readonly newId: () => string
    },
  ) {}

  start(): void {
    this.ports.clock.setInterval(() => this.sample(), SAMPLE_MS)
    this.ports.clock.setInterval(() => this.store(this.timer.take()), STORE_MS)
    this.ports.clock.setInterval(
      () => void this.ports.flusher.flush(),
      FLUSH_MS,
    )
    // 載入頁面時先補送上次留下的紀錄
    void this.ports.flusher.flush()
  }

  /** 換影片：放掉目前累計的基準。 */
  reset(): void {
    this.store(this.timer.take())
    this.timer.tick({
      now: this.ports.clock.now(),
      counting: false,
      language: null,
      positionSeconds: 0,
      playbackRate: 1,
    })
  }

  private sample(): void {
    const media = this.ports.sampler.sample()
    const conditions = this.ports.conditions()
    const paused = media === null || media.paused
    const finished = this.timer.tick({
      now: this.ports.clock.now(),
      counting: conditions.counting && media !== null && !media.paused,
      language: conditions.language,
      positionSeconds: media?.positionSeconds ?? 0,
      playbackRate: media?.playbackRate ?? 1,
    })
    this.store(finished)
    if (paused && !this.wasPaused) {
      // 影片暫停時立即交出累計的時間並補送
      this.store(this.timer.take())
      void this.ports.flusher.flush()
    }
    this.wasPaused = paused
  }

  private store(chunk: StudyChunk | null): void {
    if (chunk !== null) {
      void this.ports.outbox.add([toRecord(chunk, this.ports.newId())])
    }
  }
}
