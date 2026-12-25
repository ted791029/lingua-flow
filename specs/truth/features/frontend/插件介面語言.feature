@module:介面語言
Feature: 插件介面語言

  Rule: 重新整理影片頁之前，插件必須維持原本的介面語言

    Example: 看影片時把母語從繁體中文改為日文後開啟插件的設定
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

  Rule: 重新整理影片頁、換影片或重新打開插件開關後，插件必須換成母語的介面

    Example: 看影片時把母語改為日文後重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "日文"
      And 開啟插件的設定
      When 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

    Example: 看影片時把母語改為日文後換到影片 Harbor Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "日文"
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      When 開啟影片 "Harbor Walk"
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

    Example: 看影片時把母語改為日文後關閉再打開插件開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "日文"
      And 關閉插件開關
      When 打開插件開關
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

    Example: 母語是日文、第一次使用插件時服務無法連線，恢復連線後重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "設定完成"
      And 插件從未取得過介面文字
      And 在網站把母語改為 "日文"
      And LinguaFlow 服務無法連線
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When LinguaFlow 服務恢復連線
      And 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

  Rule: 服務無法連線時，插件必須以上次取得的介面語言顯示

    Example: 插件的介面換成日文後服務無法連線，再重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "日文"
      And 開啟插件的設定
      And 重新整理影片頁
      And 開啟插件的設定
      When LinguaFlow 服務無法連線
      And 重新整理影片頁
      Then 畫面提示 "LinguaFlow サービスが起動していません"

  Rule: 服務無法連線時，插件字幕必須照常翻成母語

    Example: 母語是日文且服務無法連線時，重新整理影片頁後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "日文"
      And 開啟插件的設定
      And 重新整理影片頁
      And 開啟插件的設定
      And LinguaFlow 服務無法連線
      And 重新整理影片頁
      When 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "日文"
      And 影片為 "播放中"

  Rule: 從未取得過介面文字時，插件必須以繁體中文顯示

    Example: 母語是日文、第一次使用插件時服務無法連線，開啟影片並打開插件開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 是英文原音，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "設定完成"
      And 插件從未取得過介面文字
      And 在網站把母語改為 "日文"
      And LinguaFlow 服務無法連線
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      Then 畫面提示 "LinguaFlow 服務未啟動"

  Rule: 母語沒有介面翻譯時，插件字幕仍必須翻成母語

    Example: 把母語改為還沒有介面翻譯的法文，重新整理影片頁後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在網站把母語改為 "法文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "法文"

  Rule: 母語沒有介面翻譯時，插件必須以英文顯示

    Example: 把母語改為還沒有介面翻譯的法文，重新整理影片頁後開啟插件的設定
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "法文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      When 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字                       |
        | 標題         | LinguaFlow settings        |
        | 顯示字幕翻譯 | Show subtitle translations |
        | 快速切換     | Quick switch               |

  Rule: 介面文字無法取得時，插件字幕必須照常顯示原文與翻譯

    Example: 只有介面文字無法取得時重新整理影片頁並播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 只有介面文字無法取得
      When 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |
      And 影片為 "播放中"

  Rule: 介面文字很慢才取得時，插件字幕不能延後顯示

    Example: 介面文字要 2 秒才回覆時重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 介面文字要 2 秒才回覆
      # 預設值：重新整理後影片從頭播放，一開始就是 "I ate an apple this morning."，翻譯是「我今天早上吃了一顆蘋果。」
      When 重新整理影片頁
      Then 插件字幕在介面文字取得之前就顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

  Rule: 插件設定的文字在每種內建語言都必須完整顯示

    Example: 母語是繁體中文時開啟插件的設定
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 開啟插件的設定
      Then 插件設定的文字以 "繁體中文" 完整顯示

    Scenario Outline: 把母語改為<母語>後重新整理影片頁並開啟插件的設定
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：法文沒有介面翻譯，介面是英文
      And 在網站把母語改為 "<母語>"
      When 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定的文字以 "<介面語言>" 完整顯示

      Examples:
        | 母語     | 介面語言 |
        | 簡體中文 | 簡體中文 |
        | 法文     | 英文     |
        | 日文     | 日文     |
        | 韓文     | 韓文     |
