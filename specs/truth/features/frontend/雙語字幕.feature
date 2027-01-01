@module:字幕
Feature: 雙語字幕

  Rule: 使用者從未操作過時，插件開關必須為關閉

    Example: 第一次使用時開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟影片 "Morning Talk"
      Then 插件開關為 "關閉"

  Rule: 開關關閉時，畫面必須只顯示 YouTube 原本的字幕

    Example: 第一次使用時開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟影片 "Morning Talk"
      Then 畫面只顯示 YouTube 原本的字幕

    Example: 打開開關並把字幕切換為日文後關閉開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      And 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      When 關閉插件開關
      Then 畫面只顯示 YouTube 原本的字幕

    Example: 滑鼠第二次移到字幕上時關閉開關
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
      # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "觀看英文影片"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 滑鼠移開插件字幕
      When 滑鼠移到插件字幕上
      And 關閉插件開關
      Then 畫面只顯示 YouTube 原本的字幕

  Rule: 開關開啟時，插件字幕必須同時顯示原文與母語翻譯

    Example: 打開開關後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      When 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯                     |
        | I ate an apple this morning. | 我今天早上吃了一顆蘋果。 |

  Rule: 開關開啟時，YouTube 原本的字幕不能顯示

    Example: 打開開關後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      When 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      Then 畫面不顯示 YouTube 原本的字幕

  Rule: 切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯

    Example: 開關開啟時把字幕切換為日文並播放到 映画を見に行きました。
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：這一句在 YouTube 分成 "I ate an apple" 與 "this morning." 連續兩段
      And 影片播放到句子 "I ate an apple this morning."
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      Then 插件字幕顯示下列內容：
        | 原文                   | 翻譯           |
        | 映画を見に行きました。 | 我去看電影了。 |

  Rule: 開關的狀態必須在重新開啟瀏覽器後保留

    Example: 打開開關後重新開啟瀏覽器並開啟影片 Morning Talk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      Then 插件開關為 "開啟"

  Rule: 在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕

    Example: 重新開啟瀏覽器後把母語改為韓文並重新整理影片頁
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      When 在網站把母語改為 "韓文"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕的翻譯語言為 "韓文"

  Rule: YouTube 字幕未打開時，必須提示開啟字幕

    Example: 開關開啟時關閉 YouTube 字幕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 關閉 YouTube 字幕
      Then 畫面提示 "請開啟 YouTube 字幕"

  Rule: 沒有字幕可讀取時，影片必須照常播放

    Example: 開關開啟時關閉 YouTube 字幕
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      When 關閉 YouTube 字幕
      Then 影片為 "播放中"

    Example: 開關開啟時換到沒有字幕內容的影片 Silent Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      And 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 影片為 "播放中"

  Rule: 重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯

    Example: 關閉再打開 YouTube 字幕後播放到 Apple pie is great.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      When 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 字幕沒有內容時，必須提示影片沒有字幕內容

    Example: 開關開啟時換到沒有字幕內容的影片 Silent Walk
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 關閉 YouTube 字幕
      And 打開 YouTube 字幕
      And 影片播放到句子 "Apple pie is great."
      # 預設值：影片 "Silent Walk" 的 YouTube 字幕已打開，但沒有字幕內容
      When 開啟影片 "Silent Walk"
      Then 畫面提示 "這部影片目前沒有字幕內容"

  Rule: 插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現

    Example: 播放 Store Story 到說出第一句的 Okay
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      And 開啟影片 "Store Story"
      And 打開插件開關
      # 預設值：三句的翻譯依序為「好。」「所以我去了商店，買了一些蘋果。」「它們很便宜。」
      When 影片播放到說出單字 "Okay" 的時候
      Then 插件字幕顯示下列內容：
        | 原文  | 翻譯 |
        | Okay. | 好。 |

    Example: 說過 Okay 後播放到說出第二句的 So
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到說出單字 "Okay" 的時候
      # 預設值：三句的翻譯依序為「好。」「所以我去了商店，買了一些蘋果。」「它們很便宜。」
      When 影片播放到說出單字 "So" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                                              | 翻譯                           |
        | So I went to the store, and I bought some apples. | 所以我去了商店，買了一些蘋果。 |

    Example: 說過第二句後播放到說出第三句的 They
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到說出單字 "Okay" 的時候
      And 影片播放到說出單字 "So" 的時候
      # 預設值：三句的翻譯依序為「好。」「所以我去了商店，買了一些蘋果。」「它們很便宜。」
      When 影片播放到說出單字 "They" 的時候
      Then 插件字幕顯示下列內容：
        | 原文             | 翻譯         |
        | They were cheap. | 它們很便宜。 |

  Rule: 超過兩行的句子必須切成多條依序顯示

    Example: 播放 Store Story 到超過兩行的長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                      | 翻譯                                       |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言， |

    Example: 播放 Store Story 到超過兩行的長句的第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯             |
        | you have to practice every single day. | 你必須每天練習。 |

    Scenario Outline: 播放 <影片> 到超過兩行的<語言>長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Seoul Morning" 有韓文人工字幕，YouTube 字幕已打開並選擇韓文；字幕只有一句 "저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고, 지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다."，長度 6 秒，翻譯是「我每天早上很早起床喝熱咖啡，搭地鐵上班時聽韓文新聞。」
      # 預設值：影片 "Bonjour Paris" 有法文人工字幕，YouTube 字幕已打開並選擇法文；另有一句 "Quand je me promène le long de la Seine avec mes amis le dimanche matin, nous achetons toujours du pain frais et du fromage."，長度 6 秒，翻譯是「每個星期天早上和朋友沿著塞納河散步時，我們總是會買新鮮的麵包和起司。」
      And 開啟影片 "<影片>"
      And 打開插件開關
      When 影片播放到句子 "<第一條>"
      Then 插件字幕顯示下列內容：
        | 原文     | 翻譯   |
        | <第一條> | <翻譯> |

      Examples:
        | 影片          | 語言 | 第一條                                                                   | 翻譯                                   |
        | Seoul Morning | 韓文 | 저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고,                         | 我每天早上很早起床喝熱咖啡，           |
        | Bonjour Paris | 法文 | Quand je me promène le long de la Seine avec mes amis le dimanche matin, | 每個星期天早上和朋友沿著塞納河散步時， |

  Rule: 英文長句都切在逗號或分號後時，每條必須只顯示自己的翻譯

    Scenario Outline: 直接播放 <影片> 到長句的<條次>
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      # 預設值：影片 "Garden Dinner" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "The weather was beautiful all day long and everyone was happy; we decided to have dinner outside in the garden."，長度 6.5 秒，各條的翻譯依序為「整天天氣都很好，大家都很開心；」「我們決定在外面的花園吃晚餐。」
      # 預設值：影片 "Fishing Days" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "When I was a little boy living in a small town by the sea, my father took me fishing every Sunday morning before breakfast, and we always came home with a big basket full of fresh fish."，長度 11 秒，各條的翻譯依序為「我小時候住在海邊的小鎮，」「爸爸每個星期天早上都會在早餐前帶我去釣魚，」「我們總是帶著滿滿一大籃鮮魚回家。」
      And 開啟影片 "<影片>"
      And 打開插件開關
      When 影片播放到句子 "<顯示句>"
      Then 插件字幕顯示下列內容：
        | 原文     | 翻譯   |
        | <顯示句> | <翻譯> |

      Examples:
        | 影片          | 條次   | 顯示句                                                                    | 翻譯                                       |
        | Store Story   | 第一條 | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言， |
        | Store Story   | 第二條 | you have to practice every single day.                                    | 你必須每天練習。                           |
        | Garden Dinner | 第一條 | The weather was beautiful all day long and everyone was happy;            | 整天天氣都很好，大家都很開心；             |
        | Fishing Days  | 第二條 | my father took me fishing every Sunday morning before breakfast,          | 爸爸每個星期天早上都會在早餐前帶我去釣魚， |

    Example: 播過 Store Story 長句的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯             |
        | you have to practice every single day. | 你必須每天練習。 |

  Rule: 整句的翻譯能照標點分給各條時，每條必須只顯示對應的那一段

    Scenario Outline: 直接播放 <影片> 到長句的<條次>
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Kind Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "As a psychologist, I have my own beliefs and ideas that make it hurt less to get an angry email like that."，長度 8 秒，整句翻譯是「身為一名心理學家，我有自己的信念和想法，這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。」
      # 預設值：影片 "Seoul Morning" 有韓文人工字幕，YouTube 字幕已打開並選擇韓文；字幕只有一句 "저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고, 지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다."，長度 6 秒，翻譯是「我每天早上很早起床喝熱咖啡，搭地鐵上班時聽韓文新聞。」
      And 開啟影片 "<影片>"
      And 打開插件開關
      When 影片播放到句子 "<顯示句>"
      Then 插件字幕顯示下列內容：
        | 原文     | 翻譯   |
        | <顯示句> | <翻譯> |

      Examples:
        | 影片          | 條次   | 顯示句                                                  | 翻譯                                                   |
        | Kind Talk     | 第一條 | As a psychologist,                                      | 身為一名心理學家，                                     |
        | Kind Talk     | 第三條 | that make it hurt less to get an angry email like that. | 這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。 |
        | Seoul Morning | 第二條 | 지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다.     | 搭地鐵上班時聽韓文新聞。                               |

    Example: 播過 Kind Talk 的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Kind Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "As a psychologist, I have my own beliefs and ideas that make it hurt less to get an angry email like that."，長度 8 秒，整句翻譯是「身為一名心理學家，我有自己的信念和想法，這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。」
      And 開啟影片 "Kind Talk"
      And 打開插件開關
      And 影片播放到句子 "As a psychologist,"
      When 影片播放到句子 "I have my own beliefs and ideas"
      Then 插件字幕顯示下列內容：
        | 原文                            | 翻譯                   |
        | I have my own beliefs and ideas | 我有自己的信念和想法， |

  Rule: 整句的翻譯必須在母語自己的標點處分開，以空格分隔片語的母語在空格處分開

    Scenario Outline: 把母語改為<母語>後播放 Kind Talk 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Kind Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "As a psychologist, I have my own beliefs and ideas that make it hurt less to get an angry email like that."，長度 8 秒
      # 預設值：日文的整句翻譯是「心理学者として、私は自分の信念と考えを持っており、そのおかげでそのような怒りのメールを受け取っても傷つきにくくなります。」
      # 預設值：泰文的整句翻譯是「ในฐานะนักจิตวิทยา ฉันมีความเชื่อและความคิดของตัวเอง ที่ทำให้เจ็บปวดน้อยลงเมื่อได้รับอีเมลโกรธแบบนั้น」
      And 在網站把母語改為 "<母語>"
      And 開啟影片 "Kind Talk"
      And 打開插件開關
      When 影片播放到句子 "As a psychologist,"
      Then 插件字幕顯示下列內容：
        | 原文               | 翻譯   |
        | As a psychologist, | <翻譯> |

      Examples:
        | 母語 | 翻譯              |
        | 日文 | 心理学者として、  |
        | 泰文 | ในฐานะนักจิตวิทยา |

  Rule: 相鄰幾條的翻譯分不開時，這幾條必須共用包含它們內容的那一段

    Example: 播過 Mountain Trip 的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Mountain Trip" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "After we finished our dinner at the small restaurant near the station, my sister showed me the beautiful photos that she took during her long trip through the mountains with her best friends from school."，長度 12 秒，翻譯是「我們在車站附近的小餐廳吃完晚餐後，姊姊給我看她和學校最好的朋友們在山裡長途旅行時拍的漂亮照片。」
      # 預設值：這句切成四條，整句翻譯中間只有一個逗號，逗號前的一段對應第一條
      And 開啟影片 "Mountain Trip"
      And 打開插件開關
      And 影片播放到句子 "After we finished our dinner at the small restaurant near the station,"
      When 影片播放到句子 "my sister showed me the beautiful photos"
      Then 插件字幕顯示下列內容：
        | 原文                                     | 翻譯                                                         |
        | my sister showed me the beautiful photos | 姊姊給我看她和學校最好的朋友們在山裡長途旅行時拍的漂亮照片。 |

  Rule: 整句的翻譯和原文順序相反時，各條必須共用整句的翻譯

    Example: 播放 Family Bakery 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Family Bakery" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕只有一句 "This is the street where my father opened his first small bakery more than thirty years ago with his brother."，每個字 0.3 秒，說完 "bakery" 後停頓 0.8 秒，翻譯是「三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。」
      And 開啟影片 "Family Bakery"
      And 打開插件開關
      When 影片播放到句子 "This is the street where my father opened his first small bakery"
      Then 插件字幕顯示下列內容：
        | 原文                                                             | 翻譯                                                               |
        | This is the street where my father opened his first small bakery | 三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。 |

    Example: 播過 Family Bakery 的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Family Bakery" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕只有一句 "This is the street where my father opened his first small bakery more than thirty years ago with his brother."，每個字 0.3 秒，說完 "bakery" 後停頓 0.8 秒，翻譯是「三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。」
      And 開啟影片 "Family Bakery"
      And 打開插件開關
      And 影片播放到句子 "This is the street where my father opened his first small bakery"
      When 影片播放到句子 "more than thirty years ago with his brother."
      Then 插件字幕顯示下列內容：
        | 原文                                         | 翻譯                                                               |
        | more than thirty years ago with his brother. | 三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。 |

  Rule: 各翻各的兩條之間有空檔時，翻譯列必須維持前一條的翻譯

    Example: 播過 Morning Walk 的第一條後到第二條出現之前
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Morning Walk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；同一句話分成兩段，第 0 到 4 秒是 "When you wake up early and have a little time before work starts,"，第 4.8 到 8.8 秒是 "you can take a short walk around the park and enjoy the fresh air."，中間沒有字幕
      # 預設值：兩條的翻譯依序為「當你早起而且上班前還有一點時間，」「你可以在公園裡散個步，享受新鮮空氣。」
      And 開啟影片 "Morning Walk"
      And 打開插件開關
      And 影片播放到句子 "When you wake up early and have a little time before work starts,"
      And 使用者暫停影片
      When 影片播放到第 4.4 秒
      Then 插件字幕只顯示翻譯 "當你早起而且上班前還有一點時間，"

  Rule: 各翻各的其中一條翻譯失敗時，這一條必須顯示原文與失敗的提示

    Example: Store Story 長句的第二條無法翻譯時播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 機器翻譯無法翻譯 "you have to practice every single day."
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示原文 "you have to practice every single day."，翻譯列提示 "翻譯失敗"

  Rule: 各翻各的其中一條翻譯失敗時，其他條必須照常顯示翻譯

    Example: Store Story 長句的第二條無法翻譯時，播過第二條後播放到第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 機器翻譯無法翻譯 "you have to practice every single day."
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "you have to practice every single day."
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                      | 翻譯                                       |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言， |

  Rule: 沒有標點的自動產生字幕必須依說話的停頓切句

    Example: 看完 Store Story 的長句後播放 Daily English 到說出停頓前的 today
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 影片播放到句子 "you have to practice every single day."
      # 預設值：影片 "Daily English" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕沒有標點，說完 "so today we are going to talk about" 後停頓 0.8 秒才說 "how to learn english"；兩部分的翻譯依序為「所以今天我們要談的是」「如何學英文」
      When 開啟影片 "Daily English"
      And 影片播放到說出單字 "today" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                                | 翻譯                 |
        | so today we are going to talk about | 所以今天我們要談的是 |

    Example: 播放 Daily English 到說出停頓後的 how
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，兩條的翻譯依序為「所以我想說的是，如果你真的想學好一種語言，」「你必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 影片播放到句子 "you have to practice every single day."
      # 預設值：影片 "Daily English" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕沒有標點，說完 "so today we are going to talk about" 後停頓 0.8 秒才說 "how to learn english"；兩部分的翻譯依序為「所以今天我們要談的是」「如何學英文」
      And 開啟影片 "Daily English"
      And 影片播放到說出單字 "today" 的時候
      When 影片播放到說出單字 "how" 的時候
      Then 插件字幕顯示下列內容：
        | 原文                 | 翻譯       |
        | how to learn english | 如何學英文 |

  Rule: 沒有句末標點的長段必須優先在說話的停頓處切成不同的句子

    Example: 播過 Soup Diary 停頓前的兩條後播放到停頓後
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片依序播放到下列句子：
        | 句子                                                              |
        | today I want to show you how my grandmother made this tomato soup |
        | for all of us on cold winter days                                 |
      When 影片播放到句子 "you only need a few simple things from the market and one big pot"
      Then 插件字幕顯示下列內容：
        | 原文                                                              | 翻譯                                             |
        | you only need a few simple things from the market and one big pot | 你只需要從市場買幾樣簡單的東西，再準備一個大鍋子 |

  Rule: 沒有句末標點的長段中間沒有停頓時，也必須切成多個句子

    Example: 播放 Village Visit 到第二句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Village Visit" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕沒有標點，每個字 0.3 秒，中間沒有停頓，內容是 "today we are going to visit a small village near the mountains where my best friend grew up with her family and they still make cheese by hand every morning before the sun comes up over the hills"
      # 預設值：切成的兩句從 "with her family" 分開，翻譯依序為「今天我們要去我最好的朋友長大的地方，那是山邊的一個小村莊」「和她的家人一起，他們至今仍每天早上在太陽越過山丘之前手工做起司」
      And 開啟影片 "Village Visit"
      And 打開插件開關
      When 影片播放到句子 "with her family and they still make cheese by hand every morning"
      Then 插件字幕顯示下列內容：
        | 原文                                                             | 翻譯                                                           |
        | with her family and they still make cheese by hand every morning | 和她的家人一起，他們至今仍每天早上在太陽越過山丘之前手工做起司 |

  Rule: 沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子

    Example: 播放 Cooking Class 到第三段的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Cooking Class" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕依序有三段："Welcome to our cooking class."（2 秒）、"today we will learn how to make fresh bread at home with only flour water and salt"（6 秒）、"next week my sister will bake a big chocolate cake and we will share it with all of our neighbors"（6 秒），後兩段沒有標點
      # 預設值：後兩段的翻譯依序為「今天我們會學怎麼在家只用麵粉、水和鹽做新鮮的麵包」「下星期我姊姊會烤一個大巧克力蛋糕，我們會分給所有鄰居」
      And 開啟影片 "Cooking Class"
      And 打開插件開關
      When 影片播放到句子 "next week my sister will bake a big chocolate cake"
      Then 插件字幕顯示下列內容：
        | 原文                                               | 翻譯                               |
        | next week my sister will bake a big chocolate cake | 下星期我姊姊會烤一個大巧克力蛋糕， |

  Rule: 有句末標點的長句沒有超過條數上限時，必須維持為同一句

    Example: 播放 Mountain Trip 到四條中的第四條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Mountain Trip" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "After we finished our dinner at the small restaurant near the station, my sister showed me the beautiful photos that she took during her long trip through the mountains with her best friends from school."，長度 12 秒，翻譯是「我們在車站附近的小餐廳吃完晚餐後，姊姊給我看她和學校最好的朋友們在山裡長途旅行時拍的漂亮照片。」
      And 開啟影片 "Mountain Trip"
      And 打開插件開關
      When 影片播放到句子 "with her best friends from school."
      Then 插件字幕顯示下列內容：
        | 原文                               | 翻譯                                                         |
        | with her best friends from school. | 姊姊給我看她和學校最好的朋友們在山裡長途旅行時拍的漂亮照片。 |

  Rule: 有句末標點的長句超過條數上限時，必須切成多個句子

    Example: 播放 New City 到最後一句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "New City" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一段，直到最後才有句號，長度 21 秒，內容是 "When I first moved to this city I did not know anyone, so I walked around the old streets every evening after work, looking for small shops that sold warm bread, and slowly I learned the names of the people who worked there, because they always asked me about my day, and in the end I stopped feeling like a stranger because everyone on my street knew my name."；四條放不下整段
      # 預設值：最後一句是 "and in the end I stopped feeling like a stranger because everyone on my street knew my name."，翻譯是「最後我不再覺得自己是外人，因為街上的每個人都認識我。」
      And 開啟影片 "New City"
      And 打開插件開關
      When 影片播放到句子 "and in the end I stopped feeling like a stranger"
      Then 插件字幕顯示下列內容：
        | 原文                                             | 翻譯                       |
        | and in the end I stopped feeling like a stranger | 最後我不再覺得自己是外人， |

  Rule: 中文、日文與韓文的句末標點後面直接接著文字時，必須切成不同的句子

    Example: 看完 Soup Diary 後播放 Tokyo Dinner 到第一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片依序播放到下列句子：
        | 句子                                                              |
        | today I want to show you how my grandmother made this tomato soup |
        | for all of us on cold winter days                                 |
        | you only need a few simple things from the market and one big pot |
      # 預設值：影片 "Tokyo Dinner" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕依序為 "本当ですか?はい、そうです。" 與 "昨日は友達と一緒に新しくできた駅前のレストランでおいしい晩ご飯を食べました。"
      # 預設值：翻譯依序為「真的嗎？」「是的，沒錯。」「昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。」
      When 開啟影片 "Tokyo Dinner"
      And 影片播放到句子 "本当ですか?"
      Then 插件字幕顯示下列內容：
        | 原文        | 翻譯     |
        | 本当ですか? | 真的嗎？ |

    Example: 播過 Tokyo Dinner 的第一句後播放到第二句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片依序播放到下列句子：
        | 句子                                                              |
        | today I want to show you how my grandmother made this tomato soup |
        | for all of us on cold winter days                                 |
        | you only need a few simple things from the market and one big pot |
      # 預設值：影片 "Tokyo Dinner" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕依序為 "本当ですか?はい、そうです。" 與 "昨日は友達と一緒に新しくできた駅前のレストランでおいしい晩ご飯を食べました。"
      # 預設值：翻譯依序為「真的嗎？」「是的，沒錯。」「昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。」
      And 開啟影片 "Tokyo Dinner"
      And 影片播放到句子 "本当ですか?"
      When 影片播放到句子 "はい、そうです。"
      Then 插件字幕顯示下列內容：
        | 原文             | 翻譯         |
        | はい、そうです。 | 是的，沒錯。 |

    Example: 播放 Seoul Lunch 到第一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Seoul Lunch" 有韓文人工字幕，YouTube 字幕已打開並選擇韓文；字幕只有一段 "맛있어요?네, 맛있어요."，長度 3 秒，兩句的翻譯依序為「好吃嗎？」「嗯，很好吃。」
      And 開啟影片 "Seoul Lunch"
      And 打開插件開關
      When 影片播放到句子 "맛있어요?"
      Then 插件字幕顯示下列內容：
        | 原文      | 翻譯     |
        | 맛있어요? | 好吃嗎？ |

  Rule: 每種文字的句末標點都必須視為句子結束

    Example: 播放印地文影片 Delhi Market 到第一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Delhi Market" 有印地文人工字幕，YouTube 字幕已打開並選擇印地文；字幕只有一段 "यह सेब है। मुझे सेब पसंद है।"，長度 4 秒，兩句的翻譯依序為「這是蘋果。」「我喜歡蘋果。」
      And 開啟影片 "Delhi Market"
      And 打開插件開關
      When 影片播放到句子 "यह सेब है।"
      Then 插件字幕顯示下列內容：
        | 原文       | 翻譯       |
        | यह सेब है। | 這是蘋果。 |

  Rule: 縮寫與小數點不能視為句末

    Example: 播放含有縮寫 Mr. 與小數 3.5 的一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "Mr. Smith bought 3.5 kilos of apples."，翻譯是「史密斯先生買了 3.5 公斤的蘋果。」
      When 影片播放到句子 "Mr. Smith bought 3.5 kilos of apples."
      Then 插件字幕顯示下列內容：
        | 原文                                  | 翻譯                            |
        | Mr. Smith bought 3.5 kilos of apples. | 史密斯先生買了 3.5 公斤的蘋果。 |

  Rule: 數字中間的標點不能當成切開的位置

    Example: 播放 City Museum 到含有 3:00 的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "City Museum" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "The city museum near our school opens at 3:00 in the afternoon and more than 1,000 people will visit it today."，長度 6.5 秒，翻譯是「我們學校附近的市立博物館下午三點開門，今天會有超過一千人去參觀。」
      And 開啟影片 "City Museum"
      And 打開插件開關
      When 影片播放到句子 "The city museum near our school opens at 3:00 in the afternoon"
      Then 插件字幕顯示下列內容：
        | 原文                                                           | 翻譯                                   |
        | The city museum near our school opens at 3:00 in the afternoon | 我們學校附近的市立博物館下午三點開門， |

  Rule: 超過兩行的句子沒有標點可以切開時，必須在說話的停頓處切開

    Example: 播放 Family Bakery 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Family Bakery" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕只有一句 "This is the street where my father opened his first small bakery more than thirty years ago with his brother."，每個字 0.3 秒，說完 "bakery" 後停頓 0.8 秒，翻譯是「三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。」
      And 開啟影片 "Family Bakery"
      And 打開插件開關
      When 影片播放到句子 "This is the street where my father opened his first small bakery"
      Then 插件字幕顯示下列內容：
        | 原文                                                             | 翻譯                                                               |
        | This is the street where my father opened his first small bakery | 三十多年前，我爸爸和他的兄弟就是在這條街上開了他的第一間小麵包店。 |

  Rule: 超過兩行的句子沒有標點與停頓可以切開時，必須在連接詞或介系詞之前切開

    Example: 播放 Soup Diary 到停頓前的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      When 影片播放到句子 "today I want to show you how my grandmother made this tomato soup"
      Then 插件字幕顯示下列內容：
        | 原文                                                              | 翻譯                                                                 |
        | today I want to show you how my grandmother made this tomato soup | 今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的 |

    Example: 播過 Soup Diary 停頓前的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片播放到句子 "today I want to show you how my grandmother made this tomato soup"
      When 影片播放到句子 "for all of us on cold winter days"
      Then 插件字幕顯示下列內容：
        | 原文                              | 翻譯                                                                 |
        | for all of us on cold winter days | 今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的 |

  Rule: 超過兩行的句子沒有標點、停頓、連接詞與介系詞可以切開時，必須在前後長度較平均的兩個詞之間切開

    Example: 播放 Funny Animals 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Funny Animals"
      And 打開插件開關
      When 影片播放到句子 "Many young children really enjoy watching funny"
      Then 插件字幕顯示下列內容：
        | 原文                                            | 翻譯                                             |
        | Many young children really enjoy watching funny | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

    Example: 播放 Funny Animals 到長句的第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Funny Animals"
      And 打開插件開關
      And 影片播放到句子 "Many young children really enjoy watching funny"
      When 影片播放到句子 "animal videos every single evening these days."
      Then 插件字幕顯示下列內容：
        | 原文                                           | 翻譯                                             |
        | animal videos every single evening these days. | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

  Rule: 英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開

    Example: 播放 Tomato Garden 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Tomato Garden" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕只有一句 "My neighbor grows tomatoes behind the house and you can buy them at the small market every Sunday."，每個字 0.3 秒，說完 "you" 後停頓 0.8 秒，翻譯是「我的鄰居在屋後種番茄，你每個星期天都可以在小市場買到。」
      And 開啟影片 "Tomato Garden"
      And 打開插件開關
      When 影片播放到句子 "My neighbor grows tomatoes behind the house"
      Then 插件字幕顯示下列內容：
        | 原文                                        | 翻譯                   |
        | My neighbor grows tomatoes behind the house | 我的鄰居在屋後種番茄， |

  Rule: 英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置

    Example: 播放 Funny Stories 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Funny Stories" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "My older brother always tells funny stories because in his job he meets people from every country."，長度 6 秒，翻譯是「我哥哥總是有好笑的故事可以說，因為他工作時會遇到來自各國的人。」
      And 開啟影片 "Funny Stories"
      And 打開插件開關
      When 影片播放到句子 "My older brother always tells funny stories"
      Then 插件字幕顯示下列內容：
        | 原文                                        | 翻譯                           |
        | My older brother always tells funny stories | 我哥哥總是有好笑的故事可以說， |

    Example: 播放 Street Cats 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Street Cats" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Every Sunday morning my neighbor always feeds the hungry street cats behind our apartment building."，長度 6 秒，其中沒有標點、停頓、連接詞與介系詞可以切開，翻譯是「我的鄰居每個星期天早上都會餵我們公寓後面那些餓肚子的街貓。」
      And 開啟影片 "Street Cats"
      And 打開插件開關
      When 影片播放到句子 "Every Sunday morning my neighbor always feeds"
      Then 插件字幕顯示下列內容：
        | 原文                                          | 翻譯                                                       |
        | Every Sunday morning my neighbor always feeds | 我的鄰居每個星期天早上都會餵我們公寓後面那些餓肚子的街貓。 |

  Rule: 日文不能在詞組中間切開

    Example: 播過 Tokyo Dinner 的前兩句後播放到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片依序播放到下列句子：
        | 句子                                                              |
        | today I want to show you how my grandmother made this tomato soup |
        | for all of us on cold winter days                                 |
        | you only need a few simple things from the market and one big pot |
      # 預設值：影片 "Tokyo Dinner" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕依序為 "本当ですか?はい、そうです。" 與 "昨日は友達と一緒に新しくできた駅前のレストランでおいしい晩ご飯を食べました。"
      # 預設值：翻譯依序為「真的嗎？」「是的，沒錯。」「昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。」
      And 開啟影片 "Tokyo Dinner"
      And 影片依序播放到下列句子：
        | 句子             |
        | 本当ですか?      |
        | はい、そうです。 |
      When 影片播放到句子 "昨日は友達と一緒に新しくできた駅前の"
      Then 插件字幕顯示下列內容：
        | 原文                                 | 翻譯                                               |
        | 昨日は友達と一緒に新しくできた駅前の | 昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。 |

    Example: 播過 Tokyo Dinner 長句的第一條後播放到第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      And 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      And 影片依序播放到下列句子：
        | 句子                                                              |
        | today I want to show you how my grandmother made this tomato soup |
        | for all of us on cold winter days                                 |
        | you only need a few simple things from the market and one big pot |
      # 預設值：影片 "Tokyo Dinner" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕依序為 "本当ですか?はい、そうです。" 與 "昨日は友達と一緒に新しくできた駅前のレストランでおいしい晩ご飯を食べました。"
      # 預設值：翻譯依序為「真的嗎？」「是的，沒錯。」「昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。」
      And 開啟影片 "Tokyo Dinner"
      And 影片依序播放到下列句子：
        | 句子                                 |
        | 本当ですか?                          |
        | はい、そうです。                     |
        | 昨日は友達と一緒に新しくできた駅前の |
      When 影片播放到句子 "レストランでおいしい晩ご飯を食べました。"
      Then 插件字幕顯示下列內容：
        | 原文                                     | 翻譯                                               |
        | レストランでおいしい晩ご飯を食べました。 | 昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。 |

  Rule: 還有其他位置可以切時，不能留下只有一個單字的一條

    Example: 播放 Honest Talk 到逗號前只有一個單字的長句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Honest Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Honestly, many young children really enjoy watching funny animal videos every single evening these days."，長度 6.5 秒，翻譯是「老實說，現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Honest Talk"
      And 打開插件開關
      When 影片播放到句子 "Honestly, many young children really enjoy watching"
      Then 插件字幕顯示下列內容：
        | 原文                                                | 翻譯                                                     |
        | Honestly, many young children really enjoy watching | 老實說，現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

  Rule: 還有其他位置可以切時，不能留下顯示時間太短的一條

    Example: 播放 Quick Talk 到逗號前很快就說完的長句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Quick Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "You know, many young children really enjoy watching funny animal videos every single evening these days."，長度 6.5 秒，翻譯是「你知道的，現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」；"You know," 只說了大約 0.5 秒
      And 開啟影片 "Quick Talk"
      And 打開插件開關
      When 影片播放到句子 "You know, many young children really enjoy watching"
      Then 插件字幕顯示下列內容：
        | 原文                                                | 翻譯                                                       |
        | You know, many young children really enjoy watching | 你知道的，現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

  Rule: 說話時間超過上限的句子，即使沒有超過兩行也必須切成多條

    Example: 播放 Quiet Lake 到兩行放得下、要說 9 秒的句子
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Quiet Lake" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "We sat by the lake and listened to the quiet water until the sun went down."，長度 9 秒，翻譯是「我們坐在湖邊，聽著平靜的水聲，直到太陽下山。」；整句兩行就放得下
      And 開啟影片 "Quiet Lake"
      And 打開插件開關
      When 影片播放到句子 "We sat by the lake and listened"
      Then 插件字幕顯示下列內容：
        | 原文                            | 翻譯           |
        | We sat by the lake and listened | 我們坐在湖邊， |

  Rule: 自動產生的字幕和下一段的時間重疊時，兩行放得下的句子必須維持為一條

    Example: 播放 Online Shops 到第一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Online Shops" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；第一段 "Many online shops use the same little trick." 標示的時間是第 0 到 8.5 秒，每個字 0.6 秒，最後一個字在第 4.8 秒說完
      # 預設值：第二段 "They say that only two items are left." 從第 4.8 秒開始說，每個字 0.5 秒；第一段的翻譯是「很多網路商店都用同一個小把戲。」
      And 開啟影片 "Online Shops"
      And 打開插件開關
      When 影片播放到句子 "Many online shops use the same little trick."
      Then 插件字幕顯示下列內容：
        | 原文                                         | 翻譯                           |
        | Many online shops use the same little trick. | 很多網路商店都用同一個小把戲。 |

  Rule: 一條字幕顯示的時間不能超過上限

    Example: 播放 Bedtime 到長度 10 秒的字幕的第 8 秒
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Bedtime" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Goodnight."，在影片開始時出現，長度 10 秒，翻譯是「晚安。」
      # 預設值：一條字幕最多顯示 7 秒
      And 開啟影片 "Bedtime"
      And 打開插件開關
      And 影片播放到句子 "Goodnight."
      When 影片播放到第 8 秒
      Then 畫面沒有顯示原文與翻譯

  Rule: 插件字幕不能顯示換人說話的符號

    Scenario Outline: 播放<語言>影片 <影片> 到第一句
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Street Interview" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓,兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      # 預設值：影片 "Osaka Interview" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕只有一段 "＞＞ お元気ですか ＞＞ はい、元気です"，長度 5 秒，兩句的翻譯依序為「你好嗎」「嗯，我很好」
      And 開啟影片 "<影片>"
      And 打開插件開關
      When 影片播放到句子 "<顯示句>"
      Then 插件字幕顯示下列內容：
        | 原文     | 翻譯   |
        | <顯示句> | <翻譯> |

      Examples:
        | 影片             | 語言 | 顯示句                    | 翻譯             |
        | Street Interview | 英文 | so what did you eat today | 那你今天吃了什麼 |
        | Osaka Interview  | 日文 | お元気ですか              | 你好嗎           |

  Rule: 換人說話的地方必須切成不同的句子

    Example: 播過 Street Interview 第一個人說的話後播放到第二個人說的話
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Street Interview" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      And 開啟影片 "Street Interview"
      And 打開插件開關
      And 影片播放到句子 "so what did you eat today"
      When 影片播放到句子 "I ate an apple"
      Then 插件字幕顯示下列內容：
        | 原文           | 翻譯           |
        | I ate an apple | 我吃了一顆蘋果 |

  Rule: 只有換人說話符號的字幕不能顯示

    Example: 播放 Two Voices 到只有換人說話符號的那一段
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Two Voices" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕依序有三段：第 0 到 2 秒是 "Hello everyone."，第 2 到 4 秒只有 ">>"，第 4 到 6 秒是 ">> I ate an apple."
      And 開啟影片 "Two Voices"
      And 打開插件開關
      And 影片播放到句子 "Hello everyone."
      When 影片播放到第 3 秒
      Then 畫面沒有顯示原文與翻譯

  Rule: 單獨一個大於符號必須照原樣顯示

    Example: 播放 Math Class 到含有一個大於符號的句子
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Math Class" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Five > three is always true."，長度 3 秒，翻譯是「五大於三永遠成立。」
      And 開啟影片 "Math Class"
      And 打開插件開關
      When 影片播放到句子 "Five > three is always true."
      Then 插件字幕顯示下列內容：
        | 原文                         | 翻譯               |
        | Five > three is always true. | 五大於三永遠成立。 |

  Rule: 插件開關、跟讀與設定按鈕必須依序顯示在播放器控制列右側的同一組

    Example: 開啟影片 Morning Talk 並把滑鼠移到播放器上
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      When 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      Then 播放器控制列右側、YouTube 自己的按鈕左邊依序顯示插件開關、跟讀與設定按鈕，且是同一組

  Rule: 使用者從未操作過時，顯示字幕翻譯必須為開啟

    Example: 第一次打開插件開關並開啟插件的設定
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      When 打開插件開關
      And 開啟插件的設定
      Then 插件設定的 "顯示字幕翻譯" 為 "開啟"

  Rule: 關閉顯示字幕翻譯後，插件字幕必須只顯示原文

    Example: 關閉顯示字幕翻譯後播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      And 打開插件開關
      And 開啟插件的設定
      When 關閉插件設定的 "顯示字幕翻譯"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕只顯示原文 "I ate an apple this morning."

  Rule: 顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留

    Example: 關閉顯示字幕翻譯後重新開啟瀏覽器並播放到 Apple pie is great.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      And 打開插件開關
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      And 影片播放到句子 "I ate an apple this morning."
      When 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "Apple pie is great."
      Then 插件字幕只顯示原文 "Apple pie is great."

  Rule: 重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯

    Example: 重新開啟瀏覽器後在插件的設定打開顯示字幕翻譯
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 滑鼠移到播放器上
      And 打開插件開關
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      And 影片播放到句子 "I ate an apple this morning."
      And 重新開啟瀏覽器
      And 開啟影片 "Morning Talk"
      And 影片播放到句子 "Apple pie is great."
      When 開啟插件的設定
      And 打開插件設定的 "顯示字幕翻譯"
      Then 插件字幕顯示下列內容：
        | 原文                | 翻譯           |
        | Apple pie is great. | 蘋果派很好吃。 |

  Rule: 以按鍵關閉設定面板，或點設定面板以外的地方時，設定面板必須關閉且設定不變

    Example: 關閉顯示字幕翻譯後以按鍵關閉設定面板
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      # 按鍵：Esc
      When 關閉插件的設定
      Then 插件的設定面板已關閉
      And 插件設定的 "顯示字幕翻譯" 為 "關閉"

    Example: 關閉顯示字幕翻譯後點設定面板以外的地方
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 開啟影片 "Morning Talk"
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      When 點設定面板以外的地方
      Then 插件的設定面板已關閉
      And 插件設定的 "顯示字幕翻譯" 為 "關閉"

  Rule: 顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示

    Example: 機器翻譯暫時無法使用且關閉顯示字幕翻譯時播放到 I ate an apple this morning.
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      And 機器翻譯暫時無法使用
      And 開啟影片 "Morning Talk"
      And 打開插件開關
      And 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      When 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有翻譯相關的提示
