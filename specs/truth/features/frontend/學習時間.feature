@module:學習時間
Feature: 學習時間

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 符合計時條件的播放時間必須依字幕語言計入

    Example: 英文原音的影片看英文字幕 10 分鐘、滑鼠停在字幕上 2 分鐘、切換日文字幕看 5 分鐘，把當前學習語言切換為日文後看日文原音影片的日文字幕 5 分鐘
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
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "5 分鐘"

  Rule: 以快速切換重聽的播放時間必須計入學習時間

    Example: 整部只有一句話的影片看 5 分鐘後，重播那一句，再繼續播放 3 分鐘
      # 預設值：影片 "Morning Greeting" 是英文原音，長度 6 分鐘，YouTube 字幕已打開並選擇英文；整部只有一句 "Good morning, everyone."，在影片一開始就說，之後到結束都沒有字幕；第 5 分鐘時的本句是剛說完的這一句，重播它之後的 3 分鐘都是已經播過的內容
      Given 開啟影片 "Morning Greeting"
      And 打開插件開關
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      When 影片播放 5 分鐘
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 影片播放 3 分鐘
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "8 分鐘"

  Rule: 切換回原本的學習語言後，必須顯示該語言保留的學習時間

    Example: 看完英文與日文影片並把當前學習語言切換為日文後，再切換回英文
      # 預設值：影片 "Morning Talk" 是英文原音
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放 10 分鐘
      And 滑鼠停在插件字幕上 2 分鐘
      And 滑鼠移開插件字幕
      And 把 YouTube 字幕切換為 "日文"
      And 影片播放 5 分鐘
      And 在網站選擇當前學習語言 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文
      And 開啟影片 "Tokyo Walk"
      And 影片播放 5 分鐘
      And 打開網站
      When 在網站選擇當前學習語言 "英文"
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "10 分鐘"

  Rule: 切換統計期間時，必須顯示該期間的學習時間

    Example: 看完英文與日文影片並切換回英文後，把統計期間切換為每週
      # 預設值：影片 "Morning Talk" 是英文原音
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放 10 分鐘
      And 滑鼠停在插件字幕上 2 分鐘
      And 滑鼠移開插件字幕
      And 把 YouTube 字幕切換為 "日文"
      And 影片播放 5 分鐘
      And 在網站選擇當前學習語言 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文
      And 開啟影片 "Tokyo Walk"
      And 影片播放 5 分鐘
      And 打開網站
      And 在網站選擇當前學習語言 "英文"
      And 打開網站
      When 把統計期間切換為 "每週"
      Then 首頁的 "每週" 顯示本週的學習時間 "10 分鐘"

  Rule: 不符合計時條件的播放不能計入學習時間

    Example: 開關關閉、自動翻譯的字幕與非學習語言的字幕各播放 5 分鐘
      Given 開啟影片 "Morning Talk"
      When 影片播放 5 分鐘
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 打開插件開關
      And 影片播放 5 分鐘
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，法文不是學習語言
      And 開啟影片 "Bonjour Paris"
      And 影片播放 5 分鐘
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "0 分鐘"

  Rule: 沒有學習紀錄的期間，首頁必須說明沒有紀錄

    Example: 開關關閉、自動翻譯的字幕與非學習語言的字幕各播放 5 分鐘
      Given 開啟影片 "Morning Talk"
      When 影片播放 5 分鐘
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 打開插件開關
      And 影片播放 5 分鐘
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，法文不是學習語言
      And 開啟影片 "Bonjour Paris"
      And 影片播放 5 分鐘
      And 打開網站
      Then 首頁顯示 "這段期間沒有學習紀錄"

    Example: 今天看英文原音影片 70 分鐘後查看前一天
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放 70 分鐘
      And 打開網站
      When 查看前一個期間
      Then 首頁顯示 "這段期間沒有學習紀錄"

  Rule: 服務無法連線時，打開開關必須提示服務未啟動

    Example: LinguaFlow 服務無法連線時開啟影片 Morning Talk 並打開開關
      # 預設值：影片 "Morning Talk" 是英文原音
      Given LinguaFlow 服務無法連線
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      Then 畫面提示 "LinguaFlow 服務未啟動"

  Rule: 服務恢復連線後，重新打開插件開關必須就能使用

    Example: LinguaFlow 服務無法連線時打開開關，恢復連線後關閉再打開開關並點選 apple
      Given LinguaFlow 服務無法連線
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When LinguaFlow 服務恢復連線
      And 關閉插件開關
      And 打開插件開關
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 服務無法連線時的學習時間必須在恢復後補記

    Example: LinguaFlow 服務無法連線時看英文字幕 10 分鐘，之後恢復連線
      # 預設值：影片 "Morning Talk" 是英文原音
      Given LinguaFlow 服務無法連線
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 影片播放 10 分鐘
      And 使用者暫停影片
      And LinguaFlow 服務恢復連線
      And 等待 1 分鐘
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "10 分鐘"

  Rule: 總學習時數必須加總當前學習語言的所有學習紀錄

    Example: 看英文原音影片 70 分鐘後打開網站
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      When 影片播放 70 分鐘
      And 打開網站
      Then 首頁的總學習時數為 "1 小時 10 分鐘"
      And 首頁的 "每天" 顯示今天的學習時間 "70 分鐘"

  Rule: 總學習時數不能隨查看的期間改變

    Example: 今天看英文原音影片 70 分鐘後查看前一天
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放 70 分鐘
      And 打開網站
      When 查看前一個期間
      Then 首頁的總學習時數為 "1 小時 10 分鐘"

    Example: 8 天前與今天都有英文紀錄時把統計期間切換為每週
      Given 已有下列學習時間紀錄：
        | 語言 | 日期   | 時間    |
        | 英文 | 8 天前 | 60 分鐘 |
        | 英文 | 今天   | 10 分鐘 |
      And 打開網站
      When 把統計期間切換為 "每週"
      Then 首頁的總學習時數為 "1 小時 10 分鐘"

  Rule: 總學習時數必須只計入當前學習語言

    Example: 看英文原音影片 70 分鐘後把當前學習語言切換為日文
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放 70 分鐘
      And 打開網站
      And 查看前一個期間
      When 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "首頁"
      Then 首頁的總學習時數為 "0 分鐘"

  Rule: 總學習時數必須以小時與分鐘顯示

    Scenario Outline: 今天有英文紀錄 <紀錄的時間> 時打開網站
      Given 已有下列學習時間紀錄：
        | 語言 | 日期 | 時間         |
        | 英文 | 今天 | <紀錄的時間> |
      When 打開網站
      Then 首頁的總學習時數為 "<總學習時數>"

      Examples:
        | 紀錄的時間 | 總學習時數 |
        | 120 分鐘   | 2 小時     |
        | 35 分鐘    | 35 分鐘    |

    Example: 沒有任何學習紀錄時打開網站
      When 打開網站
      Then 首頁的總學習時數為 "0 分鐘"

  Rule: 總學習時數必須先加總再四捨五入到分鐘

    Example: 昨天與今天各有英文紀錄 40 秒時打開網站
      Given 已有下列學習時間紀錄：
        | 語言 | 日期 | 時間  |
        | 英文 | 昨天 | 40 秒 |
        | 英文 | 今天 | 40 秒 |
      When 打開網站
      Then 首頁的總學習時數為 "1 分鐘"
