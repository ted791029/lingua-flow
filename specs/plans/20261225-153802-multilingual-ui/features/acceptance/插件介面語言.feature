Feature: 插件介面語言

  Rule: 插件必須在重新整理影片頁後換成母語的介面，服務無法連線時必須沿用上次的介面語言

    # 涵蓋：US2、FR-001、FR-003、FR-010、FR-011、NFR-001
    Example: AC-03 看影片時在網站把母語改為日文，重新整理影片頁後服務無法連線，再重新整理一次
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在網站把母語改為 "日文"
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字            |
        | 標題         | LinguaFlow 設定 |
        | 顯示字幕翻譯 | 顯示字幕翻譯    |
        | 快速切換     | 快速切換        |
      When 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |
      When LinguaFlow 服務無法連線
      And 重新整理影片頁
      Then 畫面提示 "LinguaFlow サービスが起動していません"
      When 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "日文"
      And 影片為 "播放中"

  Rule: 從未取得過介面文字時，插件必須以繁體中文提示服務未啟動

    # 涵蓋：US2、FR-011、FR-012
    Example: AC-04 母語是日文、第一次使用插件時服務無法連線，恢復連線後重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "設定完成"
      And 在網站把母語改為 "日文"
      And LinguaFlow 服務無法連線
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      Then 畫面提示 "LinguaFlow 服務未啟動"
      When LinguaFlow 服務恢復連線
      And 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

  Rule: 母語還沒有介面翻譯時，插件必須顯示英文，字幕仍必須翻成母語

    # 涵蓋：US2、FR-001、FR-005、FR-010
    Example: AC-05 把母語改為還沒有介面翻譯的法文後重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在網站把母語改為 "法文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "法文"
      When 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字                       |
        | 標題         | LinguaFlow settings        |
        | 顯示字幕翻譯 | Show subtitle translations |
        | 快速切換     | Quick switch               |
