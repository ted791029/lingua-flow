Feature: 雙語字幕

  Background:
    # 預設值：母語是繁體中文，學習語言是英文與日文，單字庫與學習紀錄都是空的，插件開關從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 開關開啟時必須以原文與母語翻譯取代 YouTube 原本的字幕

    # 涵蓋：US1、FR-002、FR-003、FR-005、FR-007
    Example: AC-01 第一次使用時依序打開開關、把字幕切換為日文、關閉開關
      When 開啟影片 "Morning Talk"
      Then 插件開關為 "關閉"
      And 畫面只顯示 YouTube 原本的字幕
      When 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |
      And 畫面不顯示 YouTube 原本的字幕
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      Then 插件字幕顯示下列內容：
        | 原文                   | 翻譯           |
        | 映画を見に行きました。 | 我去看電影了。 |
      When 關閉插件開關
      Then 畫面只顯示 YouTube 原本的字幕

  Rule: 開關狀態必須保留，母語必須能隨時更改

    # 涵蓋：US1、FR-001、FR-004、FR-058
    Example: AC-02 打開開關後重新開啟瀏覽器，再把母語改為韓文
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      Then 插件開關為 "開啟"
      When 在網站把母語改為 "韓文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "韓文"

  Rule: 沒有字幕可讀取時必須提示原因且不能影響播放

    # 涵蓋：US1、FR-008
    Example: AC-03 開關開啟時關閉再打開 YouTube 字幕，接著換到沒有字幕內容的影片
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      When 關閉 YouTube 字幕
      Then 畫面提示 "請開啟 YouTube 字幕"
      And 影片為 "播放中"
      When 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 畫面提示 "這部影片目前沒有字幕內容"
      And 影片為 "播放中"
