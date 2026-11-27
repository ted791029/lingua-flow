@module:詞彙量
Feature: 詞彙量

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 詞彙量必須列出當前學習語言的總數、已熟練數與記憶中數

    Example: 查看英文的詞彙量
      When 查看詞彙量
      Then 詞彙量如下：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 3    | 1      | 2      |

  Rule: 詞彙量必須反映單字庫目前的內容

    Example: 確認刪除 home 後查看詞彙量
      Given 確認刪除單字庫項目 "home"
      When 查看詞彙量
      Then 詞彙量如下：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 2    | 0      | 2      |

  Rule: 詞彙量必須只顯示當前學習語言

    Example: 把當前學習語言切換為法文後查看詞彙量
      Given 在網站選擇當前學習語言 "法文"
      When 查看詞彙量
      Then 詞彙量如下：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 法文 | 0    | 0      | 0      |

  Rule: 切換回原本的學習語言後，詞彙量必須計入該語言保留的單字

    Example: 把當前學習語言切換為法文再切換回英文後查看詞彙量
      Given 在網站選擇當前學習語言 "法文"
      And 在網站選擇當前學習語言 "英文"
      When 查看詞彙量
      Then 詞彙量如下：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 3    | 1      | 2      |
