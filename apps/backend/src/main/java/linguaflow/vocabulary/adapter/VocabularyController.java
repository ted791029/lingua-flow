package linguaflow.vocabulary.adapter;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.lookup.application.ExplanationQuery.DictionaryLookup;
import linguaflow.lookup.application.ExplanationQuery.RecordedLookup;
import linguaflow.lookup.application.ExplanationQuery.Sense;
import linguaflow.lookup.application.Transcriptions;
import linguaflow.vocabulary.application.AddVocabularyEntry;
import linguaflow.vocabulary.application.ChangeStatus;
import linguaflow.vocabulary.application.ChangeTranslation;
import linguaflow.vocabulary.application.DeleteVocabularyEntry;
import linguaflow.vocabulary.application.ListVocabulary;
import linguaflow.vocabulary.application.LookUpVocabularyEntry;
import linguaflow.vocabulary.application.port.VocabularyQuery;
import linguaflow.vocabulary.domain.VocabularyEntry;
import linguaflow.vocabulary.domain.MasteryStatus;
import linguaflow.vocabulary.domain.EntryType;

@RestController
@RequestMapping("/api/vocabulary")
class VocabularyController {

    record NewExample(String original) {
    }

    record AddRequest(String text, String type, String language, String status, NewExample example, String now) {
    }

    /** 新增的項目與這種語言當天加入的個數（VocabularyAdded.yaml）。 */
    record AddedResponse(long id, String text, String type, String language, String status, int addedTodayCount) {

        static AddedResponse of(VocabularyEntry entry, int addedTodayCount) {
            return new AddedResponse(entry.id(), entry.text(), entry.type().value(), entry.language(),
                    entry.status().value(), addedTodayCount);
        }
    }

    record TranslationRequest(String translation) {
    }

    record StatusRequest(String status, NewExample example, Boolean autoTranslated) {
    }

    record EntryResponse(long id, String text, String type, String language, String status) {

        static EntryResponse of(VocabularyEntry entry) {
            return new EntryResponse(entry.id(), entry.text(), entry.type().value(), entry.language(),
                    entry.status().value());
        }
    }

    record ListResponse(List<EntryResponse> items) {
    }

    record PageResponse(List<EntryDetailResponse> items, long total, int page, int pageSize) {
    }

    /** 單字庫項目的辭典解釋與標音（VocabularyEntryLookup.yaml）。 */
    record EntryLookupResponse(String result, String lemma, List<Sense> senses, String translationToSave,
            Transcriptions.Found transcription) {
    }

    private final AddVocabularyEntry addVocabularyEntry;
    private final ChangeTranslation changeTranslation;
    private final ChangeStatus changeStatus;
    private final DeleteVocabularyEntry deleteVocabularyEntry;
    private final LookUpVocabularyEntry lookUpVocabularyEntry;
    private final ListVocabulary listVocabulary;

    VocabularyController(AddVocabularyEntry addVocabularyEntry, ChangeTranslation changeTranslation,
            ChangeStatus changeStatus, DeleteVocabularyEntry deleteVocabularyEntry, LookUpVocabularyEntry lookUpVocabularyEntry, ListVocabulary listVocabulary) {
        this.addVocabularyEntry = addVocabularyEntry;
        this.changeTranslation = changeTranslation;
        this.changeStatus = changeStatus;
        this.deleteVocabularyEntry = deleteVocabularyEntry;
        this.lookUpVocabularyEntry = lookUpVocabularyEntry;
        this.listVocabulary = listVocabulary;
    }

    @PostMapping
    ResponseEntity<Object> add(@RequestBody AddRequest request) {
        if (request.example() == null) {
            throw new IllegalArgumentException("缺少例句");
        }
        var result = addVocabularyEntry.execute(new AddVocabularyEntry.Command(request.text(),
                EntryType.parse(request.type()), request.language(), MasteryStatus.parse(request.status()),
                request.example().original(), RequestTime.parse(request.now())));
        if (result.created()) {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(AddedResponse.of(result.entry(), result.addedTodayCount()));
        }
        return ResponseEntity.ok(EntryResponse.of(result.entry()));
    }

    @GetMapping("/all")
    ListResponse all() {
        return new ListResponse(listVocabulary.all().stream().map(EntryResponse::of).toList());
    }

    @GetMapping
    PageResponse list(
            @RequestParam String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "1") int page) {
        VocabularyQuery.Page result = listVocabulary.page(EntryType.parse(type),
                status == null ? null : MasteryStatus.parse(status), search, page);
        return new PageResponse(result.items().stream().map(EntryDetailResponse::of).toList(), result.total(), page,
                VocabularyQuery.PAGE_SIZE);
    }

    @PutMapping("/{entryId}/translation")
    EntryDetailResponse changeTranslation(@PathVariable long entryId, @RequestBody TranslationRequest request) {
        return EntryDetailResponse.of(changeTranslation.execute(entryId, request.translation()));
    }

    @PutMapping("/{entryId}/status")
    EntryResponse changeStatus(@PathVariable long entryId, @RequestBody StatusRequest request) {
        return EntryResponse.of(changeStatus.execute(entryId, MasteryStatus.parse(request.status()),
                request.example() == null ? null : request.example().original(),
                Boolean.TRUE.equals(request.autoTranslated())));
    }

    @DeleteMapping("/{entryId}")
    ResponseEntity<Void> delete(@PathVariable long entryId) {
        deleteVocabularyEntry.execute(entryId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{entryId}/dictionary")
    EntryLookupResponse dictionary(@PathVariable long entryId, @RequestParam String nativeLanguage) {
        RecordedLookup recorded = lookUpVocabularyEntry.execute(entryId, nativeLanguage);
        DictionaryLookup lookup = recorded.dictionary();
        return new EntryLookupResponse(lookup.result(), lookup.lemma(), lookup.senses(), lookup.translationToSave(),
                recorded.transcription());
    }
}
