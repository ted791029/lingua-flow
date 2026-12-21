Feature: 學習時間

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 符合計時條件的播放時間必須依語言計入統計

    # 涵蓋：US6、FR-038、FR-047、FR-048、FR-050、FR-053
    Example: AC-16 英文原音的影片看英文字幕 10 分鐘、滑鼠停在字幕上 2 分鐘、切換日文字幕看 5 分鐘，把當前學習語言切換為日文後看日文原音影片的日文字幕 5 分鐘
      # 預設值：影片 "Morning Talk" 是英文原音
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      When 影片播放 10 分鐘
      And 滑鼠停在插件字幕上 2 分鐘
      And 滑鼠移開插件字幕
      And 把 YouTube 字幕切換為 "日文"
      And 影片播放 5 分鐘
      And 在網站選擇當前學習語言 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文
      And 開啟影片 "Tokyo Walk"
      And 影片播放 5 分鐘
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間   |
        | 日文 | 5 分鐘 |
      When 在網站選擇當前學習語言 "英文"
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |
      When 把統計期間切換為 "每週"
      Then 統計頁的 "每週" 顯示本週的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |

  Rule: 不符合計時條件的播放不能計入時間

    # 涵蓋：US6、FR-047、FR-053
    Example: AC-17 開關關閉、自動翻譯的字幕與非學習語言的字幕各播放 5 分鐘
      Given 開啟影片 "Morning Talk"
      When 影片播放 5 分鐘
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 打開插件開關
      And 影片播放 5 分鐘
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，法文不是學習語言
      And 開啟影片 "Bonjour Paris"
      And 影片播放 5 分鐘
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間   |
        | 英文 | 0 分鐘 |
      And 統計頁顯示 "這段期間沒有學習紀錄"

  Rule: LinguaFlow 服務無法連線時的時間必須在恢復後補記

    # 涵蓋：US6、FR-051、FR-060、NFR-017
    Example: AC-18 LinguaFlow 服務無法連線時看英文字幕 10 分鐘，之後恢復連線
      # 預設值：影片 "Morning Talk" 是英文原音
      Given LinguaFlow 服務無法連線
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      Then 畫面提示 "LinguaFlow 服務未啟動"
      When 影片播放 10 分鐘
      And 使用者暫停影片
      And LinguaFlow 服務恢復連線
      And 等待 1 分鐘
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |
