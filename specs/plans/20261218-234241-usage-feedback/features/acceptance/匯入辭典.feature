Feature: 匯入辭典

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 辭典尚未匯入時必須以標示過的機器翻譯代替，使用者手動匯入後必須查得到辭典解釋

    # 涵蓋：US10、FR-024
    Example: AC-14 辭典尚未匯入時點選 apple，執行辭典匯入指令後再點選 apple
      Given 辭典尚未匯入
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值："apple" 單獨的機器翻譯是「蘋果」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 機器翻譯   | 蘋果                         |
        | 翻譯的標示 | 機器翻譯，僅供參考           |
      And 解釋面板沒有辭典解釋
      When 關閉解釋面板
      And 執行辭典匯入指令
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 辭典匯入前加入的單字，匯入後在網站必須查得到辭典解釋

    # 涵蓋：US10、FR-024
    Example: AC-19 辭典尚未匯入時以記憶中加入 apple，執行辭典匯入指令後在單字庫查看 apple 的解釋
      Given 辭典尚未匯入
      When 開啟影片 "Morning Talk"
      And 打開插件開關
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 執行辭典匯入指令
      And 開啟網站的單字庫
      And 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"

  Rule: 再次匯入辭典時，必須以新的內容整批取代原本的辭典

    # 開發發現：dsl-refine；`apps/backend/src/main/java/linguaflow/lookup/adapter/dictionaryimport/DictionaryImportCommand.java:87` 在同一筆交易刪除該語言原本的辭典再匯入，`spec.md` 的 FR-024 只寫由使用者手動執行一次，沒有寫再次執行的結果；`specs/truth/domain/ood-linguaflow.puml:873` 寫「已匯入時不重複」，與程式不同
    @開發發現
    Example: AC-16 已匯入辭典後，以內容更新過的辭典檔再執行一次辭典匯入指令並點選 apple
      Given 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：已匯入的英文辭典中 "apple" 的解釋是「蘋果」，更新過的辭典檔中是「蘋果樹的果實」
      When 以更新過的辭典檔執行辭典匯入指令
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果樹的果實                 |
