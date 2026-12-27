@module:複習
Feature: 翻卡複習

  Rule: 進入複習時，必須分別提供到期與新卡的張數

    Example: call it a day 與 apple 都還沒複習過時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 進入複習
      Then 複習顯示到期 0 張、新卡 2 張

    Example: apple 今天到期、call it a day 還沒複習過時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      When 進入複習
      Then 複習顯示到期 1 張、新卡 1 張

  Rule: 複習的卡片必須附上翻譯與全部例句

    Example: 進入複習看到 call it a day
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 進入複習
      Then 下一張卡片附上下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |

    Example: apple 有 2 句例句時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在單字庫把 "apple" 切換為 "已熟練"
      # 預設值：從已熟練切回記憶中時，會多存一句這次的例句
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "Apple pie is great."
      And "apple" 已連續記得 1 次，今天到期
      When 進入複習
      # 預設值：同一張卡片的第 2 句例句起，原文與翻譯欄留白
      Then 下一張卡片附上下列內容：
        | 原文  | 翻譯 | 例句                         |
        | apple | 蘋果 | I ate an apple this morning. |
        |       |      | Apple pie is great.          |

  Rule: 日文卡片有讀音時，必須提供讀音

    Example: 把當前學習語言切換為日文後進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      When 進入複習
      Then 下一張卡片的讀音是 "いきました"

  Rule: 複習只能包含當前學習語言中記憶中的單字與片語

    Example: 當前學習語言是英文時看完 call it a day 與 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 對 "call it a day" 選擇 "記得"
      When 對 "apple" 選擇 "記得"
      # 預設值：單字庫還有 home 與行きました，但 home 是已熟練、行きました是日文
      Then 沒有下一張卡片

    Example: 當前學習語言是日文時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      When 進入複習
      Then 複習顯示到期 0 張、新卡 1 張
      And 下一張卡片是 "行きました"

  Rule: 切換回原本的學習語言後，必須保留該語言的複習進度

    Example: apple 今天到期時切換為日文，再切換回英文
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 在網站選擇當前學習語言 "日文"
      And 在網站選擇當前學習語言 "英文"
      When 進入複習
      Then 複習顯示到期 1 張、新卡 1 張
      And 下一張卡片是 "apple"

  Rule: 選擇忘記或記得後，必須換下一張

    Example: call it a day 選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      # 預設值：2 張新卡依加入順序是 call it a day、apple
      And 進入複習
      When 對 "call it a day" 選擇 "記得"
      Then 下一張卡片是 "apple"

    Example: 今天到期的 apple 選擇忘記
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 進入複習
      When 對 "apple" 選擇 "忘記"
      Then 下一張卡片是 "call it a day"

  Rule: 到期的卡片必須先於新卡出現

    Example: apple 今天到期、較早加入的 call it a day 是新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      When 進入複習
      Then 下一張卡片是 "apple"

  Rule: 有多張到期的卡片時，必須先出現到期日最早的

    Example: call it a day 今天到期、apple 昨天到期
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "call it a day" 已連續記得 1 次，今天到期
      And "apple" 已連續記得 1 次，1 天前到期
      When 進入複習
      Then 下一張卡片是 "apple"

  Rule: 新卡必須依加入順序出現

    Example: 先加入 call it a day、再加入 apple，都還沒複習過
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 進入複習
      Then 下一張卡片是 "call it a day"

  Rule: 今天沒有其他卡片時，忘記的卡片必須立即再出現

    Example: 忘記 apple 後，看完最後一張新卡 call it a day
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "忘記"
      # 預設值：忘記的卡片平常要等 10 分鐘，但今天已經沒有其他卡片，所以馬上再出現
      When 對 "call it a day" 選擇 "記得"
      Then 下一張卡片是 "apple"

    Example: 日文只有行きました一張卡片，選擇忘記
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And "行きました" 已連續記得 3 次，今天到期
      And 進入複習
      # 預設值：忘記的卡片平常要等 10 分鐘，但今天已經沒有其他卡片，所以馬上再出現
      When 對 "行きました" 選擇 "忘記"
      Then 下一張卡片是 "行きました"

  Rule: 忘記的卡片等待時間到之前，必須先出現其他卡片

    Example: 忘記 apple 後過了 9 分鐘，call it a day 還沒看過
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "忘記"
      And 9 分鐘後
      # 預設值：忘記的卡片要等 10 分鐘
      When 進入複習
      Then 下一張卡片是 "call it a day"

  Rule: 忘記的卡片等待時間到之後，必須優先於其他卡片出現

    Example: 忘記 apple 後過了 10 分鐘，今天到期的 call it a day 還沒看過
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，1 天前到期
      And "call it a day" 已連續記得 1 次，今天到期
      # 預設值：apple 較早到期，所以先出現
      And 進入複習
      And 對 "apple" 選擇 "忘記"
      And 10 分鐘後
      # 預設值：忘記的卡片要等 10 分鐘
      When 進入複習
      Then 下一張卡片是 "apple"

  Rule: 有多張忘記的卡片時，必須先出現最早忘記的

    Example: 先忘記 apple，1 分鐘後忘記 call it a day
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "忘記"
      And 1 分鐘後
      When 對 "call it a day" 選擇 "忘記"
      Then 下一張卡片是 "apple"

    Example: 先忘記 apple、1 分鐘後忘記 call it a day，兩張都等了 10 分鐘以上
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "忘記"
      And 1 分鐘後
      And 對 "call it a day" 選擇 "忘記"
      And 10 分鐘後
      When 進入複習
      Then 下一張卡片是 "apple"

  Rule: 忘記後，連續記得的次數必須從第 1 次重新計算

    Example: 連續記得 3 次的行きました忘記後選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And "行きました" 已連續記得 3 次，今天到期
      And 進入複習
      And 對 "行きました" 選擇 "忘記"
      When 對 "行きました" 選擇 "記得"
      # 預設值：忘記後從第 1 次重新算；如果沒有忘記，會是第 4 次，14 天後才再出現
      Then "行きました" 在 1 天後再出現

    Example: 連續記得 3 次的行きました忘記後選擇記得，1 天後到期再選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And "行きました" 已連續記得 3 次，今天到期
      And 進入複習
      And 對 "行きました" 選擇 "忘記"
      And 對 "行きました" 選擇 "記得"
      And 過了 1 天
      And 進入複習
      When 對 "行きました" 選擇 "記得"
      # 預設值：這是忘記後第 2 次記得
      Then "行きました" 在 3 天後再出現

  Rule: 到期的那天，卡片必須再出現

    Example: 2 張新卡都選擇記得，1 天後再進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 對 "call it a day" 選擇 "記得"
      And 對 "apple" 選擇 "記得"
      # 預設值：2 張都是第 1 次記得，1 天後再出現
      And 過了 1 天
      When 進入複習
      Then 複習顯示到期 2 張、新卡 0 張

    Example: 連續記得 5 次的 apple 再選擇記得，60 天後再進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 5 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "記得"
      # 預設值：連續第 6 次記得，60 天後再出現
      And 過了 60 天
      When 進入複習
      Then 複習顯示到期 1 張、新卡 1 張
      And 下一張卡片是 "apple"

  Rule: 同一次選擇重試時，只能計入一次

    Example: call it a day 選擇記得時服務無法連線，恢復後重試
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And LinguaFlow 服務無法連線
      And 對 "call it a day" 選擇 "記得"
      And LinguaFlow 服務恢復連線
      When 重試保存複習結果
      # 預設值：只算第 1 次記得
      Then "call it a day" 在 1 天後再出現
      And 下一張卡片是 "apple"

    Example: call it a day 選擇記得已經保存，但沒有收到結果而重試
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 對 "call it a day" 選擇 "記得"
      # 預設值：這次選擇已經保存，但網站沒有收到結果，所以把同一次選擇再送一次
      When 重試保存複習結果
      # 預設值：只算第 1 次記得；如果算成 2 次，會是 3 天後才再出現
      Then "call it a day" 在 1 天後再出現
      And 下一張卡片是 "apple"

  Rule: 跨過午夜後才重試時，間隔必須從按下選擇的那天算起

    Example: 對 apple 選擇記得時服務無法連線，過了 1 天才重試
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，今天到期
      And 進入複習
      And LinguaFlow 服務無法連線
      And 對 "apple" 選擇 "記得"
      And 過了 1 天
      And LinguaFlow 服務恢復連線
      When 重試保存複習結果
      # 預設值：連續第 2 次記得，從按下的那天算起 3 天後再出現；重試時已經過了 1 天，所以剩 2 天
      Then "apple" 在 2 天後再出現

  Rule: 卡片已在別處選過、刪除或改成已熟練時，不能計入這次選擇並必須換下一張

    Example: 正在看的 call it a day 已在另一個分頁選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 在另一個分頁對 "call it a day" 選擇 "記得"
      When 對 "call it a day" 選擇 "記得"
      Then 這次選擇沒有計入
      And 下一張卡片是 "apple"

    Example: 正在看的 call it a day 已從單字庫刪除
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 確認刪除單字庫項目 "call it a day"
      When 對 "call it a day" 選擇 "記得"
      Then 這次選擇沒有計入
      And 下一張卡片是 "apple"

    Example: 正在看的 call it a day 已在單字庫改成已熟練
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 在單字庫把 "call it a day" 切換為 "已熟練"
      When 對 "call it a day" 選擇 "記得"
      Then 這次選擇沒有計入
      And 下一張卡片是 "apple"

  Rule: 複習的日期必須以使用者電腦的當地日期判斷

    Example: 電腦在紐西蘭，當地剛過午夜，apple 當地今天到期
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 電腦的時區是 "紐西蘭"
      # 預設值：這時臺灣還是 2026-12-21，用臺灣的日期算就會變成還沒到期
      And 今天是 "2026-12-22"，電腦的時間是 "00:30"
      And "apple" 已連續記得 1 次，今天到期
      When 進入複習
      Then 複習顯示到期 1 張、新卡 1 張

    Example: 電腦在夏威夷，當地快到午夜，apple 當地明天才到期
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 電腦的時區是 "夏威夷"
      # 預設值：這時臺灣已經是 2026-12-22，用臺灣的日期算就會提早到期
      And 今天是 "2026-12-21"，電腦的時間是 "23:30"
      And "apple" 已連續記得 1 次，1 天後到期
      When 進入複習
      Then 複習顯示到期 0 張、新卡 1 張

    Scenario Outline: 電腦在<時區>、當地是 <今天> <時間> 時對新卡選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 電腦的時區是 "<時區>"
      # 預設值：紐西蘭已經是 2026-12-22 時，臺灣還是 2026-12-21；夏威夷還是 2026-12-21 時，臺灣已經是 2026-12-22
      And 今天是 "<今天>"，電腦的時間是 "<時間>"
      And 進入複習
      When 對 "call it a day" 選擇 "記得"
      # 預設值：第 1 次記得，從電腦當地的今天算起 1 天後再出現
      Then "call it a day" 在 1 天後再出現

      Examples:
        | 時區   | 今天       | 時間  |
        | 紐西蘭 | 2026-12-22 | 00:30 |
        | 夏威夷 | 2026-12-21 | 23:30 |

  Rule: 複習的時刻不合格時，不能保存選擇

    Scenario Outline: 送出的時刻<問題>時選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 進入複習
      And 之後送出的時刻 "<問題>"
      When 對 "call it a day" 選擇 "記得"
      Then 系統拒絕這次操作，因為 "時刻不正確"

      Examples:
        | 問題     |
        | 沒有時區 |
        | 沒有附上 |

  Rule: 尚未選擇學習語言時，複習必須回覆尚未選擇學習語言

    Example: 尚未選擇學習語言時進入複習
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 進入複習
      Then 複習回覆尚未選擇學習語言

  Rule: 沒有記憶中的項目時，複習必須回覆沒有可複習的內容

    Example: 單字庫是空的時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 進入複習
      Then 複習回覆沒有可複習的內容

    Example: 日文只有已熟練的行きました時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 在單字庫把 "行きました" 切換為 "已熟練"
      When 進入複習
      Then 複習回覆沒有可複習的內容
