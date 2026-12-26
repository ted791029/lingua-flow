@module:背景噪音
Feature: 背景噪音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，跟讀為關閉，插件設定的「快速切換」與「聽力干擾」都從未操作過
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    # 預設值：YouTube 的音量是 100%，沒有靜音
    Given 系統處於 "觀看英文影片"

  Rule: 沒有選噪音時，不能播放背景噪音

    Example: 第一次開啟設定
      When 開啟插件的設定
      Then 聽不到背景噪音

    Example: 第一次選高斯模糊
      Given 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 聽不到背景噪音

    Example: 選噪音後再改為關閉
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 把聽力干擾改為 "關閉"
      Then 聽不到背景噪音

    Example: 更新插件後從噪音改為高斯模糊
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      When 把聽力干擾改為 "高斯模糊"
      Then 聽不到背景噪音

  Rule: 選噪音後，播放中的影片必須只聽得到咖啡廳人聲

    Example: 第一次選噪音
      Given 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      Then 只聽得到背景噪音 "咖啡廳人聲"

    Example: 選噪音後把噪音音量調到 40%
      Given 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      Then 只聽得到背景噪音 "咖啡廳人聲"

    Example: 更新前開著雨聲 60%，更新插件後開啟影片與設定
      Given 插件更新前的背景噪音設定如下：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      When 更新插件
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 只聽得到背景噪音 "咖啡廳人聲"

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
      Then 只聽得到背景噪音 "咖啡廳人聲"

  Rule: 跟讀開啟時，不能播放背景噪音

    Example: 選噪音後打開跟讀
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片播放到句子 "I ate an apple this morning."
      When 打開跟讀
      Then 聽不到背景噪音

    Example: 選噪音後打開跟讀，停在 I ate an apple this morning. 時重播
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "重播"
      Then 聽不到背景噪音

  Rule: 關閉跟讀後，選好的噪音必須再次播放

    Example: 選噪音後打開再關閉跟讀
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 關閉跟讀
      And 使用者播放影片
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 插件開關關閉時，不能播放背景噪音

    Example: 背景噪音播放時關閉插件開關
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 關閉插件開關
      Then 聽不到背景噪音

  Rule: 插件開關關閉時調整的背景噪音設定，必須在打開插件開關後作用

    Example: 插件開關關閉時選噪音並把噪音音量調到 60%，再打開插件開關
      Given 關閉插件開關
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 60%
      When 打開插件開關
      And 開啟插件的設定
      Then 只聽得到背景噪音 "咖啡廳人聲"
      And 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 60%      |

  Rule: 影片沒有在播放時，背景噪音必須停止

    Example: 使用者暫停影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 使用者暫停影片
      Then 聽不到背景噪音

    Example: 滑鼠移到字幕上讓影片暫停
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      When 滑鼠移到插件字幕上
      Then 聽不到背景噪音

    Example: 影片開始緩衝
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 影片開始緩衝
      Then 聽不到背景噪音

    Example: 影片開始播放廣告
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 影片開始播放廣告
      Then 聽不到背景噪音

    Example: 影片播放到結束
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 影片播放到結束
      Then 聽不到背景噪音

  Rule: 影片恢復播放時，背景噪音必須再次播放

    Example: 使用者暫停影片後再播放
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 使用者暫停影片
      When 使用者播放影片
      Then 聽得到背景噪音 "咖啡廳人聲"

    Example: 滑鼠移到字幕上讓影片暫停後移開
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      When 滑鼠移開插件字幕
      Then 聽得到背景噪音 "咖啡廳人聲"

    Example: 影片緩衝後恢復播放
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片開始緩衝
      When 影片結束緩衝
      Then 聽得到背景噪音 "咖啡廳人聲"

    Example: 廣告播放結束後回到影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 影片開始播放廣告
      When 影片結束播放廣告
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 調整噪音音量後，背景噪音的大小必須立即改變

    Example: 影片暫停再播放後，把噪音音量從 30% 調到 60%
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 使用者暫停影片
      And 使用者播放影片
      When 開啟插件的設定
      And 把噪音音量調到 60%
      Then 背景噪音變大

  Rule: 噪音音量為最小時，不能聽到背景噪音

    Example: 背景噪音播放時把噪音音量往左拖到底
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 把噪音音量往左拖到底
      Then 聽不到背景噪音

  Rule: 噪音音量拖到底時，必須停在可調範圍的兩端

    Example: 噪音音量 40% 時一直往右拖到底
      When 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      And 把噪音音量往右拖到底
      Then 插件設定的噪音音量為 100%

    Example: 噪音音量 40% 時一直往左拖到底
      When 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      And 把噪音音量往左拖到底
      Then 插件設定的噪音音量為 0%

  Rule: 第一次選噪音時，噪音音量必須為預設的大小

    Example: 第一次選噪音
      Given 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      Then 插件設定的噪音音量為 30%

  Rule: 沒有選噪音時，必須保留原本的噪音音量

    Example: 噪音音量 60% 時改為關閉，再改回噪音
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 60%
      And 把聽力干擾改為 "關閉"
      When 把聽力干擾改為 "噪音"
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 60%      |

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
      Then 插件設定顯示下列聽力干擾設定：
        | 聽力干擾 | 模糊程度 | 噪音音量 |
        | 噪音     | 不顯示   | 60%      |

  Rule: 重新開啟瀏覽器後，選好的噪音必須在播放影片時播放

    Example: 選噪音並調到 60% 後重新開啟瀏覽器並開啟影片
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 60%
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 播放背景噪音時，影片本身的音量不能改變

    Example: 選噪音後把噪音音量調到 40%
      Given 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      Then 影片本身的音量不變

  Rule: 背景噪音的大小必須跟著 YouTube 的音量等比例改變

    Example: 噪音音量 40% 時把 YouTube 音量從 100% 調到 50%
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      When 把 YouTube 音量調到 50%
      Then 背景噪音的大小變為原本的一半

  Rule: 調整 YouTube 的音量時，插件設定的噪音音量不能改變

    Example: 噪音音量 40% 時把 YouTube 音量從 100% 調到 50%
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      When 把 YouTube 音量調到 50%
      Then 插件設定的噪音音量為 40%

  Rule: YouTube 靜音時，不能聽到背景噪音

    Example: YouTube 音量 50% 時靜音
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      And 把 YouTube 音量調到 50%
      When 把 YouTube 靜音
      Then 聽不到背景噪音

  Rule: 取消 YouTube 靜音後，必須再次聽到背景噪音

    Example: YouTube 音量 50% 時靜音再取消靜音
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把噪音音量調到 40%
      And 把 YouTube 音量調到 50%
      And 把 YouTube 靜音
      When 取消 YouTube 靜音
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 影片沒有字幕內容時，背景噪音必須照樣播放

    Example: 已選噪音時開啟沒有字幕內容的 Silent Walk
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 服務無法連線時，背景噪音必須照常播放

    Example: 服務無法連線時選噪音
      Given LinguaFlow 服務無法連線
      And 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 播放背景噪音時，不能連線到外部網站

    Example: 第一次選噪音
      Given 開啟插件的設定
      When 把聽力干擾改為 "噪音"
      Then 播放背景噪音的期間沒有連線到外部網站

  Rule: 重新開啟瀏覽器後，第一次開啟插件設定時，不能顯示無法播放的訊息

    Example: 已選噪音時重新開啟瀏覽器，開啟影片後開啟設定
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      When 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 重新開啟瀏覽器後，使用者第一次操作頁面時，必須開始播放背景噪音

    Example: 已選噪音時重新開啟瀏覽器，開啟 Morning Talk 後點頁面的空白處
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      And 重新開啟瀏覽器，還沒操作頁面
      And 開啟影片 "Morning Talk"，不操作頁面
      When 點頁面的空白處
      Then 聽得到背景噪音 "咖啡廳人聲"

    Example: 已選噪音且快速切換已打開時重新開啟瀏覽器，開啟 Slow Start 後在第一句說出之前按「重播本句」鍵
      Given 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 打開插件設定的 "快速切換"
      # 預設值：使用者點擊頁面或按鍵之前，瀏覽器會擋住插件的聲音
      And 重新開啟瀏覽器，還沒操作頁面
      # 預設值：影片 "Slow Start" 有英文字幕，YouTube 字幕已打開並選擇英文；影片開始 20 秒後才說第一句 "Welcome back, everyone."，之前沒有字幕
      And 開啟影片 "Slow Start"，不操作頁面
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 背景噪音無法播放時，影片必須照常播放

    Example: 背景噪音無法播放時開啟沒有字幕內容的 Silent Walk
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      And 開啟插件的設定
      Then 影片為 "播放中"
      And 聽不到背景噪音

  Rule: 背景噪音無法播放時，插件設定必須顯示無法播放的訊息與重試的操作

    Example: 背景噪音無法播放時開啟沒有字幕內容的 Silent Walk
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      And 開啟插件的設定
      Then 插件設定顯示 "無法播放背景噪音" 與重試的操作

  Rule: 重試成功後，必須聽得到背景噪音

    Example: 在 Silent Walk 顯示無法播放，恢復可以播放後按重試
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      And 開啟影片 "Silent Walk"
      And 開啟插件的設定
      When 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 背景噪音播放成功後，無法播放的訊息必須消失

    Example: 在 Silent Walk 顯示無法播放，恢復可以播放後按重試
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      And 開啟影片 "Silent Walk"
      And 開啟插件的設定
      When 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 插件設定沒有顯示 "無法播放背景噪音"

    Example: 影片暫停時按過重試後，使用者播放影片
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 使用者暫停影片
      And 開啟插件的設定
      And 背景噪音恢復可以播放
      And 重試播放背景噪音
      When 使用者播放影片
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 影片沒有在播放時重試，不能播放背景噪音

    Example: 顯示無法播放時暫停影片，恢復可以播放後按重試
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 使用者暫停影片
      And 開啟插件的設定
      And 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 聽不到背景噪音

  Rule: 影片沒有在播放時重試，無法播放的訊息必須維持顯示

    Example: 顯示無法播放時暫停影片，恢復可以播放後按重試
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 使用者暫停影片
      And 開啟插件的設定
      And 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 插件設定顯示 "無法播放背景噪音" 與重試的操作

  Rule: 影片恢復播放時，必須重新嘗試播放先前無法播放的背景噪音

    Example: 影片暫停時按過重試後，使用者播放影片
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 使用者暫停影片
      And 開啟插件的設定
      And 背景噪音恢復可以播放
      And 重試播放背景噪音
      When 使用者播放影片
      And 開啟插件的設定
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 從噪音改選其他選項後，無法播放的訊息必須消失

    Scenario Outline: 顯示無法播放時從噪音改為 <選項>
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 把聽力干擾改為 "<選項>"
      Then 插件設定沒有顯示 "無法播放背景噪音"

      Examples:
        | 選項     |
        | 關閉     |
        | 高斯模糊 |

  Rule: 無法播放後再次選噪音時，必須重新嘗試播放

    Example: 重試仍然無法播放後改為關閉，再改為噪音
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 重試播放背景噪音
      And 把聽力干擾改為 "關閉"
      When 把聽力干擾改為 "噪音"
      Then 插件設定顯示 "無法播放背景噪音" 與重試的操作

    Example: 改為關閉後恢復可以播放，再改為噪音
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 把聽力干擾改為 "關閉"
      And 背景噪音恢復可以播放
      When 把聽力干擾改為 "噪音"
      Then 聽得到背景噪音 "咖啡廳人聲"

  Rule: 關閉插件開關後，無法播放的訊息必須消失

    Example: 顯示無法播放時關閉插件開關
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      When 關閉插件開關
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 無法播放後再次打開插件開關時，必須重新嘗試播放

    Example: 關閉插件開關後恢復可以播放，再打開插件開關
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 把聽力干擾改為 "噪音"
      And 關閉插件開關
      And 開啟插件的設定
      When 背景噪音恢復可以播放
      And 打開插件開關
      Then 聽得到背景噪音 "咖啡廳人聲"
