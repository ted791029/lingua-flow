Feature: 管理單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 篩選與搜尋必須能找到單字，狀態的更改必須反映到字幕

    # 涵蓋：US5、FR-035、FR-039、FR-040、FR-041、FR-058、FR-062
    Example: AC-13 篩選記憶中並搜尋 app，把 apple 改為已熟練後回到影片
      When 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      Then 單字庫的 "單字" 區塊列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      And 單字庫的 "片語" 區塊列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                 |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day. |
      When 搜尋 "app"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 刪除單字必須先確認，刪除後字幕不能再標色

    # 涵蓋：US5、FR-035、FR-042、FR-045
    Example: AC-14 刪除 apple 時先取消，再次刪除並確認後回到影片
      When 開啟網站的單字庫
      And 搜尋 "apple"
      And 刪除單字庫項目 "apple"
      And 取消刪除
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      When 刪除單字庫項目 "apple"
      And 確認刪除
      Then 單字庫顯示 "沒有符合的單字"
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 單字的翻譯必須能修改，解釋必須能在單字庫查看

    # 涵蓋：US5、FR-043、FR-044
    Example: AC-15 把 apple 的翻譯改為蘋果；蘋果樹後，查看 apple 的解釋並依例句請 AI 解釋
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      Then 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯         | 狀態   | 例句                         |
        | apple | 蘋果；蘋果樹 | 記憶中 | I ate an apple this morning. |
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 單字庫顯示 AI 依例句寫的 "繁體中文" 解釋

  Rule: 單字的翻譯不能改成空白

    # 開發發現：ui-ux-plan；`spec.md` 的 FR-043 只寫能修改例句的翻譯，沒有寫改成空白時的結果；使用者改為修改單字的翻譯，表格改為 4 欄
    @開發發現
    Example: AC-21 把 apple 的翻譯改成空白
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 ""
      Then 單字庫顯示 "翻譯不能是空白"
      And 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 單字庫必須依文字由 A 到 Z 排列，不能依加入或更新的先後排列

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q10（S40、S42、S69 重跑 1，使用者 2026-12-04 回答單字庫依文字 A 到 Z 排序、不分大小寫，項目不記加入與更新時間）；與 `spec.md` 的 FR-039「最近加入或更新的排在最前面」、假設「單字庫預設以最近加入或更新排序」與關鍵實體「單字庫項目」的「加入與更新時間」矛盾
    @開發發現
    Example: AC-32 以已熟練加入 short 後，篩選已熟練
      When 開啟影片 "Morning Talk"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      And 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 點選單字 "short"
      And 以 "已熟練" 加入單字庫
      And 開啟網站的單字庫
      And 篩選狀態 "已熟練"
      # 預設值：英文辭典中 "short" 的第一個意思是「短的」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                 |
        | home  | 家   | 已熟練 | So long story short, we stayed home. |
        | short | 短的 | 已熟練 | So long story short, we stayed home. |

  Rule: 單字庫必須把單字與片語分成兩個區塊，各自分頁列出

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q10（S46 重跑 1，使用者 2026-12-04 回答單字庫分成單字與片語兩個區塊，各自分頁、每頁 50 筆）；與 `spec.md` 的 FR-062「單字庫頁必須分頁列出，每頁 50 筆，並顯示總筆數與目前頁次」只有一組分頁、本 feature 的 AC-13 與 AC-24 把單字與片語列在同一個列表矛盾
    @開發發現
    Example: AC-33 單字庫有 2 個英文單字與 1 個英文片語時開啟單字庫
      When 開啟網站的單字庫
      Then 單字庫的 "單字" 區塊列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                 |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.         |
        | home  | 家   | 已熟練 | So long story short, we stayed home. |
      And 單字庫的 "單字" 區塊顯示共 2 筆、第 1 頁
      And 單字庫的 "片語" 區塊列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                 |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day. |
      And 單字庫的 "片語" 區塊顯示共 1 筆、第 1 頁

  Rule: 日文的單字庫項目必須依假名讀音的五十音排列

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q10（S40 重跑 1，使用者 2026-12-04 回答日文依五十音排序）；與 `spec.md` 的 FR-039「最近加入或更新的排在最前面」矛盾，spec.md 也沒有寫日文的排列方式
    @開發發現
    Example: AC-34 把當前學習語言切換為日文後，以記憶中加入 映画
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕有一句 "映画を見に行きました。"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "映画"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值："行きました" 的讀音是「いきました」，"映画" 的讀音是「えいが」；日文辭典中 "映画" 的第一個意思是「電影」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
        | 映画       | 電影 | 記憶中 | 映画を見に行きました。 |

  Rule: 日文辭典有收錄的單字必須依辭典詞條的讀音排列

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q14（S40 重跑 2，使用者 2026-12-04 回答日文讀音先取日文辭典詞條的讀音，辭典沒有收錄時才依字面推得）；`spec.md` 沒有寫日文項目的讀音從哪裡來
    @開發發現
    Example: AC-35 把當前學習語言切換為日文後，以記憶中加入 明後日
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "明後日また会いましょう。"
      And 影片播放到句子 "明後日また会いましょう。"
      And 滑鼠移到插件字幕上
      And 點選單字 "明後日"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典中 "明後日" 的讀音是「あさって」、第一個意思是「後天」，依字面推得的讀音是「みょうごにち」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                     |
        | 明後日     | 後天 | 記憶中 | 明後日また会いましょう。 |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。   |

  Rule: 取不到讀音的日文單字必須排在所在區塊的最後

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q14（S40 重跑 2，使用者 2026-12-04 回答辭典與依字面推得都取不到讀音時，排在該區塊最後並依文字本身排序）；與 `spec.md` 的 FR-039「最近加入或更新的排在最前面」矛盾，spec.md 也沒有寫取不到讀音時的排列
    @開發發現
    Example: AC-36 把當前學習語言切換為日文後，以記憶中加入 YouTube
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "YouTubeを見ました。"
      And 影片播放到句子 "YouTubeを見ました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "YouTube"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典沒有收錄 "YouTube"，也無法依字面推得它的讀音；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
        | YouTube    |      | 記憶中 | YouTubeを見ました。    |

  Rule: 母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列，不能另查日文辭典的讀音

    # 開發發現：domain-design；`domain/ood-linguaflow-reference/ood-linguaflow-loop.md` 的預設表 Q15（使用者 2026-12-04 確認照預設：日文項目的讀音只取解釋面板顯示的辭典解釋的讀音，面板沒有顯示辭典解釋時依字面推得）；與 `spec.md` 的 FR-039「最近加入或更新的排在最前面」矛盾，spec.md 也沒有寫日文項目的讀音從哪裡來
    @開發發現
    Example: AC-37 把母語改為韓文、當前學習語言切換為日文後，以記憶中加入 明後日
      When 在網站把母語改為 "韓文"
      And 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "明後日また会いましょう。"
      And 影片播放到句子 "明後日また会いましょう。"
      And 滑鼠移到插件字幕上
      And 點選單字 "明後日"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：母語是韓文時沒有可用的辭典；"明後日" 依字面推得的讀音是「みょうごにち」，日文辭典的讀音是「あさって」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                     |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。   |
        | 明後日     |      | 記憶中 | 明後日また会いましょう。 |

  Rule: 在單字庫查看解釋時必須使用加入時在字幕中辨識出的原形

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q17（S45 重跑 3，使用者 2026-12-04 回答單字庫項目的原形取加入時字幕中辨識出的原形，記在項目上之後不變）；`spec.md` 的 FR-044 只寫規則與 FR-020～FR-024 相同，沒有寫原形在什麼時候決定；`research.md` 的 R-06 在網站查詢時才依畫面文字取得原形
    @開發發現
    Example: AC-38 以記憶中加入句子 He left the room. 中的 left 後，在單字庫查看 left 的解釋
      When 開啟影片 "Morning Talk"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "He left the room."，句中的 "left" 辨識為 "leave" 的過去式
      And 影片播放到句子 "He left the room."
      And 滑鼠移到插件字幕上
      And 點選單字 "left"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      And 在單字庫查看 "left" 的解釋
      # 預設值：英文辭典中 "leave" 的第一個意思是「離開」；"left" 本身另有詞條，意思是「左邊的」
      Then 單字庫顯示原形 "leave" 的辭典解釋 "離開"

  Rule: 單字庫同一時間只能顯示一筆單字的解釋

    # 開發發現：domain-design；`domain/ooa-linguaflow.md` 的 Q18（S45 重跑 4，使用者 2026-12-04 回答網站同一時間只顯示查看中那一筆的解釋與最多一份 AI 解釋，查看另一筆或換一句例句時取代先前的）；`spec.md` 的 FR-044 沒有寫可以同時顯示幾筆解釋；`ui/ui-contract.md` 的 UI-06「查看解釋」寫可同時展開多筆
    @開發發現
    Example: AC-39 查看 apple 的解釋並依例句請 AI 解釋後，查看 home 的解釋
      When 開啟網站的單字庫
      And 在單字庫查看 "apple" 的解釋
      And 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      And 在單字庫查看 "home" 的解釋
      # 預設值：英文辭典中 "home" 的第一個意思是「家」
      Then 單字庫顯示辭典解釋 "家"
      And 單字庫沒有顯示 "apple" 的解釋
      And 單字庫沒有 AI 解釋

  Rule: 日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列

    # 開發發現：technical-research；`research.md` 的 R-21（使用者 2026-12-05 選擇面板顯示原形的辭典解釋時，讀音依單字本身的字面推得）；`spec.md` 的 FR-039「讀音取加入時解釋面板顯示的日文辭典解釋的讀音」在面板顯示原形的解釋時，取到的是原形的讀音，不是單字本身的讀音
    @開發發現
    Example: AC-40 把當前學習語言切換為日文後，以記憶中加入 生きた
      When 在網站選擇當前學習語言 "日文"
      And 開啟影片 "Morning Talk"
      And 把 YouTube 字幕切換為 "日文"
      # 預設值：影片 "Morning Talk" 的日文字幕另有一句 "彼は百歳まで生きた。"，句中的 "生きた" 辨識為 "生きる" 的過去式
      And 影片播放到句子 "彼は百歳まで生きた。"
      And 滑鼠移到插件字幕上
      And 點選單字 "生きた"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：日文辭典沒有收錄 "生きた"，"生きる" 的讀音是「いきる」、第一個意思是「活」；"生きた" 依字面推得的讀音是「いきた」；"行きました" 的讀音是「いきました」
      Then 單字庫列出下列項目：
        | 原文       | 翻譯 | 狀態   | 例句                   |
        | 生きた     | 活   | 記憶中 | 彼は百歳まで生きた。   |
        | 行きました | 去   | 記憶中 | 映画を見に行きました。 |
