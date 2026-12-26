@module:聽力干擾
Feature: 聽力干擾

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，跟讀為關閉，插件設定的「快速切換」與「聽力干擾」都從未操作過
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    # 預設值：YouTube 的音量是 100%，沒有靜音
    Given 系統處於 "觀看英文影片"

  Rule: 使用者從未操作過時，聽力干擾必須為預設的選項

    Example: 第一次開啟設定
      When 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 關閉     | 不顯示   | 不顯示   |

  Rule: 聽力干擾的選單必須依序提供所有的選項

    Example: 第一次開啟設定
      When 開啟插件的設定
      Then 聽力干擾的選單依序提供 "關閉、高斯模糊、噪音"

  Rule: 沒有選高斯模糊時，影片的聲音必須是原聲

    Example: 第一次開啟設定
      When 開啟插件的設定
      Then 影片的聲音為 "原聲"

    Example: 遇到廣告並重新開啟瀏覽器後，從高斯模糊改為關閉
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片開始播放廣告
      And 影片結束播放廣告
      And 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      When 把聽力干擾改為 "關閉"
      Then 影片的聲音為 "原聲"

    Example: 更新前開著雨聲 60%，更新插件後開啟影片與設定
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      When 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 影片的聲音為 "原聲"

    Example: 更新插件後改為高斯模糊，打開再關閉跟讀後改回噪音
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 關閉跟讀
      And 使用者播放影片
      When 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      Then 影片的聲音為 "原聲"

  Rule: 選高斯模糊後，影片的聲音必須變模糊

    Example: 第一次選高斯模糊
      Given 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片的聲音為 "模糊"

    Example: 更新插件後從噪音改為高斯模糊
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片的聲音為 "模糊"

  Rule: 更換聽力干擾時，影片必須繼續播放

    Example: 第一次選高斯模糊
      Given 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片為 "播放中"

    Example: 遇到廣告並重新開啟瀏覽器後，從高斯模糊改為關閉
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片開始播放廣告
      And 影片結束播放廣告
      And 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      When 把聽力干擾改為 "關閉"
      Then 影片為 "播放中"

  Rule: 連續更換聽力干擾時，必須以最後選的選項作用

    Scenario Outline: 從關閉依序更換為 <選項順序>
      Given 開啟插件的設定
      When 依序把聽力干擾改為 "<選項順序>"
      Then 影片的聲音為 "<影片的聲音>"
      And 聽不到背景噪音

      Examples:
        | 選項順序                 | 影片的聲音 |
        | 高斯模糊、噪音、高斯模糊 | 模糊       |
        | 高斯模糊、噪音、關閉     | 原聲       |

    Example: 從關閉依序更換為高斯模糊、關閉、噪音
      Given 開啟插件的設定
      When 依序把聽力干擾改為 "高斯模糊、關閉、噪音"
      Then 影片的聲音為 "原聲"
      And 只聽得到背景噪音 "咖啡廳人聲"

  Rule: 影片暫停時更換聽力干擾，影片必須維持暫停

    Example: 影片暫停時從關閉改為高斯模糊
      Given 使用者暫停影片
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片為 "暫停中"

  Rule: 影片暫停時更換聽力干擾，恢復播放後必須以新的選項作用

    Example: 影片暫停時從關閉改為高斯模糊，再播放影片
      Given 使用者暫停影片
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 使用者播放影片
      Then 影片的聲音為 "模糊"

    Example: 影片暫停時從高斯模糊改為關閉，再播放影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 使用者暫停影片
      And 開啟插件的設定
      And 把聽力干擾改為 "關閉"
      When 使用者播放影片
      Then 影片的聲音為 "原聲"

  Rule: 第一次選高斯模糊時，模糊程度必須為預設的程度

    Example: 第一次選高斯模糊
      Given 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 50%      | 不顯示   |

  Rule: 模糊程度調大後，影片的聲音必須立即變得更模糊

    Example: 選高斯模糊後把模糊程度從 50% 調到 80%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度調到 80%
      Then 影片的聲音比調整前更模糊

  Rule: 模糊程度調小後，影片的聲音必須立即變得比較清楚

    Example: 選高斯模糊後把模糊程度從 50% 調到 20%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度調到 20%
      Then 影片的聲音比調整前清楚

  Rule: 調整模糊程度時，影片必須繼續播放

    Example: 選高斯模糊後把模糊程度從 50% 調到 80%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度調到 80%
      Then 影片為 "播放中"

  Rule: 模糊程度為最小時，影片的聲音必須是原聲

    Example: 模糊程度 80% 時調到 0%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 80%
      When 把模糊程度調到 0%
      Then 影片的聲音為 "原聲"

  Rule: 模糊程度為最小時，聽力干擾必須維持在高斯模糊

    Example: 選高斯模糊後把模糊程度調到 0%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度調到 0%
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 0%       | 不顯示   |

  Rule: 模糊程度從最小調大後，影片的聲音必須再次變模糊

    Example: 模糊程度 0% 時調到 80%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 0%
      When 把模糊程度調到 80%
      Then 影片的聲音為 "模糊"

  Rule: 模糊程度拖到底時，必須停在可調範圍的兩端

    Example: 模糊程度 50% 時一直往右拖到底
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度往右拖到底
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 100%     | 不顯示   |

    Example: 模糊程度 50% 時一直往左拖到底
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把模糊程度往左拖到底
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 0%       | 不顯示   |

  Rule: 沒有選高斯模糊時，必須保留原本的模糊程度

    Example: 模糊程度 80% 時改為噪音，再改回高斯模糊
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 80%
      And 把聽力干擾改為 "噪音"
      When 把聽力干擾改為 "高斯模糊"
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 80%      | 不顯示   |

  Rule: 影片暫停時調整模糊程度，影片必須維持暫停

    Example: 影片暫停時把模糊程度從 50% 調到 80%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 使用者暫停影片
      And 開啟插件的設定
      When 把模糊程度調到 80%
      Then 影片為 "暫停中"

  Rule: 影片暫停時調整模糊程度，恢復播放後必須以新的程度作用

    Example: 影片暫停時把模糊程度從 0% 調到 80%，再播放影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 0%
      And 使用者暫停影片
      And 開啟插件的設定
      And 把模糊程度調到 80%
      When 使用者播放影片
      Then 影片的聲音為 "模糊"

  Rule: 聽力干擾、模糊程度與噪音音量在重新開啟瀏覽器後必須保留

    Example: 選高斯模糊、把模糊程度調到 80% 並遇到廣告後，重新開啟瀏覽器並開啟影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 80%
      And 影片開始播放廣告
      And 影片結束播放廣告
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 80%      | 不顯示   |

    Example: 選噪音並調到 40% 後，重新開啟瀏覽器並開啟影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 40%      |

  Rule: 重新開啟瀏覽器後，選好的高斯模糊必須在播放影片時作用

    Example: 選高斯模糊並遇到廣告後，重新開啟瀏覽器並開啟影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片開始播放廣告
      And 影片結束播放廣告
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 影片的聲音為 "模糊"

  Rule: 插件更新後，聽力干擾必須沿用原本的背景噪音設定

    Example: 更新前開著雨聲 60%，更新插件後開啟影片與設定
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      When 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 60%      |

    Example: 更新前背景噪音關閉、音量 60%，更新插件後開啟影片與設定
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 關閉     | 雨聲 | 60%      |
      When 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 關閉     | 不顯示   | 不顯示   |

    Example: 更新前背景噪音關閉、音量 60%，更新插件後改為噪音
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 關閉     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 60%      |

  Rule: 換到另一部影片後，影片的聲音必須照樣模糊

    Example: 選高斯模糊後從 Morning Talk 換到 Daily Habits
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：影片 "Daily Habits" 是英文原音，YouTube 字幕已打開並選擇英文；內容是 "She learns day by day."
      When 開啟影片 "Daily Habits"
      Then 影片的聲音為 "模糊"

    Example: 選高斯模糊並重新開啟瀏覽器後，從 Morning Talk 的影片頁點連結，在新分頁開啟 Daily Habits
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      And 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      # 預設值：影片 "Daily Habits" 是英文原音，YouTube 字幕已打開並選擇英文；內容是 "She learns day by day."
      # 預設值：從連結開啟的新分頁，瀏覽器准許它直接發出聲音
      When 點連結，在新分頁開啟影片 "Daily Habits"
      Then 影片的聲音為 "模糊"

  Rule: 以快速切換改變影片的位置後，影片的聲音必須照樣模糊

    Example: 選高斯模糊並打開快速切換後，在 Apple pie is great. 按「重播本句」鍵
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片的聲音為 "模糊"

  Rule: 模糊後的聲音必須跟著 YouTube 的音量改變

    Example: 選高斯模糊後把 YouTube 音量從 100% 調到 50%
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把 YouTube 音量調到 50%
      Then 影片的聲音變小
      And 影片的聲音為 "模糊"

  Rule: YouTube 靜音時，不能聽到影片的聲音

    Example: 選高斯模糊後把 YouTube 靜音
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把 YouTube 靜音
      Then 聽不到影片的聲音

  Rule: 改變 YouTube 的播放速度後，影片的聲音必須照樣模糊

    Scenario Outline: 選高斯模糊後把播放速度改為 <播放速度> 倍
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把 YouTube 的播放速度改為 <播放速度> 倍
      Then 影片的聲音為 "模糊"

      Examples:
        | 播放速度 |
        | 0.25     |
        | 2        |

  Rule: 播放廣告時，影片的聲音必須是原聲

    Example: 選高斯模糊後影片開始播放廣告
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 影片開始播放廣告
      Then 影片的聲音為 "原聲"

  Rule: 廣告結束後，影片的聲音必須恢復模糊

    Example: 選高斯模糊後廣告播放結束
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片開始播放廣告
      When 影片結束播放廣告
      Then 影片的聲音為 "模糊"

    Example: 顯示無法使用時遇到廣告，恢復可以使用後廣告播放結束
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片開始播放廣告
      And 高斯模糊恢復可以使用
      When 影片結束播放廣告
      Then 影片的聲音為 "模糊"

  Rule: 插件開關關閉時，影片的聲音必須是原聲

    Example: 選高斯模糊後關閉插件開關
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 關閉插件開關
      Then 影片的聲音為 "原聲"

  Rule: 插件開關關閉時調整的聽力干擾，必須在打開插件開關後作用

    Example: 插件開關關閉時改為高斯模糊，再打開插件開關
      Given 關閉插件開關
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 打開插件開關
      Then 影片的聲音為 "模糊"

    Example: 插件開關關閉時把模糊程度從 0% 調到 80%，再打開插件開關
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 0%
      And 關閉插件開關
      And 開啟插件的設定
      And 把模糊程度調到 80%
      When 打開插件開關
      Then 影片的聲音為 "模糊"

  Rule: 重新開啟瀏覽器後，使用者還沒操作頁面時，影片的聲音必須是原聲

    Example: 選高斯模糊後重新開啟瀏覽器，開啟影片而不操作頁面
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      When 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      Then 影片的聲音為 "原聲"

  Rule: 重新開啟瀏覽器後，第一次開啟插件設定時，不能顯示無法使用高斯模糊的訊息

    Example: 選高斯模糊後重新開啟瀏覽器，開啟影片後開啟設定
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      When 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法使用高斯模糊"

  Rule: 重新開啟瀏覽器後，使用者第一次操作頁面時，影片的聲音必須變模糊

    Example: 選高斯模糊後重新開啟瀏覽器，開啟影片後點頁面的空白處
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      And 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      When 點頁面的空白處
      Then 影片的聲音為 "模糊"

    Example: 已選高斯模糊且快速切換已打開時重新開啟瀏覽器，開啟 Slow Start 後在第一句說出之前按「重播本句」鍵
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 打開插件設定的 "快速切換"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      And 重新開啟瀏覽器，還沒操作頁面
      # 預設值：影片 "Slow Start" 有英文字幕，YouTube 字幕已打開並選擇英文；影片開始 20 秒後才說第一句 "Welcome back, everyone."，之前沒有字幕
      And 開啟影片 "Slow Start"，不操作頁面
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片的聲音為 "模糊"

  Rule: 無法使用高斯模糊時，影片必須照常播放

    Example: 無法使用高斯模糊時選高斯模糊
      Given 無法使用高斯模糊
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片為 "播放中"

  Rule: 無法使用高斯模糊時，影片的聲音必須是原聲

    Example: 無法使用高斯模糊時選高斯模糊
      Given 無法使用高斯模糊
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片的聲音為 "原聲"

  Rule: 無法使用高斯模糊時，插件設定必須顯示無法使用的訊息與重試的操作

    Example: 無法使用高斯模糊時選高斯模糊
      Given 無法使用高斯模糊
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 插件設定顯示 "無法使用高斯模糊" 與重試的操作

  Rule: 重試高斯模糊成功後，影片的聲音必須變模糊

    Example: 選高斯模糊而無法使用，恢復可以使用後按重試
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 高斯模糊恢復可以使用
      And 重試高斯模糊
      Then 影片的聲音為 "模糊"

  Rule: 重試高斯模糊後，影片必須繼續播放

    Example: 選高斯模糊而無法使用，恢復可以使用後按重試
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 高斯模糊恢復可以使用
      And 重試高斯模糊
      Then 影片為 "播放中"

  Rule: 高斯模糊成功後，無法使用的訊息必須消失

    Example: 選高斯模糊而無法使用，恢復可以使用後按重試
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 高斯模糊恢復可以使用
      And 重試高斯模糊
      Then 插件設定沒有顯示 "無法使用高斯模糊"

  Rule: 重試高斯模糊仍然失敗時，無法使用的訊息必須維持顯示

    Example: 選高斯模糊而仍然無法使用時按重試
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 重試高斯模糊
      Then 插件設定顯示 "無法使用高斯模糊" 與重試的操作

  Rule: 影片沒有在播放時重試高斯模糊，必須照樣嘗試

    Example: 顯示無法使用時暫停影片，恢復可以使用後按重試
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 使用者暫停影片
      And 開啟插件的設定
      When 高斯模糊恢復可以使用
      And 重試高斯模糊
      Then 影片為 "暫停中"
      And 插件設定沒有顯示 "無法使用高斯模糊"

    Example: 影片暫停時按過重試後，使用者播放影片
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 使用者暫停影片
      And 開啟插件的設定
      And 高斯模糊恢復可以使用
      And 重試高斯模糊
      When 使用者播放影片
      Then 影片的聲音為 "模糊"

  Rule: 從高斯模糊改選其他選項後，無法使用的訊息必須消失

    Scenario Outline: 顯示無法使用時從高斯模糊改為 <選項>
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 把聽力干擾改為 "<選項>"
      Then 插件設定沒有顯示 "無法使用高斯模糊"

      Examples:
        | 選項 |
        | 關閉 |
        | 噪音 |

  Rule: 無法使用後再次選高斯模糊時，必須重新嘗試

    Example: 重試仍然無法使用後改為關閉，再改為高斯模糊
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 重試高斯模糊
      And 把聽力干擾改為 "關閉"
      When 把聽力干擾改為 "高斯模糊"
      Then 插件設定顯示 "無法使用高斯模糊" 與重試的操作

    Example: 改為關閉後恢復可以使用，再改為高斯模糊
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把聽力干擾改為 "關閉"
      And 高斯模糊恢復可以使用
      When 把聽力干擾改為 "高斯模糊"
      Then 影片的聲音為 "模糊"

  Rule: 關閉插件開關後，無法使用高斯模糊的訊息必須消失

    Example: 顯示無法使用時關閉插件開關
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      When 關閉插件開關
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法使用高斯模糊"

  Rule: 無法使用後再次打開插件開關時，必須重新嘗試高斯模糊

    Example: 關閉插件開關後恢復可以使用，再打開插件開關
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 關閉插件開關
      When 高斯模糊恢復可以使用
      And 打開插件開關
      Then 影片的聲音為 "模糊"

  Rule: 跟讀開啟時，影片的聲音必須是原聲

    Example: 更新插件後改為高斯模糊，再打開跟讀
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      When 打開跟讀
      Then 影片的聲音為 "原聲"

    Example: 選高斯模糊後打開跟讀，停在 I ate an apple this morning. 時重播
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "重播"
      Then 影片的聲音為 "原聲"

    Example: 選高斯模糊後打開跟讀，把字幕切換為日文讓跟讀暫停作用
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      When 把 YouTube 字幕切換為 "日文"
      Then 影片的聲音為 "原聲"

  Rule: 打開再關閉跟讀後，聽力干擾的設定必須維持不變

    Example: 選噪音並調到 40% 後，打開再關閉跟讀
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      When 關閉跟讀
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 40%      |

    Example: 選高斯模糊並把模糊程度調到 80% 後，打開再關閉跟讀
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 80%
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      When 關閉跟讀
      And 開啟插件的設定
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 高斯模糊 | 80%      | 不顯示   |

  Rule: 關閉跟讀後，選好的高斯模糊必須恢復作用

    Example: 更新插件後改為高斯模糊，打開再關閉跟讀
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 關閉跟讀
      And 使用者播放影片
      Then 影片的聲音為 "模糊"

    Example: 原本無法使用高斯模糊，恢復可以使用後打開再關閉跟讀
      # 預設值：無法使用的原因和跟讀無關，例如另一個插件占用了影片的聲音
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：例如另一個插件不再占用影片的聲音；使用者沒有按重試，影片仍是原聲
      And 高斯模糊恢復可以使用
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 關閉跟讀
      And 使用者播放影片
      Then 影片的聲音為 "模糊"

  Rule: 跟讀開啟時，插件設定必須說明聽力干擾沒有作用

    Example: 選高斯模糊後打開跟讀並開啟設定
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      When 打開跟讀
      And 開啟插件的設定
      Then 插件設定在聽力干擾下方說明 "跟讀時，聽力干擾沒有作用"

  Rule: 跟讀開啟時，插件設定不能顯示聽力干擾無法使用的訊息

    Example: 顯示無法使用高斯模糊時打開跟讀
      Given 無法使用高斯模糊
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播放到句子 "I ate an apple this morning."
      When 打開跟讀
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法使用高斯模糊"

    Example: 顯示無法播放背景噪音時打開跟讀
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片播放到句子 "I ate an apple this morning."
      When 打開跟讀
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 跟讀開啟時調整的聽力干擾，必須在關閉跟讀後作用

    Example: 跟讀開啟時從關閉改為高斯模糊，再關閉跟讀
      Given 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 影片播完句子 "I ate an apple this morning."
      When 關閉跟讀
      And 使用者播放影片
      Then 影片的聲音為 "模糊"

    Example: 跟讀開啟時把模糊程度從 0% 調到 80%，再關閉跟讀
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      And 把模糊程度調到 0%
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 開啟插件的設定
      And 把模糊程度調到 80%
      And 影片播完句子 "I ate an apple this morning."
      When 關閉跟讀
      And 使用者播放影片
      Then 影片的聲音為 "模糊"

  Rule: 影片沒有字幕內容時，影片的聲音必須照樣模糊

    Example: 選高斯模糊後開啟沒有字幕內容的 Silent Walk
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 影片的聲音為 "模糊"

  Rule: 影片的語言不是當前學習語言時，影片的聲音必須照樣模糊

    Example: 學習語言是英文時選高斯模糊，再開啟日文影片 Tokyo Walk
      Given 開啟插件的設定
      And 把聽力干擾改為 "高斯模糊"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文
      When 開啟影片 "Tokyo Walk"
      Then 影片的聲音為 "模糊"

  Rule: 服務無法連線時，影片的聲音必須照常模糊

    Example: 服務無法連線時選高斯模糊
      Given LinguaFlow 服務無法連線
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 影片的聲音為 "模糊"
