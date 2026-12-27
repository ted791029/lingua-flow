@module:介面語言
Feature: 網站介面語言

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 網站必須以母語顯示介面文字

    Example: 母語是繁體中文時打開網站
      When 打開網站
      Then 側邊選單依序顯示 "首頁、單字庫、複習、設定"

  Rule: 儲存母語後，網站必須立即換成新的介面語言

    Example: 打開網站後把母語從繁體中文改為日文
      Given 打開網站
      When 在網站把母語改為 "日文"
      Then 側邊選單依序顯示 "ホーム、単語帳、復習、設定"

  Rule: 母語已更改的說明必須以新的介面語言顯示

    Example: 打開網站後把母語從繁體中文改為日文
      Given 打開網站
      When 在網站把母語改為 "日文"
      Then 設定頁說明 "母語を日本語に変更しました。動画ページを再読み込みすると反映されます。"

  Rule: 切換頁面後，網站必須維持目前的介面語言

    Example: 把母語改為日文後從設定點選側邊選單的単語帳
      Given 打開網站
      And 在網站把母語改為 "日文"
      When 點選側邊選單的 "単語帳"
      Then 網站顯示 "単語帳"

  Rule: 單字庫的狀態必須以介面語言顯示，存進單字庫的翻譯不能改變

    Example: 把母語改為日文後從設定點選側邊選單的単語帳
      Given 打開網站
      And 在網站把母語改為 "日文"
      When 點選側邊選單的 "単語帳"
      Then 單字庫以下列文字顯示項目：
        | 原文  | 翻譯 | 狀態的文字 |
        | apple | 蘋果 | 暗記中     |
        | home  | 家   | 習得済み   |

    Example: 把母語改為還沒有介面翻譯的法文後從設定點選側邊選單的 Vocabulary
      Given 在網站把母語改為 "法文"
      When 點選側邊選單的 "Vocabulary"
      Then 單字庫以下列文字顯示項目：
        | 原文  | 翻譯 | 狀態的文字 |
        | apple | 蘋果 | Memorizing |
        | home  | 家   | Mastered   |

  Rule: 更改母語被拒絕時，介面語言不能改變

    Example: 介面是日文時把母語改為當前學習語言英文
      Given 打開網站
      And 在網站把母語改為 "日文"
      And 點選側邊選單的 "単語帳"
      When 在網站把母語改為 "英文"
      Then 設定頁顯示 "学習言語と母語を同じにすることはできません"
      And 側邊選單依序顯示 "ホーム、単語帳、復習、設定"

  Rule: 母語的選單必須以各語言自己的文字顯示語言名稱

    Example: 介面是日文時把母語改為當前學習語言英文
      Given 打開網站
      And 在網站把母語改為 "日文"
      And 點選側邊選單的 "単語帳"
      When 在網站把母語改為 "英文"
      Then 母語的選單以下列名稱顯示語言：
        | 語言     | 名稱     |
        | 繁體中文 | 繁體中文 |
        | 簡體中文 | 简体中文 |
        | 英文     | English  |
        | 日文     | 日本語   |
        | 韓文     | 한국어   |

  Rule: 母語沒有介面翻譯時，網站必須以英文顯示並說明原因

    Example: 把母語改為還沒有介面翻譯的法文
      When 在網站把母語改為 "法文"
      Then 側邊選單依序顯示 "Home、Vocabulary、Review、Settings"
      And 設定頁說明 "The interface is not available in French yet, so it is shown in English. Subtitles are still translated into French."

  Rule: 儲存母語後無法取得介面文字時，網站必須維持原本的介面語言並說明

    Example: 打開網站後只有介面文字無法取得時把母語改為日文
      Given 打開網站
      And 只有介面文字無法取得
      When 在網站把母語改為 "日文"
      Then 設定頁說明 "母語已改為日文，但無法更新介面文字。請重新整理頁面再試一次。"
      And 側邊選單依序顯示 "首頁、單字庫、複習、設定"

  Rule: 數量必須依介面語言的單複數顯示

    Example: 介面是英文時開啟有 2 個英文單字與 1 個英文片語的單字庫
      # 預設值：法文沒有介面翻譯，介面是英文
      Given 在網站把母語改為 "法文"
      When 開啟網站的單字庫
      Then 單字庫的 "單字" 分頁的筆數顯示為 "2 items"
      And 單字庫的 "片語" 分頁的筆數顯示為 "1 item"

  Rule: 首頁的日期必須以介面語言的寫法顯示

    Scenario Outline: 把母語改為<母語>後在 2026 年 12 月 16 日打開網站
      # 預設值：今天是 2026 年 12 月 16 日星期三，首頁的統計期間是每天
      # 預設值：法文沒有介面翻譯，介面是英文
      Given 在網站把母語改為 "<母語>"
      When 打開網站
      Then 首頁的日期顯示為 "<日期>"

      Examples:
        | 母語 | 日期                           |
        | 法文 | Today: Wednesday, Dec 16, 2026 |
        | 日文 | 今日：2026年12月16日（水曜日） |

  Rule: 重新整理網站後，畫面一出現就必須是目前的介面語言

    Example: 把母語從繁體中文改為日文後重新整理網站
      Given 打開網站
      And 在網站把母語改為 "日文"
      When 重新整理網站
      Then 側邊選單從第一次出現文字起就依序顯示 "ホーム、単語帳、復習、設定"
