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
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「背景噪音」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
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
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                      | 翻譯                                                       |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |

    Example: 播放 Store Story 到超過兩行的長句的第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯                                                       |
        | you have to practice every single day. | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |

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
        | 影片          | 語言 | 第一條                                                                   | 翻譯                                                                 |
        | Seoul Morning | 韓文 | 저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고,                         | 我每天早上很早起床喝熱咖啡，搭地鐵上班時聽韓文新聞。                 |
        | Bonjour Paris | 法文 | Quand je me promène le long de la Seine avec mes amis le dimanche matin, | 每個星期天早上和朋友沿著塞納河散步時，我們總是會買新鮮的麵包和起司。 |

  Rule: 同一句切成多條時，翻譯列必須持續顯示整句的翻譯

    Example: 播放 Store Story 到超過兩行的長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                      | 翻譯                                                       |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |

    Example: 播放 Store Story 到超過兩行的長句的第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
      And 開啟影片 "Store Story"
      And 打開插件開關
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯                                                       |
        | you have to practice every single day. | 所以我想說的是，如果你真的想學好一種語言，就必須每天練習。 |

  Rule: 沒有標點的自動產生字幕必須依說話的停頓切句

    Example: 看完 Store Story 的長句後播放 Daily English 到說出停頓前的 today
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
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
      # 預設值：影片 "Store Story" 的第三段字幕是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，翻譯是「所以我想說的是，如果你真的想學好一種語言，就必須每天練習。」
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

  Rule: 超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開

    Example: 播放 Funny Animals 到長句的第一條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Funny Animals"
      And 打開插件開關
      When 影片播放到句子 "Many young children really enjoy watching funny animal videos every single evening"
      Then 插件字幕顯示下列內容：
        | 原文                                                                               | 翻譯                                             |
        | Many young children really enjoy watching funny animal videos every single evening | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |

    Example: 播放 Funny Animals 到長句的第二條
      # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
      # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
      Given 系統處於 "設定完成"
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      And 開啟影片 "Funny Animals"
      And 打開插件開關
      And 影片播放到句子 "Many young children really enjoy watching funny animal videos every single evening"
      When 影片播放到句子 "these days."
      Then 插件字幕顯示下列內容：
        | 原文        | 翻譯                                             |
        | these days. | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
