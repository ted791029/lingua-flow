@module:查詢解釋
Feature: 查詢解釋

  Rule: 查詢有收錄的單字時，必須回傳母語的辭典解釋

    Example: 在英文句子點選單字 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典解釋為 "蘋果"

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹 後在單字庫查看 apple 的解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      When 在單字庫查看 "apple" 的解釋
      Then 辭典解釋為 "蘋果"

  Rule: 請 AI 解釋時，必須回傳依原句以母語寫的解釋

    Example: 點選 apple 後請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      When 請 AI 解釋
      Then 回傳 AI 依原句寫的 "繁體中文" 解釋

    Example: AI 解釋恢復可用後重試片語 long story short 的 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      And AI 解釋暫時無法使用
      And 在句子 "So long story short, we stayed home." 選取 "英文" 片語 "long story short"
      And 請 AI 解釋
      And AI 解釋恢復可用
      When 重試 AI 解釋
      Then 回傳 AI 依原句寫的 "繁體中文" 解釋

    Example: 把 apple 的翻譯改為 蘋果；蘋果樹 並在單字庫查看 apple 的解釋後依例句請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      And 在單字庫查看 "apple" 的解釋
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 回傳 AI 依原句寫的 "繁體中文" 解釋

  Rule: 請 AI 解釋時，解釋必須參考原句前後的字幕句

    Example: 點選 Store Story 中的 cheap 後附上前後的字幕句請 AI 解釋
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      And 在句子 "They were cheap." 點選 "英文" 單字 "cheap"
      When 請 AI 解釋，附上前一句 "So I went to the store, and I bought some apples." 與後一句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      Then 回傳 AI 依原句與前後句寫的 "繁體中文" 解釋

  Rule: 查詢辭典沒有收錄的內容時，必須回覆沒有收錄

    Example: AI 解釋暫時無法使用時選取片語 long story short
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      And AI 解釋暫時無法使用
      When 在句子 "So long story short, we stayed home." 選取 "英文" 片語 "long story short"
      Then 辭典回覆沒有收錄

  Rule: AI 服務失敗時，請 AI 解釋必須回覆失敗

    Example: AI 解釋暫時無法使用時請 AI 解釋片語 long story short
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      And AI 解釋暫時無法使用
      And 在句子 "So long story short, we stayed home." 選取 "英文" 片語 "long story short"
      When 請 AI 解釋
      Then 系統回覆 AI 解釋失敗

  Rule: 查詢有詞形變化的單字時，必須回傳原形與原形的辭典解釋

    Example: 在日文句子點選動詞 行きました
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      When 在句子 "映画を見に行きました。" 點選 "日文" 單字 "行きました"
      Then 辭典解釋為原形 "行く" 的 "去"

  Rule: 查詢沒有辭典的語言時，必須回覆沒有可用的辭典

    Example: 在法文句子點選單字 café
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."，自動翻譯成英文為 "I like this coffee."；法文沒有辭典，"café" 的機器翻譯是「咖啡」
      When 在句子 "J'aime ce café." 點選 "法文" 單字 "café"
      Then 辭典回覆沒有可用的辭典

  Rule: 母語沒有可用的辭典時，查詢辭典必須回覆沒有可用的辭典

    Scenario Outline: 母語改為<母語>後在英文句子點選單字 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 在網站把母語改為 "<母語>"
      # 預設值：英文辭典只以繁體中文解釋
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典回覆沒有可用的辭典

      Examples:
        | 母語     |
        | 韓文     |
        | 簡體中文 |
