Feature: 卡片發音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫依加入順序有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 發音必須以當前學習語言念出，不能自動念也不能翻面

    # 涵蓋：US2、FR-015、FR-016
    Example: AC-04 電腦有英文的本機語音時，在 call it a day 的正面按發音後翻面
      Given 電腦有 "英文" 的本機語音
      When 點選側邊選單的 "複習"
      Then 沒有念出任何內容
      When 按下卡片的發音
      Then 以 "英文" 念出 "call it a day"
      And 卡片正面只顯示 "call it a day"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 沒有再念出任何內容

  Rule: 沒有本機語音時必須改用線上語音

    # 涵蓋：US2、FR-016
    Example: AC-05 電腦沒有日文的本機語音、只有日文的線上語音時，在行きました的正面按發音
      Given 在網站選擇當前學習語言 "日文"
      And 電腦只有 "日文" 的線上語音
      When 點選側邊選單的 "複習"
      And 按下卡片的發音
      Then 以 "日文" 念出 "行きました"

  Rule: 完全沒有語音時不能影響複習

    # 涵蓋：US2、FR-016
    Example: AC-06 電腦沒有任何日文的語音時，複習行きました
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      When 點選側邊選單的 "複習"
      Then 卡片的發音不能按，並說明原因
      When 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "記得"
      Then 複習結果為複習了 1 張、忘記過 0 張
