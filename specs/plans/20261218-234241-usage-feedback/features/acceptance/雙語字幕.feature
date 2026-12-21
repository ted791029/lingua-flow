Feature: 雙語字幕

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 字幕必須一句一句在第一個字說出時出現，不能一次顯示一大段

    # 涵蓋：US1、FR-001、FR-002、FR-026
    Example: AC-01 播放 Store Story 中跨兩段字幕、含三句的內容
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      Given 開啟影片 "Store Story"
      And 打開插件開關
      # 預設值：三句的翻譯依序為「好。」「所以我去了商店，買了一些蘋果。」「它們很便宜。」
      When 影片播放到說出單字 "Okay" 的時候
      Then 插件字幕顯示下列內容：
        | 原文  | 翻譯 |
        | Okay. | 好。 |
      When 影片播放到說出單字 "So" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                                              | 翻譯                           |
        | So I went to the store, and I bought some apples. | 所以我去了商店，買了一些蘋果。 |
      When 影片播放到說出單字 "They" 的時候
      Then 插件字幕顯示下列內容：
        | 原文             | 翻譯         |
        | They were cheap. | 它們很便宜。 |

  Rule: 超過兩行的句子必須切成多條且翻譯維持整句，沒有標點的自動產生字幕必須依停頓切句

    # 涵蓋：US1、FR-001、FR-002、FR-026
    Example: AC-02 播放 Store Story 中超過兩行的長句，再播放沒有標點的自動產生字幕
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
      Given 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                     | 翻譯                                                     |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯                                                     |
        | you have to practice every single day. | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |
      # 預設值：影片 "Daily English" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕沒有標點，說完 "so today we are going to talk about" 後停頓 0.8 秒才說 "how to learn english"；兩部分的翻譯依序為「所以今天我們要談的是」「如何學英文」
      When 開啟影片 "Daily English"
      And 影片播放到說出單字 "today" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                                | 翻譯                 |
        | so today we are going to talk about | 所以今天我們要談的是 |
      When 影片播放到說出單字 "how" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                 | 翻譯       |
        | how to learn english | 如何學英文 |

  Rule: 插件開關與設定按鈕必須在播放器控制列，關閉顯示字幕翻譯後字幕必須只顯示原文並保留到下次

    # 涵蓋：US6、FR-013、FR-014、FR-015、FR-028
    Example: AC-03 從控制列的設定按鈕關閉顯示字幕翻譯，重新開啟瀏覽器後再打開
      When 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      Then 播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關與設定按鈕
      When 打開插件開關
      And 開啟插件的設定
      Then 插件設定的 "顯示字幕翻譯" 為 "開啟"
      When 關閉插件設定的 "顯示字幕翻譯"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕只顯示原文 "I ate an apple this morning."
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "Apple pie is great."
      Then 插件字幕只顯示原文 "Apple pie is great."
      When 開啟插件的設定
      And 打開插件設定的 "顯示字幕翻譯"
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開

    # 開發發現：dsl-refine；`specs/plans/20261218-234241-usage-feedback/ui/ui-contract.md` 的 UI-02「切成多條」在找不到標點、連接詞與介系詞時於任一詞界切開，`spec.md` 的 FR-001 只寫在標點後、連接詞或介系詞前切開，沒有寫找不到這些位置時怎麼切
    @開發發現
    Example: AC-15 播放 Funny Animals 中沒有標點、連接詞與介系詞可以切開的長句
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      Given 開啟影片 "Funny Animals"
      And 打開插件開關
      When 影片播放到句子 "Many young children really enjoy watching funny animal videos every single evening"
      Then 插件字幕顯示下列內容：
        | 原文                                                                               | 翻譯                                               |
        | Many young children really enjoy watching funny animal videos every single evening | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
      When 影片播放到句子 "these days."
      Then 插件字幕顯示下列內容：
        | 原文        | 翻譯                                               |
        | these days. | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
