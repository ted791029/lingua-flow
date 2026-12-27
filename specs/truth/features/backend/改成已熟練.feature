@module:複習
Feature: 改成已熟練

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 連續記得達到建議改成已熟練的次數後，每次記得都必須詢問要不要改成已熟練

    Scenario Outline: 連續記得 <已連續記得> 次的 apple 再選擇記得
      Given "apple" 已連續記得 <已連續記得> 次，今天到期
      And 進入複習
      # 預設值：連續第 6 次起，每次記得都會詢問
      When 對 "apple" 選擇 "記得"
      Then 系統建議把 "apple" 改成已熟練

      Examples:
        | 已連續記得 |
        | 5          |
        | 6          |

  Rule: 連續記得還沒達到建議改成已熟練的次數時，不能詢問

    Scenario Outline: 連續記得 <已連續記得> 次的 apple 選擇<選擇>
      Given "apple" 已連續記得 <已連續記得> 次，今天到期
      And 進入複習
      # 預設值：連續第 6 次起才會詢問；選擇「忘記」後，下次記得從第 1 次重新算
      When 對 "apple" 選擇 "<選擇>"
      Then 系統沒有建議把 "apple" 改成已熟練

      Examples:
        | 已連續記得 | 選擇 |
        | 4          | 記得 |
        | 5          | 忘記 |

  Rule: 詢問要不要改成已熟練時，不能自動更改狀態

    Example: 連續記得 5 次的 apple 再選擇記得後，在單字庫搜尋 apple
      Given "apple" 已連續記得 5 次，今天到期
      And 進入複習
      # 預設值：連續第 6 次記得，只會詢問，使用者還沒有回答
      And 對 "apple" 選擇 "記得"
      When 搜尋 "apple"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 改成已熟練的項目不能再出現在複習中

    Example: 連續記得 5 次的 apple 再選擇記得並改成已熟練，60 天後進入複習
      Given "apple" 已連續記得 5 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "記得"
      And 在單字庫把 "apple" 切換為 "已熟練"
      # 預設值：連續第 6 次記得，60 天後再出現；如果沒有改成已熟練，apple 這天會到期
      And 過了 60 天
      When 進入複習
      Then 複習顯示到期 0 張、新卡 1 張
      And 下一張卡片是 "call it a day"

  Rule: 已熟練切回記憶中後，必須從新卡重新開始

    Example: 連續記得 5 次的 apple 再選擇記得並改成已熟練，之後在單字庫切回記憶中
      Given "apple" 已連續記得 5 次，今天到期
      And 進入複習
      And 對 "apple" 選擇 "記得"
      And 在單字庫把 "apple" 切換為 "已熟練"
      And 在單字庫把 "apple" 切換為 "記憶中"
      When 進入複習
      # 預設值：2 張新卡是 call it a day 與切回記憶中的 apple
      Then 複習顯示到期 0 張、新卡 2 張

    Example: 今天到期的 apple 改成已熟練，之後在解釋面板切回記憶中
      Given "apple" 已連續記得 5 次，今天到期
      And 在單字庫把 "apple" 切換為 "已熟練"
      And 在解釋面板把 "apple" 切換為 "記憶中"，例句 "Apple pie is great."
      When 進入複習
      # 預設值：2 張新卡是 call it a day 與切回記憶中的 apple
      Then 複習顯示到期 0 張、新卡 2 張
