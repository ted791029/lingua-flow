@module:查詢解釋
Feature: 查詢解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，「快速切換」與「聽力干擾」都從未操作過，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 點選單字後，解釋面板必須顯示選取的內容、原句與辭典解釋

    Example: 點選英文單字 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |

  Rule: 解釋面板不能自動顯示 AI 解釋

    Example: 點選英文單字 apple
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板沒有 AI 解釋

    Example: AI 暫時無法使用時選取辭典沒有收錄的片語 long story short
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      When 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      Then 解釋面板沒有 AI 解釋

    Example: 滑鼠停在 apple 上開啟面板
      Given 影片播放到句子 "I ate an apple this morning."
      When 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      Then 解釋面板沒有 AI 解釋

  Rule: 請 AI 解釋時，解釋面板必須顯示依原句以母語寫的解釋

    Example: 點選 apple 後請 AI 解釋
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋

    Example: long story short 的 AI 解釋失敗後恢復可用再重試
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      And 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      And 請 AI 解釋
      When AI 解釋恢復可用
      And 重試 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋

    Example: 機器翻譯暫時無法使用時點選法文單字 café 後請 AI 解釋
      Given 機器翻譯暫時無法使用
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文沒有辭典
      And 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋

  Rule: 解釋面板開啟時，影片必須維持暫停

    Example: 點選 apple 後把滑鼠往上移進解釋面板並停留
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 滑鼠從 "apple" 往上移進解釋面板
      And 等待 0.3 秒
      Then 影片為 "暫停中"

  Rule: 關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放

    Example: 滑鼠在解釋面板上時關閉 apple 的解釋面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 滑鼠從 "apple" 往上移進解釋面板
      When 關閉解釋面板
      Then 影片為 "播放中"

  Rule: 辭典沒有收錄時，解釋面板必須顯示沒有收錄與標示過的機器翻譯

    Example: AI 暫時無法使用時選取辭典沒有收錄的片語 long story short
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      When 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      # 預設值：片語 "long story short" 單獨的機器翻譯是「長話短說」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                                 |
        | 選取的內容 | long story short                     |
        | 原句       | So long story short, we stayed home. |
        | 辭典解釋   | 辭典沒有收錄                         |
        | 機器翻譯   | 長話短說                             |
        | 翻譯的標示 | 機器翻譯，僅供參考                   |

  Rule: AI 解釋失敗時，解釋面板必須提示失敗

    Example: AI 暫時無法使用時請 AI 解釋 long story short
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      And 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      When 請 AI 解釋
      Then 解釋面板提示 "AI 解釋失敗"

  Rule: AI 解釋失敗時，解釋面板必須保留已顯示的機器翻譯

    Example: AI 暫時無法使用時請 AI 解釋 long story short
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      Given AI 解釋暫時無法使用
      And 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      When 請 AI 解釋
      # 預設值：片語 "long story short" 單獨的機器翻譯是「長話短說」
      Then 解釋面板仍顯示機器翻譯 "長話短說"

  Rule: 點選日文動詞時，選取的內容必須包含它的詞尾變化

    Example: 在日文字幕點選動詞 行きました
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "行きました"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                   |
        | 選取的內容 | 行きました             |
        | 原句       | 映画を見に行きました。 |

  Rule: 點選有詞形變化的單字時，解釋面板必須顯示原形與原形的辭典解釋

    Example: 在日文字幕點選動詞 行きました
      When 把 YouTube 字幕切換為 "日文"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "行きました"
      Then 解釋面板顯示下列內容：
        | 項目     | 內容 |
        | 原形     | 行く |
        | 辭典解釋 | 去   |

  Rule: 換到另一部影片時，解釋面板必須關閉

    Example: 開著 apple 的解釋面板時換到影片 Tokyo Walk
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 開啟影片 "Tokyo Walk"
      Then 解釋面板已關閉

  Rule: 服務無法連線而無法查詢辭典時，解釋面板必須提示查詢失敗

    Example: LinguaFlow 服務無法連線時點選英文單字 apple
      Given LinguaFlow 服務無法連線
      When 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板提示 "查詢失敗"

  Rule: 母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋

    Scenario Outline: 把母語改為<母語>後點選英文單字 apple
      When 在網站把母語改為 "<母語>"
      And 重新整理影片頁
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文辭典只以繁體中文解釋；"apple" 單獨的韓文機器翻譯是「사과」
      # 預設值：英文辭典只以繁體中文解釋；"apple" 單獨的簡體中文機器翻譯是「苹果」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 機器翻譯   | <機器翻譯>                   |
        | 翻譯的標示 | <翻譯的標示>                 |
      And 解釋面板沒有辭典解釋

      Examples:
        | 母語     | 機器翻譯 | 翻譯的標示         |
        | 韓文     | 사과     | 기계 번역(참고용)  |
        | 簡體中文 | 苹果     | 机器翻译，仅供参考 |

  Rule: 沒有可用的母語辭典又無法機器翻譯時，解釋面板必須提示無法翻譯

    Example: 機器翻譯暫時無法使用時點選法文單字 café
      Given 機器翻譯暫時無法使用
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文沒有辭典
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容            |
        | 選取的內容 | café            |
        | 原句       | J'aime ce café. |
      And 解釋面板提示 "無法翻譯這個內容"

  Rule: 拖曳選取時，插件字幕必須即時標示目前選到的詞

    Example: 按住滑鼠從 call 拖曳到 it
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      Then 插件字幕以選取中的底色標示 "call it"

  Rule: 拖曳選取放開滑鼠前，解釋面板不能開啟

    Example: 按住滑鼠從 call 拖曳到 it
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      Then 解釋面板尚未開啟

    Example: 按住滑鼠從 call 拖曳到 it 後停住不動
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      When 按住滑鼠左鍵從 "call" 拖曳到 "it"
      And 等待 0.3 秒
      Then 解釋面板尚未開啟

  Rule: 拖曳選取放開後，解釋面板必須以選到的片語開啟

    Example: 從 call 拖曳到 day 後放開
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      When 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                 |
        | 選取的內容 | call it a day        |
        | 原句       | Let's call it a day. |

  Rule: 解釋面板必須出現在插件字幕框的上方，並左右對齊選取的內容

    Example: 從 call 拖曳到 day 後放開
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      When 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      Then 解釋面板出現在插件字幕框的上方，左右對齊 "call it a day"

    Example: 滑鼠停在 apple 上開啟面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      When 等待 0.3 秒
      Then 解釋面板出現在插件字幕框的上方，左右對齊 "apple"

    Example: 點選兩行原文中第二行的 language
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，它的第一條 "So what I'm trying to say is that if you really want to learn a language," 顯示成兩行，"language" 在第二行
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 滑鼠移到插件字幕上
      When 點選單字 "language"
      Then 解釋面板出現在插件字幕框的上方，左右對齊 "language"

  Rule: 在字幕上拖曳選取不能選到字幕以外的頁面文字

    Example: 從 call 拖曳到 day 後放開
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      When 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      Then 頁面上字幕以外的文字沒有被選取

  Rule: 在字幕上拖曳選取不能改變影片的播放狀態

    Example: 從 call 拖曳到 day 後放開
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      When 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      Then 影片為 "暫停中"

  Rule: 滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉

    Example: 選取 call it a day 後把滑鼠移到字幕與面板以外
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      And 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉

  Rule: 解釋面板自動關閉且滑鼠不在字幕上時，影片必須繼續播放

    Example: 選取 call it a day 後把滑鼠移到字幕與面板以外
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      And 繼續拖曳到 "day"
      And 放開滑鼠左鍵
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 影片為 "播放中"

  Rule: 滑鼠從選取的內容移進解釋面板時，面板必須維持開啟

    Example: 面板改以 morning 為對象後把滑鼠往上移進解釋面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      And 等待 0.3 秒
      And 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      When 滑鼠從 "morning" 往上移進解釋面板
      Then 解釋面板維持開啟

  Rule: 滑鼠在自動關閉之前回到解釋面板時，面板不能關閉

    Example: 滑鼠移出 morning 的解釋面板 0.1 秒後再移進面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      And 等待 0.3 秒
      And 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      And 滑鼠從 "morning" 往上移進解釋面板
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.1 秒
      And 滑鼠移進解釋面板
      And 等待 0.3 秒
      Then 解釋面板維持開啟

  Rule: 等待 AI 解釋時，滑鼠離開後解釋面板不能自動關閉

    Example: 請 AI 解釋 morning 後把滑鼠移到字幕與面板以外
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "morning"
      When 請 AI 解釋，不等解釋回來
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 1 秒
      Then 解釋面板維持開啟

  Rule: 等待 AI 解釋時，由插件暫停的影片必須維持暫停

    Example: 請 AI 解釋 morning 後把滑鼠移到字幕與面板以外
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "morning"
      When 請 AI 解釋，不等解釋回來
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 1 秒
      Then 影片為 "暫停中"

  Rule: 等待 AI 解釋時滑鼠離開後，解釋回來時解釋面板必須顯示這份解釋

    Example: 滑鼠一直在字幕與面板以外，等到 morning 的 AI 解釋回來
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "morning"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 1 秒
      When 等待 3 秒
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋

  Rule: AI 解釋回來後，滑鼠離開解釋面板必須恢復自動關閉

    Example: morning 的 AI 解釋回來後，滑鼠移進面板再移到字幕與面板以外
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "morning"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 1 秒
      And 等待 3 秒
      When 滑鼠移進解釋面板
      And 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉

  Rule: AI 解釋失敗後，滑鼠離開解釋面板必須恢復自動關閉

    Example: apple 的 AI 解釋失敗後把滑鼠移到字幕與面板以外
      Given AI 解釋暫時無法使用
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：按下請 AI 解釋後，滑鼠停在解釋面板上
      And 請 AI 解釋
      When 滑鼠移到插件字幕與解釋面板以外
      And 等待 0.3 秒
      Then 解釋面板已關閉

  Rule: 等待 AI 解釋時，滑鼠停在其他單字上不能改變解釋面板的對象

    Example: 請 AI 解釋 apple 後滑鼠停在 morning 上
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 滑鼠移到單字 "morning" 上
      And 等待 1 秒
      Then 解釋面板仍以 "apple" 為對象

  Rule: 等待 AI 解釋時，選取其他內容不能改變解釋面板的對象

    Example: 請 AI 解釋 apple 後點選 morning
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 點選單字 "morning"，不等解釋面板改變
      Then 解釋面板仍以 "apple" 為對象

    Example: 請 AI 解釋 day 後從 call 拖曳到 it
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 點選單字 "day"
      And 請 AI 解釋，不等解釋回來
      When 按住滑鼠左鍵從 "call" 拖曳到 "it"
      And 放開滑鼠左鍵
      Then 解釋面板仍以 "day" 為對象

  Rule: 等待 AI 解釋時選取其他內容後，解釋面板仍必須顯示原本對象的解釋

    Example: 等待 apple 的 AI 解釋時點選 morning，再等到解釋回來
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到單字 "morning" 上
      And 等待 1 秒
      And 點選單字 "morning"，不等解釋面板改變
      When 等待 3 秒
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋
      And 解釋面板仍以 "apple" 為對象

  Rule: AI 解釋回來時滑鼠正停在其他單字上，解釋面板不能立即改變對象

    Example: 滑鼠停在 morning 上等到 apple 的 AI 解釋回來
      Given AI 解釋要 2 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到單字 "morning" 上
      When 等待 3 秒
      And 等待 0.3 秒
      Then 解釋面板顯示 AI 依原句寫的 "繁體中文" 解釋
      And 解釋面板仍以 "apple" 為對象

  Rule: AI 解釋回來後，滑鼠停在其他單字上必須恢復改以該單字為對象

    Example: apple 的 AI 解釋回來後，滑鼠回到 apple 再停到 morning 上
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 滑鼠移到單字 "morning" 上
      And 等待 1 秒
      And 點選單字 "morning"，不等解釋面板改變
      And 等待 3 秒
      When 滑鼠移到單字 "apple" 上
      And 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | morning                      |
        | 原句       | I ate an apple this morning. |

  Rule: 等待 AI 解釋時按關閉，解釋面板必須立即關閉

    Example: 請 AI 解釋 apple 後關閉解釋面板
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 關閉解釋面板
      Then 解釋面板已關閉

  Rule: 等待 AI 解釋時關閉解釋面板後，解釋面板不能再次開啟

    Example: 關閉 apple 的解釋面板後等到 AI 解釋回來的時間
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      And 關閉解釋面板
      When 等待 3 秒
      Then 解釋面板已關閉

    Example: 請 AI 解釋 apple 後自己播放影片，等到 AI 解釋回來的時間
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 使用者播放影片
      Then 解釋面板立刻關閉
      And 等待 3 秒，AI 解釋回來後，解釋面板還是關著，沒有再打開

  Rule: 等待 AI 解釋時，自己播放影片、換影片、關閉插件開關或開啟跟讀必須關閉解釋面板

    Example: 請 AI 解釋 apple 後自己播放影片
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 使用者播放影片
      Then 解釋面板已關閉

    Example: 請 AI 解釋 apple 後換到影片 Tokyo Walk
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 開啟影片 "Tokyo Walk"
      Then 解釋面板已關閉

    Example: 請 AI 解釋 apple 後關閉插件開關
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 關閉插件開關
      Then 解釋面板已關閉

    Example: 請 AI 解釋 apple 後打開跟讀
      Given AI 解釋要 3 秒才回來
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋，不等解釋回來
      When 打開跟讀
      Then 解釋面板已關閉

  Rule: 解釋面板的原句必須是選取內容所在的顯示句

    Example: 點選跨兩段字幕的句子中的 store
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      When 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                                              |
        | 選取的內容 | store                                             |
        | 原句       | So I went to the store, and I bought some apples. |

    Example: 關閉 store 的解釋面板後點選下一句中的 cheap
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      When 關閉解釋面板
      And 影片播放到句子 "They were cheap."
      And 滑鼠移到插件字幕上
      And 點選單字 "cheap"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容             |
        | 選取的內容 | cheap            |
        | 原句       | They were cheap. |

  Rule: 解釋面板的原句不能有換人說話的符號

    Example: 點選 Street Interview 第二個人說的 apple
      # 預設值：影片 "Street Interview" 是英文原音，只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      Given 開啟影片 "Street Interview"
      When 影片播放到句子 "I ate an apple"
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容           |
        | 選取的內容 | apple          |
        | 原句       | I ate an apple |

  Rule: 請 AI 解釋時，解釋必須參考原句前後的字幕句

    Example: 點選 cheap 後請 AI 解釋
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "So I went to the store, and I bought some apples."
      And 滑鼠移到插件字幕上
      And 點選單字 "store"
      And 關閉解釋面板
      And 影片播放到句子 "They were cheap."
      And 滑鼠移到插件字幕上
      And 點選單字 "cheap"
      When 請 AI 解釋
      Then 解釋面板顯示 AI 依原句與前後句寫的 "繁體中文" 解釋

  Rule: 請 AI 解釋時，送出的上下文只能有所屬的字幕句與前後各一句

    Example: 點選 cheap 後請 AI 解釋
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "They were cheap."
      And 滑鼠移到插件字幕上
      And 點選單字 "cheap"
      When 請 AI 解釋
      Then AI 收到的上下文只有下列字幕句：
        | 字幕句                                                                                                           |
        | So I went to the store, and I bought some apples.                                                                |
        | They were cheap.                                                                                                 |
        | So what I'm trying to say is that if you really want to learn a language, you have to practice every single day. |

  Rule: 請 AI 解釋時，送出的內容不能有換人說話的符號

    Example: 點選 Street Interview 第二個人說的 apple 後請 AI 解釋
      # 預設值：影片 "Street Interview" 是英文原音，只有英文自動產生的字幕，YouTube 字幕已打開並選擇它；字幕是 ">> so what did you eat today >> I ate an apple"，兩個人說話之間沒有停頓
      # 預設值：兩句的翻譯依序為「那你今天吃了什麼」「我吃了一顆蘋果」
      Given 開啟影片 "Street Interview"
      And 影片播放到句子 "I ate an apple"
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 請 AI 解釋
      Then AI 收到的內容沒有換人說話的符號

  Rule: 顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯

    Example: 關閉顯示字幕翻譯後選取辭典沒有收錄的片語 long story short
      Given 開啟插件的設定
      And 關閉插件設定的 "顯示字幕翻譯"
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      When 影片播放到句子 "So long story short, we stayed home."
      And 滑鼠移到插件字幕上
      And 選取片語 "long story short"
      # 預設值：片語 "long story short" 單獨的機器翻譯是「長話短說」
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                                 |
        | 選取的內容 | long story short                     |
        | 原句       | So long story short, we stayed home. |
        | 辭典解釋   | 辭典沒有收錄                         |
        | 機器翻譯   | 長話短說                             |
        | 翻譯的標示 | 機器翻譯，僅供參考                   |

  Rule: 由右往左拖曳時，必須選出兩個詞之間相連的片語

    Example: 從 day 往左拖曳到 call 後放開
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "day" 拖曳到 "call"
      And 放開滑鼠左鍵
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                 |
        | 選取的內容 | call it a day        |
        | 原句       | Let's call it a day. |

  Rule: 拖到字幕框外放開時，必須以拖曳中最後經過的詞為終點

    Example: 從 call 拖曳到 day 再拖到字幕框外放開
      When 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "day"
      And 繼續拖曳到字幕框外
      And 放開滑鼠左鍵
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                 |
        | 選取的內容 | call it a day        |
        | 原句       | Let's call it a day. |

  Rule: 選取內容靠近播放器邊緣時，解釋面板必須往內移到播放器內

    Example: 播放器寬 600 像素時點選最左邊的 So
      Given 播放器寬 600 像素
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；前兩段字幕為 "Okay. So I went to the store, and I bought" 與 "some apples. They were cheap."，第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."
      When 開啟影片 "Store Story"
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 滑鼠移到插件字幕上
      And 點選單字 "So"
      Then 解釋面板完全在播放器內，並在插件字幕框的上方

  Rule: 解釋面板自動關閉時滑鼠仍在字幕上，影片必須維持暫停

    Example: 點選 apple 後把滑鼠移到字幕框內沒有單字的地方
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      When 滑鼠移到插件字幕沒有單字的地方
      And 等待 0.3 秒
      Then 解釋面板已關閉
      And 影片為 "暫停中"

  Rule: 拖曳經過的詞必須在時限內標示為選取中

    Example: 從 call 拖曳到 it 後繼續拖曳到 day
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 按住滑鼠左鍵從 "call" 拖曳到 "it"
      When 繼續拖曳到 "day"
      Then 插件字幕在滑鼠經過 "day" 後 100 毫秒內標示它

  Rule: 滑鼠停在單字上不到開啟的時限時，解釋面板不能開啟

    Example: 滑鼠停在 apple 上 0.1 秒
      Given 影片播放到句子 "I ate an apple this morning."
      When 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      Then 解釋面板尚未開啟

    Example: 滑鼠停在 apple 上 0.1 秒後移到字幕以外
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      When 滑鼠移開插件字幕
      And 等待 0.3 秒
      Then 解釋面板尚未開啟

  Rule: 滑鼠停在單字上達到開啟的時限時，解釋面板必須以該單字開啟

    Example: 滑鼠停在 apple 上 0.1 秒後再停 0.3 秒
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      When 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |

  Rule: 解釋面板開啟時滑鼠停在另一個單字上，面板必須改以該單字為對象

    Example: apple 的面板開啟後滑鼠停到 morning 上
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      And 等待 0.3 秒
      When 滑鼠移到單字 "morning" 上
      And 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | morning                      |
        | 原句       | I ate an apple this morning. |

  Rule: 滑鼠停在選取片語中的單字上時，選取的內容不能改變

    Example: 選取 call it a day 後滑鼠經過 it 再停在 day 上
      Given 影片播放到句子 "Let's call it a day."
      And 滑鼠移到插件字幕上
      And 選取片語 "call it a day"
      When 滑鼠移到單字 "it" 上
      And 滑鼠移到單字 "day" 上
      And 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                 |
        | 選取的內容 | call it a day        |
        | 原句       | Let's call it a day. |

  Rule: 解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟

    Example: 滑鼠一直停在 apple 上時關閉解釋面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      When 關閉解釋面板
      And 等待 0.3 秒
      Then 解釋面板已關閉

    Example: 滑鼠一直停在 apple 上時以快速切換重播本句
      Given 開啟插件的設定
      And 打開插件設定的 "快速切換"
      # 按鍵：Esc
      And 關閉插件的設定
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      # 按鍵：S
      When 按下 "重播本句" 的按鍵
      And 等待 1 秒
      Then 解釋面板已關閉

  Rule: 滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟

    Example: 關閉 apple 的解釋面板後滑鼠離開 apple 再停回 apple 上
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      And 關閉解釋面板
      And 滑鼠移到插件字幕沒有單字的地方
      When 滑鼠移到單字 "apple" 上
      And 等待 0.3 秒
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |

  Rule: 字幕換句而滑鼠沒有移動時，解釋面板不能開啟

    Example: 滑鼠移到 apple 上 0.1 秒後使用者播放影片，換句後滑鼠下面是 pie
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到單字 "apple" 上
      And 等待 0.1 秒
      And 使用者播放影片
      # 預設值：換成 "Apple pie is great." 後，沒有移動的滑鼠下面是 "pie"
      When 影片播放到句子 "Apple pie is great."
      And 等待 0.3 秒
      Then 解釋面板尚未開啟

  Rule: 滑鼠移進解釋面板途中短暫經過別的單字時，面板必須維持原本的內容

    Example: 點選兩行原文中第二行的 language 後往上經過第一行移進解釋面板
      # 預設值：影片 "Store Story" 有英文人工字幕，YouTube 字幕已打開並選擇英文；第三段是一整句 "So what I'm trying to say is that if you really want to learn a language, you have to practice every single day."，它的第一條 "So what I'm trying to say is that if you really want to learn a language," 顯示成兩行，"language" 在第二行
      Given 開啟影片 "Store Story"
      And 影片播放到句子 "So what I'm trying to say is that if you really want to learn a language,"
      And 滑鼠移到插件字幕上
      And 點選單字 "language"
      When 滑鼠從 "language" 往上移進解釋面板
      And 等待 0.3 秒
      Then 解釋面板維持開啟

  Rule: 滑鼠停在單字上時，解釋面板必須在時限內開啟

    Example: 滑鼠停在 apple 上
      Given 影片播放到句子 "I ate an apple this morning."
      When 滑鼠移到單字 "apple" 上
      Then 解釋面板在滑鼠停在 "apple" 上後 500 毫秒內開啟

  Rule: 解釋面板的內容放不下時，必須能在面板內捲動看到全部內容

    Example: 播放器寬 640 像素時點選有 12 個意思的 great
      Given 播放器寬 640 像素
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      # 預設值：英文辭典中 "great" 有 12 個意思；播放器寬 640 像素時，字幕框上方的空間放不下全部的解釋
      When 點選單字 "great"
      Then 解釋面板的內容放不下，在面板內捲動後可以看到全部內容

  Rule: 解釋面板的內容放不下時，加入單字庫的按鈕必須不必捲動就能按到

    Example: 播放器寬 640 像素時點選有 12 個意思的 great
      Given 播放器寬 640 像素
      And 影片播放到句子 "Apple pie is great."
      And 滑鼠移到插件字幕上
      # 預設值：英文辭典中 "great" 有 12 個意思；播放器寬 640 像素時，字幕框上方的空間放不下全部的解釋
      When 點選單字 "great"
      Then 解釋面板的內容放不下，不必捲動就能按到 "記憶中、已熟練"
