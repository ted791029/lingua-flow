@module:複習
Feature: 卡片的翻譯與解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 沒有翻譯的卡片，背面必須說明還沒有翻譯並提供填寫

    Example: 把沒有翻譯的法文 café 翻面
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      When 點一下 "café" 的卡片，翻到背面
      Then 卡片背面顯示 "還沒有翻譯" 與填寫的操作

  Rule: 在卡片儲存翻譯後，必須停在同一張並顯示新的翻譯

    Example: 在 café 填寫咖啡
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      When 在卡片背面輸入翻譯 "咖啡" 並儲存
      Then 卡片背面顯示下列內容：
        | 原文 | 翻譯 | 例句             |
        | café | 咖啡 | Je bois un café. |

  Rule: 在卡片填寫的翻譯必須存進單字庫

    Example: 在 café 填寫咖啡後開啟單字庫
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      And 在卡片背面輸入翻譯 "咖啡" 並儲存
      When 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文 | 翻譯 | 狀態   | 例句             |
        | café | 咖啡 | 記憶中 | Je bois un café. |

  Rule: 在卡片背面查看解釋時，必須顯示母語的辭典解釋

    Example: 在 apple 的背面查看解釋
      # 預設值：apple 到期，所以比新卡 call it a day 先出現
      Given "apple" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      When 在卡片背面查看解釋
      Then 顯示 "apple" 的辭典解釋 "蘋果"

  Rule: 在卡片背面請 AI 解釋時，必須顯示依例句以母語寫的解釋

    Example: 在 apple 的背面查看解釋後依例句 I ate an apple this morning. 請 AI 解釋
      # 預設值：apple 到期，所以比新卡 call it a day 先出現
      Given "apple" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      When 在卡片背面依例句 "I ate an apple this morning." 請 AI 解釋
      Then 卡片背面顯示 AI 依例句寫的 "繁體中文" 解釋

  Rule: 在卡片背面請 AI 解釋時，送出的例句不能有換人說話的符號

    Example: 在例句存有換人說話符號的 store 背面依這句例句請 AI 解釋
      Given 單字庫另有下列項目：
        | 語言 | 原文  | 翻譯 | 狀態   | 例句                       |
        | 英文 | store | 商店 | 記憶中 | >> We walked to the store. |
      # 預設值：store 到期，所以比新卡 call it a day 先出現
      And "store" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "store" 的卡片，翻到背面
      And 在卡片背面查看解釋
      When 在卡片背面依例句 "We walked to the store." 請 AI 解釋
      Then AI 收到的內容沒有換人說話的符號

  Rule: 關閉解釋後，必須回到同一張卡片的背面

    Example: 在 apple 的背面查看解釋後關閉
      # 預設值：apple 到期，所以比新卡 call it a day 先出現
      Given "apple" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      When 關閉解釋
      Then 卡片背面顯示下列內容：
        | 原文  | 翻譯 | 例句                         |
        | apple | 蘋果 | I ate an apple this morning. |

  Rule: 查看解釋不能改變複習進度

    Example: 在 apple 查看解釋後關閉再選擇記得，3 天後進入複習
      Given "apple" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      And 關閉解釋
      And 對 "apple" 選擇 "記得"
      # 預設值：apple 是連續第 2 次記得，3 天後再出現，和沒有查看解釋時一樣；新卡是還沒看的 call it a day
      When 過了 3 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張

  Rule: 填寫的翻譯還沒儲存就選擇忘記或記得時，不能留下輸入的翻譯

    Example: 在 café 輸入咖啡，沒有儲存就選擇記得
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      And 在卡片背面輸入翻譯 "咖啡" 但不儲存
      When 對 "café" 選擇 "記得"
      And 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文 | 翻譯 | 狀態   | 例句             |
        | café |      | 記憶中 | Je bois un café. |

  Rule: 查看解釋時，按鍵不能換下一張

    Example: 在 apple 查看解釋時按下記得的按鍵
      Given "apple" 已連續記得 1 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      # 按鍵：2
      When 在複習按下 "記得" 的按鍵
      Then 卡片背面顯示下列內容：
        | 原文  | 翻譯 | 例句                         |
        | apple | 蘋果 | I ate an apple this morning. |
      And 顯示 "apple" 的辭典解釋 "蘋果"

  Rule: 在卡片填寫的翻譯不能是空白

    Example: 在 café 沒有輸入內容就儲存
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      When 在卡片背面輸入翻譯 "" 並儲存
      Then 卡片背面提示 "翻譯不能是空白"

  Rule: 在卡片儲存翻譯失敗時，必須保留輸入的內容並提供重試

    Example: 網站連不上服務時在 café 填寫咖啡
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      And 網站連不上 LinguaFlow 服務
      When 在卡片背面輸入翻譯 "咖啡" 並儲存
      Then 卡片背面顯示儲存失敗的原因與重試的操作，並保留輸入的 "咖啡"

    Example: 填寫咖啡時儲存失敗，恢復連線後重試
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      And 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      And 網站連不上 LinguaFlow 服務
      And 在卡片背面輸入翻譯 "咖啡" 並儲存
      And 網站恢復連上 LinguaFlow 服務
      When 重試儲存卡片的翻譯
      Then 卡片背面顯示下列內容：
        | 原文 | 翻譯 | 例句             |
        | café | 咖啡 | Je bois un café. |
