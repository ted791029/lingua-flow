@module:單字庫
Feature: 加入單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 加入前，解釋面板必須在加入的操作旁顯示將存的翻譯

    Example: 點選 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 解釋面板在加入的操作旁顯示將存的翻譯 "蘋果"

  Rule: 解釋面板不能修改將存的翻譯

    Example: 點選 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板不能修改將存的翻譯

  Rule: 加入單字庫後，插件字幕必須立即依狀態標示該單字

    Example: 以記憶中加入 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 在解釋面板切換狀態後，插件字幕必須立即改為新狀態的標示

    Example: 以記憶中加入 apple 後切換為已熟練
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      When 切換狀態為 "已熟練"
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 選取的內容已在單字庫時，解釋面板必須顯示它的狀態

    Example: apple 已熟練時在另一句點選 Apple
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 切換狀態為 "已熟練"
      When 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      Then 解釋面板顯示單字庫中的狀態 "已熟練"

  Rule: 同一學習語言中文字相同（不分大小寫）的單字只能有一筆

    Example: 從第一句加入 apple、第二句切換為已熟練、第三句切換回記憶中後開啟網站的單字庫
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 切換狀態為 "已熟練"
      And 關閉解釋面板
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 影片播放到句子 "An apple a day keeps the doctor away."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 切換狀態為 "記憶中"
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 加入的單字必須以將存的翻譯存進單字庫

    Example: 從第一句加入 apple、第二句切換為已熟練、第三句切換回記憶中後開啟網站的單字庫
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 切換狀態為 "已熟練"
      And 關閉解釋面板
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 影片播放到句子 "An apple a day keeps the doctor away."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 切換狀態為 "記憶中"
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 片語與單字的標示重疊時，兩者必須同時看得到

    Example: 以記憶中加入片語 call it a day 後以已熟練加入同一句的 day
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 選取片語 "call it a day"
      And 以 "記憶中" 加入單字庫
      And 點選單字 "day"
      And 以 "已熟練" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |

  Rule: 重新整理影片頁後，插件字幕必須依單字庫標示

    Example: 加入 call it a day 與 day 後重新整理影片頁
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 選取片語 "call it a day"
      And 以 "記憶中" 加入單字庫
      And 點選單字 "day"
      And 以 "已熟練" 加入單字庫
      When 關閉解釋面板
      And 重新整理影片頁
      And 影片播放到句子 "Let's call it a day."
      Then 插件字幕標示下列內容：
        | 文字          | 狀態   |
        | call it a day | 記憶中 |
        | day           | 已熟練 |

  Rule: 沒有辭典的語言，解釋面板必須顯示標示過的機器翻譯

    Example: 在法文影片 Bonjour Paris 點選 café
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."，自動翻譯成英文為 "I like this coffee."；法文沒有辭典，"café" 的機器翻譯是「咖啡」
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容               |
        | 選取的內容 | café               |
        | 原句       | J'aime ce café.    |
        | 機器翻譯   | 咖啡               |
        | 翻譯的標示 | 機器翻譯，僅供參考 |

  Rule: 字幕語言不是學習語言時，解釋面板必須說明不能加入的原因

    Example: 在法文影片 Bonjour Paris 點選 café
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."，自動翻譯成英文為 "I like this coffee."；法文沒有辭典，"café" 的機器翻譯是「咖啡」
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板不能加入單字庫，並說明 "法文不是學習語言"

  Rule: 自動翻譯的字幕，解釋面板必須說明不能加入的原因

    Example: 把 Bonjour Paris 的字幕切換為自動翻譯的英文後點選 like
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."，自動翻譯成英文為 "I like this coffee."；法文沒有辭典，"café" 的機器翻譯是「咖啡」
      Given 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      When 關閉解釋面板
      And 把 YouTube 字幕切換為 "英文（自動翻譯）"
      And 影片播放到句子 "I like this coffee."
      And 滑鼠移到插件字幕上
      And 點選單字 "like"
      Then 解釋面板不能加入單字庫，並說明 "自動翻譯的字幕不能加入單字"

  Rule: 加入的單字必須以辭典詞條的大小寫存入單字庫

    Example: 在句首點選 Apple 並以記憶中加入後開啟網站的單字庫
      When 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典的詞條是小寫的 "apple"，第一個意思是「蘋果」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                |
        | apple | 蘋果 | 記憶中 | Apple pie is great. |

  Rule: 長度相同的片語重疊時必須以句中先出現的片語標示

    Example: 先以已熟練加入 by day 再以記憶中加入同一句的 day by
      # 預設值：影片 "Daily Habits" 的 YouTube 字幕已打開並選擇英文，其中一句是 "She learns day by day."
      When 開啟影片 "Daily Habits"
      And 影片播放到句子 "She learns day by day."
      And 滑鼠移到插件字幕上
      And 選取片語 "by day"
      And 以 "已熟練" 加入單字庫
      And 選取片語 "day by"
      And 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字   | 狀態   |
        | day by | 記憶中 |

  Rule: 解釋面板的加入區只能有記憶中與已熟練兩個按鈕

    Example: 點選 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板的加入區只有 "記憶中、已熟練" 兩個按鈕

  Rule: 選取的內容已在單字庫時，目前狀態的按鈕必須標示為目前的狀態且不能按

    Example: 點選 apple 後以記憶中加入
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      Then 解釋面板的 "記憶中" 標示為目前的狀態且不能按

  Rule: 已熟練切回記憶中時，必須多存一句這次的例句

    Example: 從第一句加入 apple、第二句切換為已熟練、第三句切換回記憶中後開啟網站的單字庫
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 切換狀態為 "已熟練"
      And 關閉解釋面板
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 影片播放到句子 "An apple a day keeps the doctor away."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 切換狀態為 "記憶中"
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 記憶中切換為已熟練時，不能多存例句

    Example: 從第一句加入 apple、第二句切換為已熟練、第三句切換回記憶中後開啟網站的單字庫
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "Apple"
      And 切換狀態為 "已熟練"
      And 關閉解釋面板
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "An apple a day keeps the doctor away."
      And 影片播放到句子 "An apple a day keeps the doctor away."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 切換狀態為 "記憶中"
      When 開啟網站的單字庫
      # 預設值：例句依加入時間由舊到新，每句分行顯示；同一筆的第 2 句起，原文、翻譯與狀態欄留白
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                  |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.          |
        |       |      |        | An apple a day keeps the doctor away. |

  Rule: 存進單字庫的例句必須是單字所在的顯示句

    Example: 加入跨兩段字幕的句子中的 store 與長句第二條中的 practice 後開啟網站的單字庫
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      When 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      And 以 "已熟練" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "you have to practice every single day."
      And 滑鼠移到插件字幕上
      And 點選單字 "practice"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典中 "store" 的第一個意思是「商店」，"practice" 的第一個意思是「練習」
      Then 單字庫列出下列項目：
        | 原文     | 翻譯 | 狀態   | 例句                                              |
        | practice | 練習 | 記憶中 | you have to practice every single day.            |
        | store    | 商店 | 已熟練 | So I went to the store, and I bought some apples. |

  Rule: 新存的例句不能有換人說話的符號

    Example: 加入 Street Interview 第二個人說的 apple 後開啟網站的單字庫
      # 預設值：影片 "Street Interview" 是英文原音，只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      Given 開啟影片 "Street Interview"
      And 影片播放到句子 "so what did you eat today"
      And 影片播放到句子 "I ate an apple"
      When 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And 開啟網站的單字庫
      # 預設值：英文辭典中 "apple" 的第一個意思是「蘋果」
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句           |
        | apple | 蘋果 | 記憶中 | I ate an apple |
      And 單字庫中 "apple" 存的例句是 "I ate an apple"

  Rule: 加入時才發現內容已在單字庫，必須維持並顯示它實際的狀態

    Example: 解釋面板開啟後 apple 已在另一個瀏覽器以已熟練加入，再按記憶中
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 在另一個瀏覽器以 "已熟練" 把 "apple" 加入單字庫
      When 在解釋面板按下 "記憶中"
      Then 解釋面板的 "已熟練" 標示為目前的狀態且不能按
      And 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色

    Example: 服務較慢回覆時以記憶中加入 apple 後把滑鼠移到字幕與面板以外
      Given 影片播放到句子 "I ate an apple this morning."
      And 使用者暫停影片
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And LinguaFlow 服務要 1 秒才回覆
      When 在解釋面板按下 "記憶中"
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      And 等待 1 秒
      Then 解釋面板已關閉
      And 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

    Example: 服務較慢回覆時把記憶中的 apple 切換為已熟練後把滑鼠移到字幕與面板以外
      Given 影片播放到句子 "I ate an apple this morning."
      And 使用者暫停影片
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "記憶中" 加入單字庫
      And LinguaFlow 服務要 1 秒才回覆
      When 在解釋面板按下 "已熟練"
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      And 等待 1 秒
      Then 解釋面板已關閉
      And 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 當天加入的個數還沒超過建議時，解釋面板不能顯示提醒

    Example: 今天已加入 9 個記憶中的單字，再以記憶中加入 apple
      # 預設值：這 9 個都是今天加入的，apple 是第 10 個
      Given 以 "記憶中" 另外加入 9 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      Then 解釋面板沒有顯示加入個數的提醒

  Rule: 當天加入的個數超過建議時，解釋面板必須提醒一天建議學的個數

    Scenario Outline: 今天已加入 <已加入> 個記憶中的單字，再以記憶中加入 apple
      Given 以 "記憶中" 另外加入 <已加入> 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      Then 解釋面板提醒 "今天已加入 <個數> 個，一天學 10 個新詞左右比較好"

      Examples:
        | 已加入 | 個數 |
        | 10     | 11   |
        | 11     | 12   |

    Example: 今天已加入 10 個記憶中的單字，以已熟練加入 apple 後再以記憶中加入 pie
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "已熟練" 加入單字庫
      And 關閉解釋面板
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      And 點選單字 "pie"
      When 以 "記憶中" 加入單字庫
      # 預設值：以已熟練加入的 apple 不算，pie 是第 11 個
      Then 解釋面板提醒 "今天已加入 11 個，一天學 10 個新詞左右比較好"

  Rule: 當天加入的個數超過建議時，仍必須加入成功

    Example: 今天已加入 10 個記憶中的單字，再以記憶中加入 apple
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 記憶中 |

  Rule: 新的一天，加入的個數必須重新計算

    Example: 加入 10 個記憶中的單字，過了 1 天再以記憶中加入 apple
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 過了 1 天
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "記憶中" 加入單字庫
      # 預設值：apple 是新的一天的第 1 個
      Then 解釋面板沒有顯示加入個數的提醒

  Rule: 以已熟練加入時，解釋面板不能顯示加入個數的提醒

    Example: 今天已加入 10 個記憶中的單字，再以已熟練加入 apple
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 以 "已熟練" 加入單字庫
      Then 解釋面板沒有顯示加入個數的提醒

  Rule: 切換狀態時，解釋面板不能顯示加入個數的提醒

    Example: 今天已加入 10 個記憶中的單字，把以已熟練加入的 apple 切換為記憶中
      Given 以 "記憶中" 另外加入 10 個 "英文" 單字
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 以 "已熟練" 加入單字庫
      # 預設值：切換後今天有 11 個記憶中的單字，但只有加入時才提醒
      When 切換狀態為 "記憶中"
      Then 解釋面板沒有顯示加入個數的提醒
