@module:標音
Feature: 標音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 英文的標音必須是 KK 音標

    Scenario Outline: 取得英文 <文字> 的標音
      When 取得 "英文" "<文字>" 的標音
      Then 標音為 "<標音>"

      Examples:
        | 文字          | 標音        |
        | apple         | ˋæpḷ        |
        | call it a day | kɔl ɪt ə de |

  Rule: 日文的標音必須是平假名讀音

    Example: 取得日文行きました的標音
      # 預設值：行きました的原形是行く，讀音是いく
      When 取得 "日文" "行きました" 的標音
      Then 標音為 "いきました"

  Rule: 變化後的單字必須以它自己的念法標音

    Example: 取得英文 apples 的標音
      # 預設值：apples 的原形是 apple，標音是 ˋæpḷ
      When 取得 "英文" "apples" 的標音
      Then 標音為 "ˋæpḷz"

  Rule: 一個單字的多種念法分得出時態或詞性時，每種念法必須標示

    Scenario Outline: 取得英文 <文字> 的標音
      # 預設值：present 的動詞另有一種只是發音變體的念法 pɚˋzɛnt
      When 取得 "英文" "<文字>" 的標音
      Then 標音為 "<標音>"

      Examples:
        | 文字    | 標音                        |
        | read    | 現在式 rid、過去式 rɛd      |
        | record  | 名詞 ˋrɛkɚd、動詞 rɪˋkɔrd   |
        | present | 名詞 ˋprɛzṇt、動詞 prɪˋzɛnt |

  Rule: 一個單字的多種念法分不出時態或詞性時，不能標示

    Example: 取得英文 either 的標音
      # 預設值：either 的兩種念法和時態、詞性無關
      When 取得 "英文" "either" 的標音
      Then 標音為 "ˋiðɚ、ˋaɪðɚ"

  Rule: 內容本身已全是假名時，不能提供標音

    Example: 取得日文はい的標音
      When 取得 "日文" "はい" 的標音
      Then 沒有標音

  Rule: 查不到標音時，不能提供標音

    Scenario Outline: 取得<語言> <文字> 的標音
      # 預設值：法文還沒有標音資料；英文的標音資料沒有 testword01，call、it 與 a 都有
      When 取得 "<語言>" "<文字>" 的標音
      Then 沒有標音

      Examples:
        | 語言 | 文字                 |
        | 法文 | café                 |
        | 英文 | call it a testword01 |

  Rule: 單字卡片必須附上標音

    Example: 進入複習看到 call it a day
      When 進入複習
      Then 下一張卡片的標音是 "kɔl ɪt ə de"

    Example: 把當前學習語言切換為日文後進入複習
      Given 在網站選擇當前學習語言 "日文"
      When 進入複習
      Then 下一張卡片的標音是 "いきました"

  Rule: 單字庫的解釋必須附上項目本身的標音

    Example: 在單字庫查看 home 的解釋
      When 在單字庫查看 "home" 的解釋
      Then 單字庫的解釋附上標音 "hom"
