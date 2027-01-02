@module:設定
Feature: 設定

  Rule: 尚未選擇學習語言時，查詢辭典必須照常回傳辭典解釋

    Example: 尚未選擇學習語言時在英文句子點選單字 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典解釋為 "蘋果"

  Rule: 尚未選擇學習語言時，單字庫必須沒有任何項目

    Example: 尚未選擇學習語言時查看單字庫
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 查看單字庫
      Then 單字庫回覆尚未選擇學習語言

  Rule: 尚未選擇學習語言時，學習時間必須回覆沒有當前學習語言

    Example: 尚未選擇學習語言時查看每天的學習時間
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 查看 "每天" 的學習時間
      Then 學習時間回覆尚未選擇學習語言

  Rule: 尚未選擇學習語言時，跟讀句數必須回覆沒有當前學習語言

    Example: 尚未選擇學習語言時查看每天的跟讀句數
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 查看 "每天" 的跟讀句數
      Then 跟讀句數回覆尚未選擇學習語言

  Rule: 尚未選擇學習語言時，詞彙量必須回覆沒有當前學習語言

    Example: 尚未選擇學習語言時查看詞彙量
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 查看詞彙量
      Then 詞彙量回覆尚未選擇學習語言

  Rule: 學習語言不能與母語相同

    Example: 母語是繁體中文且尚未選擇學習語言時選擇當前學習語言中文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 在網站選擇當前學習語言 "中文"
      Then 系統拒絕這次操作，因為 "學習語言不能與母語相同"

    Example: 當前學習語言是英文時把母語改為英文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 在網站把母語改為 "英文"
      Then 系統拒絕這次操作，因為 "學習語言不能與母語相同"

  Rule: 選擇當前學習語言後，必須能加入該語言的單字

    Example: 選擇中文被拒絕後選擇英文，再以記憶中加入 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 在網站選擇當前學習語言 "中文"
      And 在網站選擇當前學習語言 "英文"
      When 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      Then 插件取得的單字庫有下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 選擇當前學習語言後，不能改回沒有學習語言

    Example: 當前學習語言是英文時改回沒有學習語言
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 在網站把當前學習語言改回沒有學習語言
      Then 系統拒絕這次操作，因為 "不能改回沒有學習語言"

  Rule: 切換當前學習語言後，單字庫必須只列出新的學習語言的單字

    Example: 把當前學習語言切換為日文後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      When 查看單字庫
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |

  Rule: 切換當前學習語言後，插件取得的單字庫必須只有新的學習語言的單字

    Example: 把當前學習語言切換為日文後插件重新取得單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      When 插件重新取得設定與單字庫
      Then 插件取得的單字庫沒有 "apple"

  Rule: 切換回原本的學習語言後，插件取得的單字庫必須恢復該語言保留的單字

    Example: 把當前學習語言切換為日文再切換回英文後插件重新取得單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 在網站選擇當前學習語言 "英文"
      When 插件重新取得設定與單字庫
      Then 插件取得的單字庫有下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 尚未設定母語時，插件取得的設定必須沒有母語

    Example: 尚未設定母語時插件重新取得設定
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 插件重新取得設定與單字庫
      Then 插件取得的母語尚未設定

  Rule: 尚未設定母語時，標音必須照常提供

    Example: 尚未設定母語時取得英文 apple 的標音
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 取得 "英文" "apple" 的標音
      Then 標音為 "ˋæpḷ"
