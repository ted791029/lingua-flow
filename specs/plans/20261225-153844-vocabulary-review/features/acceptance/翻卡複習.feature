Feature: 翻卡複習

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫依加入順序有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 複習必須先看到正面再翻面，記得的卡片必須依連續記得的次數安排下次複習

    # 涵蓋：US1、FR-001、FR-002、FR-003、FR-004、FR-005、FR-007、FR-010
    Example: AC-01 第一次複習英文的 2 張新卡都記得，1 天後再進入複習
      When 點選側邊選單的 "複習"
      # 預設值：側邊選單只顯示到期的張數，不含新卡
      Then 側邊選單的 "複習" 旁沒有顯示張數
      And 複習顯示到期 0 張、新卡 2 張
      And 卡片正面只顯示 "call it a day"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |
      When 對 "call it a day" 選擇 "記得"
      Then 卡片正面只顯示 "apple"
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      Then 複習結果為複習了 2 張、忘記過 0 張
      # 預設值：2 張都是第 1 次記得，所以 1 天後再出現；連續記得越多次，隔越久
      When 過了 1 天
      And 點選側邊選單的 "複習"
      Then 側邊選單的 "複習" 旁顯示 2
      And 複習顯示到期 2 張、新卡 0 張

  Rule: 忘記的卡片必須當天再出現直到記得，連續記得的次數必須從第 1 次重新計算

    # 涵蓋：US1、FR-005、FR-006、FR-007、FR-010
    Example: AC-02 連續記得 3 次的 apple 到期時忘記，看完新卡後再記得，1 天後再進入複習
      Given "apple" 已連續記得 3 次，今天到期
      When 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張
      And 卡片正面只顯示 "apple"
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "忘記"
      Then 卡片正面只顯示 "call it a day"
      When 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      # 預設值：忘記的卡片平常要等 10 分鐘，但今天已經沒有其他卡片，所以馬上再出現
      Then 卡片正面只顯示 "apple"
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      # 預設值：apple 出現過 2 次，只算 1 張
      Then 複習結果為複習了 2 張、忘記過 1 張
      # 預設值：apple 忘記後從第 1 次重新算，call it a day 也是第 1 次記得，所以都是 1 天後再出現
      When 過了 1 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 2 張、新卡 0 張

  Rule: 每次選擇必須立即保存，保存失敗時必須停在同一張

    # 涵蓋：US1、FR-009、NFR-002
    Example: AC-03 服務無法連線時選擇記得，恢復後重試，再重新開啟瀏覽器繼續複習
      When 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And LinguaFlow 服務無法連線
      And 對 "call it a day" 選擇 "記得"
      Then 複習顯示保存失敗的原因與重試的操作
      And 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |
      When LinguaFlow 服務恢復連線
      And 重試保存複習結果
      Then 卡片正面只顯示 "apple"
      When 重新開啟瀏覽器
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 0 張、新卡 1 張
      And 卡片正面只顯示 "apple"

  Rule: 保存失敗後必須重試同一次選擇，不能改選另一個

    # 開發發現：ui-ux-plan；`specs/plans/20261225-153844-vocabulary-review/spec.md` 的 FR-009 只寫停在同一張並提供「重試」，沒有寫這時能不能改選另一個；失敗時第一次的選擇可能已經保存，改選會被當成別處選過而不計入（`specs/plans/20261225-153844-vocabulary-review/research.md` 的 R-02）
    @開發發現
    Example: AC-15 服務無法連線時選擇記得
      When 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And LinguaFlow 服務無法連線
      And 對 "call it a day" 選擇 "記得"
      Then 複習顯示保存失敗的原因與重試的操作
      And 複習的 "忘記" 與 "記得" 不能按
