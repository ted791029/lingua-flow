@module:字幕
Feature: 雙語字幕

  Rule: 使用者從未操作過時，插件開關必須為關閉

    Example: 第一次使用時開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟影片 "Morning Talk"
      Then 插件開關為 "關閉"

  Rule: 開關關閉時，畫面必須只顯示 YouTube 原本的字幕

    Example: 第一次使用時開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟影片 "Morning Talk"
      Then 畫面只顯示 YouTube 原本的字幕

    Example: 打開開關並把字幕切換為日文後關閉開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      And 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      When 關閉插件開關
      Then 畫面只顯示 YouTube 原本的字幕

    Example: 滑鼠第二次移到字幕上時關閉開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 滑鼠移開插件字幕
      When 滑鼠移到插件字幕上
      And 關閉插件開關
      Then 畫面只顯示 YouTube 原本的字幕

  Rule: 開關開啟時，插件字幕必須同時顯示原文與母語翻譯

    Example: 打開開關後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      When 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

  Rule: 開關開啟時，YouTube 原本的字幕不能顯示

    Example: 打開開關後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      When 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      Then 畫面不顯示 YouTube 原本的字幕

  Rule: 切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯

    Example: 開關開啟時把字幕切換為日文並播放到 映画を見に行きました。
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      Then 插件字幕顯示下列內容：
        | 原文                   | 翻譯           |
        | 映画を見に行きました。 | 我去看電影了。 |

  Rule: 開關的狀態必須在重新開啟瀏覽器後保留

    Example: 打開開關後重新開啟瀏覽器並開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      Then 插件開關為 "開啟"

  Rule: 在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕

    Example: 重新開啟瀏覽器後把母語改為韓文並重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      When 在網站把母語改為 "韓文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "韓文"

  Rule: YouTube 字幕未打開時，必須提示開啟字幕

    Example: 開關開啟時關閉 YouTube 字幕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 關閉 YouTube 字幕
      Then 畫面提示 "請開啟 YouTube 字幕"

  Rule: 沒有字幕可讀取時，影片必須照常播放

    Example: 開關開啟時關閉 YouTube 字幕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 關閉 YouTube 字幕
      Then 影片為 "播放中"

    Example: 開關開啟時換到沒有字幕內容的影片 Silent Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      And 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 影片為 "播放中"

  Rule: 重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯

    Example: 關閉再打開 YouTube 字幕後播放到 Apple pie is great.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      When 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 字幕沒有內容時，必須提示影片沒有字幕內容

    Example: 開關開啟時換到沒有字幕內容的影片 Silent Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      And 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 畫面提示 "這部影片目前沒有字幕內容"
