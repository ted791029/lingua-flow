Feature: 加入單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 加入區只能有記憶中與已熟練兩個按鈕，已加入的內容只有已熟練切回記憶中時才能多存例句

    # 涵蓋：US4、FR-009、FR-010
    Example: AC-07 以記憶中加入 apple，從第二句切換為已熟練，再從第三句切換回記憶中
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 解釋面板的加入區只有 "記憶中、已熟練" 兩個按鈕
      And 解釋面板在加入的操作旁顯示將存的翻譯 "蘋果"
      When 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |
      And 解釋面板的 "記憶中" 標示為目前的狀態且不能按
      When 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 切換狀態為 "已熟練"
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | Apple | 已熟練 |
      When 關閉解釋面板
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 影片播放到句子 "An apple a day keeps the doctor away."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 切換狀態為 "記憶中"
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 存進單字庫的例句只能是單字所在的顯示句

    # 涵蓋：US4、US5、FR-009、FR-011
    Example: AC-08 在 Store Story 以已熟練加入跨兩段字幕的句子中的 store，再以記憶中加入長句第二條中的 practice
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      When 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      And 以 "已熟練" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "you have to practice every single day."
      And 滑鼠移到插件字幕上
      And 點選單字 "practice"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典中 "store" 的第一個意思是「商店」，"practice" 的第一個意思是「練習」
      Then 單字庫列出下列項目：
        | 原文     | 翻譯 | 狀態   | 例句                                              |
        | practice | 練習 | 記憶中 | you have to practice every single day.            |
        | store    | 商店 | 已熟練 | So I went to the store, and I bought some apples. |

  Rule: 加入時才發現內容已在單字庫，必須維持並顯示它實際的狀態

    # 開發發現：dsl-refine；`specs/truth/contracts/paths/單字庫/api_vocabulary.yaml` 的 addVocabularyEntry 對已在單字庫的內容不更改並回傳既有的項目，`spec.md` 的 FR-009 只寫內容不在單字庫時加入、已在單字庫時切換，沒有寫解釋面板開啟後內容才在別處加入、面板還不知道它已在單字庫的情況
    @開發發現
    Example: AC-17 apple 的解釋面板開啟後，apple 已在另一個瀏覽器以已熟練加入，再按記憶中
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 在另一個瀏覽器以 "已熟練" 把 "apple" 加入單字庫
      When 在解釋面板按下 "記憶中"
      Then 解釋面板的 "已熟練" 標示為目前的狀態且不能按
      And 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |
