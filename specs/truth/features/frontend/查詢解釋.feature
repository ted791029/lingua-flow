@module:查詢解釋
Feature: 查詢解釋

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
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

    Example: 請 AI 解釋 apple 後滑鼠移到字幕與面板以外
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋
      When 滑鼠移到插件字幕與解釋面板以外
      Then 影片為 "暫停中"

  Rule: 滑鼠移開時，解釋面板不能關閉

    Example: 請 AI 解釋 apple 後滑鼠移到字幕與面板以外
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋
      When 滑鼠移到插件字幕與解釋面板以外
      Then 解釋面板維持開啟

  Rule: 關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放

    Example: 滑鼠在字幕與面板以外時關閉 apple 的解釋面板
      Given 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      And 請 AI 解釋
      And 滑鼠移到插件字幕與解釋面板以外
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
        | 翻譯的標示 | 機器翻譯，僅供參考           |
      And 解釋面板沒有辭典解釋

      Examples:
        | 母語     | 機器翻譯 |
        | 韓文     | 사과     |
        | 簡體中文 | 苹果     |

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
