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
