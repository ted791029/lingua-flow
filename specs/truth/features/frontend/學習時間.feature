@module:學習時間
Feature: 學習時間

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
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
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間   |
        | 日文 | 5 分鐘 |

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
      And 開啟網站的統計頁
      When 在網站選擇當前學習語言 "英文"
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |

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
      And 開啟網站的統計頁
      And 在網站選擇當前學習語言 "英文"
      And 開啟網站的統計頁
      When 把統計期間切換為 "每週"
      Then 統計頁的 "每週" 顯示本週的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |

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
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間   |
        | 英文 | 0 分鐘 |

  Rule: 沒有學習紀錄的期間，統計頁必須說明沒有紀錄

    Example: 開關關閉、自動翻譯的字幕與非學習語言的字幕各播放 5 分鐘
      Given 開啟影片 "Morning Talk"
      When 影片播放 5 分鐘
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 打開插件開關
      And 影片播放 5 分鐘
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，法文不是學習語言
      And 開啟影片 "Bonjour Paris"
      And 影片播放 5 分鐘
      And 開啟網站的統計頁
      Then 統計頁顯示 "這段期間沒有學習紀錄"

  Rule: 服務無法連線時，打開開關必須提示服務未啟動

    Example: LinguaFlow 服務無法連線時開啟影片 Morning Talk 並打開開關
      # 預設值：影片 "Morning Talk" 是英文原音
      Given LinguaFlow 服務無法連線
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      Then 畫面提示 "LinguaFlow 服務未啟動"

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
      And 開啟網站的統計頁
      Then 統計頁的 "每天" 顯示今天的學習時間：
        | 項目 | 時間    |
        | 英文 | 10 分鐘 |
