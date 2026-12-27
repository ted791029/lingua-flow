import type { ReviewCard } from '../domain/review'

/** 這次進入複習的結果：複習了幾張、忘記過幾張，同一張只算一次；不保存（20261225-153844/FR-010）。 */
export class ReviewSession {
  private readonly reviewed = new Set<number>()
  private readonly forgotten = new Set<number>()

  add(card: ReviewCard, remembered: boolean): void {
    this.reviewed.add(card.entry.id)
    if (!remembered) {
      this.forgotten.add(card.entry.id)
    }
  }

  reviewedCount(): number {
    return this.reviewed.size
  }

  forgottenCount(): number {
    return this.forgotten.size
  }
}
