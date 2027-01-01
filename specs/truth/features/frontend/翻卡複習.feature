@module:複習
Feature: 翻卡複習

  Rule: 沒有到期的卡片時，側邊選單的複習旁不能顯示數字

    Example: 只有 2 張新卡時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 點選側邊選單的 "複習"
      # 預設值：側邊選單只顯示到期的張數，不含新卡
      Then 側邊選單的 "複習" 旁沒有顯示張數

  Rule: 有到期的卡片時，側邊選單的複習旁必須顯示到期的張數

    Example: call it a day 與 apple 都到期時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "call it a day" 已連續記得 1 次，今天到期
      And "apple" 已連續記得 1 次，今天到期
      When 點選側邊選單的 "複習"
      Then 側邊選單的 "複習" 旁顯示 2

    Example: apple 到期、call it a day 是新卡時打開首頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 1 次，今天到期
      When 打開網站
      Then 側邊選單的 "複習" 旁顯示 1

  Rule: 進入複習時，必須分別提供到期與新卡的張數

    Example: call it a day 與 apple 都是新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 點選側邊選單的 "複習"
      Then 複習顯示到期 0 張、新卡 2 張

    Example: apple 到期、call it a day 是新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      When 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張

  Rule: 翻面前，卡片只能顯示單字或片語

    Example: 進入複習看到第一張新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 點選側邊選單的 "複習"
      # 預設值：新卡依加入順序出現，call it a day 比 apple 早加入
      Then 卡片正面只顯示 "call it a day"

  Rule: 翻面後，卡片必須顯示翻譯與例句

    Example: 把 call it a day 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |

    Example: 把有 2 句例句的法文 café 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café | 咖啡 | 記憶中 | Je bois un café. |
        |      |      |      |        | J'aime ce café.  |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      When 點一下 "café" 的卡片，翻到背面
      Then 卡片背面顯示下列內容：
        | 原文 | 翻譯 | 例句             |
        | café | 咖啡 | Je bois un café. |
        |      |      | J'aime ce café.  |

  Rule: 卡片背面的例句不能有換人說話的符號

    Example: 把例句存有換人說話符號的 store 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                       |
        | 英文 | store | 商店 | 記憶中 | >> We walked to the store. |
      # 預設值：store 到期，所以比新卡 call it a day 先出現
      And "store" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      When 點一下 "store" 的卡片，翻到背面
      Then 卡片背面顯示下列內容：
        | 原文  | 翻譯 | 例句                    |
        | store | 商店 | We walked to the store. |

  Rule: 翻面前，不能選擇忘記或記得

    Example: 還沒翻面時看可以按的操作
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      When 點選側邊選單的 "複習"
      Then 卡片下方的操作只有 "翻面"

    Example: 還沒翻面就按下忘記的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      # 按鍵：1
      When 在複習按下 "忘記" 的按鍵
      Then 卡片正面只顯示 "call it a day"

    Example: 還沒翻面就按下記得的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      # 按鍵：2
      When 在複習按下 "記得" 的按鍵
      Then 卡片正面只顯示 "call it a day"

  Rule: 選擇忘記或記得後，必須換下一張

    Scenario Outline: 看完 call it a day 後選擇<選擇>
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      When 對 "call it a day" 選擇 "<選擇>"
      # 預設值：新卡依加入順序出現，call it a day 的下一張是 apple
      Then 卡片正面只顯示 "apple"

      Examples:
        | 選擇 |
        | 忘記 |
        | 記得 |

  Rule: 卡片都完成後，必須顯示這次複習與忘記過的張數，同一張只算一次

    Example: 2 張新卡都記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      Then 複習結果為複習了 2 張、忘記過 0 張

    Example: apple 忘記後再次出現時記得，call it a day 一次就記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "忘記"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      # 預設值：apple 出現過 2 次，只算 1 張
      Then 複習結果為複習了 2 張、忘記過 1 張

  Rule: 選擇今天先到這裡後，必須顯示今天還有幾張

    Example: 還沒選擇任何一張就停下
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      When 選擇 "今天先到這裡"
      Then 複習結果顯示今天還有 2 張

    Example: 對 call it a day 選擇記得後停下
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      When 選擇 "今天先到這裡"
      Then 複習結果顯示今天還有 1 張

  Rule: 到期的那天，卡片必須再出現

    Example: 第一次對 call it a day 選擇記得，1 天後再進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      # 預設值：第 1 次記得，1 天後再出現
      And 對 "call it a day" 選擇 "記得"
      When 過了 1 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張
      And 卡片正面只顯示 "call it a day"

    Example: apple 連續第 6 次記得後選擇繼續複習，60 天後再進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      # 預設值：連續第 6 次記得，60 天後再出現
      And 選擇 "繼續複習"
      When 過了 60 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張
      And 卡片正面只顯示 "apple"

  Rule: 到期的卡片必須先於新卡出現

    Example: apple 到期、比它早加入的 call it a day 是新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      When 點選側邊選單的 "複習"
      Then 卡片正面只顯示 "apple"

  Rule: 今天沒有其他卡片時，忘記的卡片必須立即再出現

    Example: 日文只有行きました一張卡片時忘記它
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      # 預設值：平常要等 10 分鐘才再出現
      When 對 "行きました" 選擇 "忘記"
      Then 卡片正面只顯示 "行きました"

    Example: 忘記 apple 後看完最後一張新卡
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "忘記"
      When 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      # 預設值：剛看完的新卡是 call it a day；忘記的 apple 平常要等 10 分鐘，但今天已經沒有其他卡片，所以馬上再出現
      Then 卡片正面只顯示 "apple"

  Rule: 正在看的卡片不能因為忘記的卡片等待時間到而被換掉

    Example: 忘記 apple 後，看著 call it a day 的正面超過 10 分鐘
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "apple" 已連續記得 3 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "忘記"
      # 預設值：忘記的卡片 10 分鐘後優先再出現，但不能換掉正在看的卡片
      When 停在複習 11 分鐘
      Then 卡片仍停在 "call it a day" 的正面

  Rule: 忘記後，連續記得的次數必須從第 1 次重新計算

    Example: 連續記得 3 次的行きました忘記後再記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And "行きました" 已連續記得 3 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "忘記"
      And 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "記得"
      # 預設值：忘記後從第 1 次重新算，所以 1 天後再出現；如果沒有忘記，會是第 4 次，14 天後才再出現
      When 過了 1 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 0 張

    Example: 忘記後第 1 次記得行きました，1 天後到期時第 2 次記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And "行きました" 已連續記得 3 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "忘記"
      And 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "記得"
      And 過了 1 天
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      And 對 "行きました" 選擇 "記得"
      # 預設值：這是忘記後第 2 次記得，所以 3 天後再出現
      When 過了 3 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 0 張

  Rule: 保存失敗時，必須停在同一張並提供重試

    Example: 網站連不上服務時，對 call it a day 選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 網站連不上 LinguaFlow 服務
      When 對 "call it a day" 選擇 "記得"
      Then 複習顯示保存失敗的原因與重試的操作
      And 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |

  Rule: 重試保存成功後，必須換下一張

    Example: 對 call it a day 選擇記得時保存失敗，恢復連線後重試
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 網站連不上 LinguaFlow 服務
      And 對 "call it a day" 選擇 "記得"
      And 網站恢復連上 LinguaFlow 服務
      When 重試保存複習結果
      Then 卡片正面只顯示 "apple"

  Rule: 重新開啟瀏覽器後，已保存的複習進度必須維持不變

    Example: 對 call it a day 選擇記得後重新開啟瀏覽器
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      When 重新開啟瀏覽器
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 0 張、新卡 1 張
      And 卡片正面只顯示 "apple"

  Rule: 保存失敗後，不能改選另一個

    Example: 網站連不上服務時，對 call it a day 選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 網站連不上 LinguaFlow 服務
      When 對 "call it a day" 選擇 "記得"
      Then 複習的 "忘記" 與 "記得" 不能按

  Rule: 複習的操作必須都能以按鍵完成

    Example: 在正面按下翻面的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      # 按鍵：空白鍵
      When 在複習按下 "翻面" 的按鍵
      Then 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |

    Example: 在背面按下忘記的按鍵後停下
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      # 按鍵：1
      When 在複習按下 "忘記" 的按鍵
      And 選擇 "今天先到這裡"
      Then 複習結果為複習了 1 張、忘記過 1 張

    Example: 在背面按下記得的按鍵後停下
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      # 按鍵：2
      When 在複習按下 "記得" 的按鍵
      And 選擇 "今天先到這裡"
      Then 複習結果為複習了 1 張、忘記過 0 張

    Example: 在正面按下發音的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      # 按鍵：P
      When 在複習按下 "發音" 的按鍵
      Then 以 "英文" 念出 "call it a day"

    Example: 在正面點過發音後，按下翻面的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 電腦有 "英文" 的本機語音
      And 點選側邊選單的 "複習"
      And 按下卡片的發音
      # 按鍵：空白鍵；照樣翻面，不會再念一次
      When 在複習按下 "翻面" 的按鍵
      Then 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |
      And 沒有再念出任何內容

  Rule: 輸入文字時或同時按著 Ctrl、Alt、Win 時，按鍵不能觸發複習的操作

    Example: 在 café 填寫翻譯時輸入含有這些按鍵的文字
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 電腦有 "法文" 的本機語音
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      # 按鍵：空白鍵是翻面、1 是忘記、2 是記得、P 是發音
      When 在卡片背面輸入翻譯 "1 2 P" 但不儲存
      Then 卡片背面仍在填寫翻譯 "1 2 P"
      And 沒有念出任何內容

    Scenario Outline: 在背面按住 <修飾鍵> 再按下記得的按鍵
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      # 按鍵：2
      When 在複習按住 "<修飾鍵>" 再按下 "記得" 的按鍵
      Then 卡片背面顯示下列內容：
        | 原文          | 翻譯         | 例句                 |
        | call it a day | 今天到此為止 | Let's call it a day. |

      Examples:
        | 修飾鍵 |
        | Ctrl   |
        | Alt    |
        | Win    |

  Rule: 尚未選擇學習語言時，複習必須提示先選擇學習語言並提供前往設定的操作

    Example: 尚未選擇學習語言時進入複習
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 點選側邊選單的 "複習"
      Then 複習顯示 "請先選擇學習語言" 與前往設定的操作

  Rule: 沒有記憶中的項目時，複習必須說明可以從影片字幕加入單字

    Example: 單字庫是空的時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 點選側邊選單的 "複習"
      Then 複習說明可以從影片字幕加入單字

  Rule: 取得卡片失敗時，必須說明原因並提供重試

    Example: 網站連不上服務時進入複習
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 打開網站
      And 網站連不上 LinguaFlow 服務
      When 點選側邊選單的 "複習"
      Then 複習顯示無法載入的原因與重試的操作

    Example: 無法載入複習，恢復連線後重試
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 打開網站
      And 網站連不上 LinguaFlow 服務
      And 點選側邊選單的 "複習"
      And 網站恢復連上 LinguaFlow 服務
      When 重試載入複習
      Then 卡片正面只顯示 "call it a day"

  Rule: 日文卡片有讀音時，必須提供讀音

    Example: 把行きました翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "複習"
      When 點一下 "行きました" 的卡片，翻到背面
      Then "行きました" 的背面顯示讀音 "いきました"

  Rule: 日文卡片沒有讀音時，不能顯示讀音

    Example: 把 YouTube 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      # 預設值：日文辭典沒有收錄 "YouTube"，也無法依字面推得它的讀音
      And 單字庫另有下列項目：
        | 語言 | 原文    | 翻譯 | 狀態   | 例句                |
        | 日文 | YouTube |      | 記憶中 | YouTubeを見ました。 |
      And 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      # 預設值：先出現較早加入的行きました，下一張是 YouTube
      And 對 "行きました" 選擇 "記得"
      When 點一下 "YouTube" 的卡片，翻到背面
      Then "YouTube" 的背面沒有顯示讀音

  Rule: 卡片已在別處選過、刪除或改成已熟練時，不能計入這次選擇並必須換下一張

    Example: call it a day 已在另一個瀏覽器選過忘記，這裡再選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 在另一個瀏覽器對 "call it a day" 選擇 "忘記"
      When 對 "call it a day" 選擇 "記得"
      Then 卡片正面只顯示 "apple"

    Example: call it a day 已在另一個瀏覽器選過忘記，這裡再選擇記得後停下
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 在另一個瀏覽器對 "call it a day" 選擇 "忘記"
      When 對 "call it a day" 選擇 "記得"
      And 選擇 "今天先到這裡"
      # 預設值：這次的記得沒有計入，所以 call it a day 今天還要複習，和 apple 合計 2 張
      Then 複習結果為複習了 0 張、忘記過 0 張
      And 複習結果顯示今天還有 2 張

    Example: call it a day 已在另一個瀏覽器刪除，這裡再選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 在另一個瀏覽器刪除 "call it a day"
      When 對 "call it a day" 選擇 "記得"
      Then 卡片正面只顯示 "apple"

    Example: call it a day 已在另一個瀏覽器改成已熟練，這裡再選擇記得
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 在另一個瀏覽器把 "call it a day" 改成 "已熟練"
      When 對 "call it a day" 選擇 "記得"
      Then 卡片正面只顯示 "apple"

  Rule: 切換回原本的學習語言後，必須保留該語言的複習進度

    Example: 對 call it a day 選擇記得後切換為日文，再切換回英文
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      And 在網站選擇當前學習語言 "日文"
      When 在網站選擇當前學習語言 "英文"
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 0 張、新卡 1 張
      And 卡片正面只顯示 "apple"

  Rule: 複習跨過午夜後，新的一天到期的卡片必須一併出現

    Example: 看著新卡 apple 時過了午夜，call it a day 明天才到期
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And "call it a day" 已連續記得 1 次，1 天後到期
      And 點選側邊選單的 "複習"
      # 預設值：過了午夜就是新的一天，call it a day 到期了
      And 過了 1 天
      When 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      Then 複習顯示到期 1 張、新卡 0 張
      And 卡片正面只顯示 "call it a day"

  Rule: 複習的時間不能計入學習時間

    Example: 停在複習 10 分鐘後打開首頁
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      When 停在複習 10 分鐘
      And 打開網站
      Then 首頁的 "每天" 顯示今天的學習時間 "0 分鐘"

  Rule: 翻面與換下一張必須在時限內完成

    Example: 把 call it a day 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 卡片在 200 毫秒內翻到背面

    Example: 對 call it a day 選擇記得後換到 apple
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 點選側邊選單的 "複習"
      And 點一下 "call it a day" 的卡片，翻到背面
      When 對 "call it a day" 選擇 "記得"
      Then 卡片在 1 秒內換到 "apple"

  Rule: 視窗較窄時，複習的操作必須仍可使用且不被遮住

    Scenario Outline: 視窗寬 <寬度> 像素時把 call it a day 翻面
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      # 預設值：所有「記憶中」的項目都還沒複習過
      Given 系統處於 "已有單字"
      And 網站的視窗寬 <寬度> 像素
      And 點選側邊選單的 "複習"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 複習的操作都可以按，而且沒有被遮住

      Examples:
        | 寬度 |
        | 720  |
        | 390  |
