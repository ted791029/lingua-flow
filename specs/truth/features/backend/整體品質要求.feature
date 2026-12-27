@module:服務
Feature: 整體品質要求

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 其他裝置不能存取 LinguaFlow 服務

    Scenario Outline: 其他裝置連線讀取<資料>
      When 從其他裝置連線讀取 "<資料>"
      Then 系統拒絕這次操作，因為 "只能從這台電腦使用"

      Examples:
        | 資料     |
        | 設定     |
        | 單字庫   |
        | 學習時間 |
        | 詞彙量   |
        | 跟讀句數 |
        | 介面文字 |
        | 複習進度 |
