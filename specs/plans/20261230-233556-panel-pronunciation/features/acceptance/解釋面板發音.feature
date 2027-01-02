Feature: 解釋面板發音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，跟讀為關閉
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."
    Given 系統處於 "觀看英文影片"

  Rule: 按下解釋面板的發音後，必須以設定選的語音念出選取的單字或片語

    # 涵蓋：US2、FR-005、FR-006、FR-015
    Example: AC-03 設定選了 Hazel（英國）時，在 call it a day 的解釋面板按發音
      Given 電腦有美國英文的語音 "Zira" 與英國英文的語音 "Hazel"
      And 在網站的設定選擇語音 "Hazel（英國）"
      # 預設值：念 call it a day 要 2 秒
      When 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      Then 沒有念出任何內容
      When 按下解釋面板的發音
      Then 以語音 "Hazel" 念出 "call it a day"
      When 還沒念完就再按一次解釋面板的發音
      Then 停下前一次，從頭念出 "call it a day"
      When 還沒念完就關閉解釋面板
      Then 已停止念 "call it a day"

  Rule: 沒有可用的語音時，發音必須不能按，解釋面板的其他操作照常

    # 涵蓋：US2、FR-007、FR-008
    Example: AC-04 電腦沒有英文的語音時，點選 apple 後加入單字庫
      Given 電腦沒有 "英文" 的語音
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板的發音不能按，並說明原因
      And 解釋面板顯示辭典解釋 "蘋果"
      When 以 "記憶中" 加入單字庫
      Then 解釋面板顯示 "apple" 的狀態為 "記憶中"
