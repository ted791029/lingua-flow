Feature: 合併下一句

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 合併下一句時必須直接播放併入的句子，並和前面的句子一起對答案

    # 涵蓋：US3、FR-024、FR-025、FR-026
    Example: AC-07 停在 Harbor Walk 第一句時連續合併第二、三句，念完三句後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下按鍵 "E"
      Then 影片從句子 "She bought three books for twenty-five dollars." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "合併下一句"
      Then 影片從句子 "I'm gonna go there every day at seven thirty." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "I'm gonna go there every day at seven thirty."
      Then 影片因跟讀停在句子 "I'm gonna go there every day at seven thirty."
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a sheep near the beach she bought three books for twenty-five dollars I'm gonna go there every day at seven thirty"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                            | 翻譯                       |
        | I saw a ship near the beach.                    | 我在海灘附近看到一艘船。   |
        | She bought three books for twenty-five dollars. | 她花了二十五美元買三本書。 |
        | I'm gonna go there every day at seven thirty.   | 我每天七點半都要去那裡。   |
      And 跟讀結果把 "ship" 以底線標為 "沒辨識到"

  Rule: 合併後重播必須從第一句連續播到最後一句

    # 涵蓋：US3、FR-006、FR-026
    Example: AC-14 合併 Harbor Walk 第一、二句後重播，對答案後再重播一次
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I saw a ship near the beach." 的開頭播放
      When 影片播完句子 "I saw a ship near the beach."
      Then 影片為 "播放中"
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                            | 翻譯                       |
        | I saw a ship near the beach.                    | 我在海灘附近看到一艘船。   |
        | She bought three books for twenty-five dollars. | 她花了二十五美元買三本書。 |
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I saw a ship near the beach." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "I saw a ship near the beach."
      Then 影片為 "播放中"
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."

  Rule: 跳過或到下一句後，必須清掉前面的合併，從新的一句重新開始

    # 涵蓋：US3、FR-027
    Example: AC-08 在 Dog Park 合併第一、二句後跳過，再合併第三、四句並對答案，然後到第五句對答案
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      When 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      Then 影片從句子 "I bring my dog every day." 的開頭播放
      When 影片播完句子 "I bring my dog every day."
      Then 影片因跟讀停在句子 "I bring my dog every day."
      When 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "He loves the big lake."
      And 按下跟讀的按鈕 "對答案"
      # 預設值：第一、二句的合併在跳過時已清掉，這次只合併第三、四句
      Then 跟讀結果顯示下列內容：
        | 原文                      | 翻譯               |
        | I bring my dog every day. | 我每天帶我的狗來。 |
        | He loves the big lake.    | 牠很喜歡那座大湖。 |
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "We go home at eight."
      Then 影片因跟讀停在句子 "We go home at eight."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                 | 翻譯           |
        | We go home at eight. | 我們八點回家。 |
