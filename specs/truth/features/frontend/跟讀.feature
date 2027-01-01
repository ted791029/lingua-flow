@module:跟讀
Feature: 跟讀

  Rule: 打開跟讀時，影片必須從目前這一句的開頭播放

    Example: I ate an apple this morning. 播到一半時打開跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 對答案之前不能顯示原文與翻譯

    Example: I ate an apple this morning. 播到一半時打開跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      Then 畫面沒有顯示原文與翻譯

    Example: 打開跟讀後播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      When 影片播完句子 "I ate an apple this morning."
      Then 畫面沒有顯示原文與翻譯

    Example: 對完 I ate an apple this morning. 的答案後按 Space
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      When 按下按鍵 "Space"
      Then 畫面沒有顯示原文與翻譯

    Example: 把字幕切換為日文後再切換回英文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      And 把 YouTube 字幕切換為 "日文"
      When 把 YouTube 字幕切換為 "英文"
      Then 畫面沒有顯示原文與翻譯

  Rule: 每播完一句，影片必須停下

    Example: 打開跟讀後播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."

    Example: 播過 [Music] 後播完最後一句 Thank you.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "[Music]"
      When 影片播完句子 "Thank you."
      Then 影片因跟讀停在句子 "Thank you."

  Rule: 影片因跟讀停下時，必須在字幕的位置提示使用者憑記憶複誦

    Example: 打開跟讀後播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      When 影片播完句子 "I ate an apple this morning."
      Then 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"

  Rule: 影片因跟讀停下時，必須由左到右列出跟讀的按鈕與對應的按鍵

    Example: 打開跟讀後播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      When 影片播完句子 "I ate an apple this morning."
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |

  Rule: 對答案時必須顯示這一句的原文與翻譯

    Example: 停在 I ate an apple this morning. 時按 R
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下按鍵 "R"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

  Rule: 對答案後，重播與下一句以外的跟讀按鈕必須不能按

    Example: 停在 I ate an apple this morning. 時按 R
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下按鍵 "R"
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 不能按 |
        | 對答案     | R     | 不能按 |
        | 合併下一句 | E     | 不能按 |
        | 下一句     | S     | 可以按 |

  Rule: 重播時必須從這一句的開頭播放

    Example: 對完 I ate an apple this morning. 的答案後按 Space
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      When 按下按鍵 "Space"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

    Example: 對完 I ate an apple this morning. 的答案後重播
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 顯示結果後重播時，提示與按鈕必須等播完再次停下才出現

    Example: 對完 I ate an apple this morning. 的答案後重播
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "重播"
      Then 畫面沒有顯示跟讀的提示、按鈕與結果

    Example: 對完答案後重播並播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "重播"
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"

  Rule: 到下一句時，必須播完下一句才停下

    Example: 重播 I ate an apple this morning. 後按 S，再播完 Apple pie is great.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      And 按下按鍵 "Space"
      When 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "S"
      And 影片播完句子 "Apple pie is great."
      Then 影片因跟讀停在句子 "Apple pie is great."

  Rule: 停下後直接播放影片時，必須接著播完下一句才停下

    Example: 停在 I ate an apple this morning. 時使用者直接播放影片
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 使用者播放影片
      And 影片播完句子 "Apple pie is great."
      Then 影片因跟讀停在句子 "Apple pie is great."

  Rule: 關閉跟讀時，影片必須停在原處

    Example: 停在 Apple pie is great. 時關閉跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      And 按下按鍵 "Space"
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "S"
      And 影片播完句子 "Apple pie is great."
      When 關閉跟讀
      Then 影片為 "暫停中"

  Rule: 關閉跟讀時，跟讀的提示、按鈕與結果必須立刻消失

    Example: 停在 Apple pie is great. 時關閉跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      And 按下按鍵 "Space"
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "S"
      And 影片播完句子 "Apple pie is great."
      When 關閉跟讀
      Then 畫面沒有顯示跟讀的提示、按鈕與結果

  Rule: 關閉跟讀後，插件字幕必須恢復平常的顯示

    Example: 停在 Apple pie is great. 時關閉跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "R"
      And 按下按鍵 "Space"
      And 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "S"
      And 影片播完句子 "Apple pie is great."
      When 關閉跟讀
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 太短的句子必須和下一句一起播完才停下

    Example: 在 Store Story 打開跟讀並播完 Okay.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      When 打開跟讀
      And 影片播完句子 "Okay."
      Then 影片為 "播放中"

    Example: 播過 Okay. 後播完 So I went to the store, and I bought some apples.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      When 影片播完句子 "So I went to the store, and I bought some apples."
      Then 影片因跟讀停在句子 "So I went to the store, and I bought some apples."

  Rule: 太短的句子併入下一句後，對答案必須一起顯示併入的句子

    Example: 停在 So I went to the store, and I bought some apples. 時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                              | 翻譯                           |
        | Okay.                                             | 好。                           |
        | So I went to the store, and I bought some apples. | 所以我去了商店，買了一些蘋果。 |

  Rule: 太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子

    Example: 在 Music Break 打開跟讀並播完 Okay.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Music Break" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、只有音樂說明的 "[Music]"、"Let's begin the lesson today."；"Okay." 結束到 "Let's begin the lesson today." 開始不到 3 秒，"[Music]" 結束到 "Let's begin the lesson today." 開始超過 1 秒
      And 開啟影片 "Music Break"
      When 打開跟讀
      And 影片播完句子 "Okay."
      Then 影片為 "播放中"

    Example: 播完 Okay. 後播完 [Music]
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Music Break" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、只有音樂說明的 "[Music]"、"Let's begin the lesson today."；"Okay." 結束到 "Let's begin the lesson today." 開始不到 3 秒，"[Music]" 結束到 "Let's begin the lesson today." 開始超過 1 秒
      And 開啟影片 "Music Break"
      And 打開跟讀
      And 影片播完句子 "Okay."
      When 影片播完句子 "[Music]"
      Then 影片為 "播放中"

    Example: 播過 [Music] 後播完 Let's begin the lesson today.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Music Break" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、只有音樂說明的 "[Music]"、"Let's begin the lesson today."；"Okay." 結束到 "Let's begin the lesson today." 開始不到 3 秒，"[Music]" 結束到 "Let's begin the lesson today." 開始超過 1 秒
      And 開啟影片 "Music Break"
      And 打開跟讀
      And 影片播完句子 "[Music]"
      When 影片播完句子 "Let's begin the lesson today."
      Then 影片因跟讀停在句子 "Let's begin the lesson today."

    Example: 停在 Let's begin the lesson today. 時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Music Break" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、只有音樂說明的 "[Music]"、"Let's begin the lesson today."；"Okay." 結束到 "Let's begin the lesson today." 開始不到 3 秒，"[Music]" 結束到 "Let's begin the lesson today." 開始超過 1 秒
      And 開啟影片 "Music Break"
      And 打開跟讀
      And 影片播完句子 "Let's begin the lesson today."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                          | 翻譯                 |
        | Okay.                         | 好。                 |
        | Let's begin the lesson today. | 我們今天開始上課吧。 |

  Rule: 太短的句子與下一句間隔過久時，必須在這一句結束時停下

    Example: 在 Quiet Morning 播完只有兩個單字、過 4 秒才接下一句的 Good morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Quiet Morning" 是英文原音，YouTube 字幕已打開並選擇英文；內容依序為 "Good morning."、"[laughs] I love this old song."，"Good morning." 說完後過 4 秒才開始說下一句
      And 開啟影片 "Quiet Morning"
      When 打開跟讀
      And 影片播完句子 "Good morning."
      Then 影片因跟讀停在句子 "Good morning."

  Rule: 被切成多條的長句必須每條各停一次

    Example: 跳過 They were cheap. 後播完長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 影片因跟讀停在句子 "So what I'm trying to say is that if you really want to learn a language,"

    Example: 跳過長句的第一條後播完第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      Then 影片因跟讀停在句子 "you have to practice every single day."

  Rule: 停在各翻各的長句時，對答案必須只顯示停下的那一條與它的翻譯

    Example: 停在長句的第二條時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      # 預設值：長句兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                   | 翻譯             |
        | you have to practice every single day. | 你必須每天練習。 |

  Rule: 停在整句翻譯分給各條的長句時，對答案必須只顯示停下的那一條與對應的那一段翻譯

    Example: 停在 Kind Talk 長句的第一條時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Kind Talk" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "As a psychologist, I have my own beliefs and ideas that make it hurt less to get an angry email like that."，長度 8 秒，整句翻譯是「身為一名心理學家，我有自己的信念和想法，這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。」
      And 開啟影片 "Kind Talk"
      And 打開跟讀
      And 影片播完句子 "As a psychologist,"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文               | 翻譯               |
        | As a psychologist, | 身為一名心理學家， |

  Rule: 停在共用翻譯的長句時，對答案必須顯示停下的那一條與整句的翻譯

    Example: 停在 Funny Animals 長句的第二條時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Funny Animals" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Funny Animals"
      And 打開跟讀
      And 影片播完句子 "Many young children really enjoy watching funny"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "animal videos every single evening these days."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                           | 翻譯                                             |
        | animal videos every single evening these days. | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

  Rule: 對答案時的原文不能有換人說話的符號

    Example: 停在 Street Interview 第二個人說的話時對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Street Interview" 是英文原音，只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      # 預設值：第一句說完馬上接第二句，兩句都不算太短的句子
      And 開啟影片 "Street Interview"
      And 打開跟讀
      And 影片播完句子 "so what did you eat today"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "I ate an apple"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文           | 翻譯           |
        | I ate an apple | 我吃了一顆蘋果 |

  Rule: 沒有對白的字幕必須直接播過去，不能停下

    Example: 對完長句的答案後播完只有音樂說明的 [Music]
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "[Music]"
      Then 影片為 "播放中"

  Rule: 停在最後一句時，合併下一句與跳過這句必須不能按

    Example: 播過 [Music] 後播完最後一句 Thank you.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      And 開啟影片 "Store Story"
      And 打開跟讀
      And 影片播完句子 "Okay."
      And 影片播完句子 "So I went to the store, and I bought some apples."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "[Music]"
      When 影片播完句子 "Thank you."
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |

  Rule: 顯示字幕翻譯關閉時，對答案只能顯示原文

    Example: 關閉顯示字幕翻譯後對 I ate an apple this morning. 的答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果只顯示原文 "I ate an apple this morning."

  Rule: 對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與翻譯失敗的提示

    Example: 機器翻譯暫時無法使用時對 I ate an apple this morning. 的答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 機器翻譯暫時無法使用
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯     |
        | I ate an apple this morning. | 翻譯失敗 |

  Rule: 跟讀停下時，滑鼠停在結果的單字上不能開啟解釋面板

    Example: 對完答案後把滑鼠停在結果的 apple 上 0.3 秒
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      Then 解釋面板尚未開啟

  Rule: 跟讀停下時，滑鼠移出結果不能讓影片繼續播放

    Example: 滑鼠停在結果的 apple 上之後移開結果
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      When 滑鼠移開跟讀結果
      Then 影片因跟讀停在句子 "I ate an apple this morning."

  Rule: 打開跟讀時，已開啟的解釋面板必須關閉

    Example: 點選 apple 開啟解釋面板後打開跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 打開跟讀
      Then 解釋面板已關閉

  Rule: 關閉跟讀後，必須能照常查詢解釋

    Example: 停在 I ate an apple this morning. 時關閉跟讀並點選 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 關閉跟讀
      When 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 跟讀暫停作用時，提示、按鈕與結果必須消失

    Example: 停在 I ate an apple this morning. 時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      When 把 YouTube 字幕切換為 "日文"
      Then 畫面沒有顯示跟讀的提示、按鈕與結果

  Rule: 跟讀暫停作用時，必須說明原因

    Example: 停在 I ate an apple this morning. 時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      When 把 YouTube 字幕切換為 "日文"
      Then 畫面說明跟讀暫停作用的原因是 "字幕不是目前的學習語言"

  Rule: 影片因跟讀停下時跟讀暫停作用，影片必須停在原處

    Example: 停在 I ate an apple this morning. 時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      When 把 YouTube 字幕切換為 "日文"
      Then 影片為 "暫停中"

  Rule: 跟讀暫停作用時，跟讀必須維持開啟且可以關閉

    Example: 停在 I ate an apple this morning. 時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      When 把 YouTube 字幕切換為 "日文"
      Then "跟讀" 為 "開啟" 且可以關閉

  Rule: 跟讀的條件恢復後，必須從停下的那一句的開頭重播

    Example: 把字幕切換為日文後再切換回英文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      And 把 YouTube 字幕切換為 "日文"
      When 把 YouTube 字幕切換為 "英文"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 跟讀的條件恢復後重播完這一句時，必須回到剛停下時的樣子

    Example: 字幕切換回英文後播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 滑鼠移開跟讀結果
      And 把 YouTube 字幕切換為 "日文"
      And 把 YouTube 字幕切換為 "英文"
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"

  Rule: 播放廣告時，跟讀不能停下廣告

    Example: I ate an apple this morning. 播到一半時播放廣告 4 秒
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      When 影片播放廣告 4 秒
      Then 影片為 "播放中"

  Rule: 播放廣告時，不能顯示跟讀的提示、按鈕與結果

    Example: I ate an apple this morning. 播到一半時播放廣告 4 秒
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      When 影片播放廣告 4 秒
      Then 畫面沒有顯示跟讀的提示、按鈕與結果

  Rule: 廣告結束後，跟讀必須接著進行

    Example: 廣告播放 4 秒後結束，再播完 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播放廣告 4 秒
      When 廣告結束
      And 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."

  Rule: 跟讀停下時，按 A 或 D 不能有任何作用

    Scenario Outline: 停在 Apple pie is great. 時按 <按鍵>
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "Apple pie is great."
      When 按下按鍵 "<按鍵>"
      Then 影片因跟讀停在句子 "Apple pie is great."
      And 畫面沒有顯示原文與翻譯

      Examples:
        | 按鍵 |
        | A    |
        | D    |

  Rule: 跟讀開啟時，快速切換的按鍵不能觸發快速切換

    Scenario Outline: 快速切換已打開，跟讀播放 So long story short, we stayed home. 時按「<切換功能>」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "So long story short, we stayed home."
      And 打開跟讀
      # 按鍵：上一句是 A，重播本句是 S，下一句是 D
      When 按下 "<切換功能>" 的按鍵
      Then 影片沒有切換句子
      And 畫面沒有顯示快速切換的提示

      Examples:
        | 切換功能 |
        | 上一句   |
        | 重播本句 |
        | 下一句   |

    Scenario Outline: 快速切換已打開，跟讀停在 I ate an apple this morning. 時按「<切換功能>」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      # 按鍵：上一句是 A，下一句是 D
      When 按下 "<切換功能>" 的按鍵
      Then 影片沒有切換句子
      And 畫面沒有顯示快速切換的提示

      Examples:
        | 切換功能 |
        | 上一句   |
        | 下一句   |

    Scenario Outline: 快速切換已打開，跟讀因字幕切換為日文而暫停作用時按「<切換功能>」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 把 YouTube 字幕切換為 "日文"
      # 按鍵：上一句是 A，重播本句是 S，下一句是 D
      When 按下 "<切換功能>" 的按鍵
      Then 影片沒有切換句子
      And 畫面沒有顯示快速切換的提示

      Examples:
        | 切換功能 |
        | 上一句   |
        | 重播本句 |
        | 下一句   |

  Rule: 快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句

    Example: 快速切換已打開，跟讀停在 I ate an apple this morning. 時按「跳過這句」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      # 按鍵：跳過這句是 S
      When 按下按鍵 "S"
      Then 影片從句子 "Apple pie is great." 的開頭播放

  Rule: 關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態

    Example: 快速切換原本已打開，So long story short, we stayed home. 播放中關閉跟讀後按「重播本句」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "So long story short, we stayed home."
      And 打開跟讀
      When 關閉跟讀
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片從句子 "So long story short, we stayed home." 的開頭播放

    Example: 快速切換從未操作過，So long story short, we stayed home. 播放中關閉跟讀後按「重播本句」鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "So long story short, we stayed home."
      And 打開跟讀
      When 關閉跟讀
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片沒有切換句子

  Rule: 插件設定必須說明跟讀時的按鍵功能

    Example: 觀看影片時開啟插件的設定
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."、"So long story short, we stayed home."、"He left the room."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 開啟插件的設定
      Then 插件設定顯示跟讀的按鍵說明 "跟讀時，S 是跳過這句或下一句，A、D 沒有作用"

  Rule: 正在輸入文字時，跟讀的按鍵不能有作用

    Example: 停在 I ate an apple this morning. 時在搜尋框輸入含有每個跟讀按鍵的文字
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      # 預設值："see red quartz" 含有跟讀的按鍵 S、E、Space、R、Q
      When 在 YouTube 的搜尋框輸入 "see red quartz"
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |

  Rule: 跟讀播放中按 Space 必須照 YouTube 原本的功能暫停，不能出現跟讀的提示與按鈕

    Example: I ate an apple this morning. 播放中以滑鼠打開跟讀後接著按 Space
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      # 預設值：打開跟讀是用滑鼠按，之後沒有再點其他地方
      When 打開跟讀
      And 按下按鍵 "Space"
      Then 影片為 "暫停中"
      And "跟讀" 為 "開啟" 且可以關閉
      And 畫面沒有顯示跟讀的提示、按鈕與結果

    Example: 停在 I ate an apple this morning. 時以滑鼠重播後接著按 Space
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "重播"
      And 按下按鍵 "Space"
      Then 影片為 "暫停中"
      And "跟讀" 為 "開啟" 且可以關閉
      And 畫面沒有顯示跟讀的提示、按鈕與結果

  Rule: 換影片時，跟讀必須維持原本的狀態

    Example: 在 Morning Talk 打開跟讀後開啟影片 Harbor Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      When 開啟影片 "Harbor Walk"
      Then "跟讀" 為 "開啟" 且可以關閉

  Rule: 關閉插件開關時，跟讀必須一併關閉

    Example: 停在 I ate an apple this morning. 時關閉再打開插件開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 關閉插件開關
      And 打開插件開關
      Then "跟讀" 為 "關閉" 且可以按

  Rule: 跟讀的按鈕必須有含功能名稱與按鍵的文字標示

    Example: 停在 I ate an apple this morning. 時查看跟讀的按鈕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      When 影片播完句子 "I ate an apple this morning."
      Then 螢幕閱讀器讀出的跟讀按鈕如下：
        | 按鈕       | 讀出的文字   |
        | 重播       | Space 重播   |
        | 開始錄音   | Q 開始錄音   |
        | 對答案     | R 對答案     |
        | 合併下一句 | E 合併下一句 |
        | 跳過這句   | S 跳過這句   |

  Rule: 跟讀的按鈕必須能只用鍵盤操作

    Example: I ate an apple this morning. 播放中只用鍵盤按控制列的跟讀
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      When 只用鍵盤按下控制列的 "跟讀"
      Then "跟讀" 為 "開啟" 且可以關閉

    Scenario Outline: 停在 I ate an apple this morning. 時只用鍵盤按<按鈕>
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 只用鍵盤按下控制列的 "跟讀"
      And 影片播完句子 "I ate an apple this morning."
      When 只用鍵盤按下跟讀的按鈕 "<按鈕>"
      Then 影片從句子 "<播放的句子>" 的開頭播放

      Examples:
        | 按鈕       | 播放的句子                   |
        | 重播       | I ate an apple this morning. |
        | 合併下一句 | Apple pie is great.          |
        | 跳過這句   | Apple pie is great.          |

    Example: 停在 I ate an apple this morning. 時只用鍵盤按對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 只用鍵盤按下控制列的 "跟讀"
      And 影片播完句子 "I ate an apple this morning."
      When 只用鍵盤按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

    Example: 停在 I ate an apple this morning. 時只用鍵盤按開始錄音
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 只用鍵盤按下控制列的 "跟讀"
      And 影片播完句子 "I ate an apple this morning."
      When 只用鍵盤按下跟讀的按鈕 "開始錄音"
      Then 瀏覽器要求麥克風權限

  Rule: 不能按的跟讀按鈕必須以顏色以外的方式也看得出來

    Example: 對完 I ate an apple this morning. 的答案後查看不能按的按鈕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀的按鈕 "開始錄音、對答案、合併下一句" 以虛線框與半透明表示不能按
