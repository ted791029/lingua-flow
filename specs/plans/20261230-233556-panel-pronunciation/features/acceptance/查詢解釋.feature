Feature: 查詢解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，跟讀為關閉
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."
    Given 系統處於 "觀看英文影片"

  Rule: 等待 AI 解釋時解釋面板必須維持開啟，解釋回來後恢復自動關閉

    # 涵蓋：US1、FR-001、FR-003
    Example: AC-01 AI 解釋要 3 秒才回來時，對 morning 請 AI 解釋後把滑鼠移到字幕與面板以外
      Given AI 解釋要 3 秒才回來
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "morning"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 1 秒
      Then 解釋面板維持開啟
      And 影片為 "暫停中"
      When 等待 3 秒
      Then 解釋面板顯示 "morning" 的 AI 解釋
      When 滑鼠移進解釋面板
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉
      And 影片為 "播放中"

  Rule: 等待 AI 解釋時選其他內容不能改變解釋面板的對象，解釋回來後恢復換詞

    # 涵蓋：US1、FR-002、FR-003
    Example: AC-02 等待 apple 的 AI 解釋時停在並點選 morning，解釋回來後再停到 morning 上
      Given AI 解釋要 3 秒才回來
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到單字 "morning" 上
      And 等待 1 秒
      Then 解釋面板仍以 "apple" 為對象
      When 點選單字 "morning"
      Then 解釋面板仍以 "apple" 為對象
      When 等待 3 秒
      Then 解釋面板顯示 "apple" 的 AI 解釋
      When 滑鼠移到單字 "apple" 上
      And 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      Then 解釋面板改以 "morning" 為對象

  Rule: 等待 AI 解釋時按關閉，解釋面板必須關閉而且不再開啟

    # 涵蓋：US1、FR-004
    Example: AC-11 AI 解釋要 3 秒才回來時，對 apple 請 AI 解釋後按關閉
      Given AI 解釋要 3 秒才回來
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 關閉解釋面板
      Then 解釋面板已關閉
      When 等待 3 秒
      Then 解釋面板已關閉
