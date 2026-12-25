Feature: 快速切換

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，插件設定的「快速切換」與「背景噪音」都從未操作過
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 快速切換必須由使用者開啟後才能以按鍵切換句子，輸入文字時不能切換

    # 涵蓋：US1、FR-001、FR-003、FR-005、FR-010、FR-020、FR-021、FR-024
    Example: AC-01 第一次使用時在第二句按「上一句」鍵，打開快速切換後依序按「上一句」「下一句」「重播本句」鍵，再到搜尋框輸入 asd
      When 影片播放到句子 "Apple pie is great."
      And 開啟插件的設定
      Then 插件設定的 "快速切換" 為 "關閉"
      And 插件設定列出下列按鍵說明：
        | 按鍵 | 功能     |
        | A    | 上一句   |
        | S    | 重播本句 |
        | D    | 下一句   |
      # 按鍵：Esc
      When 關閉插件的設定
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片沒有切換句子
      When 開啟插件的設定
      And 打開插件設定的 "快速切換"
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      And 按下 "上一句" 的按鍵
      # 預設值：開始播放的位置不晚於句子的第一個字，最多提早 0.2 秒
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 畫面短暫顯示提示 "上一句"
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "Apple pie is great." 的開頭播放
      And 畫面短暫顯示提示 "下一句"
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片從句子 "Apple pie is great." 的開頭播放
      And 畫面短暫顯示提示 "重播本句"
      When 等待這一句播完
      Then 影片接著播放句子 "Let's call it a day."
      When 在 YouTube 的搜尋框輸入 "asd"
      Then YouTube 的搜尋框顯示 "asd"
      And 影片沒有切換句子

  Rule: 影片因滑鼠停在字幕上而暫停時，快速切換必須關閉解釋面板並開始播放

    # 涵蓋：US1、FR-003、FR-008、FR-009
    Example: AC-02 點選 apple 開啟解釋面板後按「重播本句」鍵，滑鼠離開字幕再移入
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 影片為 "暫停中"
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 解釋面板已關閉
      And 影片從句子 "I ate an apple this morning." 的開頭播放
      And 影片為 "播放中"
      When 滑鼠移開插件字幕
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"

  Rule: 快速切換必須略過沒有人說話的字幕，沒有句子可以切換時必須說明原因

    # 涵蓋：US1、FR-001、FR-002、FR-004、FR-024
    Example: AC-03 影片 Street Coffee 的兩句之間有 [Music]，在第一句按「上一句」鍵、在 [Music] 按「重播本句」鍵、在最後一句按「上一句」鍵後按兩次「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      When 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放
      And 畫面短暫顯示提示 "已經是第一句"
      When 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放
      And 畫面短暫顯示提示 "重播本句"
      When 影片播放到句子 "Let's find some coffee."
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放
      And 畫面短暫顯示提示 "上一句"
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "Let's find some coffee." 的開頭播放
      And 畫面短暫顯示提示 "下一句"
      When 按下 "下一句" 的按鍵
      Then 影片沒有切換句子
      And 畫面短暫顯示提示 "已經是最後一句"
