Feature: 網站介面語言

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 儲存母語後網站必須立即全部換成那個語言，存進單字庫的內容不能改變

    # 涵蓋：US1、FR-001、FR-003、FR-005、FR-006、FR-008
    Example: AC-01 把母語從繁體中文改為日文並查看單字庫，再到設定把母語改為學習語言英文
      When 打開網站
      Then 側邊選單依序顯示 "首頁、單字庫、設定"
      When 在網站把母語改為 "日文"
      Then 側邊選單依序顯示 "ホーム、単語帳、設定"
      And 設定頁說明 "母語を日本語に変更しました。動画ページを再読み込みすると反映されます。"
      When 點選側邊選單的 "単語帳"
      Then 網站顯示 "単語帳"
      And 單字庫以下列文字顯示項目：
        | 原文  | 翻譯 | 狀態的文字 |
        | apple | 蘋果 | 暗記中     |
        | home  | 家   | 習得済み   |
      When 在網站把母語改為 "英文"
      Then 設定頁顯示 "学習言語と母語を同じにすることはできません"
      And 側邊選單依序顯示 "ホーム、単語帳、設定"
      And 母語的選單以下列名稱顯示語言：
        | 語言     | 名稱     |
        | 繁體中文 | 繁體中文 |
        | 簡體中文 | 简体中文 |
        | 英文     | English  |
        | 日文     | 日本語   |
        | 韓文     | 한국어   |

  Rule: 母語還沒有介面翻譯時網站必須顯示英文並說明原因

    # 涵蓋：US1、FR-001、FR-003、FR-005、FR-007
    Example: AC-02 把母語改為還沒有介面翻譯的法文後查看單字庫
      When 在網站把母語改為 "法文"
      Then 側邊選單依序顯示 "Home、Vocabulary、Settings"
      And 設定頁說明 "The interface is not available in French yet, so it is shown in English. Subtitles are still translated into French."
      When 點選側邊選單的 "Vocabulary"
      Then 單字庫以下列文字顯示項目：
        | 原文  | 翻譯 | 狀態的文字 |
        | apple | 蘋果 | Memorizing |
        | home  | 家   | Mastered   |
