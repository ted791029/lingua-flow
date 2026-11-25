Feature: 滑鼠暫停

  Background:
    # 預設值：母語是繁體中文，學習語言是英文與日文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 滑鼠移到插件字幕上時影片必須暫停，移開後必須繼續

    # 涵蓋：US2、FR-013、FR-016
    Example: AC-04 滑鼠移到字幕上再移開，第二次移到字幕上時關閉開關
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"
      And 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |
      When 滑鼠移開插件字幕
      Then 影片為 "播放中"
      When 滑鼠移到插件字幕上
      And 關閉插件開關
      Then 影片為 "播放中"
      And 畫面只顯示 YouTube 原本的字幕

  Rule: 插件不能恢復由使用者暫停的影片

    # 涵蓋：US2、FR-014
    Example: AC-05 使用者先暫停影片，再把滑鼠移到字幕上後移開
      When 影片播放到句子 "I ate an apple this morning."
      And 使用者暫停影片
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"
      When 滑鼠移開插件字幕
      Then 影片為 "暫停中"

  Rule: 使用者在字幕上手動播放後，滑鼠再次移入前不能再暫停

    # 涵蓋：US2、FR-013、FR-015
    Example: AC-06 滑鼠停在字幕上時使用者手動播放，之後移開再移入
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 使用者播放影片
      And 影片播放到句子 "Apple pie is great."
      Then 影片為 "播放中"
      When 滑鼠移開插件字幕
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"
