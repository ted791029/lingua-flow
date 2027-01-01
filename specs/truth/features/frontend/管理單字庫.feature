@module:單字庫
Feature: 管理單字庫

  Rule: 以狀態篩選時，必須只列出符合的項目

    Example: 篩選記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      Then 單字庫的 "單字" 分頁列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      And 單字庫的 "片語" 分頁列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                 |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day. |

  Rule: 搜尋時必須列出含有該文字的項目

    Example: 篩選記憶中後搜尋 app
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      When 搜尋 "app"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 在網站切換狀態後，項目必須以新的狀態留在目前的列表

    Example: 篩選記憶中並搜尋 app 後把 apple 切換為已熟練
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      And 搜尋 "app"
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |

  Rule: 在網站更改的狀態必須在開啟影片後反映到插件字幕

    Example: 在網站把 apple 切換為已熟練後開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      And 搜尋 "app"
      And 在單字庫把 "apple" 切換為 "已熟練"
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 取消刪除時，單字庫不能改變

    Example: 搜尋 apple 後刪除 apple 時取消
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 搜尋 "apple"
      And 刪除單字庫項目 "apple"
      And 取消刪除
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 確認刪除後，該項目必須從單字庫移除

    Example: 取消一次後再次刪除 apple 並確認
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 搜尋 "apple"
      And 刪除單字庫項目 "apple"
      And 取消刪除
      When 刪除單字庫項目 "apple"
      And 確認刪除
      Then 單字庫顯示 "沒有符合的單字"

  Rule: 刪除的單字在插件字幕上不能再標色

    Example: 在網站刪除 apple 後開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 搜尋 "apple"
      And 刪除單字庫項目 "apple"
      And 取消刪除
      And 刪除單字庫項目 "apple"
      And 確認刪除
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 修改後的翻譯必須取代單字原本的翻譯

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      Then 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯         | 狀態   | 例句                         |
        | apple | 蘋果；蘋果樹 | 記憶中 | I ate an apple this morning. |

  Rule: 在單字庫查看解釋時，必須顯示母語的辭典解釋

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹 後查看 apple 的解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"

  Rule: 在單字庫請 AI 解釋時，必須顯示依例句以母語寫的解釋

    Example: 查看 apple 的解釋後依例句 I ate an apple this morning. 請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      And 在單字庫查看 "apple" 的解釋
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 單字庫顯示 AI 依例句寫的 "繁體中文" 解釋

  Rule: 單字庫顯示的例句不能有換人說話的符號

    Example: store 的例句存有換人說話的符號時開啟網站的單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                       |
        | 英文 | store | 商店 | 記憶中 | >> We walked to the store. |
      When 開啟網站的單字庫
      Then 單字庫項目 "store" 顯示下列內容：
        | 原文  | 翻譯 | 狀態   | 例句                    |
        | store | 商店 | 記憶中 | We walked to the store. |

  Rule: 單字庫隱藏例句中換人說話的符號時，不能修改存的例句

    Example: store 的例句存有換人說話的符號時開啟網站的單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                       |
        | 英文 | store | 商店 | 記憶中 | >> We walked to the store. |
      When 開啟網站的單字庫
      Then 單字庫中 "store" 存的例句是 ">> We walked to the store."

  Rule: 在單字庫請 AI 解釋時，送出的例句不能有換人說話的符號

    Example: store 的例句存有換人說話的符號時依這句例句請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                       |
        | 英文 | store | 商店 | 記憶中 | >> We walked to the store. |
      And 開啟網站的單字庫
      And 在單字庫查看 "store" 的解釋
      When 在單字庫依例句 "We walked to the store." 請 AI 解釋
      Then AI 收到的內容沒有換人說話的符號

  Rule: 單字的翻譯不能改成空白

    Example: 把 apple 的翻譯改成空白
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 ""
      Then 單字庫顯示 "翻譯不能是空白"
      And 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 單字庫沒有內容時，必須顯示空狀態與加入單字的說明

    Example: 單字庫是空的時開啟網站的單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟網站的單字庫
      Then 單字庫顯示 "單字庫還沒有內容"

  Rule: 單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列

    Example: 以已熟練加入 short 後篩選已熟練
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟影片 "Morning Talk"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      And 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 點選單字 "short"
      And 以 "已熟練" 加入單字庫
      And 開啟網站的單字庫
      And 篩選狀態 "已熟練"
      # 預設值：英文辭典中 "short" 的第一個意思是「短的」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                 |
        | home  | 家   | 已熟練 | So long story short, we stayed home. |
        | short | 短的 | 已熟練 | So long story short, we stayed home. |

  Rule: 單字庫必須以單字與片語兩個分頁分開列出

    Example: 單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                 |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.         |
        | home  | 家   | 已熟練 | So long story short, we stayed home. |

    Example: 單字庫有 2 個英文單字與 1 個英文片語時切換到片語分頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      When 切換到單字庫的 "片語" 分頁
      Then 單字庫列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                 |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day. |

  Rule: 每個分頁必須各自顯示總筆數與目前頁次

    Example: 單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      Then 單字庫的 "單字" 分頁顯示共 2 筆、第 1 頁
      And 單字庫的 "片語" 分頁顯示共 1 筆、第 1 頁

  Rule: 日文的單字庫項目必須依假名讀音的五十音排列

    Example: 切換為日文後以記憶中加入 映画
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕有一句 "映画を見に行きました。"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "映画"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值："行きました" 的讀音是「いきました」，"映画" 的讀音是「えいが」；日文辭典中 "映画" 的第一個意思是「電影」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
        | 映画       | 電影 | 記憶中 | 映画を見に行きました。 |

  Rule: 日文辭典有收錄的單字必須依辭典詞條的讀音排列

    Example: 切換為日文後以記憶中加入 明後日
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "明後日また会いましょう。"
      And 影片播放到句子 "明後日また会いましょう。"
      And 滑鼠移到插件字幕上
      And 點選單字 "明後日"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典中 "明後日" 的讀音是「あさって」、第一個意思是「後天」，依字面推得的讀音是「みょうごにち」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                     |
        | 明後日     | 後天 | 記憶中 | 明後日また会いましょう。 |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。   |

  Rule: 取不到讀音的日文單字必須排在所在分頁的最後

    Example: 切換為日文後以記憶中加入 YouTube
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "YouTubeを見ました。"
      And 影片播放到句子 "YouTubeを見ました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "YouTube"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典沒有收錄 "YouTube"，也無法依字面推得它的讀音；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
        | YouTube    |      | 記憶中 | YouTubeを見ました。    |

  Rule: 母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列

    Example: 母語改為韓文、切換為日文後以記憶中加入 明後日
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站把母語改為 "韓文"
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "明後日また会いましょう。"
      And 影片播放到句子 "明後日また会いましょう。"
      And 滑鼠移到插件字幕上
      And 點選單字 "明後日"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：母語是韓文時沒有可用的辭典；"明後日" 依字面推得的讀音是「みょうごにち」，日文辭典的讀音是「あさって」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                     |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。   |
        | 明後日     |      | 記憶中 | 明後日また会いましょう。 |

  Rule: 在單字庫查看解釋時必須使用加入時辨識出的原形

    Example: 以記憶中加入 He left the room. 中的 left 後查看 left 的解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟影片 "Morning Talk"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "He left the room."，句中的 "left" 辨識為 "leave" 的過去式
      And 影片播放到句子 "He left the room."
      And 滑鼠移到插件字幕上
      And 點選單字 "left"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      And 在單字庫查看 "left" 的解釋
      # 預設值：英文辭典中 "leave" 的第一個意思是「離開」；"left" 本身另有詞條，意思是「左邊的」
      Then 單字庫顯示原形 "leave" 的辭典解釋 "離開"

  Rule: 單字庫同一時間只能顯示一筆單字的解釋

    Example: 查看 apple 的解釋並依例句請 AI 解釋後查看 home 的解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 在單字庫查看 "apple" 的解釋
      And 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      And 在單字庫查看 "home" 的解釋
      # 預設值：英文辭典中 "home" 的第一個意思是「家」
      Then 單字庫顯示辭典解釋 "家"
      And 單字庫沒有顯示 "apple" 的解釋
      And 單字庫沒有 AI 解釋

  Rule: 日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列

    Example: 切換為日文後以記憶中加入 生きた
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "彼は百歳まで生きた。"，句中的 "生きた" 辨識為 "生きる" 的過去式
      And 影片播放到句子 "彼は百歳まで生きた。"
      And 滑鼠移到插件字幕上
      And 點選單字 "生きた"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典沒有收錄 "生きた"，"生きる" 的讀音是「いきる」、第一個意思是「活」；"生きた" 依字面推得的讀音是「いきた」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 生きた     | 活   | 記憶中 | 彼は百歳まで生きた。   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |

  Rule: 打開單字庫時必須顯示單字分頁

    Example: 單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      Then 單字庫目前的分頁為 "單字"

  Rule: 每個分頁的筆數必須是符合目前條件的筆數

    Example: 單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      Then 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 2    |
        | 片語 | 1    |

    Example: 在片語分頁篩選記憶中後切換回單字分頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 切換到單字庫的 "片語" 分頁
      When 篩選狀態 "記憶中"
      And 切換到單字庫的 "單字" 分頁
      Then 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 1    |
        | 片語 | 1    |

    Example: 搜尋 day
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 搜尋 "day"
      Then 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 0    |
        | 片語 | 1    |

  Rule: 切換分頁時，篩選與搜尋條件必須保留

    Example: 在片語分頁篩選記憶中後切換回單字分頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 切換到單字庫的 "片語" 分頁
      When 篩選狀態 "記憶中"
      And 切換到單字庫的 "單字" 分頁
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 目前的分頁沒有符合條件的內容時，必須提示沒有符合並提供清除條件的操作

    Example: 在單字分頁搜尋 day
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 搜尋 "day"
      Then 單字庫顯示 "沒有符合的單字" 與清除條件的操作

    Example: 在片語分頁搜尋 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 切換到單字庫的 "片語" 分頁
      And 搜尋 "apple"
      Then 單字庫顯示 "沒有符合的片語" 與清除條件的操作

  Rule: 分頁沒有內容時，必須顯示該分頁的空狀態說明

    Example: 搜尋 day 後在片語分頁刪除 call it a day 並清除搜尋條件
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 搜尋 "day"
      When 切換到單字庫的 "片語" 分頁
      And 刪除單字庫項目 "call it a day"
      And 確認刪除
      And 清除單字庫的搜尋條件
      Then 單字庫顯示 "在字幕上拖曳選取相連的詞，就能加入片語"

  Rule: 切換分頁時，每個分頁必須保留各自的頁次

    Example: 單字分頁在第 2 頁時切換到片語分頁再切換回單字分頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 以 "記憶中" 另外加入 50 個 "英文" 單字
      And 開啟網站的單字庫
      And 切換到單字庫的第 2 頁
      When 切換到單字庫的 "片語" 分頁
      And 切換到單字庫的 "單字" 分頁
      Then 單字庫的 "單字" 分頁顯示共 52 筆、第 2 頁
      And 單字庫的 "片語" 分頁顯示共 1 筆、第 1 頁

  Rule: 篩選或搜尋條件改變時，兩個分頁都必須回到第 1 頁

    Example: 兩個分頁都在第 2 頁時篩選記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      # 預設值：另外加入的單字與片語的文字都含有 "test"
      And 以 "記憶中" 另外加入 51 個 "英文" 單字
      And 以 "記憶中" 另外加入 51 個 "英文" 片語
      And 開啟網站的單字庫
      And 切換到單字庫的第 2 頁
      And 切換到單字庫的 "片語" 分頁
      And 切換到單字庫的第 2 頁
      When 篩選狀態 "記憶中"
      Then 單字庫的 "片語" 分頁顯示共 52 筆、第 1 頁
      And 單字庫的 "單字" 分頁顯示共 52 筆、第 1 頁

    Example: 兩個分頁都在第 2 頁時搜尋 test
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      # 預設值：另外加入的單字與片語的文字都含有 "test"
      And 以 "記憶中" 另外加入 51 個 "英文" 單字
      And 以 "記憶中" 另外加入 51 個 "英文" 片語
      And 開啟網站的單字庫
      And 切換到單字庫的第 2 頁
      And 切換到單字庫的 "片語" 分頁
      And 切換到單字庫的第 2 頁
      When 搜尋 "test"
      Then 單字庫的 "片語" 分頁顯示共 51 筆、第 1 頁
      And 單字庫的 "單字" 分頁顯示共 51 筆、第 1 頁

  Rule: 某頁的最後一筆刪除後，該分頁必須顯示前一頁

    Example: 單字分頁的第 2 頁只有 testword49 時刪除它
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      # 預設值：另外加入的單字依序為 testword01 到 testword49，排在 apple 與 home 之後，每頁 50 筆
      And 以 "記憶中" 另外加入 49 個 "英文" 單字
      And 開啟網站的單字庫
      And 切換到單字庫的第 2 頁
      When 刪除單字庫項目 "testword49"
      And 確認刪除
      Then 單字庫的 "單字" 分頁顯示共 50 筆、第 1 頁

  Rule: 刪除前的確認必須說明會一併刪除複習進度

    Example: 按下 apple 的刪除，還沒確認
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      When 刪除單字庫項目 "apple"
      # 預設值：按下刪除後會先出現確認，這裡還沒按下確認
      Then 刪除的確認說明複習進度會一併刪除，"apple" 還在單字庫中
