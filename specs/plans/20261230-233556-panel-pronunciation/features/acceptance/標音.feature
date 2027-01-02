Feature: 標音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 單字與片語必須顯示它的語言的標音

    # 涵蓋：US3、FR-009、FR-010、FR-011、FR-014
    Example: AC-05 在解釋面板看 apple，再到複習看 call it a day 的卡片
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文的標音是 KK 音標，畫面上沒有其他音標
      Then 解釋面板在 "apple" 旁顯示標音 "[ˋæpḷ]"
      When 開啟網站的複習
      Then 卡片正面只顯示 "call it a day"、標音 "[kɔl ɪt ə de]" 與發音按鈕
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 卡片背面在 "call it a day" 旁顯示標音 "[kɔl ɪt ə de]"

    # 涵蓋：US3、FR-010、FR-011
    Example: AC-06 當前學習語言改成日文後複習行きました
      Given 在網站選擇當前學習語言 "日文"
      When 開啟網站的複習
      # 預設值：日文的標音是平假名讀音
      Then 卡片正面只顯示 "行きました"、標音 "いきました" 與發音按鈕
      When 點一下 "行きました" 的卡片，翻到背面
      Then 卡片背面在 "行きました" 旁顯示標音 "いきました"

  Rule: 查不到標音時，不能顯示標音，其他操作照常

    # 涵蓋：US3、FR-012、FR-013、NFR-004
    Example: AC-08 在法文影片點選還沒有標音資料的 café 後按發音
      Given 電腦有 "法文" 的本機語音
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文還沒有標音資料
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板沒有標音
      When 按下解釋面板的發音
      Then 以 "法文" 念出 "café"
