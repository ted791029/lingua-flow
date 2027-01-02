@module:設定
Feature: 設定

  Rule: 尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋

    Example: 尚未選擇學習語言時點選 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 尚未選擇學習語言時，解釋面板必須說明不能加入的原因

    Example: 尚未選擇學習語言時點選 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能加入單字庫，並說明 "請先到網站選擇學習語言"

  Rule: 尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作

    Example: 尚未選擇學習語言時點選 apple 後關閉解釋面板並開啟單字庫
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 關閉解釋面板
      And 開啟網站的單字庫
      Then 單字庫顯示 "請先選擇學習語言" 與前往設定的操作

  Rule: 尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作

    Example: 尚未選擇學習語言時看過單字庫後打開首頁
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      When 打開網站
      Then 首頁的學習時間與詞彙量都顯示 "請先選擇學習語言" 與前往設定的操作

    Example: 尚未選擇學習語言時打開網站中不存在的網址後從首頁的提示前往設定
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 打開網站中不存在的網址
      When 從 "請先選擇學習語言" 的提示前往設定
      Then 網站顯示 "設定"

  Rule: 尚未選擇學習語言時，設定頁不能顯示語音的選擇

    Example: 尚未選擇學習語言時開啟設定
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 點選側邊選單的 "設定"
      Then 設定頁沒有選擇語音的選單，並提示先選擇學習語言

  Rule: 學習語言不能與母語相同

    Example: 尚未選擇學習語言時從首頁的提示前往設定並選擇中文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      And 打開網站
      When 從 "請先選擇學習語言" 的提示前往設定
      And 在網站選擇當前學習語言 "中文"
      Then 設定頁顯示 "學習語言不能與母語相同"
      And 設定頁仍未選擇當前學習語言

    Example: 英文是學習語言時把母語改為英文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 在網站把母語改為 "英文"
      Then 設定頁顯示 "學習語言不能與母語相同"

  Rule: 選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字

    Example: 選擇中文被拒絕後選擇英文，重新整理影片頁並以記憶中加入 apple
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 關閉解釋面板
      And 開啟網站的單字庫
      And 打開網站
      And 從 "請先選擇學習語言" 的提示前往設定
      And 在網站選擇當前學習語言 "中文"
      When 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 選擇當前學習語言後，不能改回沒有學習語言

    Example: 尚未選擇學習語言時在網站選擇英文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 在網站選擇當前學習語言 "英文"
      Then 設定頁不能把當前學習語言改回沒有學習語言

  Rule: 尚未選擇學習語言時，播放不能計入學習時間

    Example: 尚未選擇學習語言時播放 Morning Talk 10 分鐘後在網站選擇英文
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      # 預設值：影片 "Morning Talk" 是英文原音
      When 影片播放 10 分鐘
      And 在網站選擇當前學習語言 "英文"
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "0 分鐘"

  Rule: 切換當前學習語言後，單字庫必須只列出新的學習語言的單字

    Example: 把當前學習語言切換為日文後開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |

  Rule: 切換當前學習語言後，其他語言的單字在插件字幕上不能標色

    Example: 切換為日文並開啟單字庫後開啟英文影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字

    Example: 切換為日文並在英文影片點選 apple 後，把當前學習語言切換回英文並重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 開啟網站的單字庫
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 關閉解釋面板
      And 在網站選擇當前學習語言 "英文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
      And 解釋面板提示 "請到網站設定母語"

  Rule: 尚未設定母語時不能查詢解釋

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板沒有辭典解釋

  Rule: 尚未設定母語時不能請 AI 解釋

    Example: 尚未設定母語時點選英文單字 apple
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能請 AI 解釋

  Rule: 尚未設定母語時，單字庫必須照常顯示標音

    Example: 尚未設定母語時在單字庫查看 apple 的解釋
      # 預設值：尚未設定母語，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "尚未設定母語"
      And 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                         |
        | 英文 | apple |      | 記憶中 | I ate an apple this morning. |
      And 點選側邊選單的 "單字庫"
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫在 "apple" 的解釋顯示標音 "[ˋæpḷ]"

  Rule: 學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子

    Example: 在 Tokyo Walk 以日文跟讀並播完 はい。
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"，"はい。" 說完後馬上接著說下一句
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Tokyo Walk"
      And 打開跟讀
      When 影片播完句子 "はい。"
      # 預設值："はい。" 算 1 個詞，2 個詞以下的句子會和下一句併成一句
      Then 影片為 "播放中"

    Example: 播過 はい。 後播完 映画を見に行きました。
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"，"はい。" 說完後馬上接著說下一句
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Tokyo Walk"
      And 打開跟讀
      And 影片播完句子 "はい。"
      When 影片播完句子 "映画を見に行きました。"
      Then 影片因跟讀停在句子 "映画を見に行きました。"

    Example: 只念到 映画を 後對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"，"はい。" 說完後馬上接著說下一句
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Tokyo Walk"
      And 打開跟讀
      And 影片播完句子 "はい。"
      And 影片播完句子 "映画を見に行きました。"
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "はい、映画を"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                   | 翻譯           |
        | はい。                 | 是的。         |
        | 映画を見に行きました。 | 我去看電影了。 |

  Rule: 學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容

    Example: 只念到 映画を 後對答案
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"，"はい。" 說完後馬上接著說下一句
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Tokyo Walk"
      And 打開跟讀
      And 影片播完句子 "はい。"
      And 影片播完句子 "映画を見に行きました。"
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "はい、映画を"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "見、に、行きました" 以底線標為 "沒辨識到"
      And 跟讀結果顯示它聽到的內容 "はい、映画を"

  Rule: 音軌或字幕不是當前學習語言時，跟讀不能開啟

    Example: 學習語言是英文時把音軌切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 另有人工製作的日文配音
      When 把影片的音軌切換為 "日文"
      Then "跟讀" 為 "關閉" 且不能按

    Example: 學習語言是英文時開啟日文影片 Tokyo Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 另有人工製作的日文配音
      And 把影片的音軌切換為 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"
      When 開啟影片 "Tokyo Walk"
      Then "跟讀" 為 "關閉" 且不能按

    Example: 學習語言與音軌都是英文時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 把 YouTube 字幕切換為 "日文"
      Then "跟讀" 為 "關閉" 且不能按

  Rule: 跟讀不能使用時，必須說明不成立的條件

    Example: 學習語言是英文時把音軌切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 另有人工製作的日文配音
      When 把影片的音軌切換為 "日文"
      Then "跟讀" 說明不能使用的原因是 "音軌不是目前的學習語言"

    Example: 學習語言是英文時開啟日文影片 Tokyo Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 另有人工製作的日文配音
      And 把影片的音軌切換為 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"
      When 開啟影片 "Tokyo Walk"
      Then "跟讀" 說明不能使用的原因是 "字幕不是目前的學習語言"

  Rule: 音軌與字幕都是當前學習語言時，跟讀必須可以開啟

    Example: 開啟 Tokyo Walk 後把當前學習語言換成日文並重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 另有人工製作的日文配音
      And 把影片的音軌切換為 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"
      And 開啟影片 "Tokyo Walk"
      When 在網站選擇當前學習語言 "日文"
      And 重新整理影片頁
      Then "跟讀" 為 "關閉" 且可以按

  Rule: 同時有好幾個條件不成立時，「跟讀」只能說明條件順序中最前面的一個

    Example: 學習語言與音軌都是英文時把字幕切換為日文
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 把 YouTube 字幕切換為 "日文"
      # 預設值：字幕不是學習語言，字幕與音軌的語言也不同；20261221-205519/FR-002 的條件順序中字幕語言在前
      Then "跟讀" 說明不能使用的原因是 "字幕不是目前的學習語言"
