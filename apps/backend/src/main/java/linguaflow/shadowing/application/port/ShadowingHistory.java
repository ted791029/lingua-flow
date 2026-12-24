package linguaflow.shadowing.application.port;

import java.time.LocalDate;

/** 跟讀句數的唯讀查詢：依語言與起訖當地日期（含首尾）即時計數。 */
public interface ShadowingHistory {

    /** 一種語言全部紀錄的句數（不限日期）。 */
    long totalCount(String language);

    long countIn(String language, LocalDate from, LocalDate to);
}
