Feature: 加入單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 當天以記憶中加入第 11 個起，每次都必須加入成功並建議一天 10 個左右，不能阻止加入

    # 涵蓋：US4、FR-019
    Example: AC-20 今天已加入 9 個記憶中的單字，再加入單字 apple 與片語 call it a day，過了 1 天再加入 pie
      # 預設值：這 9 個都是今天加入的
      Given 以 "記憶中" 另外加入 9 個 "英文" 單字
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      # 預設值：apple 是今天第 10 個，還在建議的範圍內
      Then 解釋面板沒有顯示加入個數的提醒
      And 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |
      When 關閉解釋面板
      And 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 選取片語 "call it a day"
      And 以 "記憶中" 加入單字庫
      # 預設值：call it a day 是今天第 11 個，只是建議，照樣加入成功
      Then 解釋面板提醒 "今天已加入 11 個，一天學 10 個新詞左右比較好"
      And 插件字幕標示下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
      When 關閉解釋面板
      And 過了 1 天
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "pie"
      And 以 "記憶中" 加入單字庫
      # 預設值：新的一天重新計算，pie 是第 1 個
      Then 解釋面板沒有顯示加入個數的提醒

  Rule: 以已熟練加入的單字不能算進一天 10 個

    # 涵蓋：US4、FR-019
    Example: AC-21 今天已加入 10 個記憶中的單字，以已熟練加入 apple 後，再以記憶中加入 pie
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "已熟練" 加入單字庫
      Then 解釋面板沒有顯示加入個數的提醒
      When 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "pie"
      And 以 "記憶中" 加入單字庫
      Then 解釋面板提醒 "今天已加入 11 個，一天學 10 個新詞左右比較好"
