@module:介面語言
Feature: 網站介面語言

  Rule: 母語有介面翻譯時，介面語言必須是母語

    Example: 母語是繁體中文時取得介面文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 取得介面文字
      Then 介面語言為 "繁體中文"
      And 側邊選單的介面文字依序為 "首頁、單字庫、複習、設定"

    Example: 把母語改為日文後取得介面文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站把母語改為 "日文"
      When 取得介面文字
      Then 介面語言為 "日文"
      And 側邊選單的介面文字依序為 "ホーム、単語帳、復習、設定"
      And 插件設定的介面文字如下：
        | 項目         | 文字              |
        | 標題         | LinguaFlow の設定 |
        | 顯示字幕翻譯 | 字幕の翻訳を表示  |
        | 快速切換     | クイック切り替え  |

  Rule: 母語沒有介面翻譯時，介面語言必須是英文

    Example: 把母語改為還沒有介面翻譯的法文後取得介面文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站把母語改為 "法文"
      When 取得介面文字
      Then 介面語言為 "英文"
      And 側邊選單的介面文字依序為 "Home、Vocabulary、Review、Settings"
      And 插件設定的介面文字如下：
        | 項目         | 文字                       |
        | 標題         | LinguaFlow settings        |
        | 顯示字幕翻譯 | Show subtitle translations |
        | 快速切換     | Quick switch               |

  Rule: 尚未設定母語時，介面語言必須是繁體中文

    Example: 尚未設定母語時取得介面文字
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 取得介面文字
      Then 介面語言為 "繁體中文"
      And 側邊選單的介面文字依序為 "首頁、單字庫、複習、設定"

  Rule: 更改母語被拒絕時，介面語言不能改變

    Example: 母語是日文時把母語改為當前學習語言英文，再取得介面文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站把母語改為 "日文"
      And 在網站把母語改為 "英文"
      When 取得介面文字
      Then 介面語言為 "日文"
      And 側邊選單的介面文字依序為 "ホーム、単語帳、復習、設定"

  Rule: 內建語言的介面翻譯必須沒有缺少的文字

    Scenario Outline: 把母語改為<母語>後取得<介面語言>的介面文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站把母語改為 "<母語>"
      When 取得介面文字
      Then 全部的介面文字都有 "<介面語言>" 的翻譯

      # 預設值：當前學習語言是英文，母語不能選英文；法文沒有介面翻譯，介面語言是英文
      Examples:
        | 母語     | 介面語言 |
        | 繁體中文 | 繁體中文 |
        | 簡體中文 | 簡體中文 |
        | 法文     | 英文     |
        | 日文     | 日文     |
        | 韓文     | 韓文     |
