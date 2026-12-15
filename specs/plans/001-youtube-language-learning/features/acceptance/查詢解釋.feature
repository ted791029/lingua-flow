Feature: 查詢解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 解釋面板必須先顯示辭典解釋，要求時才顯示 AI 解釋，關閉前影片必須維持暫停

    # 涵蓋：US3、FR-018、FR-020、FR-024、FR-025
    Example: AC-07 點選英文單字 apple，請 AI 解釋後把滑鼠移到別處再關閉面板
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |
      And 解釋面板沒有 AI 解釋
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋
      When 滑鼠移到插件字幕與解釋面板以外
      Then 影片為 "暫停中"
      And 解釋面板維持開啟
      When 關閉解釋面板
      Then 影片為 "播放中"

  Rule: 辭典沒有收錄時必須以標示過的機器翻譯代替，AI 失敗時必須能重試

    # 涵蓋：US3、FR-018、FR-022、FR-023、FR-024
    Example: AC-08 選取辭典沒有收錄的片語 long story short，AI 暫時無法使用時請 AI 解釋
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      When 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      # 預設值：片語 "long story short" 單獨的機器翻譯是「長話短說」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                                 |
        | 選取的內容 | long story short                     |
        | 原句       | So long story short, we stayed home. |
        | 辭典解釋   | 辭典沒有收錄                         |
        | 機器翻譯   | 長話短說                             |
        | 翻譯的標示 | 機器翻譯，僅供參考                   |
      And 解釋面板沒有 AI 解釋
      When 請 AI 解釋
      Then 解釋面板提示 "AI 解釋失敗"
      And 解釋面板仍顯示機器翻譯 "長話短說"
      When AI 解釋恢復可用
      And 重試 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋

  Rule: 點選的單字必須以有完整意思的詞查詢，有詞形變化時必須顯示原形的解釋

    # 涵蓋：US3、FR-019、FR-020、FR-021
    Example: AC-09 在日文字幕點選動詞 行きました
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "行きました"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                   |
        | 選取的內容 | 行きました             |
        | 原句       | 映画を見に行きました。 |
        | 原形       | 行く                   |
        | 辭典解釋   | 去                     |

  Rule: 換到另一部影片時解釋面板必須關閉

    # 開發發現：ui-ux-plan；`spec.md` 的 FR-018 只寫面板顯示到使用者關閉或選取其他內容，沒有寫換到另一部影片時的結果；`research.md` 的 R-08 在換影片時重設狀態
    @開發發現
    Example: AC-22 開著 apple 的解釋面板時換到影片 Tokyo Walk
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 開啟影片 "Tokyo Walk"
      Then 解釋面板已關閉

  Rule: 母語不是繁體中文時必須以標示過的機器翻譯代替辭典解釋

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q3（S21 重跑 1，使用者 2026-12-04 回答每本辭典另記解釋語言，目前英文與日文辭典都只以繁體中文解釋）；`spec.md` 的 FR-021 只寫字幕語言沒有可用的母語辭典時顯示機器翻譯，沒有寫哪些母語有可用的辭典
    @開發發現
    Example: AC-27 把母語改為韓文後，點選英文單字 apple
      When 在網站把母語改為 "韓文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典只以繁體中文解釋；"apple" 單獨的韓文機器翻譯是「사과」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 機器翻譯   | 사과                         |
        | 翻譯的標示 | 機器翻譯，僅供參考           |
      And 解釋面板沒有辭典解釋

  Rule: 母語是簡體中文時不能顯示繁體中文的辭典解釋，必須以標示過的機器翻譯代替

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q3（S21 重跑 1，使用者 2026-12-04 回答繁體中文與簡體中文分開，母語是簡體中文時視為沒有可用的母語辭典）；`spec.md` 的 FR-021 沒有寫，假設段只寫母語可區分繁體與簡體中文
    @開發發現
    Example: AC-28 把母語改為簡體中文後，點選英文單字 apple
      When 在網站把母語改為 "簡體中文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典只以繁體中文解釋；"apple" 單獨的簡體中文機器翻譯是「苹果」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 機器翻譯   | 苹果                         |
        | 翻譯的標示 | 機器翻譯，僅供參考           |
      And 解釋面板沒有辭典解釋

  Rule: 沒有可用的母語辭典又無法機器翻譯時，必須提示無法翻譯並能請 AI 解釋

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q4（S22 重跑 1，使用者 2026-12-04 回答沒有可用的母語辭典而無法機器翻譯時也顯示「無法翻譯這個內容」並提供請 AI 解釋）；`spec.md` 的 FR-022 只在辭典沒有收錄時寫這個提示，FR-021 沒有寫無法機器翻譯時的結果
    @開發發現
    Example: AC-29 機器翻譯暫時無法使用時，在法文字幕點選單字 café
      Given 機器翻譯暫時無法使用
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文沒有辭典
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容            |
        | 選取的內容 | café            |
        | 原句       | J'aime ce café. |
      And 解釋面板提示 "無法翻譯這個內容"
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋
