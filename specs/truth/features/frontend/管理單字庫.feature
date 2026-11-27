@module:單字庫
Feature: 管理單字庫

  Rule: 以狀態篩選時，必須只列出符合的項目

    Example: 篩選記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                         |
        | apple         | 蘋果         | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day.         |

  Rule: 搜尋時必須列出含有該文字的項目

    Example: 篩選記憶中後搜尋 app
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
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
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"

  Rule: 在單字庫請 AI 解釋時，必須顯示依例句以母語寫的解釋

    Example: 查看 apple 的解釋後依例句 I ate an apple this morning. 請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      And 在單字庫查看 "apple" 的解釋
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 單字庫顯示 AI 依例句寫的 "繁體中文" 解釋

  Rule: 單字的翻譯不能改成空白

    Example: 把 apple 的翻譯改成空白
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 ""
      Then 單字庫顯示 "翻譯不能是空白"
      And 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 修改單字的翻譯不能改變單字庫的排列順序

    Example: 修改較早加入的 call it a day 的翻譯後篩選記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 開啟網站的單字庫
      And 把 "call it a day" 的翻譯改為 "今天就做到這裡吧"
      And 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯             | 狀態   | 例句                         |
        | apple         | 蘋果             | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天就做到這裡吧 | 記憶中 | Let's call it a day.         |

  Rule: 單字庫沒有內容時，必須顯示空狀態與加入單字的說明

    Example: 單字庫是空的時開啟網站的單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟網站的單字庫
      Then 單字庫顯示 "單字庫還沒有內容"
