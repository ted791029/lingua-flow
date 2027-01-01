@module:字幕
Feature: 快速切換

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，插件設定的「快速切換」與「聽力干擾」都從未操作過
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 使用者從未操作過時，快速切換必須為關閉

    Example: 播放到第二句時開啟設定
      When 影片播放到句子 "Apple pie is great."
      And 開啟插件的設定
      Then 插件設定的 "快速切換" 為 "關閉"

  Rule: 快速切換關閉時，插件設定仍必須列出每個按鍵與功能

    Example: 播放到第二句時開啟設定
      When 影片播放到句子 "Apple pie is great."
      And 開啟插件的設定
      Then 插件設定列出下列按鍵說明：
        | 按鍵 | 功能     |
        | A    | 上一句   |
        | S    | 重播本句 |
        | D    | 下一句   |

  Rule: 快速切換關閉時，按鍵不能切換句子

    Example: 從未操作過快速切換時在第二句按「上一句」鍵
      Given 影片播放到句子 "Apple pie is great."
      And 開啟插件的設定
      # 按鍵：Esc
      When 關閉插件的設定
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片沒有切換句子

    Example: 打開快速切換後再關閉，在第二句按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      When 關閉插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      Then 影片沒有切換句子

  Rule: 插件開關關閉時，按鍵不能切換句子

    Example: 快速切換已打開，關閉插件開關後在第二句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      When 關閉插件開關
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片沒有切換句子

  Rule: 插件開關關閉時打開的快速切換，必須在打開插件開關後作用

    Example: 插件開關關閉時打開快速切換，再打開插件開關並在第二句按「上一句」鍵
      Given 關閉插件開關
      When 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 打開插件開關
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 快速切換的設定在重新開啟瀏覽器後必須保留

    Example: 打開快速切換後重新開啟瀏覽器並開啟影片
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      Then 插件設定的 "快速切換" 為 "開啟"

  Rule: 回到上一句時，影片必須從上一句的開頭播放

    Example: 打開快速切換後在第二句按「上一句」鍵
      When 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      # 預設值：開始播放的位置不晚於句子的第一個字，最多提早 0.2 秒
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 跳到下一句時，影片必須從下一句的開頭播放

    Example: 從第二句按「上一句」鍵回到第一句後按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      # 預設值：開始播放的位置不晚於句子的第一個字，最多提早 0.2 秒
      Then 影片從句子 "Apple pie is great." 的開頭播放

  Rule: 重播本句時，影片必須從本句的開頭播放

    Example: 從第一句按「下一句」鍵到第二句後按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      # 預設值：開始播放的位置不晚於句子的第一個字，最多提早 0.2 秒
      Then 影片從句子 "Apple pie is great." 的開頭播放

  Rule: 切換到的句子播完後，影片必須接著播放下一句

    Example: 從第一句按「下一句」「重播本句」鍵後等這一句播完
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      When 等待這一句播完
      Then 影片接著播放句子 "Let's call it a day."

  Rule: 影片暫停時，快速切換必須讓影片從切換到的句子開始播放

    Example: 影片因滑鼠停在字幕上而暫停、apple 的解釋面板開啟時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 影片為 "播放中"

    Example: 使用者在第二句暫停影片後按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      And 使用者暫停影片
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "Let's call it a day." 的開頭播放
      And 影片為 "播放中"

  Rule: 連續觸發快速切換時，必須以前一次切換到的句子為本句

    Example: 在第三句連續按兩次 A
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Let's call it a day."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 按住按鍵不放時，只能切換一次

    Example: 在第三句按住「上一句」鍵不放
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Let's call it a day."
      # 按鍵：A
      When 按住 "上一句" 的按鍵不放
      Then 影片從句子 "Apple pie is great." 的開頭播放

  Rule: 大寫鎖定開啟時，快速切換必須照樣可用

    Example: 大寫鎖定開啟時在第二句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 在大寫鎖定開啟時按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 提早開始播放的期間，不能顯示前一句的字幕

    Example: 本句緊接在前一句之後時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值："He left the room." 說完後緊接著說 "An apple a day keeps the doctor away."，中間沒有空檔
      And 影片播放到句子 "An apple a day keeps the doctor away."
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 插件字幕在句子 "An apple a day keeps the doctor away." 出現之前沒有顯示其他句子

    Example: 本句是一句話分成兩條的第二條時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Store Story" 有英文字幕，YouTube 字幕已打開並選擇英文；"So what I'm trying to say is that if you really want to learn a language," 與 "you have to practice every single day." 是同一句話分成的兩條，後者是最後一句
      And 開啟影片 "Store Story"
      And 影片播放到句子 "you have to practice every single day."
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 插件字幕在句子 "you have to practice every single day." 出現之前沒有顯示其他句子

  Rule: 提早開始播放的期間，不能顯示前一條自己的翻譯

    Example: 本句是各翻各的長句的第二條時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Store Story" 有英文字幕，YouTube 字幕已打開並選擇英文；"So what I'm trying to say is that if you really want to learn a language," 與 "you have to practice every single day." 是同一句話分成的兩條，後者是最後一句
      # 預設值：兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 影片播放到句子 "you have to practice every single day."
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 插件字幕在句子 "you have to practice every single day." 出現之前沒有顯示翻譯 "所以我想說的是，如果你真的想學好一種語言，"

  Rule: 本句是第一句時，回到上一句必須從第一句的開頭播放

    Example: 在 Street Coffee 的第一句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      When 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放

  Rule: 本句是最後一句時，跳到下一句不能改變影片的位置與播放狀態

    Example: 在 Street Coffee 從第一句按「下一句」鍵到最後一句後再按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      When 按下 "下一句" 的按鍵
      Then 影片沒有切換句子

    Example: 使用者在 Street Coffee 的最後一句暫停影片後按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Let's find some coffee."
      And 使用者暫停影片
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片沒有切換句子

  Rule: 影片播放結束後，本句必須是最後一句

    Example: Street Coffee 播放結束後按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到結束
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片從句子 "Let's find some coffee." 的開頭播放

  Rule: 兩句之間沒有字幕時，本句必須是剛說完的那一句

    Example: 第二句播完、第三句還沒開始時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值："Apple pie is great." 說完後隔 1 秒才說 "Let's call it a day."，中間沒有字幕
      And 影片播放到句子 "Apple pie is great."
      And 等待這一句播完
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 影片從句子 "Apple pie is great." 的開頭播放

  Rule: 畫面上的字幕沒有人說話時，本句必須是剛說完的那一句

    Example: 畫面顯示 [Music] 時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      When 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放

  Rule: 切換句子時，必須略過沒有人說話的字幕

    Example: 前一條字幕是 [Music] 時在最後一句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      And 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      When 影片播放到句子 "Let's find some coffee."
      And 按下 "上一句" 的按鍵
      Then 影片從句子 "Good morning, everyone." 的開頭播放

    Example: 下一條字幕是 [Music] 時在第一句按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      And 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 影片播放到句子 "Let's find some coffee."
      And 按下 "上一句" 的按鍵
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "Let's find some coffee." 的開頭播放

  Rule: 同一條字幕同時有聲音標示與說話內容時，必須算成一句

    Example: 前一條字幕是 [Music] Hello everyone. 時在第二句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Evening Show" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "[Music] Hello everyone."、"Let's get started."
      And 開啟影片 "Evening Show"
      And 影片播放到句子 "Let's get started."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 影片從句子 "[Music] Hello everyone." 的開頭播放

  Rule: 一句分成多條依序顯示時，每一條必須各算一句

    Example: 在一句話的第二條按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Store Story" 有英文字幕，YouTube 字幕已打開並選擇英文；"So what I'm trying to say is that if you really want to learn a language," 與 "you have to practice every single day." 是同一句話分成的兩條，後者是最後一句
      And 開啟影片 "Store Story"
      And 影片播放到句子 "you have to practice every single day."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 影片從句子 "So what I'm trying to say is that if you really want to learn a language," 的開頭播放

    Example: 在一句話的第一條按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Store Story" 有英文字幕，YouTube 字幕已打開並選擇英文；"So what I'm trying to say is that if you really want to learn a language," 與 "you have to practice every single day." 是同一句話分成的兩條，後者是最後一句
      And 開啟影片 "Store Story"
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "you have to practice every single day." 的開頭播放

  Rule: 還沒播到第一句時，跳到下一句必須從第一句的開頭播放

    Example: 開啟 Slow Start 後在第一句說出之前按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Slow Start" 有英文字幕，YouTube 字幕已打開並選擇英文；影片開始 20 秒後才說第一句 "Welcome back, everyone."，之前沒有字幕
      And 開啟影片 "Slow Start"
      And 等待 1 秒
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 影片從句子 "Welcome back, everyone." 的開頭播放

  Rule: 還沒播到第一句時，回到上一句與重播本句不能改變影片的位置與播放狀態

    Scenario Outline: 開啟 Slow Start 後在第一句說出之前按「<功能>」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Slow Start" 有英文字幕，YouTube 字幕已打開並選擇英文；影片開始 20 秒後才說第一句 "Welcome back, everyone."，之前沒有字幕
      And 開啟影片 "Slow Start"
      And 等待 1 秒
      # 按鍵：「上一句」是 A、「重播本句」是 S
      When 按下 "<功能>" 的按鍵
      Then 影片沒有切換句子

      Examples:
        | 功能     |
        | 上一句   |
        | 重播本句 |

  Rule: 整份字幕沒有人說話時，快速切換不能改變影片的位置與播放狀態

    Scenario Outline: 在字幕只有聲音標示與音樂符號的 Rainy Window 按「<功能>」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Rainy Window" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "[Music]"、"♪"，整份沒有人說話
      And 開啟影片 "Rainy Window"
      And 影片播放到字幕 "[Music]"
      # 按鍵：「上一句」是 A、「重播本句」是 S、「下一句」是 D
      When 按下 "<功能>" 的按鍵
      Then 影片沒有切換句子

      Examples:
        | 功能     |
        | 上一句   |
        | 重播本句 |
        | 下一句   |

  Rule: 切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子

    Example: 在英文字幕的 He left the room. 切換為日文字幕後按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "He left the room."
      # 預設值：日文字幕在說 "He left the room." 時沒有字幕，前一句是 "彼は百歳まで生きた。"
      When 把 YouTube 字幕切換為 "日文"
      And 等待 1 秒
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片從句子 "彼は百歳まで生きた。" 的開頭播放

  Rule: 服務無法連線或翻譯無法使用時，快速切換仍必須可用

    Example: 服務無法連線時在第二句按「上一句」鍵
      Given LinguaFlow 服務無法連線
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

    Example: 機器翻譯無法使用時在第二句按「上一句」鍵
      Given 機器翻譯暫時無法使用
      And 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放

  Rule: 在設定面板開啟時切換句子，設定面板必須維持開啟

    Example: 打開快速切換後不關閉設定面板，在第二句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 插件的設定面板維持開啟

  Rule: 在輸入框輸入文字時，輸入的文字必須完整出現

    Example: 在第二句播完後到搜尋框輸入 asd
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 等待這一句播完
      When 在 YouTube 的搜尋框輸入 "asd"
      Then YouTube 的搜尋框顯示 "asd"

  Rule: 在輸入框輸入文字時，按鍵不能切換句子

    Example: 在第二句播完後到搜尋框輸入 asd
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 等待這一句播完
      When 在 YouTube 的搜尋框輸入 "asd"
      Then 影片沒有切換句子

  Rule: 同時按著修飾鍵時，按鍵不能切換句子

    Scenario Outline: 在第二句按住 <修飾鍵> 再按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按住 "<修飾鍵>" 再按下 "上一句" 的按鍵
      Then 影片沒有切換句子

      Examples:
        | 修飾鍵 |
        | Ctrl   |
        | Alt    |
        | Shift  |
        | Win    |

  Rule: 沒有字幕內容可用時，按鍵不能切換句子

    Example: 在第二句關閉 YouTube 字幕後按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      When 關閉 YouTube 字幕
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片沒有切換句子

    Example: 在沒有字幕內容的 Silent Walk 按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 影片沒有切換句子

  Rule: 播放廣告時，按鍵不能切換句子

    Example: 在第二句開始播放廣告後按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      When 影片開始播放廣告
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 影片沒有切換句子

  Rule: 沒有觸發快速切換時，按鍵必須照 YouTube 原本的用途

    Example: 快速切換從未操作過時在 360 度影片按「下一句」鍵
      # 預設值：影片 "Sky Tour" 是 360 度影片，有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Welcome aboard."、"Look at the mountains."、"Here comes the sea."
      When 開啟影片 "Sky Tour"
      And 影片播放到句子 "Look at the mountains."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      Then 影片的視角有改變

    Example: 快速切換已打開、YouTube 字幕關閉時在 360 度影片按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Sky Tour" 是 360 度影片，有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Welcome aboard."、"Look at the mountains."、"Here comes the sea."
      And 開啟影片 "Sky Tour"
      And 影片播放到句子 "Look at the mountains."
      When 關閉 YouTube 字幕
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      Then 影片的視角有改變

  Rule: 觸發快速切換時，不能同時觸發 YouTube 對同一個按鍵的功能

    Scenario Outline: 快速切換已打開時在 360 度影片按「<功能>」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Sky Tour" 是 360 度影片，有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Welcome aboard."、"Look at the mountains."、"Here comes the sea."
      And 開啟影片 "Sky Tour"
      And 影片播放到句子 "Look at the mountains."
      # 按鍵：「上一句」是 A、「重播本句」是 S、「下一句」是 D
      When 按下 "<功能>" 的按鍵
      Then 影片的視角沒有改變

      Examples:
        | 功能     |
        | 上一句   |
        | 重播本句 |
        | 下一句   |

  Rule: 觸發快速切換時，畫面必須短暫顯示這次切換的提示

    Example: 打開快速切換後在第二句按「上一句」鍵
      When 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 畫面短暫顯示提示 "上一句"

    Example: 從第二句按「上一句」鍵回到第一句後按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 畫面短暫顯示提示 "下一句"

    Example: 從第一句按「下一句」鍵到第二句後按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 畫面短暫顯示提示 "重播本句"

    Example: 畫面顯示 [Music] 時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      When 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      Then 畫面短暫顯示提示 "重播本句"

    Example: 前一條字幕是 [Music] 時在最後一句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      And 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      When 影片播放到句子 "Let's find some coffee."
      And 按下 "上一句" 的按鍵
      Then 畫面短暫顯示提示 "上一句"

    Example: 下一條字幕是 [Music] 時在第一句按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      And 影片播放到字幕 "[Music]"
      # 按鍵：S
      And 按下 "重播本句" 的按鍵
      And 影片播放到句子 "Let's find some coffee."
      And 按下 "上一句" 的按鍵
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 畫面短暫顯示提示 "下一句"

  Rule: 沒有上一句或下一句可以切換時，提示必須說明原因

    Example: 在 Street Coffee 的第一句按「上一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      When 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：A
      And 按下 "上一句" 的按鍵
      Then 畫面短暫顯示提示 "已經是第一句"

    Example: 在 Street Coffee 從第一句按「下一句」鍵到最後一句後再按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Good morning, everyone."
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      When 按下 "下一句" 的按鍵
      Then 畫面短暫顯示提示 "已經是最後一句"

    Scenario Outline: 開啟 Slow Start 後在第一句說出之前按「<功能>」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Slow Start" 有英文字幕，YouTube 字幕已打開並選擇英文；影片開始 20 秒後才說第一句 "Welcome back, everyone."，之前沒有字幕
      And 開啟影片 "Slow Start"
      And 等待 1 秒
      # 按鍵：「上一句」是 A、「重播本句」是 S
      When 按下 "<功能>" 的按鍵
      Then 畫面短暫顯示提示 "還沒播到第一句"

      Examples:
        | 功能     |
        | 上一句   |
        | 重播本句 |

    Scenario Outline: 在字幕只有聲音標示與音樂符號的 Rainy Window 按「<功能>」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Rainy Window" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "[Music]"、"♪"，整份沒有人說話
      And 開啟影片 "Rainy Window"
      And 影片播放到字幕 "[Music]"
      # 按鍵：「上一句」是 A、「重播本句」是 S、「下一句」是 D
      When 按下 "<功能>" 的按鍵
      Then 畫面短暫顯示提示 "沒有可以切換的句子"

      Examples:
        | 功能     |
        | 上一句   |
        | 重播本句 |
        | 下一句   |

  Rule: 提示還在時再次觸發快速切換，必須換成新的提示

    Example: 在第二句按「上一句」鍵後，提示還在時按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      # 按鍵：D
      And 按下 "下一句" 的按鍵
      Then 畫面短暫顯示提示 "下一句"

  Rule: 沒有觸發快速切換時，不能顯示提示

    Example: 從未操作過快速切換時在第二句按「上一句」鍵
      Given 影片播放到句子 "Apple pie is great."
      # 按鍵：A
      When 按下 "上一句" 的按鍵
      Then 畫面沒有顯示快速切換的提示

    Example: 快速切換已打開時到搜尋框輸入 asd
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "Apple pie is great."
      When 在 YouTube 的搜尋框輸入 "asd"
      Then 畫面沒有顯示快速切換的提示

  Rule: 快速切換改變影片時，解釋面板必須關閉

    Example: apple 的解釋面板開啟時按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      Then 解釋面板已關閉

  Rule: 快速切換沒有改變影片時，解釋面板必須維持開啟

    Example: 在最後一句點選 coffee 後按「下一句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      # 預設值：影片 "Street Coffee" 有英文字幕，YouTube 字幕已打開並選擇英文；字幕依序為 "Good morning, everyone."、"[Music]"、"Let's find some coffee."
      And 開啟影片 "Street Coffee"
      And 影片播放到句子 "Let's find some coffee."
      And 滑鼠移到插件字幕上
      And 點選單字 "coffee"
      # 按鍵：D
      When 按下 "下一句" 的按鍵
      Then 解釋面板維持開啟

  Rule: 解釋面板因快速切換而關閉時，必須捨棄等待中的 AI 解釋

    Example: 等待 apple 的 AI 解釋時按「重播本句」鍵，再重新點選 apple 並等到原本的解釋應該回來的時間
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      And 滑鼠移開插件字幕
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 等待 3 秒
      Then 解釋面板沒有 AI 解釋

  Rule: 解釋面板因快速切換而關閉時，已送出的加入必須照常完成

    Example: 服務較慢回覆時以記憶中加入 apple 後按「重播本句」鍵
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And LinguaFlow 服務要 1 秒才回覆
      And 在解釋面板按下 "記憶中"
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      And 等待 1 秒
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |
