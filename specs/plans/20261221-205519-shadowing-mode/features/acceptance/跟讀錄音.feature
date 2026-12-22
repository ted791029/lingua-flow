Feature: 跟讀錄音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 使用者按「開始錄音」並允許麥克風後才能錄音，對答案時必須只標出沒辨識到的字

    # 涵蓋：US2、FR-016、FR-017、FR-018、FR-019、FR-020、FR-021、FR-038、NFR-004
    Example: AC-04 第一次錄音時允許麥克風，把 ship 念成 sheep，下一句照著念 twenty-five dollars
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      When 影片播完句子 "I saw a ship near the beach."
      Then 畫面沒有顯示紅點與錄音時間
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |
      When 按下按鍵 "Q"
      Then 瀏覽器要求麥克風權限
      When 在瀏覽器允許使用麥克風
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:00"
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 不能按 |
        | 停止錄音   | Q     | 可以按 |
        | 對答案     | R     | 不能按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |
      When 等待 2 秒
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:02"
      When 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      Then 畫面沒有顯示紅點與錄音時間
      And 畫面沒有顯示原文與翻譯
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |
      And 跟讀結果把 "ship" 以底線標為 "沒辨識到"
      And 跟讀結果顯示它聽到的內容 "I saw a sheep near the beach"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books for twenty-five dollars"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      # 預設值：這次念的內容辨識為 "she bought three books for $25"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "she bought three books for $25"

  Rule: 錄音必須等使用者停止或錄滿 60 秒才結束，錄錯時必須能直接重錄，並只比對最後一次錄的內容

    # 涵蓋：US2、FR-017、FR-018、FR-019、FR-022、FR-038
    Example: AC-05 錄音 20 秒後才念 I saw a ship，停止後重新錄音念完整句並對答案，重播後再錄音 60 秒都沒有出聲
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:20"
      When 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      Then 畫面沒有顯示紅點與錄音時間
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 重新錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |
      When 按下跟讀的按鈕 "重新錄音"
      Then 影片為 "暫停中"
      And 影片畫面的右下角顯示紅點與錄音時間 "0:00"
      When 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "ship" 以底線標為 "沒辨識到"
      And 跟讀結果顯示它聽到的內容 "I saw a sheep near the beach"
      When 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      Then 畫面沒有顯示紅點與錄音時間
      When 按下跟讀的按鈕 "開始錄音"
      And 等待 60 秒
      Then 畫面沒有顯示紅點與錄音時間
      And 畫面顯示 "沒有聽到聲音"

  Rule: 不能錄音或辨識時，跟讀必須改成自己核對並說明原因

    # 涵蓋：US2、FR-016、FR-019、FR-023、NFR-006
    Example: AC-06 第一次錄音時拒絕麥克風，到下一句改為允許後，錄到一半時辨識服務連線中斷，恢復後重新錄音念完整句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      Then 畫面沒有顯示紅點與錄音時間
      And 畫面說明改成自己核對的原因是 "沒有麥克風權限"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |
      And 跟讀結果沒有標示沒辨識到的字
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 在瀏覽器允許使用麥克風
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books"
      And 語音辨識服務連線中斷
      Then 畫面沒有顯示紅點與錄音時間
      And 畫面說明改成自己核對的原因是 "連不上語音辨識服務"
      When 語音辨識服務恢復連線
      And 按下跟讀的按鈕 "重新錄音"
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:00"
      When 念出 "She bought three books for twenty-five dollars"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "She bought three books for twenty-five dollars"

  Rule: 念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容

    # 開發發現：domain-design；`specs/plans/20261221-205519-shadowing-mode/domain/ooa-linguaflow.md` 的 Q5（S173、S176）以預設讀法回答，使用者確認照預設；`specs/plans/20261221-205519-shadowing-mode/spec.md` 的故事 2 情境 10 只寫辨識服務中斷，沒有寫錄音中麥克風中斷時要怎麼處理
    @開發發現
    Example: AC-19 錄音念到 I saw a ship 時拔掉麥克風，再按「對答案」
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a ship"
      And 拔掉麥克風
      Then 畫面沒有顯示紅點與錄音時間
      And 畫面說明改成自己核對的原因是 "沒有麥克風"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |
      And 跟讀結果沒有標示沒辨識到的字
