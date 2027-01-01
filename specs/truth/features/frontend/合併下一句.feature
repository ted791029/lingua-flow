@module:跟讀
Feature: 合併下一句

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 合併下一句時，必須直接從併入的句子的開頭播放

    Example: 停在 Harbor Walk 第一句時按 E
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下按鍵 "E"
      Then 影片從句子 "She bought three books for twenty-five dollars." 的開頭播放

    Example: 合併第二句後再合併第三句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "合併下一句"
      Then 影片從句子 "I'm gonna go there every day at seven thirty." 的開頭播放

  Rule: 播放合併的句子時，不能顯示原文與翻譯

    Example: 停在 Harbor Walk 第一句時按 E
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      When 按下按鍵 "E"
      Then 畫面沒有顯示原文與翻譯

    Example: 合併第二句後再合併第三句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "合併下一句"
      Then 畫面沒有顯示原文與翻譯

    Example: 對完合併的兩句的答案後重播
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "重播"
      Then 畫面沒有顯示原文與翻譯

  Rule: 併入的句子播完時，影片必須停下

    Example: 合併第二句後播完第二句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."

    Example: 合併第二、三句後播完第三句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "合併下一句"
      When 影片播完句子 "I'm gonna go there every day at seven thirty."
      Then 影片因跟讀停在句子 "I'm gonna go there every day at seven thirty."

  Rule: 合併到最後一句時，合併下一句與跳過這句必須不能按

    Example: 合併第二、三句後播完第三句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "合併下一句"
      When 影片播完句子 "I'm gonna go there every day at seven thirty."
      Then 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |

  Rule: 合併後對答案必須依序顯示合併的每一句與它的翻譯

    Example: 合併三句後把 ship 念成 sheep 並對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "I'm gonna go there every day at seven thirty."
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

    Example: 重播合併的兩句後對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      And 影片播完句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                            | 翻譯                       |
        | I saw a ship near the beach.                    | 我在海灘附近看到一艘船。   |
        | She bought three books for twenty-five dollars. | 她花了二十五美元買三本書。 |

    Example: 停在 Store Story 長句的第一條時合併第二條並對答案
      # 預設值：影片 "Store Story" 是英文原音，YouTube 字幕已打開並選擇英文；其中一句是被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 打開跟讀
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "you have to practice every single day."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                                                      | 翻譯                                       |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言， |
        | you have to practice every single day.                                    | 你必須每天練習。                           |

  Rule: 合併的各條共用同一段翻譯時，對答案必須只顯示一次這段翻譯

    Example: 停在 Funny Animals 長句的第一條時合併第二條並對答案
      # 預設值：影片 "Funny Animals" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      Given 開啟影片 "Funny Animals"
      And 打開跟讀
      And 影片播完句子 "Many young children really enjoy watching funny"
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "animal videos every single evening these days."
      When 按下跟讀的按鈕 "對答案"
      # 預設值：翻譯留白表示和上一列共用同一段翻譯，畫面只顯示一次
      Then 跟讀結果顯示下列內容：
        | 原文                                            | 翻譯                                             |
        | Many young children really enjoy watching funny | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
        | animal videos every single evening these days.  |                                                  |

  Rule: 合併後必須以合併的全部句子比對念出的內容

    Example: 合併三句後把 ship 念成 sheep 並對答案
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "I'm gonna go there every day at seven thirty."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I saw a sheep near the beach she bought three books for twenty-five dollars I'm gonna go there every day at seven thirty"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      Then 跟讀結果把 "ship" 以底線標為 "沒辨識到"

  Rule: 合併後重播必須從第一句連續播到最後一句

    Example: 合併第一、二句後重播
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I saw a ship near the beach." 的開頭播放

    Example: 重播合併的兩句並播完第一句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      When 影片播完句子 "I saw a ship near the beach."
      Then 影片為 "播放中"

    Example: 重播合併的兩句並播完第二句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."

    Example: 對完合併的兩句的答案後重播
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I saw a ship near the beach." 的開頭播放

    Example: 對完答案後重播合併的兩句並播完第一句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "重播"
      When 影片播完句子 "I saw a ship near the beach."
      Then 影片為 "播放中"

    Example: 對完答案後重播合併的兩句並播完第二句
      # 預設值：影片 "Harbor Walk" 是英文原音，YouTube 字幕已打開並選擇英文；只有三句，依序為 "I saw a ship near the beach."、"She bought three books for twenty-five dollars."、"I'm gonna go there every day at seven thirty."
      Given 開啟影片 "Harbor Walk"
      And 打開跟讀
      And 影片播完句子 "I saw a ship near the beach."
      And 按下按鍵 "E"
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      And 影片播完句子 "She bought three books for twenty-five dollars."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I saw a ship near the beach."
      When 影片播完句子 "She bought three books for twenty-five dollars."
      Then 影片因跟讀停在句子 "She bought three books for twenty-five dollars."

  Rule: 跳過合併的句子時，必須接著播放合併範圍之後的句子

    Example: 合併 Dog Park 第一、二句後跳過
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      When 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      Then 影片從句子 "I bring my dog every day." 的開頭播放

  Rule: 離開合併的句子後，必須恢復成一句一停

    Example: 跳過合併的第一、二句後播完第三句
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      When 影片播完句子 "I bring my dog every day."
      Then 影片因跟讀停在句子 "I bring my dog every day."

    Example: 對完第三、四句的答案後播完第五句
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "I bring my dog every day."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "He loves the big lake."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "We go home at eight."
      Then 影片因跟讀停在句子 "We go home at eight."

  Rule: 離開合併的句子後，對答案不能包含之前合併的句子

    Example: 跳過合併的第一、二句後，合併第三、四句並對答案
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "I bring my dog every day."
      When 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "He loves the big lake."
      And 按下跟讀的按鈕 "對答案"
      # 預設值：第一、二句的合併在跳過時已清掉，這次只合併第三、四句
      Then 跟讀結果顯示下列內容：
        | 原文                      | 翻譯               |
        | I bring my dog every day. | 我每天帶我的狗來。 |
        | He loves the big lake.    | 牠很喜歡那座大湖。 |

    Example: 停在第五句時對答案
      # 預設值：影片 "Dog Park" 是英文原音，YouTube 字幕已打開並選擇英文；只有五句，依序為 "The park opens at six."、"Many people run here."、"I bring my dog every day."、"He loves the big lake."、"We go home at eight."
      Given 開啟影片 "Dog Park"
      And 打開跟讀
      And 影片播完句子 "The park opens at six."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Many people run here."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "I bring my dog every day."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "He loves the big lake."
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "We go home at eight."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                 | 翻譯           |
        | We go home at eight. | 我們八點回家。 |
