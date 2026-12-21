package linguaflow.studytime.adapter;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.studytime.application.GetStudyTime;
import linguaflow.studytime.application.GetStudyTime.StudyTime;
import linguaflow.studytime.application.SubmitStudyTimeRecords;
import linguaflow.studytime.application.SubmitStudyTimeRecords.Submission;

@RestController
@RequestMapping("/api/study-time")
class StudyTimeController {

    record StudyTimeResponse(String from, String to, String language, boolean hasRecords, long durationMs,
            long totalDurationMs) {
    }

    record RecordRequest(UUID id, String language, LocalDate localDate, OffsetDateTime startedAt, Long durationMs) {
    }

    record SubmitRequest(List<RecordRequest> records) {
    }

    record ReceiptResponse(UUID id, boolean accepted) {
    }

    record ReceiptsResponse(List<ReceiptResponse> receipts) {
    }

    private final GetStudyTime getStudyTime;
    private final SubmitStudyTimeRecords submitStudyTimeRecords;

    StudyTimeController(GetStudyTime getStudyTime, SubmitStudyTimeRecords submitStudyTimeRecords) {
        this.getStudyTime = getStudyTime;
        this.submitStudyTimeRecords = submitStudyTimeRecords;
    }

    @PostMapping("/records")
    ReceiptsResponse submit(@RequestBody SubmitRequest request) {
        List<Submission> submissions = request.records() == null
                ? null
                : request.records().stream()
                        .map(record -> record == null
                                ? null
                                : new Submission(record.id(), record.language(), record.localDate(),
                                        record.startedAt() == null ? null : record.startedAt().toInstant(),
                                        record.durationMs()))
                        .toList();
        return new ReceiptsResponse(submitStudyTimeRecords.execute(submissions).stream()
                .map(receipt -> new ReceiptResponse(receipt.id(), receipt.accepted()))
                .toList());
    }

    @GetMapping
    StudyTimeResponse get(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        StudyTime result = getStudyTime.execute(from, to);
        return new StudyTimeResponse(result.from().toString(), result.to().toString(), result.language(),
                result.summary().hasRecords(), result.summary().durationMs(), result.totalDurationMs());
    }
}
