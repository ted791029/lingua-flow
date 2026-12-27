@module:複習
Feature: 改成已熟練

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 連續記得達到建議改成已熟練的次數後，每次記得都必須詢問要不要改成已熟練

    Scenario Outline: 已連續記得 <次數> 次的 apple 到期時再記得一次
      Given "apple" 已連續記得 <次數> 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      # 預設值：從連續第 6 次起，每次記得都會詢問
      When 對 "apple" 選擇 "記得"
      Then 複習詢問 "要改成已熟練嗎？"，並提供 "改成已熟練" 與 "繼續複習"

      Examples:
        | 次數 |
        | 5    |
        | 6    |

  Rule: 改成已熟練的項目不能再出現在複習中

    Example: 連續第 6 次記得 apple 後改成已熟練
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      When 選擇 "改成已熟練"
      Then 複習顯示到期 0 張、新卡 1 張
      And 卡片正面只顯示 "call it a day"

  Rule: 同意改成已熟練後，單字庫的狀態與詞彙量必須更新

    Example: apple 改成已熟練後在單字庫搜尋它
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      And 選擇 "改成已熟練"
      When 開啟網站的單字庫
      And 搜尋 "apple"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |

    Example: apple 改成已熟練後打開首頁
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      And 選擇 "改成已熟練"
      When 打開網站
      # 預設值：原本已熟練的是 home，記憶中的是 call it a day 與 apple
      Then 首頁顯示下列詞彙量：
        | 總數 | 已熟練 | 記憶中 |
        | 3    | 2      | 1      |

  Rule: 已熟練切回記憶中後，必須從新卡重新開始

    Example: apple 改成已熟練後在單字庫切回記憶中
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      And 選擇 "改成已熟練"
      And 開啟網站的單字庫
      When 在單字庫把 "apple" 切換為 "記憶中"
      And 點選側邊選單的 "複習"
      # 預設值：2 張新卡是 call it a day 與切回記憶中的 apple
      Then 複習顯示到期 0 張、新卡 2 張

  Rule: 選擇繼續複習時，狀態必須維持記憶中

    Example: 連續第 6 次記得 apple 後繼續複習，在單字庫搜尋它
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      When 選擇 "繼續複習"
      And 開啟網站的單字庫
      And 搜尋 "apple"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 連續記得還沒達到建議改成已熟練的次數時，不能詢問

    Example: 已連續記得 4 次的 apple 到期時再記得一次
      Given "apple" 已連續記得 4 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      # 預設值：這是連續第 5 次，從第 6 次起才詢問
      When 對 "apple" 選擇 "記得"
      Then 複習沒有詢問要不要改成已熟練，直接換到 "call it a day"

  Rule: 沒有選擇要不要改成已熟練就離開時，狀態必須維持記憶中

    Example: 詢問 apple 時直接開啟單字庫搜尋它
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      When 開啟網站的單字庫
      And 搜尋 "apple"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 改成已熟練失敗時，必須說明原因並提供重試，狀態必須維持記憶中

    Example: 網站連不上服務時把 apple 改成已熟練
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      And 網站連不上 LinguaFlow 服務
      When 選擇 "改成已熟練"
      Then 複習顯示更新失敗的原因與重試的操作，"apple" 仍是 "記憶中"

    Example: apple 改成已熟練失敗，恢復連線後重試
      Given "apple" 已連續記得 5 次，今天到期
      And 點選側邊選單的 "複習"
      And 點一下 "apple" 的卡片，翻到背面
      And 對 "apple" 選擇 "記得"
      And 網站連不上 LinguaFlow 服務
      And 選擇 "改成已熟練"
      And 網站恢復連上 LinguaFlow 服務
      When 重試改成已熟練
      Then 複習顯示到期 0 張、新卡 1 張
      And 卡片正面只顯示 "call it a day"
