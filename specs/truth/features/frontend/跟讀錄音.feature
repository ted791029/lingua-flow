@module:跟讀
Feature: 跟讀錄音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 使用者按下錄音按鈕之前不能錄音

    Example: 在 Harbor Walk 播完 I saw a ship near the beach.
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

    Example: 對完錄音的答案後重播並播完同一句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "重新錄音"
      And 念出 "I saw a sheep near the beach"
      And 依序按下跟讀的按鈕 "停止錄音、對答案"
      When 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 還沒有麥克風權限時，開始錄音必須由瀏覽器要求麥克風權限

    Example: 還沒有回答過權限要求時按 Q
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下按鍵 "Q"
      Then 瀏覽器要求麥克風權限

  Rule: 使用者允許麥克風後，必須直接開始錄音

    Example: 按 Q 後在瀏覽器允許使用麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      When 在瀏覽器允許使用麥克風
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:00"

  Rule: 錄音中，除了停止錄音以外的跟讀按鈕都不能按

    Example: 按 Q 後在瀏覽器允許使用麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      When 在瀏覽器允許使用麥克風
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 不能按 |
        | 停止錄音   | Q     | 可以按 |
        | 對答案     | R     | 不能按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |

  Rule: 錄音中必須顯示已錄音的時間

    Example: 開始錄音後過 2 秒
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      When 等待 2 秒
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:02"

  Rule: 停止錄音後，紅點與錄音時間必須消失

    Example: 念出 I saw a sheep near the beach 後停止錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      When 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      Then 畫面沒有顯示紅點與錄音時間

    Example: 過 20 秒才念出 I saw a ship 後停止錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      When 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 停止錄音後，對答案之前不能顯示原文與翻譯

    Example: 念出 I saw a sheep near the beach 後停止錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      When 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      Then 畫面沒有顯示原文與翻譯

  Rule: 錄音後對答案，必須照樣顯示原文與翻譯

    Example: 把 ship 念成 sheep 後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      And 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |

  Rule: 對答案時必須只標出沒辨識到的字

    Example: 把 ship 念成 sheep 後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      And 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "ship" 以底線標為 "沒辨識到"

  Rule: 錄音後對答案，必須顯示聽到的內容

    Example: 把 ship 念成 sheep 後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      And 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示它聽到的內容 "I saw a sheep near the beach"

  Rule: 寫法不同但意思相同的字不能標為沒辨識到

    Example: 照著念 twenty-five dollars，辨識為 $25
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "Q"
      And 在瀏覽器允許使用麥克風
      And 等待 2 秒
      And 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 下一次念的內容會辨識為 "she bought three books for $25"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books for twenty-five dollars"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "she bought three books for $25"

    Example: 照著念 I'm gonna go there every day at seven thirty.，辨識為完整寫法、合寫與數字的時間
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 影片播放到句子 "I'm gonna go there every day at seven thirty."
      And 打開跟讀
      And 影片播完句子 "I'm gonna go there every day at seven thirty."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 下一次念的內容會辨識為 "I am going to go there everyday at 7:30"
      When 念出 "I'm gonna go there every day at seven thirty"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "I am going to go there everyday at 7:30"

    Example: 照著念 私にも出来る。，辨識為 私にもできる
      Given 在網站選擇當前學習語言 "日文"
      # 預設值：影片 "Tokyo Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容依序為 "はい。"、"映画を見に行きました。"、"私にも出来る。"
      And 開啟影片 "Tokyo Walk"
      And 影片播放到句子 "私にも出来る。"
      And 打開跟讀
      And 影片播完句子 "私にも出来る。"
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 下一次念的內容會辨識為 "私にもできる"
      When 念出 "私にも出来る"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "私にもできる"

  Rule: 日文讀音相同的字不能標為沒辨識到

    Example: 照著念 橋の前で待っています。，橋辨識為同音的箸
      Given 在網站選擇當前學習語言 "日文"
      # 預設值：影片 "Kyoto Walk" 是日文原音，YouTube 字幕已打開並選擇日文；內容是 "橋の前で待っています。"
      And 開啟影片 "Kyoto Walk"
      And 打開跟讀
      And 影片播完句子 "橋の前で待っています。"
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      # 預設值：「橋」與「箸」的讀音相同
      And 下一次念的內容會辨識為 "箸の前で待っています"
      When 念出 "橋の前で待っています"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "箸の前で待っています"

  Rule: 原文中同一個字出現兩次而只辨識到一次時，只能有一個標為沒辨識到

    Example: 原文 She learns day by day. 有兩個 day，只念出一個
      # 預設值：影片 "Daily Habits" 是英文原音，YouTube 字幕已打開並選擇英文；內容是 "She learns day by day."
      Given 開啟影片 "Daily Habits"
      And 打開跟讀
      And 影片播完句子 "She learns day by day."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      When 念出 "She learns by day"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "day" 以底線標為 "沒辨識到"

  Rule: 原文中的音效說明不能列入比對

    Example: 原文 [laughs] I love this old song. 只念出說話的部分
      # 預設值：影片 "Quiet Morning" 是英文原音，YouTube 字幕已打開並選擇英文；內容依序為 "Good morning."、"[laughs] I love this old song."，"Good morning." 說完後過 4 秒才開始說下一句
      Given 開啟影片 "Quiet Morning"
      And 影片播放到句子 "[laughs] I love this old song."
      And 打開跟讀
      And 影片播完句子 "[laughs] I love this old song."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      When 念出 "I love this old song"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "I love this old song"

  Rule: 錄音中沒有出聲時，不能自動停止錄音

    Example: 開始錄音後 20 秒都沒有出聲
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:20"

  Rule: 停止錄音後，跟讀的按鈕必須恢復可以按

    Example: 過 20 秒才念出 I saw a ship 後停止錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      When 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 重新錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |

  Rule: 重新錄音時不能重播影片

    Example: 錄完 I saw a ship 後重新錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      When 按下跟讀的按鈕 "重新錄音"
      Then 影片為 "暫停中"

  Rule: 重新錄音時，錄音時間必須從頭計算

    Example: 錄完 I saw a ship 後重新錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      When 按下跟讀的按鈕 "重新錄音"
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:00"

  Rule: 重新錄音後，必須只比對最後一次錄的內容

    Example: 先念 I saw a ship，重新錄音念出 I saw a sheep near the beach 後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "重新錄音"
      When 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "ship" 以底線標為 "沒辨識到"
      And 跟讀結果顯示它聽到的內容 "I saw a sheep near the beach"

  Rule: 錄音達到時間上限時必須自動停止

    Example: 重播後開始錄音，60 秒都沒有出聲
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "重新錄音"
      And 念出 "I saw a sheep near the beach"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、重播"
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 等待 60 秒
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 錄音停止時完全沒有聽到內容，必須提示沒有聽到聲音

    Example: 重播後開始錄音，60 秒都沒有出聲
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 等待 20 秒
      And 念出 "I saw a ship"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "重新錄音"
      And 念出 "I saw a sheep near the beach"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、重播"
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 等待 60 秒
      Then 畫面顯示 "沒有聽到聲音"

  Rule: 錄音中關閉跟讀時，必須立刻停止錄音

    Example: 正在錄 I ate an apple this morning. 時關閉跟讀
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      When 關閉跟讀
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 使用者拒絕麥克風時不能錄音

    Example: 第一次錄音時在瀏覽器拒絕使用麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 錄音中麥克風或語音辨識服務中斷時，必須立刻停止錄音

    Example: 到下一句改為允許麥克風，念出 She bought three books 時語音辨識服務連線中斷
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 在瀏覽器允許使用麥克風
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books"
      And 語音辨識服務連線中斷
      Then 畫面沒有顯示紅點與錄音時間

    Example: 念到 I saw a ship 時拔掉麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a ship"
      And 拔掉麥克風
      Then 畫面沒有顯示紅點與錄音時間

  Rule: 不能錄音或辨識時，必須說明改成自己核對的原因

    Example: 第一次錄音時在瀏覽器拒絕使用麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      Then 畫面說明改成自己核對的原因是 "沒有麥克風權限"

    Example: 到下一句改為允許麥克風，念出 She bought three books 時語音辨識服務連線中斷
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 在瀏覽器允許使用麥克風
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books"
      And 語音辨識服務連線中斷
      Then 畫面說明改成自己核對的原因是 "連不上語音辨識服務"

  Rule: 改成自己核對時，對答案必須只顯示原文與翻譯

    Example: 拒絕使用麥克風後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |
      And 跟讀結果沒有標示沒辨識到的字

    Example: 學習語言是阿拉伯文時對 Cairo Morning 第一句的答案
      Given 在網站選擇當前學習語言 "阿拉伯文"
      # 預設值：影片 "Cairo Morning" 是阿拉伯文原音，YouTube 字幕已打開並選擇阿拉伯文；內容依序為 "أكلت تفاحة هذا الصباح."、"فطيرة التفاح لذيذة جدا."
      And 開啟影片 "Cairo Morning"
      And 打開跟讀
      And 影片播完句子 "أكلت تفاحة هذا الصباح."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                   | 翻譯                     |
        | أكلت تفاحة هذا الصباح. | 我今天早上吃了一顆蘋果。 |
      And 跟讀結果沒有標示沒辨識到的字

  Rule: 念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容

    Example: 念到 I saw a ship 時拔掉麥克風
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a ship"
      And 拔掉麥克風
      Then 畫面說明改成自己核對的原因是 "沒有麥克風"

    Example: 念到 I saw a ship 時拔掉麥克風後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a ship"
      And 拔掉麥克風
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I saw a ship near the beach. | 我在海灘附近看到一艘船。 |
      And 跟讀結果沒有標示沒辨識到的字

  Rule: 語音辨識服務恢復後，必須能重新錄音

    Example: 語音辨識服務恢復連線後重新錄音
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 在瀏覽器允許使用麥克風
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books"
      And 語音辨識服務連線中斷
      When 語音辨識服務恢復連線
      And 按下跟讀的按鈕 "重新錄音"
      Then 影片畫面的右下角顯示紅點與錄音時間 "0:00"

  Rule: 語音辨識服務恢復後重新錄音，必須恢復比對念出的內容

    Example: 語音辨識服務恢復連線後重新錄音念完整句並對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器拒絕使用麥克風
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 在瀏覽器允許使用麥克風
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "She bought three books"
      And 語音辨識服務連線中斷
      And 語音辨識服務恢復連線
      And 按下跟讀的按鈕 "重新錄音"
      When 念出 "She bought three books for twenty-five dollars"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果沒有標示沒辨識到的字
      And 跟讀結果顯示它聽到的內容 "She bought three books for twenty-five dollars"

  Rule: 辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按

    Example: 學習語言是阿拉伯文時在 Cairo Morning 播完第一句
      Given 在網站選擇當前學習語言 "阿拉伯文"
      # 預設值：影片 "Cairo Morning" 是阿拉伯文原音，YouTube 字幕已打開並選擇阿拉伯文；內容依序為 "أكلت تفاحة هذا الصباح."、"فطيرة التفاح لذيذة جدا."
      And 開啟影片 "Cairo Morning"
      And 打開跟讀
      When 影片播完句子 "أكلت تفاحة هذا الصباح."
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 不能按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |

  Rule: 辨識服務不支援當前學習語言時，必須說明只能自己核對

    Example: 學習語言是阿拉伯文時在 Cairo Morning 播完第一句
      Given 在網站選擇當前學習語言 "阿拉伯文"
      # 預設值：影片 "Cairo Morning" 是阿拉伯文原音，YouTube 字幕已打開並選擇阿拉伯文；內容依序為 "أكلت تفاحة هذا الصباح."、"فطيرة التفاح لذيذة جدا."
      And 開啟影片 "Cairo Morning"
      And 打開跟讀
      When 影片播完句子 "أكلت تفاحة هذا الصباح."
      Then 畫面說明改成自己核對的原因是 "語音辨識不支援阿拉伯文"

  Rule: 錄音與辨識到的文字不能傳送給 LinguaFlow 服務

    Example: 把 ship 念成 sheep，停止錄音並對答案後送出跟讀紀錄
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a sheep near the beach"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      # 預設值：聽到的 "sheep" 不在原文中；對過答案的這一句會送出 1 筆跟讀紀錄
      Then LinguaFlow 服務收到的內容沒有錄音與辨識到的文字，跟讀紀錄只有 1 筆

  Rule: 錄音的開始與停止必須能由螢幕閱讀器得知

    Example: 停在 I ate an apple this morning. 時開始錄音
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      Then 螢幕閱讀器播報 "開始錄音"

    Example: 念出 I ate an apple this morning 後停止錄音
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      When 按下跟讀的按鈕 "停止錄音"
      Then 螢幕閱讀器播報 "已停止錄音"
