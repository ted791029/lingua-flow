Feature: 查詢解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 拖曳選取的片語必須在放開後才開啟解釋面板，滑鼠離開選取的內容與面板後面板必須自動關閉

    # 涵蓋：US2、US3、FR-003、FR-004、FR-005、FR-006、FR-008、FR-027
    Example: AC-04 在 Let's call it a day. 上從 call 拖曳到 day 放開，再把滑鼠移到字幕與面板以外
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      Then 插件字幕以選取中的底色標示 "call it"
      And 解釋面板尚未開啟
      When 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                 |
        | 選取的內容 | call it a day        |
        | 原句       | Let's call it a day. |
      And 解釋面板出現在插件字幕框的上方，左右對齊 "call it a day"
      And 頁面上字幕以外的文字沒有被選取
      And 影片為 "暫停中"
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉
      And 影片為 "播放中"

  Rule: 滑鼠在單字上停留 0.3 秒必須開啟解釋面板，離開不到 0.3 秒就回到面板時不能關閉，自動關閉時必須捨棄等待中的 AI 解釋

    # 涵蓋：US3、FR-006、FR-007、FR-027、FR-063
    Example: AC-05 滑鼠停在 apple 上開啟面板、改停到 morning 上，再移進面板請 AI 解釋並在載入中移開
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      Then 解釋面板尚未開啟
      When 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
      And 解釋面板出現在插件字幕框的上方，左右對齊 "apple"
      When 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | morning                      |
        | 原句       | I ate an apple this morning. |
      When 滑鼠從 "morning" 往上移進解釋面板
      Then 解釋面板維持開啟
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.1 秒
      And 滑鼠移進解釋面板
      And 等待 0.3 秒
      Then 解釋面板維持開啟
      # 預設值：AI 解釋要 3 秒才回來
      When 請 AI 解釋
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉
      When 等待 3 秒
      Then 解釋面板已關閉

  Rule: 解釋面板的原句必須是選取內容所在的顯示句，AI 解釋必須參考前後的字幕句

    # 涵蓋：US5、FR-011、FR-012
    Example: AC-06 在 Store Story 點選跨兩段字幕的句子中的 store，再點選 cheap 並請 AI 解釋
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      When 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                                              |
        | 選取的內容 | store                                             |
        | 原句       | So I went to the store, and I bought some apples. |
      When 關閉解釋面板
      And 影片播放到句子 "They were cheap."
      And 滑鼠移到插件字幕上
      And 點選單字 "cheap"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容             |
        | 選取的內容 | cheap            |
        | 原句       | They were cheap. |
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句與前後句寫的 "繁體中文" 解釋
