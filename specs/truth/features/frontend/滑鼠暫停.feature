@module:字幕
Feature: 滑鼠暫停

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「背景噪音」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 滑鼠移到插件字幕上時，播放中的影片必須暫停

    Example: 播放到 I ate an apple this morning. 時滑鼠移到字幕上
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"

  Rule: 影片因滑鼠暫停時，插件字幕必須停留在該句

    Example: 播放到 I ate an apple this morning. 時滑鼠移到字幕上
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

  Rule: 滑鼠移開插件字幕時，由插件暫停的影片必須繼續播放

    Example: 滑鼠移到 I ate an apple this morning. 上後移開
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      When 滑鼠移開插件字幕
      Then 影片為 "播放中"

  Rule: 影片因滑鼠暫停時關閉開關，影片必須繼續播放

    Example: 滑鼠第二次移到字幕上時關閉開關
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 滑鼠移開插件字幕
      When 滑鼠移到插件字幕上
      And 關閉插件開關
      Then 影片為 "播放中"

  Rule: 使用者暫停的影片，滑鼠移到字幕上時必須維持暫停

    Example: 使用者暫停影片後滑鼠移到字幕上
      When 影片播放到句子 "I ate an apple this morning."
      And 使用者暫停影片
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"

  Rule: 插件不能恢復由使用者暫停的影片

    Example: 使用者暫停影片後滑鼠移到字幕上再移開
      Given 影片播放到句子 "I ate an apple this morning."
      And 使用者暫停影片
      And 滑鼠移到插件字幕上
      When 滑鼠移開插件字幕
      Then 影片為 "暫停中"

  Rule: 滑鼠停在字幕上時使用者手動播放後，插件不能再暫停影片

    Example: 滑鼠停在字幕上時使用者播放影片並播放到 Apple pie is great.
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 使用者播放影片
      And 影片播放到句子 "Apple pie is great."
      Then 影片為 "播放中"

    Example: 滑鼠停在字幕上時按「重播本句」鍵並播放到 Apple pie is great.
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 影片播放到句子 "Apple pie is great."
      Then 影片為 "播放中"

  Rule: 滑鼠離開後再次移入字幕時，影片必須再次暫停

    Example: 使用者在字幕上播放影片後滑鼠移開再移入
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 使用者播放影片
      And 影片播放到句子 "Apple pie is great."
      When 滑鼠移開插件字幕
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"

    Example: 滑鼠在字幕上、apple 的解釋面板開啟時按「重播本句」鍵後，滑鼠移開再移入
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      When 滑鼠移開插件字幕
      And 滑鼠移到插件字幕上
      Then 影片為 "暫停中"
