@module:單字庫
Feature: 加入單字庫

  Background:
    # 預設值：單字庫沒有任何單字、片語或例句
    Given 系統處於 "單字庫是空的"

  Rule: 同一學習語言中文字相同（不分大小寫）的單字只能有一筆

    Example: 已有英文單字 apple 時再寫入英文單字 Apple
      Given 已寫入 "英文" 單字庫項目 "apple"
      # 預設值：Apple 與 apple 轉成小寫後的比對文字相同
      When 再寫入 "英文" 單字庫項目 "Apple"
      Then 資料庫拒絕這次寫入，因為 "同一語言已有這個單字"

  Rule: 原文完全相同的例句不能重複儲存

    Example: 英文單字 apple 已有例句 I ate an apple. 時再寫入同一句例句
      Given 已寫入 "英文" 單字庫項目 "apple"
      And 已寫入單字庫項目 "apple" 的例句 "I ate an apple."
      When 再寫入單字庫項目 "apple" 的例句 "I ate an apple."
      Then 資料庫拒絕這次寫入，因為 "這句例句已存在"
