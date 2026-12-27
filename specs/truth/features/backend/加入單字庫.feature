@module:單字庫
Feature: 加入單字庫

  Rule: 加入前，查詢辭典必須回傳加入時將存的翻譯

    Example: 在英文句子點選單字 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 辭典回覆將存的翻譯為 "蘋果"

  Rule: 加入的單字必須以選擇的狀態存進單字庫

    Example: 以記憶中加入英文單字 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      Then 插件取得的單字庫有下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

    Example: 以記憶中加入片語 call it a day 後以已熟練加入同一句的單字 day
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 片語 "call it a day"，例句 "Let's call it a day."
      When 以 "已熟練" 加入 "英文" 單字 "day"，例句 "Let's call it a day."
      Then 插件取得的單字庫有下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |

  Rule: 切換狀態後，單字庫項目必須改為新的狀態

    Example: 以記憶中加入 apple 後切換為已熟練
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 插件取得的單字庫有下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

    Example: 單字庫已有記憶中的 apple 時切換為已熟練
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |

  Rule: 加入已在單字庫的內容時，狀態與例句都不能改變

    Example: apple 已熟練時從另一句以記憶中加入 Apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在單字庫把 "apple" 切換為 "已熟練"
      When 以 "記憶中" 加入 "英文" 單字 "Apple"，例句 "Apple pie is great."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |

  Rule: 同一學習語言中文字相同（不分大小寫）的單字只能有一筆

    Example: 以記憶中加入 apple、從第二句切換為已熟練、再從第三句切換回記憶中後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在解釋面板把 "Apple" 切換為 "已熟練"，例句 "Apple pie is great."
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "An apple a day keeps the doctor away."
      When 查看單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 已熟練切回記憶中時，必須多存一句這次的例句

    Example: 以記憶中加入 apple、從第二句切換為已熟練、再從第三句切換回記憶中後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在解釋面板把 "Apple" 切換為 "已熟練"，例句 "Apple pie is great."
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "An apple a day keeps the doctor away."
      When 查看單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 記憶中切換為已熟練時，不能多存例句

    Example: 以記憶中加入 apple、從第二句切換為已熟練、再從第三句切換回記憶中後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在解釋面板把 "Apple" 切換為 "已熟練"，例句 "Apple pie is great."
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "An apple a day keeps the doctor away."
      When 查看單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 自動翻譯的字幕上切換狀態時，不能多存例句

    Example: apple 已熟練時在自動翻譯成英文的字幕上切換為記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在單字庫把 "apple" 切換為 "已熟練"
      # 預設值：這時看的是 YouTube 自動翻譯成英文的字幕，其中一句是 "She bought a green apple."
      When 在自動翻譯字幕的解釋面板把 "apple" 切換為 "記憶中"，例句 "She bought a green apple."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 在網站切換狀態時，不能多存例句

    Example: apple 已熟練時在單字庫切換為記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在單字庫把 "apple" 切換為 "已熟練"
      When 在單字庫把 "apple" 切換為 "記憶中"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 加入時，不論選擇的狀態都必須存下這次的例句

    Example: 以已熟練加入 store、以記憶中加入 practice 後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And "英文" 辭典另外收錄下列詞條：
        | 詞條     | 解釋 |
        | store    | 商店 |
        | practice | 練習 |
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      And 以 "已熟練" 加入 "英文" 單字 "store"，例句 "So I went to the store, and I bought some apples."
      And 以 "記憶中" 加入 "英文" 單字 "practice"，例句 "you have to practice every single day."
      When 查看單字庫
      Then 單字庫列出下列項目：
        | 原文     | 翻譯 | 狀態   | 例句                                              |
        | practice | 練習 | 記憶中 | you have to practice every single day.            |
        | store    | 商店 | 已熟練 | So I went to the store, and I bought some apples. |

  Rule: 加入的單字必須以將存的翻譯存進單字庫

    Example: 以記憶中加入 apple、從第二句切換為已熟練、再從第三句切換回記憶中後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在解釋面板把 "Apple" 切換為 "已熟練"，例句 "Apple pie is great."
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "An apple a day keeps the doctor away."
      When 查看單字庫
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 辭典沒有收錄的內容加入時，翻譯必須留空

    Example: 以記憶中加入辭典沒有收錄的片語 long story short
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."；英文辭典沒有收錄片語 "long story short"
      When 以 "記憶中" 加入 "英文" 片語 "long story short"，例句 "So long story short, we stayed home."
      Then 單字庫列出下列項目：
        | 原文             | 翻譯 | 狀態   | 例句                                 |
        | long story short |      | 記憶中 | So long story short, we stayed home. |

  Rule: 切換狀態時，單字的翻譯必須維持原本的內容

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹 並切換為已熟練後，在解釋面板從另一句切換為記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      And 在單字庫把 "apple" 切換為 "已熟練"
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      When 在解釋面板把 "apple" 切換為 "記憶中"，例句 "Apple pie is great."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯         | 狀態   | 例句                         |
        | apple | 蘋果；蘋果樹 | 記憶中 | I ate an apple this morning. |
        |       |              |        | Apple pie is great.          |

  Rule: 插件取得的整份單字庫必須是目前的內容

    Example: 加入片語 call it a day 與單字 day 後插件重新取得單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 片語 "call it a day"，例句 "Let's call it a day."
      And 以 "已熟練" 加入 "英文" 單字 "day"，例句 "Let's call it a day."
      When 插件重新取得設定與單字庫
      Then 插件取得的單字庫有下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |

    Example: 在單字庫把 apple 切換為已熟練後插件重新取得單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在單字庫把 "apple" 切換為 "已熟練"
      When 插件重新取得設定與單字庫
      Then 插件取得的單字庫有下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

    Example: 確認刪除 apple 後插件重新取得單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 確認刪除單字庫項目 "apple"
      When 插件重新取得設定與單字庫
      Then 插件取得的單字庫沒有 "apple"

  Rule: 詞形不同的單字必須是不同的兩筆

    Example: 加入 went 後再加入 go
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：英文辭典中 "went" 的原形是 "go"，"go" 的第一個意思是「去」
      And 以 "記憶中" 加入 "英文" 單字 "went"，例句 "We went home early."
      When 以 "記憶中" 加入 "英文" 單字 "go"，例句 "Let's go home."
      Then 單字庫列出下列項目：
        | 原文 | 翻譯 | 狀態   | 例句                |
        | go   | 去   | 記憶中 | Let's go home.      |
        | went | 去   | 記憶中 | We went home early. |

  Rule: 原文完全相同的例句不能重複儲存

    Example: 以已熟練加入 apple 後在解釋面板從同一句切換為記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "已熟練" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      When 在解釋面板把 "apple" 切換為 "記憶中"，例句 "I ate an apple this morning."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 例句達到上限後再存新例句，必須刪除最舊的一句

    Example: apple 已熟練且已有 3 句例句時在解釋面板從新的一句切換為記憶中
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 在單字庫把 "apple" 切換為 "已熟練"
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "Apple pie is great."
      And 在單字庫把 "apple" 切換為 "已熟練"
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "An apple a day keeps the doctor away."
      And 在單字庫把 "apple" 切換為 "已熟練"
      # 預設值：這時 "apple" 已有 3 句例句，最舊的是 "I ate an apple this morning."
      When 在解釋面板把 "apple" 切換為 "記憶中"，例句 "She bought a green apple."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | Apple pie is great.                   |
        |       |      |        | An apple a day keeps the doctor away. |
        |       |      |        | She bought a green apple.             |

  Rule: 地區不同的同一語言必須歸入同一種語言

    Example: 以美國英文加入 apple 後以英國英文加入 Apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文（美國）" 單字 "apple"，例句 "I ate an apple this morning."
      When 以 "已熟練" 加入 "英文（英國）" 單字 "Apple"，例句 "Apple pie is great."
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 加入的單字必須以辭典詞條的大小寫存入單字庫

    Example: 以記憶中加入句首的單字 Apple 後查看單字庫
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "Apple"，例句 "Apple pie is great."
      # 預設值：英文辭典的詞條是小寫的 "apple"，第一個意思是「蘋果」
      When 查看單字庫
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                |
        | apple | 蘋果 | 記憶中 | Apple pie is great. |

  Rule: 以記憶中加入後，必須回覆這種語言當天加入的個數

    Example: 今天已加入 9 個記憶中的單字，再加入單字 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 另外加入 9 個 "英文" 單字
      When 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      Then 當天加入的個數為 10

    Example: 今天已加入 9 個記憶中的單字與 apple，再加入片語 call it a day
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 另外加入 9 個 "英文" 單字
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      When 以 "記憶中" 加入 "英文" 片語 "call it a day"，例句 "Let's call it a day."
      Then 當天加入的個數為 11

  Rule: 新的一天，加入的個數必須重新計算

    Example: 加入 10 個記憶中的單字，過了 1 天再加入 pie
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 過了 1 天
      When 以 "記憶中" 加入 "英文" 單字 "pie"，例句 "Apple pie is great."
      Then 當天加入的個數為 1

  Rule: 以已熟練加入的內容不能算進當天加入的個數

    Example: 今天已加入 10 個記憶中的單字，以已熟練加入 apple 後，再以記憶中加入 pie
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 以 "已熟練" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      When 以 "記憶中" 加入 "英文" 單字 "pie"，例句 "Apple pie is great."
      # 預設值：10 個記憶中的單字加上 pie，不含 apple
      Then 當天加入的個數為 11

  Rule: 當天加入的個數必須依學習語言分開計算

    Example: 今天已加入 10 個英文單字，切換為日文後加入映画
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 在網站選擇當前學習語言 "日文"
      When 以 "記憶中" 加入 "日文" 單字 "映画"，例句 "映画を見に行きました。"
      Then 當天加入的個數為 1

  Rule: 當天加入後又刪除或改成已熟練的內容，不能算進當天加入的個數

    Example: 今天加入 apple 後刪除，再加入 pie
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 確認刪除單字庫項目 "apple"
      When 以 "記憶中" 加入 "英文" 單字 "pie"，例句 "Apple pie is great."
      Then 當天加入的個數為 1

    Example: 今天加入 apple 後改成已熟練，再加入 pie
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 在單字庫把 "apple" 切換為 "已熟練"
      When 以 "記憶中" 加入 "英文" 單字 "pie"，例句 "Apple pie is great."
      Then 當天加入的個數為 1

  Rule: 加入的時刻不合格時，不能加入單字庫

    Scenario Outline: 送出的時刻<問題>時加入 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 之後送出的時刻 "<問題>"
      When 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      Then 系統拒絕這次操作，因為 "時刻不正確"

      Examples:
        | 問題     |
        | 沒有時區 |
        | 沒有附上 |
