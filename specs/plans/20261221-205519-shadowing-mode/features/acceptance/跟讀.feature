Feature: 跟讀

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 跟讀必須每播完一句就停下，按「對答案」之前不能顯示原文與翻譯

    # 涵蓋：US1、US2、US3、FR-001、FR-003、FR-004、FR-005、FR-006、FR-007、FR-009、FR-014、FR-024、FR-038
    Example: AC-01 全程沒有錄音，在 I ate an apple this morning. 播到一半時打開跟讀，對答案、重播、到下一句後關閉跟讀
      When 影片播放到句子 "I ate an apple this morning." 的中間
      And 打開跟讀
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 可以按 |
        | 跳過這句   | S     | 可以按 |
      And 畫面沒有顯示原文與翻譯
      When 按下按鍵 "R"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 不能按 |
        | 對答案     | R     | 不能按 |
        | 合併下一句 | E     | 不能按 |
        | 下一句     | S     | 可以按 |
      When 按下按鍵 "Space"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "I ate an apple this morning."
      And 按下按鍵 "S"
      And 影片播完句子 "Apple pie is great."
      Then 影片因跟讀停在句子 "Apple pie is great."
      When 關閉跟讀
      Then 影片為 "暫停中"
      And 畫面沒有顯示跟讀的提示、按鈕與結果
      And 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 太短的句子必須和下一句一起停下，被切成多條的長句必須每條各停一次

    # 涵蓋：US1、US3、FR-003、FR-007、FR-009、FR-024、FR-036
    Example: AC-02 在 Store Story 從開頭的 Okay. 跟讀到被切成兩條的長句，再到最後一句 Thank you.
      # 預設值：影片 "Store Story" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、"So I went to the store, and I bought some apples."、"They were cheap."、被切成兩條顯示的長句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."、只有音樂說明的 "[Music]"，最後一句是 "Thank you."
      # 預設值："Okay." 說完後馬上接著說下一句
      Given 開啟影片 "Store Story"
      When 打開跟讀
      And 影片播完句子 "Okay."
      Then 影片為 "播放中"
      When 影片播完句子 "So I went to the store, and I bought some apples."
      Then 影片因跟讀停在句子 "So I went to the store, and I bought some apples."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                              | 翻譯                           |
        | Okay.                                             | 好。                           |
        | So I went to the store, and I bought some apples. | 所以我去了商店，買了一些蘋果。 |
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "They were cheap."
      And 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 影片因跟讀停在句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 按下跟讀的按鈕 "跳過這句"
      And 影片播完句子 "you have to practice every single day."
      Then 影片因跟讀停在句子 "you have to practice every single day."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                                   | 翻譯                                                       |
        | you have to practice every single day. | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |
      When 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "[Music]"
      Then 影片為 "播放中"
      When 影片播完句子 "Thank you."
      Then 影片因跟讀停在句子 "Thank you."
      And 跟讀的按鈕由左到右如下：
        | 按鈕       | 按鍵  | 狀態   |
        | 重播       | Space | 可以按 |
        | 開始錄音   | Q     | 可以按 |
        | 對答案     | R     | 可以按 |
        | 合併下一句 | E     | 不能按 |
        | 跳過這句   | S     | 不能按 |

  Rule: 跟讀停下時不能查詢單字，字幕切換走再切換回來時必須重播同一句

    # 涵蓋：US1、FR-002、FR-012、FR-013、FR-015
    Example: AC-03 對完 I ate an apple this morning. 的答案後把滑鼠停在 apple 上，再把字幕切換為日文後切換回英文
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      Then 解釋面板尚未開啟
      When 滑鼠移開跟讀結果
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      When 把 YouTube 字幕切換為 "日文"
      Then 畫面沒有顯示跟讀的提示、按鈕與結果
      And 畫面說明跟讀暫停作用的原因是 "字幕不是目前的學習語言"
      And 影片為 "暫停中"
      And "跟讀" 為 "開啟" 且可以關閉
      When 把 YouTube 字幕切換為 "英文"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 畫面沒有顯示原文與翻譯
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"

  Rule: 太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子

    # 開發發現：domain-design；`specs/plans/20261221-205519-shadowing-mode/domain/ooa-linguaflow.md` 的 Q2（S134）以預設讀法回答，使用者確認照預設；`specs/plans/20261221-205519-shadowing-mode/spec.md` 的 FR-036 沒有寫短句後面接著「[Music]」這類沒有對白的字幕時要怎麼併
    @開發發現
    Example: AC-16 在 Music Break 跟讀開頭的 Okay.，後面接著 [Music] 再接 Let's begin the lesson today.
      # 預設值：影片 "Music Break" 是英文原音，有英文人工字幕，YouTube 字幕已打開並選擇英文；內容依序為 "Okay."、只有音樂說明的 "[Music]"、"Let's begin the lesson today."；"Okay." 結束到 "Let's begin the lesson today." 開始不到 3 秒
      Given 開啟影片 "Music Break"
      When 打開跟讀
      And 影片播完句子 "Okay."
      Then 影片為 "播放中"
      When 影片播完句子 "[Music]"
      Then 影片為 "播放中"
      When 影片播完句子 "Let's begin the lesson today."
      Then 影片因跟讀停在句子 "Let's begin the lesson today."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                          | 翻譯                 |
        | Okay.                         | 好。                 |
        | Let's begin the lesson today. | 我們今天開始上課吧。 |

  Rule: 顯示結果後按「重播」時，提示與按鈕必須等播完再次停下才出現

    # 開發發現：domain-design；`specs/plans/20261221-205519-shadowing-mode/domain/ooa-linguaflow.md` 的 Q3（S136）以預設讀法回答，使用者確認照預設；`specs/plans/20261221-205519-shadowing-mode/spec.md` 的 FR-006 寫重播時「恢復成剛停下時的提示與按鈕」，沒有寫重播播放的期間要不要顯示
    @開發發現
    Example: AC-17 對完 I ate an apple this morning. 的答案後按「重播」
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "對答案"
      When 按下跟讀的按鈕 "重播"
      Then 影片從句子 "I ate an apple this morning." 的開頭播放
      And 畫面沒有顯示跟讀的提示、按鈕與結果
      When 影片播完句子 "I ate an apple this morning."
      Then 影片因跟讀停在句子 "I ate an apple this morning."
      And 字幕的位置顯示提示 "試著憑記憶回想、複誦這句，再按下「對答案」"

  Rule: 對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與「翻譯失敗」

    # 開發發現：domain-design；`specs/plans/20261221-205519-shadowing-mode/domain/ooa-linguaflow.md` 的 Q6（S137、S165、S166）以預設讀法回答，使用者確認照預設；`specs/plans/20261221-205519-shadowing-mode/spec.md` 的 FR-007 沒有寫翻譯失敗或無法翻成母語時跟讀結果顯示什麼
    @開發發現
    Example: AC-20 機器翻譯暫時無法使用時，對 I ate an apple this morning. 的答案
      Given 機器翻譯暫時無法使用
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "對答案"
      Then 跟讀結果顯示下列內容：
        | 原文                         | 翻譯     |
        | I ate an apple this morning. | 翻譯失敗 |
