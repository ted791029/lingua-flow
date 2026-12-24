package linguaflow.shadowing.adapter;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import linguaflow.shadowing.application.GetShadowingSummary;
import linguaflow.shadowing.application.GetShadowingSummary.ShadowingSummary;
import linguaflow.shadowing.application.SubmitShadowingRecords;
import linguaflow.shadowing.application.SubmitShadowingRecords.Submission;

@RestController
@RequestMapping("/api/shadowing")
class ShadowingController {

    record SummaryResponse(String from, String to, String language, long count, long totalCount) {
    }

    record RecordRequest(UUID id, String language, String localDate) {
    }

    record SubmitRequest(List<RecordRequest> records) {
    }

    record ReceiptResponse(UUID id, boolean accepted) {
    }

    record ReceiptsResponse(List<ReceiptResponse> receipts) {
    }

    private final GetShadowingSummary getShadowingSummary;
    private final SubmitShadowingRecords submitShadowingRecords;

    ShadowingController(GetShadowingSummary getShadowingSummary, SubmitShadowingRecords submitShadowingRecords) {
        this.getShadowingSummary = getShadowingSummary;
        this.submitShadowingRecords = submitShadowingRecords;
    }

    @PostMapping("/records")
    ReceiptsResponse submit(@RequestBody SubmitRequest request) {
        List<Submission> submissions = request.records() == null
                ? null
                : request.records().stream()
                        .map(record -> record == null
                                ? null
                                : new Submission(record.id(), record.language(), record.localDate()))
                        .toList();
        return new ReceiptsResponse(submitShadowingRecords.execute(submissions).stream()
                .map(receipt -> new ReceiptResponse(receipt.id(), receipt.accepted()))
                .toList());
    }

    @GetMapping
    SummaryResponse get(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        ShadowingSummary result = getShadowingSummary.execute(from, to);
        return new SummaryResponse(result.from().toString(), result.to().toString(), result.language(),
                result.count(), result.totalCount());
    }
}
