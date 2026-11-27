Feature: 詞彙量

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 詞彙量必須反映單字庫目前的內容

    # 涵蓋：US7、FR-055
    Example: AC-19 查看英文的詞彙量，刪除 home 後再次查看
      When 開啟網站的統計頁
      Then 統計頁顯示下列詞彙量：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 3    | 1      | 2      |
      When 開啟網站的單字庫
      And 刪除單字庫項目 "home"
      And 確認刪除
      And 開啟網站的統計頁
      Then 統計頁顯示下列詞彙量：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 2    | 0      | 2      |

  Rule: 詞彙量必須只顯示當前學習語言，切換後其他語言的單字必須保留

    # 涵蓋：US4、US7、FR-027、FR-038、FR-056
    Example: AC-20 把當前學習語言切換為法文後查看詞彙量，再切換回英文
      When 在網站選擇當前學習語言 "法文"
      And 開啟網站的統計頁
      Then 統計頁顯示下列詞彙量：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 法文 | 0    | 0      | 0      |
      When 在網站選擇當前學習語言 "英文"
      And 開啟網站的統計頁
      Then 統計頁顯示下列詞彙量：
        | 語言 | 總數 | 已熟練 | 記憶中 |
        | 英文 | 3    | 1      | 2      |
