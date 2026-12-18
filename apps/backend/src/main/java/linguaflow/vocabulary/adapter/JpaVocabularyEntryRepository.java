package linguaflow.vocabulary.adapter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import linguaflow.shared.domain.MatchKey;
import linguaflow.vocabulary.adapter.VocabularyEntryEntity.ExampleEntity;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.domain.ExampleSentence;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.VocabularyEntryRepository;
import linguaflow.vocabulary.domain.VocabularyStatus;
import linguaflow.vocabulary.domain.VocabularyType;

@Repository
class JpaVocabularyEntryRepository implements VocabularyEntryRepository, VocabularyQuery {

    private static final String ORDER_BY =
            " order by case when e.sortKey is null then 1 else 0 end, e.sortKey, e.matchKey, e.id";

    @PersistenceContext
    private EntityManager entityManager;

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
    public Counts counts(String language) {
        long mastered = count(language, VocabularyStatus.MASTERED);
        long memorizing = count(language, VocabularyStatus.MEMORIZING);
        return new Counts(mastered + memorizing, mastered, memorizing);
    }

    private long count(String language, VocabularyStatus status) {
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
    public Page page(String language, VocabularyType type, VocabularyStatus status, String search, int page) {
        StringBuilder where = new StringBuilder(" where e.language = :language and e.type = :type");
        if (status != null) {
            where.append(" and e.status = :status");
        }
        if (search != null) {
            where.append(" and e.matchKey like :search escape '!'");
        }
        TypedQuery<VocabularyEntryEntity> query = entityManager.createQuery(
                "select e from VocabularyEntryEntity e" + where + ORDER_BY, VocabularyEntryEntity.class);
        TypedQuery<Long> count = entityManager.createQuery(
                "select count(e) from VocabularyEntryEntity e" + where, Long.class);
        for (TypedQuery<?> q : List.of(query, count)) {
            q.setParameter("language", language);
            q.setParameter("type", type.value());
            if (status != null) {
                q.setParameter("status", status.value());
            }
            if (search != null) {
                q.setParameter("search", "%" + escapeLike(MatchKey.of(search).value()) + "%");
            }
        }
        List<VocabularyEntry> items = query
                .setFirstResult((page - 1) * PAGE_SIZE)
                .setMaxResults(PAGE_SIZE)
                .getResultList().stream().map(JpaVocabularyEntryRepository::toDomain).toList();
        return new Page(items, count.getSingleResult());
    }

    private static String escapeLike(String value) {
        return value.replace("!", "!!").replace("%", "!%").replace("_", "!_");
    }

    private static VocabularyEntry toDomain(VocabularyEntryEntity entity) {
        List<ExampleSentence> examples = new ArrayList<>();
        for (ExampleEntity example : entity.getExamples()) {
            examples.add(new ExampleSentence(example.getId(), example.getOriginal()));
        }
        return new VocabularyEntry(entity.getId(), entity.getLanguage(), entity.getText(),
                VocabularyType.parse(entity.getType()), VocabularyStatus.parse(entity.getStatus()),
                entity.getTranslation(), entity.getTranslationLanguage(), entity.getLemma(), entity.getSortKey(),
                examples);
    }
}
