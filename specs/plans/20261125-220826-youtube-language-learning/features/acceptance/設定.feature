Feature: 設定

  Rule: 選擇當前學習語言之前不能加入單字，當前學習語言不能與母語相同

    # 涵蓋：US4、US7、FR-027、FR-029、FR-064
    Example: AC-25 尚未選擇學習語言時點選 apple 並開啟單字庫與統計頁，再到設定先選中文、後選英文並加入 apple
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
      And 解釋面板不能加入單字庫，並說明 "請先到網站選擇學習語言"
      When 關閉解釋面板
      And 開啟網站的單字庫
      Then 單字庫顯示 "請先選擇學習語言" 與前往設定的操作
      When 開啟網站的統計頁
      Then 統計頁的學習時間與詞彙量都顯示 "請先選擇學習語言" 與前往設定的操作
      When 從 "請先選擇學習語言" 的提示前往設定
      And 在網站選擇當前學習語言 "中文"
      Then 設定頁顯示 "學習語言不能與母語相同"
      And 設定頁仍未選擇當前學習語言
      When 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 切換當前學習語言後只能加入與標示當前學習語言的單字，其他語言的單字必須保留

    # 涵蓋：US4、US5、FR-029、FR-038、FR-039
    Example: AC-26 把當前學習語言切換為日文後開啟單字庫與英文影片，再切換回英文
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"
      When 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能加入單字庫，並說明 "英文不是學習語言"
      When 關閉解釋面板
      And 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 尚未設定母語時點選單字必須開啟解釋面板並提示設定母語，不能查詢解釋

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q5（S27，使用者 2026-12-04 回答面板照常開啟並在面板中提示到網站設定母語）；`spec.md` 的 FR-026 只寫尚未設定母語時不得查詢並提示到網站設定母語，沒有寫解釋面板會不會開啟、提示出現在哪裡
    @開發發現
    Example: AC-30 尚未設定母語時點選英文單字 apple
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
      And 解釋面板沒有辭典解釋
