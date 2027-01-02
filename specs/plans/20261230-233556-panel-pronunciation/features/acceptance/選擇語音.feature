Feature: 選擇語音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 語音一開始必須是自動，改選後必須用在解釋面板與單字卡片

    # 涵蓋：US4、FR-015、FR-017、FR-018、FR-019
    Example: AC-09 語音是自動時在卡片按發音，再到設定頁改選 Hazel（英國）
      # 預設值：Zira 與 Hazel 都裝在電腦上；自動挑選英文語音時優先用美國的
      Given 電腦有美國英文的語音 "Zira" 與英國英文的語音 "Hazel"
      When 開啟網站的複習
      And 按下卡片的發音
      Then 以語音 "Zira" 念出 "call it a day"
      When 開啟網站的設定
      Then 選擇的語音是 "自動"
      And 可以選擇的語音依序為 "自動、Zira（美國）、Hazel（英國）"
      When 選擇語音 "Hazel（英國）"
      And 按下試聽
      Then 以語音 "Hazel" 念出一段英文
      When 開啟網站的複習
      And 按下卡片的發音
      Then 以語音 "Hazel" 念出 "call it a day"
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 按下解釋面板的發音
      Then 以語音 "Hazel" 念出 "apple"

  Rule: 設定頁必須帶使用者在電腦上新增語音，加裝後必須能選擇

    # 涵蓋：US4、FR-017、FR-020
    Example: AC-10 電腦沒有日文的語音時按下新增語音，照步驟加裝後再開啟設定頁
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      When 開啟網站的設定
      Then 設定頁說明沒有 "日文" 的語音
      And 新增語音的提問已經展開，步驟依序為 "在 Windows 的語音設定按新增語音、勾選語言並新增、重新開啟瀏覽器後回來選擇"
      When 按下新增語音
      Then 打開 Windows 的語音設定
      # 預設值：Windows 的日文語音一次會裝好四個
      When 在 Windows 的語音設定加裝 "日文" 的語音
      And 重新開啟瀏覽器
      And 開啟網站的設定
      Then 可以選擇的語音依序為 "自動、Ayumi（日本）、Haruka（日本）、Ichiro（日本）、Sayaka（日本）"

  Rule: 儲存語音失敗時，必須說明失敗並可以重試，使用的語音維持原本的

    # 開發發現：ui-ux-plan；`specs/plans/20261230-233556-panel-pronunciation/spec.md` 的 FR-017 只寫每種學習語言各自保存選擇，沒有寫儲存失敗時怎麼處理；UI 契約的 UI-04「儲存語音失敗」定為和同一頁儲存學習語言失敗時相同
    @開發發現
    Example: AC-12 服務無法使用時，在設定頁改選 Hazel（英國）
      Given 電腦有美國英文的語音 "Zira" 與英國英文的語音 "Hazel"
      When 開啟網站的設定
      And LinguaFlow 服務停止
      And 選擇語音 "Hazel（英國）"
      Then 設定頁提示 "儲存失敗"，並可以重試
      And 目前的語音仍是 "自動"

  Rule: 選了線上語音而電腦沒有連上網路時，必須說明無法發音，不能改用其他語音念

    # 開發發現：ui-ux-plan；`specs/plans/20261230-233556-panel-pronunciation/spec.md` 的 FR-015 只寫選的語音不在電腦上時改用自動，沒有寫選的線上語音因沒有網路而念不出來時怎麼處理；沿用的「沒有連上網路」說明寫這台電腦只有線上語音，另有本機語音時不正確；UI 契約的共用約定「發音的三種說明」定為顯示語音沒有回應
    @開發發現
    Example: AC-13 選了需要網路的語音後，在沒有網路時按卡片的發音
      Given 電腦有美國英文的本機語音 "Zira" 與線上語音 "Google US English"
      And 在網站的設定選擇語音 "Google US English（美國，需要網路）"
      And 電腦沒有連上網路
      When 開啟網站的複習
      And 按下卡片的發音
      Then 卡片說明無法發音是因為 "英文的語音沒有回應"，並且可以再按一次
