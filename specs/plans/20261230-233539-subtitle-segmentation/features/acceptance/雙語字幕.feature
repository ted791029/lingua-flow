Feature: 雙語字幕

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 字幕必須切在自然的地方，沒有標點又說個不停的長段必須切短

    # 涵蓋：US1、FR-001、FR-004、FR-005、FR-007、FR-008
    Example: AC-01 播放 Soup Diary 中沒有標點的長段，再播放日文影片 Tokyo Dinner
      # 預設值：影片 "Soup Diary" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；開頭是 "Welcome back."，後面都沒有標點
      # 預設值：沒有標點的部分是 "today I want to show you how my grandmother made this tomato soup for all of us on cold winter days"，停頓 0.8 秒後接著說 "you only need a few simple things from the market and one big pot"
      Given 開啟影片 "Soup Diary"
      And 打開插件開關
      # 預設值：停頓前、後的翻譯依序為「今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的」「你只需要從市場買幾樣簡單的東西，再準備一個大鍋子」
      When 影片播放到句子 "today I want to show you how my grandmother made this tomato soup"
      Then 插件字幕顯示下列內容：
        | 原文                                                             | 翻譯                                                                 |
        | today I want to show you how my grandmother made this tomato soup | 今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的 |
      When 影片播放到句子 "for all of us on cold winter days"
      Then 插件字幕顯示下列內容：
        | 原文                              | 翻譯                                                                 |
        | for all of us on cold winter days | 今天我想讓你們看看，我奶奶在寒冷的冬天是怎麼為我們大家煮這道番茄湯的 |
      When 影片播放到句子 "you only need a few simple things from the market and one big pot"
      Then 插件字幕顯示下列內容：
        | 原文                                                              | 翻譯                                                 |
        | you only need a few simple things from the market and one big pot | 你只需要從市場買幾樣簡單的東西，再準備一個大鍋子 |
      # 預設值：影片 "Tokyo Dinner" 有日文人工字幕，YouTube 字幕已打開並選擇日文；字幕依序為 "本当ですか?はい、そうです。" 與 "昨日は友達と一緒に新しくできた駅前のレストランでおいしい晩ご飯を食べました。"
      # 預設值：翻譯依序為「真的嗎？」「是的，沒錯。」「昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。」
      When 開啟影片 "Tokyo Dinner"
      And 影片播放到句子 "本当ですか?"
      Then 插件字幕顯示下列內容：
        | 原文        | 翻譯     |
        | 本当ですか? | 真的嗎？ |
      When 影片播放到句子 "はい、そうです。"
      Then 插件字幕顯示下列內容：
        | 原文             | 翻譯         |
        | はい、そうです。 | 是的，沒錯。 |
      When 影片播放到句子 "昨日は友達と一緒に新しくできた駅前の"
      Then 插件字幕顯示下列內容：
        | 原文                                 | 翻譯                                                   |
        | 昨日は友達と一緒に新しくできた駅前の | 昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。 |
      When 影片播放到句子 "レストランでおいしい晩ご飯を食べました。"
      Then 插件字幕顯示下列內容：
        | 原文                                     | 翻譯                                                   |
        | レストランでおいしい晩ご飯を食べました。 | 昨天我和朋友一起在車站前新開的餐廳吃了美味的晚餐。 |

  Rule: 長句的每條必須只顯示對應的翻譯，配不準的長句，各條必須共用整句的翻譯

    # 涵蓋：US2、FR-005、FR-009、FR-010、FR-059
    Example: AC-02 播放切在逗號後的英文長句，再播放翻譯能照標點分開的英文長句、翻譯中間沒有標點的英文長句與翻譯能照標點分開的韓文長句
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；其中一句是 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      Given 開啟影片 "Store Story"
      And 打開插件開關
      When 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      Then 插件字幕顯示下列內容：
        | 原文                                                                      | 翻譯                                           |
        | So what I'm trying to say is that if you really want to learn a language, | 所以我想說的是，如果你真的想學好一種語言， |
      When 影片播放到句子 "you have to practice every single day."
      Then 插件字幕顯示下列內容：
        | 原文                                   | 翻譯                 |
        | you have to practice every single day. | 你必須每天練習。 |
      # 預設值：影片 "Kind Talk" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "As a psychologist, I have my own beliefs and ideas that make it hurt less to get an angry email like that."，長度 8 秒，整句翻譯是「身為一名心理學家，我有自己的信念和想法，這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。」
      When 開啟影片 "Kind Talk"
      And 影片播放到句子 "As a psychologist,"
      Then 插件字幕顯示下列內容：
        | 原文               | 翻譯               |
        | As a psychologist, | 身為一名心理學家， |
      When 影片播放到句子 "I have my own beliefs and ideas"
      Then 插件字幕顯示下列內容：
        | 原文                            | 翻譯                     |
        | I have my own beliefs and ideas | 我有自己的信念和想法， |
      When 影片播放到句子 "that make it hurt less to get an angry email like that."
      Then 插件字幕顯示下列內容：
        | 原文                                                    | 翻譯                                                       |
        | that make it hurt less to get an angry email like that. | 這些信念和想法讓收到這樣的憤怒電子郵件變得不那麼痛苦。 |
      # 預設值：影片 "Funny Animals" 有英文人工字幕，YouTube 字幕已打開並選擇英文；字幕只有一句 "Many young children really enjoy watching funny animal videos every single evening these days."，長度 6 秒，翻譯是「現在很多小朋友每天晚上都很喜歡看好笑的動物影片。」
      When 開啟影片 "Funny Animals"
      And 影片播放到句子 "Many young children really enjoy watching funny"
      Then 插件字幕顯示下列內容：
        | 原文                                            | 翻譯                                                 |
        | Many young children really enjoy watching funny | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
      When 影片播放到句子 "animal videos every single evening these days."
      Then 插件字幕顯示下列內容：
        | 原文                                           | 翻譯                                                 |
        | animal videos every single evening these days. | 現在很多小朋友每天晚上都很喜歡看好笑的動物影片。 |
      # 預設值：影片 "Seoul Morning" 有韓文人工字幕，YouTube 字幕已打開並選擇韓文；字幕只有一句 "저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고, 지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다."，長度 6 秒，翻譯是「我每天早上很早起床喝熱咖啡，搭地鐵上班時聽韓文新聞。」
      When 開啟影片 "Seoul Morning"
      And 影片播放到句子 "저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고,"
      Then 插件字幕顯示下列內容：
        | 原文                                             | 翻譯                         |
        | 저는 매일 아침 일찍 일어나 따뜻한 커피를 마시고, | 我每天早上很早起床喝熱咖啡， |
      When 影片播放到句子 "지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다."
      Then 插件字幕顯示下列內容：
        | 原文                                                | 翻譯                       |
        | 지하철을 타고 회사에 가면서 한국어 뉴스를 듣습니다. | 搭地鐵上班時聽韓文新聞。 |

  Rule: 換人說話的箭頭不能出現在字幕與單字庫，換人的地方必須切成不同的句子

    # 涵蓋：US3、FR-014、FR-015、FR-016
    Example: AC-03 播放 Street Interview 中兩個人的對話，再把第二個人說的 apple 加入單字庫
      # 預設值：影片 "Street Interview" 只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      Given 開啟影片 "Street Interview"
      And 打開插件開關
      When 影片播放到句子 "so what did you eat today"
      Then 插件字幕顯示下列內容：
        | 原文                      | 翻譯             |
        | so what did you eat today | 那你今天吃了什麼 |
      When 影片播放到句子 "I ate an apple"
      Then 插件字幕顯示下列內容：
        | 原文           | 翻譯           |
        | I ate an apple | 我吃了一顆蘋果 |
      When 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句           |
        | apple | 蘋果 | 記憶中 | I ate an apple |
