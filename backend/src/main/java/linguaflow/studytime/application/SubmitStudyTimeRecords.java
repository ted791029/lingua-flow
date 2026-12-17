package linguaflow.studytime.application;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.shared.domain.LanguageCode;
import linguaflow.studytime.domain.StudyTimeRecord;
import linguaflow.studytime.domain.StudyTimeRecordRepository;

/** 收下一批學習時間紀錄：已收下的識別碼重送時不重複計入，內容不合格的紀錄回覆沒有收下。 */
@Service
public class SubmitStudyTimeRecords {

    private static final int MAX_RECORDS = 100;

    /** 送來的一筆紀錄；欄位可能缺漏或不合格。 */
    public record Submission(UUID id, String language, LocalDate localDate, Instant startedAt, Long durationMs) {
    }

    /** 一筆紀錄的結果。 */
    public record Receipt(UUID id, boolean accepted) {
    }

    private final StudyTimeRecordRepository records;

    public SubmitStudyTimeRecords(StudyTimeRecordRepository records) {
        this.records = records;
    }

    /** @throws IllegalArgumentException 沒有紀錄、超過 100 筆，或有紀錄沒有識別碼 */
    @Transactional
    public List<Receipt> execute(List<Submission> submissions) {
        if (submissions == null || submissions.isEmpty() || submissions.size() > MAX_RECORDS) {
            throw new IllegalArgumentException("一次送出 1 到 " + MAX_RECORDS + " 筆紀錄");
        }
        List<Receipt> receipts = new ArrayList<>();
        for (Submission submission : submissions) {
            if (submission == null || submission.id() == null) {
                throw new IllegalArgumentException("紀錄必須有識別碼");
            }
            receipts.add(new Receipt(submission.id(), accept(submission)));
        }
        return receipts;
    }

    private boolean accept(Submission submission) {
        StudyTimeRecord record;
        try {
            record = new StudyTimeRecord(submission.id(), LanguageCode.of(submission.language()), submission.localDate(),
                    submission.startedAt(), submission.durationMs() == null ? 0 : submission.durationMs());
        } catch (IllegalArgumentException e) {
            return false;
        }
        records.saveIfAbsent(record);
        return true;
    }
}
