@module:單字庫
Feature: 管理單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 以狀態篩選時，必須只列出符合的項目

    Example: 篩選記憶中
      When 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                         |
        | apple         | 蘋果         | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day.         |

  Rule: 搜尋時必須列出含有該文字的項目

    Example: 篩選記憶中後搜尋 app
      Given 篩選狀態 "記憶中"
      When 搜尋 "app"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 確認刪除後，該項目必須從單字庫移除

    Example: 確認刪除 apple
      When 確認刪除單字庫項目 "apple"
      Then 單字庫沒有 "apple"

  Rule: 修改後的翻譯必須取代單字原本的翻譯

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹
      When 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯         | 狀態   | 例句                         |
        | apple | 蘋果；蘋果樹 | 記憶中 | I ate an apple this morning. |

  Rule: 單字的翻譯不能改成空白

    Example: 把 apple 的翻譯改成空白
      When 把 "apple" 的翻譯改為 ""
      Then 系統拒絕這次操作，因為 "翻譯不能是空白"

  Rule: 修改單字的翻譯不能改變單字庫的排列順序

    Example: 修改較早加入的 call it a day 的翻譯後篩選記憶中
      Given 把 "call it a day" 的翻譯改為 "今天就做到這裡吧"
      When 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯             | 狀態   | 例句                         |
        | apple         | 蘋果             | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天就做到這裡吧 | 記憶中 | Let's call it a day.         |

  Rule: 單字庫必須分頁列出

    Scenario Outline: 單字庫共 51 筆時查看第 <頁次> 頁
      Given 以 "記憶中" 另外加入 48 個 "英文" 單字
      # 預設值：起點的英文 3 筆加上另外加入的 48 筆，共 51 筆；日文的一筆不列出
      When 查看單字庫第 <頁次> 頁
      Then 單字庫共有 51 筆，第 <頁次> 頁列出 <筆數> 筆

      Examples:
        | 頁次 | 筆數 |
        | 1    | 50   |
        | 2    | 1    |
