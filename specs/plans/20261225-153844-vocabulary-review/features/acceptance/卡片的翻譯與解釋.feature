Feature: 卡片的翻譯與解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫依加入順序有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 沒有翻譯的卡片必須能在背面直接填寫

    # 涵蓋：US3、FR-017
    Example: AC-07 複習沒有翻譯的法文 café 時填寫咖啡，再到單字庫查看
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      When 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      Then 卡片背面顯示 "還沒有翻譯" 與填寫的操作
      When 在卡片背面輸入翻譯 "咖啡" 並儲存
      Then 卡片背面顯示下列內容：
        | 原文 | 翻譯 | 例句             |
        | café | 咖啡 | Je bois un café. |
      When 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文 | 翻譯 | 狀態   | 例句             |
        | café | 咖啡 | 記憶中 | Je bois un café. |

  Rule: 在卡片查看解釋必須和單字庫相同，不能改變複習進度

    # 涵蓋：US3、FR-018
    Example: AC-08 在 apple 的背面查看解釋後關閉，再選擇記得，3 天後再進入複習
      Given "apple" 已連續記得 1 次，今天到期
      When 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      Then 顯示 "apple" 的辭典解釋 "蘋果"
      When 關閉解釋
      Then 卡片背面顯示下列內容：
        | 原文  | 翻譯 | 例句                         |
        | apple | 蘋果 | I ate an apple this morning. |
      When 對 "apple" 選擇 "記得"
      Then 卡片正面只顯示 "call it a day"
      When 選擇 "今天先到這裡"
      Then 複習結果為複習了 1 張、忘記過 0 張
      And 複習結果顯示今天還有 1 張
      # 預設值：apple 這次是連續第 2 次記得，所以 3 天後再出現，和沒有查看解釋時一樣
      When 過了 3 天
      And 點選側邊選單的 "複習"
      Then 複習顯示到期 1 張、新卡 1 張
      And 卡片正面只顯示 "apple"

  Rule: 填寫翻譯還沒儲存就選擇時，不能留下輸入的翻譯

    # 開發發現：ui-ux-plan；`specs/plans/20261225-153844-vocabulary-review/spec.md` 的 FR-017 只寫儲存、空白與失敗的規則，沒有寫輸入翻譯後還沒儲存就選擇「忘記」或「記得」時怎麼處理；UI 契約的 UI-02「填寫翻譯」定為捨棄輸入的內容並照常換下一張
    @開發發現
    Example: AC-13 在 café 的背面輸入咖啡，沒有儲存就選擇記得
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句             |
        | 法文 | café |      | 記憶中 | Je bois un café. |
      And 在網站選擇當前學習語言 "法文"
      When 點選側邊選單的 "複習"
      And 點一下 "café" 的卡片，翻到背面
      And 在卡片背面輸入翻譯 "咖啡" 但不儲存
      And 對 "café" 選擇 "記得"
      And 開啟網站的單字庫
      Then 單字庫列出下列項目：
        | 原文 | 翻譯 | 狀態   | 例句             |
        | café |      | 記憶中 | Je bois un café. |

  Rule: 查看解釋時不能以按鍵換下一張

    # 開發發現：ui-ux-plan；`specs/plans/20261225-153844-vocabulary-review/research.md` 的 R-07 決定查看解釋時不處理複習的按鍵，`specs/plans/20261225-153844-vocabulary-review/spec.md` 的 FR-012 只寫輸入文字與按著 Ctrl、Alt、Win 時不觸發，沒有寫查看解釋時
    @開發發現
    Example: AC-14 在 apple 的背面查看解釋時按 2
      Given "apple" 已連續記得 1 次，今天到期
      When 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 在卡片背面查看解釋
      # 按鍵：2 是「記得」
      And 按下按鍵 "2"
      Then 卡片背面顯示下列內容：
        | 原文  | 翻譯 | 例句                         |
        | apple | 蘋果 | I ate an apple this morning. |
      And 顯示 "apple" 的辭典解釋 "蘋果"
