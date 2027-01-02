@module:發音
Feature: 解釋面板發音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 沒有按下發音時，解釋面板不能念出任何內容

    Example: 選取 call it a day
      Given 電腦有 "英文" 的本機語音
      When 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      Then 沒有念出任何內容

  Rule: 按下解釋面板的發音後，必須以設定選的語音念出選取的內容

    Example: 設定選了 Hazel（英國）時，在 call it a day 的解釋面板按下發音
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      When 按下解釋面板的發音
      Then 以語音 "Hazel" 念出 "call it a day"

  Rule: 解釋面板念的途中再按一次發音時，必須停下並從頭念

    Example: call it a day 還沒念完就再按一次
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      And 按下解釋面板的發音
      When 按下解釋面板的發音
      Then 停下前一次，從頭念出 "call it a day"

  Rule: 解釋面板關閉時，必須停止發音

    Example: call it a day 還沒念完就關閉解釋面板
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      And 按下解釋面板的發音
      When 關閉解釋面板
      Then 已停止念 "call it a day"

  Rule: 解釋面板改以其他內容為對象時，必須停止發音

    Example: apple 還沒念完就點選 morning
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 按下解釋面板的發音
      When 點選單字 "morning"
      Then 已停止念 "apple"

  Rule: 沒有可用的語音時，解釋面板的發音必須標示為不能按並說明原因

    Example: 電腦沒有英文的語音時點選 apple
      Given 電腦沒有 "英文" 的語音
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板的發音不能按，並說明原因

  Rule: 沒有可用的語音時，解釋面板的其他操作必須照常

    Example: 電腦沒有英文的語音時點選 apple
      Given 電腦沒有 "英文" 的語音
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容  |
        | 選取的內容 | apple |
        | 辭典解釋   | 蘋果  |

    Example: 電腦沒有英文的語音時以記憶中加入 apple
      Given 電腦沒有 "英文" 的語音
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      Then 解釋面板顯示單字庫中的狀態 "記憶中"

  Rule: 解釋面板的發音不能受辭典與 AI 解釋的結果影響

    Example: 在辭典沒有收錄的 long story short 按下發音
      Given 電腦有 "英文" 的本機語音
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."；辭典沒有收錄 "long story short"
      And 影片播放到句子 "So long story short, we stayed home."
      And 選取片語 "long story short"
      When 按下解釋面板的發音
      Then 以 "英文" 念出 "long story short"

    Example: 等待 apple 的 AI 解釋時按下發音
      Given 電腦有 "英文" 的本機語音
      And AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 按下解釋面板的發音
      Then 以 "英文" 念出 "apple"

  Rule: 解釋面板發音失敗時，必須說明原因並可以再按一次

    Example: 只有線上語音而且電腦沒有網路時在 apple 按下發音
      Given 電腦只有 "英文" 的線上語音
      And 線上語音連不上網路
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 按下解釋面板的發音
      Then 解釋面板說明無法發音是因為 "電腦沒有連上網路"，並且可以再按一次

  Rule: 解釋面板使用本機語音時，必須在時限內開始念

    Example: 在 apple 按下發音
      Given 電腦有 "英文" 的本機語音
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 按下解釋面板的發音
      Then 在 1 秒內開始念 "apple"

  Rule: 解釋面板使用線上語音時，只能送出選取的內容與它的語言

    Example: 在 call it a day 按下發音
      Given 電腦只有 "英文" 的線上語音
      And 影片播放到句子 "Let's call it a day."
      And 選取片語 "call it a day"
      When 按下解釋面板的發音
      # 預設值：解釋面板有原句與解釋，但這些都不會送出
      Then 線上語音只收到 "call it a day" 與語言 "英文"
