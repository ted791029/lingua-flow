Feature: 背景噪音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，插件設定的「快速切換」與「背景噪音」都從未操作過
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    # 預設值：YouTube 的音量是 100%，沒有靜音
    Given 系統處於 "觀看英文影片"

  Rule: 背景噪音必須只在影片播放時出聲，設定必須保留

    # 涵蓋：US2、FR-011、FR-012、FR-015、FR-022
    Example: AC-04 第一次打開背景噪音後暫停再播放，改為雨聲與 60% 後重新開啟瀏覽器
      When 開啟插件的設定
      Then 插件設定顯示下列背景噪音設定：
        | 背景噪音 | 種類   | 噪音音量 |
        | 關閉     | 白噪音 | 30%      |
      And 聽不到背景噪音
      When 打開插件設定的 "背景噪音"
      Then 聽得到背景噪音 "白噪音"
      When 使用者暫停影片
      Then 聽不到背景噪音
      When 使用者播放影片
      Then 聽得到背景噪音 "白噪音"
      When 開啟插件的設定
      And 把背景噪音的種類改為 "雨聲"
      And 把噪音音量調到 60%
      Then 只聽得到背景噪音 "雨聲"
      And 背景噪音變大
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定顯示下列背景噪音設定：
        | 背景噪音 | 種類 | 噪音音量 |
        | 開啟     | 雨聲 | 60%      |
      And 聽得到背景噪音 "雨聲"

  Rule: 背景噪音的大小必須跟著 YouTube 的音量變化，不能改變影片本身的聲音

    # 涵蓋：US2、FR-013、FR-014、NFR-006
    Example: AC-05 噪音音量 40% 時換成街道，把 YouTube 音量調到 50%，靜音後再取消靜音
      Given 開啟插件的設定
      When 打開插件設定的 "背景噪音"
      And 把噪音音量調到 40%
      Then 聽得到背景噪音 "白噪音"
      And 影片本身的音量不變
      When 把背景噪音的種類改為 "街道"
      Then 只聽得到背景噪音 "街道"
      And 背景噪音和更換種類前差不多大
      When 把 YouTube 音量調到 50%
      Then 背景噪音的大小變為原本的一半
      And 插件設定的噪音音量為 40%
      When 把 YouTube 靜音
      Then 聽不到背景噪音
      When 取消 YouTube 靜音
      Then 聽得到背景噪音 "街道"

  Rule: 背景噪音不能要求影片有字幕，無法播放時不能影響影片

    # 涵蓋：US2、FR-017、FR-018
    Example: AC-06 背景噪音無法播放時觀看沒有字幕內容的 Silent Walk，恢復後按重試
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 打開插件設定的 "背景噪音"
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      And 開啟插件的設定
      Then 影片為 "播放中"
      And 聽不到背景噪音
      And 插件設定顯示 "無法播放背景噪音" 與重試的操作
      When 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 聽得到背景噪音 "白噪音"
      And 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 噪音音量拖到底時必須停在 0% 或 100%

    # 開發發現：domain-design；`domain/ood-linguaflow-reference/ood-linguaflow-loop.md` 的預設表 Q1（使用者 2026-12-23 回答照預設）；`spec.md` 的 FR-011 只寫範圍 0%～100%，沒有寫調到範圍以外時的結果；使用者 2026-12-23 改為只用拖曳調整，拖到底時停在 100%
    @開發發現
    Example: AC-07 噪音音量 40% 時一直往右拖到底
      When 開啟插件的設定
      And 把噪音音量調到 40%
      And 把噪音音量往右拖到底
      Then 插件設定的噪音音量為 100%

  Rule: 影片暫停時重試背景噪音必須等到恢復播放才出聲

    # 開發發現：domain-design；`domain/ood-linguaflow-reference/ood-linguaflow-loop.md` 的預設表 Q2（使用者 2026-12-23 回答照預設）；`spec.md` 的 FR-018 只寫播放成功後訊息消失，FR-012 只寫影片暫停時停止，沒有寫影片暫停時按「重試」的結果
    @開發發現
    Example: AC-08 背景噪音無法播放時暫停影片，恢復可以播放後按重試再播放影片
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 打開插件設定的 "背景噪音"
      When 使用者暫停影片
      And 開啟插件的設定
      And 背景噪音恢復可以播放
      And 重試播放背景噪音
      Then 聽不到背景噪音
      And 插件設定顯示 "無法播放背景噪音" 與重試的操作
      When 使用者播放影片
      And 開啟插件的設定
      Then 聽得到背景噪音 "白噪音"
      And 插件設定沒有顯示 "無法播放背景噪音"

  Rule: 關閉背景噪音或插件開關時必須移除無法播放的訊息

    # 開發發現：domain-design；`domain/ood-linguaflow-reference/ood-linguaflow-loop.md` 的預設表 Q3（使用者 2026-12-23 回答照預設）；`spec.md` 的 FR-018 只寫播放成功後訊息消失，沒有寫訊息顯示時關閉背景噪音或插件開關的結果
    @開發發現
    Example: AC-09 顯示無法播放時關閉再打開背景噪音，接著關閉插件開關，恢復可以播放後再打開
      Given 背景噪音無法播放
      And 開啟插件的設定
      And 打開插件設定的 "背景噪音"
      When 關閉插件設定的 "背景噪音"
      Then 插件設定沒有顯示 "無法播放背景噪音"
      When 打開插件設定的 "背景噪音"
      Then 插件設定顯示 "無法播放背景噪音" 與重試的操作
      When 關閉插件開關
      And 開啟插件的設定
      Then 插件設定沒有顯示 "無法播放背景噪音"
      When 背景噪音恢復可以播放
      And 打開插件開關
      Then 聽得到背景噪音 "白噪音"
