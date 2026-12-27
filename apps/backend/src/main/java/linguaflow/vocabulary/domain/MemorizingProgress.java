package linguaflow.vocabulary.domain;

/**
 * 單字庫項目的「記憶中」進度（主圖 MemorizingProgress）。由單字庫定義、複習實作，單字庫才不必認得複習
 * （20261225-153844/FR-013、FR-014）。
 */
public interface MemorizingProgress {

    /** 清除這個項目的進度；沒有進度時不做事。 */
    void clear(VocabularyEntry entry);
}
