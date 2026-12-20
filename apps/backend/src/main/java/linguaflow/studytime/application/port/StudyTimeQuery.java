package linguaflow.studytime.application.port;

import java.time.LocalDate;

/** 學習時間的唯讀查詢：依語言與起訖當地日期（含首尾）統計。 */
public interface StudyTimeQuery {

    /** 期間內有沒有紀錄與加總的長度（毫秒，未四捨五入）。 */
    record Summary(boolean hasRecords, long durationMs) {
    }

    Summary summarize(String language, LocalDate from, LocalDate to);

    /** 一種語言全部紀錄的加總長度（毫秒，未四捨五入，不限日期）。 */
    long total(String language);
}
