@module:發音
Feature: 選擇語音

  Background:
    # 預設值：有一筆語音選擇：英文已選擇語音 "Hazel"
    Given 系統處於 "已有一筆語音選擇"

  Rule: 每種學習語言只能有一個選擇的語音

    Example: 英文已選擇 Hazel 時再寫入 Zira
      When 再寫入 "英文" 的語音選擇 "Zira"
      Then 資料庫拒絕這次寫入，因為 "這種語言已有選擇的語音"
