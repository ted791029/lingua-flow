package linguaflow.shadowing.application;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import linguaflow.shadowing.domain.ShadowingRecord;
import linguaflow.shadowing.domain.ShadowingRecordRepository;
import linguaflow.shared.domain.Language;

/** 收下一批跟讀紀錄：已收下的識別碼重送時不重複計入，內容不合格的紀錄回覆沒有收下。 */
@Service
public class SubmitShadowingRecords {

    private static final int MAX_RECORDS = 100;

    /** 送來的一筆紀錄；欄位可能缺漏或不合格。 */
    public record Submission(UUID id, String language, String localDate) {
    }

    /** 一筆紀錄的結果。 */
    public record Receipt(UUID id, boolean accepted) {
    }

    private final ShadowingRecordRepository records;

    public SubmitShadowingRecords(ShadowingRecordRepository records) {
        this.records = records;
    }

    /** @throws IllegalArgumentException 沒有紀錄、超過 100 筆，或有紀錄沒有識別碼 */
    @Transactional
    public List<Receipt> execute(List<Submission> submissions) {
        if (submissions == null || submissions.isEmpty() || submissions.size() > MAX_RECORDS) {
            throw new IllegalArgumentException("一次送出 1 到 " + MAX_RECORDS + " 筆紀錄");
        }
        for (Submission submission : submissions) {
            if (submission == null || submission.id() == null) {
                throw new IllegalArgumentException("紀錄必須有識別碼");
            }
        }
        List<Receipt> receipts = new ArrayList<>();
        for (Submission submission : submissions) {
            receipts.add(new Receipt(submission.id(), accept(submission)));
        }
        return receipts;
    }

    private boolean accept(Submission submission) {
        if (submission.language() == null || submission.localDate() == null) {
            return false;
        }
        ShadowingRecord record;
        try {
            record = new ShadowingRecord(submission.id(), Language.of(submission.language()),
                    LocalDate.parse(submission.localDate()));
        } catch (IllegalArgumentException | DateTimeParseException e) {
            return false;
        }
        records.saveIfAbsent(record);
        return true;
    }
}
