@module:設定
Feature: 設定

  Rule: 尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋

    Example: 尚未選擇學習語言時點選 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 尚未選擇學習語言時，解釋面板必須說明不能加入的原因

    Example: 尚未選擇學習語言時點選 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能加入單字庫，並說明 "請先到網站選擇學習語言"

  Rule: 尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作

    Example: 尚未選擇學習語言時點選 apple 後關閉解釋面板並開啟單字庫
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 關閉解釋面板
      And 開啟網站的單字庫
      Then 單字庫顯示 "請先選擇學習語言" 與前往設定的操作

  Rule: 尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作

    Example: 尚未選擇學習語言時看過單字庫後打開首頁
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      When 打開網站
      Then 首頁的學習時間與詞彙量都顯示 "請先選擇學習語言" 與前往設定的操作

    Example: 尚未選擇學習語言時打開網站中不存在的網址後從首頁的提示前往設定
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 打開網站中不存在的網址
      When 從 "請先選擇學習語言" 的提示前往設定
      Then 網站顯示 "設定"

  Rule: 學習語言不能與母語相同

    Example: 尚未選擇學習語言時從首頁的提示前往設定並選擇中文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      And 打開網站
      When 從 "請先選擇學習語言" 的提示前往設定
      And 在網站選擇當前學習語言 "中文"
      Then 設定頁顯示 "學習語言不能與母語相同"
      And 設定頁仍未選擇當前學習語言

    Example: 英文是學習語言時把母語改為英文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 在網站把母語改為 "英文"
      Then 設定頁顯示 "學習語言不能與母語相同"

  Rule: 選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字

    Example: 選擇中文被拒絕後選擇英文，重新整理影片頁並以記憶中加入 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      And 打開網站
      And 從 "請先選擇學習語言" 的提示前往設定
      And 在網站選擇當前學習語言 "中文"
      When 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 選擇當前學習語言後，不能改回沒有學習語言

    Example: 尚未選擇學習語言時在網站選擇英文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 在網站選擇當前學習語言 "英文"
      Then 設定頁不能把當前學習語言改回沒有學習語言

  Rule: 尚未選擇學習語言時，播放不能計入學習時間

    Example: 尚未選擇學習語言時播放 Morning Talk 10 分鐘後在網站選擇英文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      # 預設值：影片 "Morning Talk" 是英文原音
      When 影片播放 10 分鐘
      And 在網站選擇當前學習語言 "英文"
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "0 分鐘"

  Rule: 切換當前學習語言後，單字庫必須只列出新的學習語言的單字

    Example: 把當前學習語言切換為日文後開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |

  Rule: 切換當前學習語言後，其他語言的單字在插件字幕上不能標色

    Example: 切換為日文並開啟單字庫後開啟英文影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字

    Example: 切換為日文並在英文影片點選 apple 後，把當前學習語言切換回英文並重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 關閉解釋面板
      And 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
      And 解釋面板提示 "請到網站設定母語"

  Rule: 尚未設定母語時不能查詢解釋

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板沒有辭典解釋

  Rule: 尚未設定母語時不能請 AI 解釋

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能請 AI 解釋
