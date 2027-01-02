@module:發音
Feature: 選擇語音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 選擇是自動時，英文必須優先用美國的語音

    Example: 英國的 Hazel 排在美國的 Zira 前面時按下卡片的發音
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Hazel | 英文（英國） | 本機語音 |
        | Zira  | 英文（美國） | 本機語音 |
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以語音 "Zira" 念出 "call it a day"

  Rule: 沒有選過語音時，選擇的語音必須是自動

    Example: 第一次開啟設定
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      When 點選側邊選單的 "設定"
      Then 選擇的語音是 "自動"

  Rule: 設定頁必須只列出自動與能念當前學習語言的語音

    Example: 電腦另有日文的 Ayumi 時開啟設定
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
        | Ayumi | 日文         | 本機語音 |
      When 點選側邊選單的 "設定"
      Then 可以選擇的語音依序為 "自動、Zira（美國）、Hazel（英國）"

  Rule: 按下試聽後，必須以目前選的語音念出一段當前學習語言的內容

    Example: 選擇 Hazel（英國）後按下試聽
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      When 按下試聽
      Then 以語音 "Hazel" 試聽一段 "英文"

  Rule: 沒有按下試聽時，不能念出任何內容

    Example: 開啟設定後選擇 Hazel（英國）
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      When 點選側邊選單的 "設定"
      And 在網站的設定選擇語音 "Hazel（英國）"
      Then 沒有念出任何內容

  Rule: 試聽時換選語音或離開設定頁，必須停止試聽

    Example: 試聽還沒念完就改選 Hazel（英國）
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 每次發音要 5 秒才念完
      And 點選側邊選單的 "設定"
      And 按下試聽
      When 在網站的設定選擇語音 "Hazel（英國）"
      Then 已停止試聽

    Example: 試聽還沒念完就切換到單字庫
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 每次發音要 5 秒才念完
      And 點選側邊選單的 "設定"
      And 按下試聽
      When 點選側邊選單的 "單字庫"
      Then 已停止試聽

  Rule: 選擇語音後，單字卡片必須以選的語音念出

    Example: 選擇 Hazel（英國）後在 call it a day 按下發音
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以語音 "Hazel" 念出 "call it a day"

  Rule: 選擇語音後，解釋面板必須以選的語音念出

    Example: 選擇 Hazel（英國）後在 apple 的解釋面板按下發音
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 按下解釋面板的發音
      Then 以語音 "Hazel" 念出 "apple"

  Rule: 每種學習語言必須各自保存選擇的語音

    Example: 英文選 Hazel、日文選 Ayumi 後切換回英文
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
        | Ayumi | 日文         | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 在網站選擇當前學習語言 "日文"
      And 在網站的設定選擇語音 "Ayumi（日本）"
      When 在網站選擇當前學習語言 "英文"
      Then 選擇的語音是 "Hazel（英國）"

  Rule: 重新開啟瀏覽器後，選擇的語音必須維持不變

    Example: 選擇 Hazel（英國）後重新開啟瀏覽器
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      When 重新開啟瀏覽器
      And 點選側邊選單的 "設定"
      Then 選擇的語音是 "Hazel（英國）"

  Rule: 選的語音已不在電腦上時，必須改用自動挑選的語音

    Example: 選擇 Hazel（英國）後從電腦移除，再按下卡片的發音
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 從電腦移除語音 "Hazel"
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      Then 以語音 "Zira" 念出 "call it a day"

  Rule: 選的語音已不在電腦上時，設定頁必須說明找不到

    Example: 選擇 Hazel（英國）後從電腦移除，再開啟設定
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 在網站的設定選擇語音 "Hazel（英國）"
      And 從電腦移除語音 "Hazel"
      When 點選側邊選單的 "設定"
      Then 設定頁說明找不到語音 "Hazel"，先改用自動

  Rule: 儲存語音失敗時，必須說明失敗並可以重試

    Example: 網站連不上服務時改選 Hazel（英國）
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 點選側邊選單的 "設定"
      And 網站連不上 LinguaFlow 服務
      When 在網站的設定選擇語音 "Hazel（英國）"
      Then 設定頁提示 "儲存失敗"，並可以重試

  Rule: 儲存語音失敗時，選擇的語音不能改變

    Example: 網站連不上服務時改選 Hazel（英國）
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 點選側邊選單的 "設定"
      And 網站連不上 LinguaFlow 服務
      When 在網站的設定選擇語音 "Hazel（英國）"
      Then 目前的語音仍是 "自動"

  Rule: 選的線上語音連不上網路時，必須說明無法發音，不能改用其他語音

    Example: 選了需要網路的 Google US English 後，在沒有網路時按下卡片的發音
      Given 電腦有下列語音：
        | 名稱              | 語言         | 種類     |
        | Zira              | 英文（美國） | 本機語音 |
        | Google US English | 英文（美國） | 線上語音 |
      And 在網站的設定選擇語音 "Google US English（美國，需要網路）"
      And 線上語音連不上網路
      And 點選側邊選單的 "複習"
      When 按下卡片的發音
      # 預設值：電腦另有本機語音 Zira，但不會改用它念
      Then 卡片說明無法發音是因為 "英文的語音沒有回應"，並且可以再按一次

  Rule: 選擇線上語音時，必須說明需要網路與會傳出的內容

    Example: 選擇 Google US English
      Given 電腦有下列語音：
        | 名稱              | 語言         | 種類     |
        | Zira              | 英文（美國） | 本機語音 |
        | Google US English | 英文（美國） | 線上語音 |
      When 在網站的設定選擇語音 "Google US English（美國，需要網路）"
      Then 設定頁說明選的語音需要網路，以及會傳出的內容

  Rule: 沒有可用的語音時，設定頁必須說明沒有

    Example: 電腦沒有日文的語音時開啟設定
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      When 點選側邊選單的 "設定"
      Then 設定頁說明沒有 "日文" 的語音

  Rule: 沒有可用的語音時，新增語音的提問必須自動展開並列出步驟

    Example: 電腦沒有日文的語音時開啟設定
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      When 點選側邊選單的 "設定"
      Then 新增語音的提問已經展開，步驟依序為 "在 Windows 的語音設定按新增語音、勾選語言並新增、重新開啟瀏覽器後回來選擇"

  Rule: 有可用的語音時，新增語音的提問必須點開後才顯示步驟

    Example: 還沒點開提問
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      When 點選側邊選單的 "設定"
      Then 新增語音的提問是收合的

    Example: 點開提問
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 點選側邊選單的 "設定"
      When 點開新增語音的提問
      Then 新增語音的提問已經展開，步驟依序為 "在 Windows 的語音設定按新增語音、勾選語言並新增、重新開啟瀏覽器後回來選擇"

  Rule: 按下新增語音後，必須打開 Windows 的語音設定

    Example: 電腦沒有日文的語音時按下新增語音
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      And 點選側邊選單的 "設定"
      When 按下新增語音
      Then 打開 Windows 的語音設定

  Rule: 加裝語音並重新開啟瀏覽器後，必須能選擇新的語音

    Example: 加裝日文的四個語音後重新開啟瀏覽器
      Given 在網站選擇當前學習語言 "日文"
      And 電腦沒有 "日文" 的語音
      And 點選側邊選單的 "設定"
      And 按下新增語音
      # 預設值：Windows 的日文語音一次會裝好四個
      And 在 Windows 的語音設定加裝下列語音：
        | 名稱   | 語言 | 種類     |
        | Ayumi  | 日文 | 本機語音 |
        | Haruka | 日文 | 本機語音 |
        | Ichiro | 日文 | 本機語音 |
        | Sayaka | 日文 | 本機語音 |
      When 重新開啟瀏覽器
      And 點選側邊選單的 "設定"
      Then 可以選擇的語音依序為 "自動、Ayumi（日本）、Haruka（日本）、Ichiro（日本）、Sayaka（日本）"

  Rule: 不是 Windows 時，不能顯示新增語音的按鈕與步驟

    Example: 電腦不是 Windows 時點開提問
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 電腦不是 Windows
      And 點選側邊選單的 "設定"
      When 點開新增語音的提問
      Then 新增語音的提問只說明在系統的語音設定中加裝，沒有新增語音的按鈕與步驟

  Rule: 設定頁必須說明裝好後找不到語音時怎麼辦

    Example: 點開裝好後找不到語音的問答
      Given 電腦有下列語音：
        | 名稱  | 語言         | 種類     |
        | Zira  | 英文（美國） | 本機語音 |
        | Hazel | 英文（英國） | 本機語音 |
      And 點選側邊選單的 "設定"
      When 點開裝好後找不到語音的問答
      Then 設定頁說明裝好後找不到語音時要重新開啟瀏覽器
