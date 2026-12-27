@module:發音
Feature: 卡片發音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 沒有按下發音時，不能念出任何內容

    Example: 只進入複習
      Given 電腦有 "英文" 的本機語音
      When 點選側邊選單的 "複習"
      Then 沒有念出任何內容

    Example: 翻面後換下一張
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      When 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      Then 沒有念出任何內容

    Example: 在正面按過一次發音後翻面
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      And 按下卡片的發音
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 沒有再念出任何內容

  Rule: 按下發音後，必須以當前學習語言念出單字或片語

    Example: 在 call it a day 的正面按下發音
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以 "英文" 念出 "call it a day"

  Rule: 發音不能使卡片翻面

    Example: 在 call it a day 的正面按下發音
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 卡片正面只顯示 "call it a day"

  Rule: 沒有本機語音時，必須改用線上語音

    Example: 只有日文的線上語音時在行きました按下發音
      Given 在網站選擇當前學習語言 "日文"
      And 電腦只有 "日文" 的線上語音
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以 "日文" 念出 "行きました"

  Rule: 沒有可用的語音時，卡片的發音必須標示為不能按並說明原因

    Example: 沒有日文的語音時進入複習
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      When 點選側邊選單的 "複習"
      Then 卡片的發音不能按，並說明原因

  Rule: 沒有可用的語音時，複習的其他操作必須照常

    Example: 沒有日文的語音時，對行きました選擇記得
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      And 點選側邊選單的 "複習"
      When 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "記得"
      Then 複習結果為複習了 1 張、忘記過 0 張

  Rule: 有本機語音時，必須使用本機語音

    Example: 同時有英文的本機語音與線上語音
      Given 電腦有 "英文" 的本機語音與線上語音
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以 "英文" 的本機語音念出 "call it a day"

  Rule: 翻面後也必須能發音

    Example: 在 call it a day 的背面按下發音
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      When 按下卡片的發音
      Then 以 "英文" 念出 "call it a day"

  Rule: 念的途中再按一次發音時，必須停下並從頭念

    Example: call it a day 還沒念完就再按一次
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 點選側邊選單的 "複習"
      And 按下卡片的發音
      When 按下卡片的發音
      Then 停下前一次，從頭念出 "call it a day"

  Rule: 換下一張或離開複習時，必須停止發音

    Example: call it a day 還沒念完就選擇記得
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 按下卡片的發音
      When 對 "call it a day" 選擇 "記得"
      Then 已停止念 "call it a day"

    Example: call it a day 還沒念完就切換到單字庫
      Given 電腦有 "英文" 的本機語音
      And 每次發音要 5 秒才念完
      And 點選側邊選單的 "複習"
      And 按下卡片的發音
      When 點選側邊選單的 "單字庫"
      Then 已停止念 "call it a day"

  Rule: 發音失敗時，必須說明原因並可以再按一次

    Example: 只有線上語音而且電腦沒有網路
      Given 在網站選擇當前學習語言 "日文"
      And 電腦只有 "日文" 的線上語音
      And 線上語音連不上網路
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 卡片說明無法發音是因為 "電腦沒有連上網路"，並且可以再按一次

    Example: 線上語音一直沒有回應
      Given 在網站選擇當前學習語言 "日文"
      And 電腦只有 "日文" 的線上語音
      And 線上語音沒有回應
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 卡片說明無法發音是因為 "日文的語音沒有回應"，並且可以再按一次

  Rule: 使用本機語音時，必須在時限內開始念

    Example: 在 call it a day 按下發音
      Given 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 在 1 秒內開始念 "call it a day"

  Rule: 使用線上語音時，只能送出按下發音的單字或片語與它的語言

    Example: 在行きました的背面按下發音
      Given 在網站選擇當前學習語言 "日文"
      And 電腦只有 "日文" 的線上語音
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      When 按下卡片的發音
      # 預設值：背面有翻譯與例句，但這些都不會送出
      Then 線上語音只收到 "行きました" 與語言 "日文"
