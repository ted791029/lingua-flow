Feature: 加入單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 同一單字只能有一筆，狀態與例句必須隨再次加入更新

    # 涵蓋：US4、FR-028、FR-030、FR-031、FR-032、FR-034、FR-035
    Example: AC-10 以記憶中加入 apple、切換為已熟練，再從另一句以記憶中再次加入 Apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 解釋面板在加入的操作旁顯示將存的翻譯 "蘋果"
      And 解釋面板不能修改將存的翻譯
      When 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |
      When 切換狀態為 "已熟練"
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |
      When 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      Then 解釋面板顯示單字庫中的狀態 "已熟練"
      When 以 "記憶中" 再次加入
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | Apple | 記憶中 |
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
        |       |      |        | Apple pie is great.          |

  Rule: 片語與單字的標示重疊時必須同時看得到

    # 涵蓋：US4、FR-028、FR-035、FR-036
    Example: AC-11 以記憶中加入片語 call it a day，再以已熟練加入同一句的單字 day
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 選取片語 "call it a day"
      And 以 "記憶中" 加入單字庫
      And 點選單字 "day"
      And 以 "已熟練" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |
      When 關閉解釋面板
      And 重新整理影片頁
      And 影片播放到句子 "Let's call it a day."
      Then 插件字幕標示下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |

  Rule: 非學習語言與自動翻譯的字幕不能加入單字庫

    # 涵蓋：US3、US4、FR-021、FR-026、FR-029
    Example: AC-12 在法文字幕點選單字，再把字幕切換為自動翻譯的英文點選單字
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."，自動翻譯成英文為 "I like this coffee."；法文沒有辭典，"café" 的機器翻譯是「咖啡」
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容               |
        | 選取的內容 | café               |
        | 原句       | J'aime ce café.    |
        | 機器翻譯   | 咖啡               |
        | 翻譯的標示 | 機器翻譯，僅供參考 |
      And 解釋面板不能加入單字庫，並說明 "法文不是學習語言"
      When 關閉解釋面板
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 影片播放到句子 "I like this coffee."
      And 滑鼠移到插件字幕上
      And 點選單字 "like"
      Then 解釋面板不能加入單字庫，並說明 "自動翻譯的字幕不能加入單字"

  Rule: 加入的單字必須以辭典詞條的大小寫存入單字庫

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q7（S32 重跑 1，使用者 2026-12-04 回答文字以辭典詞條的大小寫為準，一般單字小寫、專有名詞保留大寫、辭典查不到時保留畫面上的寫法）；`spec.md` 的 FR-031 只寫文字不分大小寫視為同一筆，沒有寫新的一筆存成哪種大小寫
    @開發發現
    Example: AC-31 在句首點選單字 Apple 並以記憶中加入
      When 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典的詞條是小寫的 "apple"，第一個意思是「蘋果」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                |
        | apple | 蘋果 | 記憶中 | Apple pie is great. |

  Rule: 長度相同的片語重疊時必須以句中先出現的片語標示

    # 開發發現：domain-design；`domain/ood-linguaflow-reference/ood-linguaflow-review.md` 的預設表 Q2（使用者 2026-12-17 回答照預設）；`spec.md` 的 FR-036 只寫多個片語重疊時以較長的片語標示，沒有寫長度相同時以哪一個標示
    @開發發現
    Example: AC-41 先以已熟練加入片語 by day，再以記憶中加入同一句的片語 day by
      # 預設值：影片 "Daily Habits" 的 YouTube 字幕已打開並選擇英文，其中一句是 "She learns day by day."
      When 開啟影片 "Daily Habits"
      And 影片播放到句子 "She learns day by day."
      And 滑鼠移到插件字幕上
      And 選取片語 "by day"
      And 以 "已熟練" 加入單字庫
      And 選取片語 "day by"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字   | 狀態   |
        | day by | 記憶中 |
