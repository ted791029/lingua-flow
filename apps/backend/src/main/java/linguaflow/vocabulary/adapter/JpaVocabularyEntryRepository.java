package linguaflow.vocabulary.adapter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import linguaflow.shared.domain.MatchKey;
import linguaflow.vocabulary.adapter.VocabularyEntryEntity.ExampleEntity;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.domain.ExampleSentence;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.VocabularySize;
import linguaflow.vocabulary.domain.MasteryStatus;
import linguaflow.vocabulary.domain.EntryCatalog;
import linguaflow.vocabulary.domain.EntryType;

@Repository
class JpaVocabularyEntryRepository implements VocabularyEntryRepository, VocabularyQuery, EntryCatalog {

    private static final String ORDER_BY =
            " order by case when e.sortKey is null then 1 else 0 end, e.sortKey, e.matchKey, e.id";

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Optional<VocabularyEntry> find(String language, String matchKey) {
        return findByLanguageAndMatchKey(language, matchKey);
    }

    @Override
    public Optional<VocabularyEntry> findByLanguageAndMatchKey(String language, String matchKey) {
        return entityManager
                .createQuery("select e from VocabularyEntryEntity e where e.language = :language"
                        + " and e.matchKey = :matchKey", VocabularyEntryEntity.class)
                .setParameter("language", language)
                .setParameter("matchKey", matchKey)
                .getResultStream().findFirst().map(JpaVocabularyEntryRepository::toDomain);
    }

    @Override
    public Optional<VocabularyEntry> findById(long id) {
        return Optional.ofNullable(entityManager.find(VocabularyEntryEntity.class, id))
                .map(JpaVocabularyEntryRepository::toDomain);
    }

    @Override
    public Optional<VocabularyEntry> findByIdForUpdate(long id) {
        return Optional.ofNullable(entityManager.find(VocabularyEntryEntity.class, id, LockModeType.PESSIMISTIC_WRITE))
                .map(JpaVocabularyEntryRepository::toDomain);
    }

    @Override
    public List<VocabularyEntry> memorizing(String language) {
        return entityManager
                .createQuery("select distinct e from VocabularyEntryEntity e left join fetch e.examples"
                        + " where e.language = :language and e.status = :status order by e.id",
                        VocabularyEntryEntity.class)
                .setParameter("language", language)
                .setParameter("status", MasteryStatus.LEARNING.value())
                .getResultList().stream().map(JpaVocabularyEntryRepository::toDomain).toList();
    }

    @Override
    public long countMemorizingAddedOn(String language, LocalDate date) {
        return entityManager
                .createQuery("select count(e) from VocabularyEntryEntity e where e.language = :language"
                        + " and e.status = :status and e.addedOn = :addedOn", Long.class)
                .setParameter("language", language)
                .setParameter("status", MasteryStatus.LEARNING.value())
                .setParameter("addedOn", date)
                .getSingleResult();
    }

    @Override
    public void deleteById(long id) {
        VocabularyEntryEntity entity = entityManager.find(VocabularyEntryEntity.class, id);
        if (entity != null) {
            entityManager.remove(entity);
            entityManager.flush();
        }
    }

    @Override
    public VocabularyEntry save(VocabularyEntry entry) {
        VocabularyEntryEntity entity = entry.id() == null
                ? new VocabularyEntryEntity()
                : entityManager.find(VocabularyEntryEntity.class, entry.id());
        entity.setLanguage(entry.language());
        entity.setText(entry.text());
        entity.setTranslation(entry.translation());
        entity.setTranslationLanguage(entry.translationLanguage());
        entity.setType(entry.type().value());
        entity.setStatus(entry.status().value());
        entity.setMatchKey(entry.matchKey());
        entity.setLemma(entry.lemma());
        entity.setSortKey(entry.sortKey());
        entity.setAddedOn(entry.addedOn());
        syncExamples(entity, entry.examples());
        entityManager.persist(entity);
        entityManager.flush();
        return toDomain(entity);
    }

    /** 保留原文仍在的例句，捨棄不在的，新原文接在最後。 */
    private static void syncExamples(VocabularyEntryEntity entity, List<ExampleSentence> examples) {
        List<String> wanted = examples.stream().map(ExampleSentence::original).toList();
        entity.getExamples().removeIf(example -> !wanted.contains(example.getOriginal()));
        List<String> present = entity.getExamples().stream().map(ExampleEntity::getOriginal).toList();
        for (String original : wanted) {
            if (!present.contains(original)) {
                entity.getExamples().add(new ExampleEntity(original, LocalDateTime.now()));
            }
        }
    }

    @Override
    public VocabularySize size(String language) {
        return counts(language);
    }

    @Override
    public void remove(long id) {
        deleteById(id);
    }

    @Override
    public VocabularySize counts(String language) {
        long mastered = count(language, MasteryStatus.MASTERED);
        long memorizing = count(language, MasteryStatus.LEARNING);
        return new VocabularySize(mastered + memorizing, mastered, memorizing);
    }

    private long count(String language, MasteryStatus status) {
        return entityManager
                .createQuery("select count(e) from VocabularyEntryEntity e where e.language = :language"
                        + " and e.status = :status", Long.class)
                .setParameter("language", language)
                .setParameter("status", status.value())
                .getSingleResult();
    }

    @Override
    public List<VocabularyEntry> all(String language) {
        return entityManager
                .createQuery("select e from VocabularyEntryEntity e where e.language = :language" + ORDER_BY,
                        VocabularyEntryEntity.class)
                .setParameter("language", language)
                .getResultList().stream().map(JpaVocabularyEntryRepository::toDomain).toList();
    }

    @Override
    public List<VocabularyEntry> list(String language, EntryType entryType, MasteryStatus status, String keyword,
            int page, int pageSize) {
        TypedQuery<VocabularyEntryEntity> query = entityManager.createQuery(
                "select e from VocabularyEntryEntity e" + where(status, keyword) + ORDER_BY,
                VocabularyEntryEntity.class);
        bind(query, language, entryType, status, keyword);
        return query.setFirstResult((page - 1) * pageSize).setMaxResults(pageSize).getResultList().stream()
                .map(JpaVocabularyEntryRepository::toDomain).toList();
    }

    @Override
    public long count(String language, EntryType entryType, MasteryStatus status, String keyword) {
        TypedQuery<Long> query = entityManager.createQuery(
                "select count(e) from VocabularyEntryEntity e" + where(status, keyword), Long.class);
        bind(query, language, entryType, status, keyword);
        return query.getSingleResult();
    }

    private static String where(MasteryStatus status, String keyword) {
        StringBuilder where = new StringBuilder(" where e.language = :language and e.type = :type");
        if (status != null) {
            where.append(" and e.status = :status");
        }
        if (keyword != null) {
            where.append(" and e.matchKey like :search escape '!'");
        }
        return where.toString();
    }

    private static void bind(TypedQuery<?> query, String language, EntryType entryType, MasteryStatus status,
            String keyword) {
        query.setParameter("language", language);
        query.setParameter("type", entryType.value());
        if (status != null) {
            query.setParameter("status", status.value());
        }
        if (keyword != null) {
            query.setParameter("search", "%" + escapeLike(MatchKey.of(keyword).value()) + "%");
        }
    }

    private static String escapeLike(String value) {
        return value.replace("!", "!!").replace("%", "!%").replace("_", "!_");
    }

    /** 日文項目的排列鍵就是它的讀音；其他語言沒有讀音。 */
    private static String readingOf(VocabularyEntryEntity entity) {
        return "ja".equals(entity.getLanguage()) ? entity.getSortKey() : null;
    }

    private static VocabularyEntry toDomain(VocabularyEntryEntity entity) {
        List<ExampleSentence> examples = new ArrayList<>();
        for (ExampleEntity example : entity.getExamples()) {
            examples.add(new ExampleSentence(example.getId(), example.getOriginal(), example.getCreatedAt()));
        }
        return new VocabularyEntry(entity.getId(), entity.getLanguage(), entity.getText(),
                EntryType.parse(entity.getType()), MasteryStatus.parse(entity.getStatus()),
                entity.getTranslation(), entity.getTranslationLanguage(), entity.getLemma(), readingOf(entity),
                examples, entity.getAddedOn());
    }
}
