package linguaflow.vocabulary.adapter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** 資料表 {@code vocabulary_entries}；{@code match_key_hash} 是資料庫的儲存產生欄位，不由程式寫入。 */
@Entity
@Table(name = "vocabulary_entries")
class VocabularyEntryEntity {

    /** 資料表 {@code example_sentences}；{@code original_hash} 是資料庫的儲存產生欄位。 */
    @Entity
    @Table(name = "example_sentences")
    static class ExampleEntity {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "original", nullable = false, columnDefinition = "mediumtext")
        private String original;

        @Column(name = "created_at", nullable = false, columnDefinition = "datetime(6)")
        private LocalDateTime createdAt;

        protected ExampleEntity() {
        }

        ExampleEntity(String original, LocalDateTime createdAt) {
            this.original = original;
            this.createdAt = createdAt;
        }

        Long getId() {
            return id;
        }

        String getOriginal() {
            return original;
        }

        LocalDateTime getCreatedAt() {
            return createdAt;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "language", nullable = false, length = 3)
    private String language;

    @Column(name = "text", nullable = false, columnDefinition = "mediumtext")
    private String text;

    @Column(name = "translation", columnDefinition = "mediumtext")
    private String translation;

    @Column(name = "translation_language")
    private String translationLanguage;

    @Column(name = "type", nullable = false, columnDefinition = "enum('word','phrase')")
    private String type;

    @Column(name = "status", nullable = false, columnDefinition = "enum('memorizing','mastered')")
    private String status;

    @Column(name = "match_key", nullable = false, columnDefinition = "mediumtext")
    private String matchKey;

    @Column(name = "lemma", length = 512)
    private String lemma;

    @Column(name = "sort_key", columnDefinition = "mediumtext")
    private String sortKey;

    @Column(name = "added_on")
    private LocalDate addedOn;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "entry_id", nullable = false)
    @OrderBy("id ASC")
    private List<ExampleEntity> examples = new ArrayList<>();

    protected VocabularyEntryEntity() {
    }

    Long getId() {
        return id;
    }

    String getLanguage() {
        return language;
    }

    void setLanguage(String language) {
        this.language = language;
    }

    String getText() {
        return text;
    }

    void setText(String text) {
        this.text = text;
    }

    String getTranslation() {
        return translation;
    }

    void setTranslation(String translation) {
        this.translation = translation;
    }

    String getTranslationLanguage() {
        return translationLanguage;
    }

    void setTranslationLanguage(String translationLanguage) {
        this.translationLanguage = translationLanguage;
    }

    String getType() {
        return type;
    }

    void setType(String type) {
        this.type = type;
    }

    String getStatus() {
        return status;
    }

    void setStatus(String status) {
        this.status = status;
    }

    String getMatchKey() {
        return matchKey;
    }

    void setMatchKey(String matchKey) {
        this.matchKey = matchKey;
    }

    String getLemma() {
        return lemma;
    }

    void setLemma(String lemma) {
        this.lemma = lemma;
    }

    String getSortKey() {
        return sortKey;
    }

    void setSortKey(String sortKey) {
        this.sortKey = sortKey;
    }

    LocalDate getAddedOn() {
        return addedOn;
    }

    void setAddedOn(LocalDate addedOn) {
        this.addedOn = addedOn;
    }

    List<ExampleEntity> getExamples() {
        return examples;
    }
}
