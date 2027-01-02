@module:標音
Feature: 標音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 解釋面板必須在選取的內容旁顯示標音

    Example: 在 Morning Talk 點選 apple
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      # 預設值：英文的標音是 KK 音標
      Then 解釋面板在 "apple" 旁顯示標音 "[ˋæpḷ]"

  Rule: 單字卡片的正面必須顯示標音

    Example: 進入複習看到 call it a day 的卡片
      When 點選側邊選單的 "複習"
      Then 卡片正面在 "call it a day" 旁顯示標音 "[kɔl ɪt ə de]"

    Example: 當前學習語言改成日文後看到行きました的卡片
      Given 在網站選擇當前學習語言 "日文"
      When 點選側邊選單的 "複習"
      # 預設值：日文的標音是平假名讀音
      Then 卡片正面在 "行きました" 旁顯示標音 "いきました"

  Rule: 單字卡片的背面必須顯示標音

    Example: 把 call it a day 翻面
      Given 點選側邊選單的 "複習"
      When 點一下 "call it a day" 的卡片，翻到背面
      Then 卡片背面在 "call it a day" 旁顯示標音 "[kɔl ɪt ə de]"

    Example: 當前學習語言改成日文後把行きました翻面
      Given 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "複習"
      When 點一下 "行きました" 的卡片，翻到背面
      # 預設值：日文的標音是平假名讀音
      Then 卡片背面在 "行きました" 旁顯示標音 "いきました"

  Rule: 變化後的單字必須以它自己的念法標音

    Example: 在日文影片 Tokyo Walk 點選動詞行きました
      # 預設值：影片 "Tokyo Walk" 的 YouTube 字幕已打開並選擇日文，其中一句是 "映画を見に行きました。"；"行きました" 的原形是 "行く"，讀音是「いく」
      When 開啟影片 "Tokyo Walk"
      And 影片播放到句子 "映画を見に行きました。"
      And 滑鼠移到插件字幕上
      And 點選單字 "行きました"
      Then 解釋面板在 "行きました" 旁顯示標音 "いきました"

  Rule: 一個單字的多種念法分得出時態或詞性時，每種念法必須標示

    Example: 複習到有兩種念法的 read
      Given 單字庫另有下列項目：
        | 語言 | 原文 | 翻譯 | 狀態   | 例句                      |
        | 英文 | read | 讀   | 記憶中 | I read a book last night. |
      And 點選側邊選單的 "複習"
      # 預設值：新卡依加入順序出現，read 排在 call it a day 與 apple 之後
      And 點一下 "call it a day" 的卡片，翻到背面
      And 對 "call it a day" 選擇 "記得"
      And 點一下 "apple" 的卡片，翻到背面
      When 對 "apple" 選擇 "記得"
      Then 卡片正面在 "read" 旁顯示標音 "現在式 [rid]、過去式 [rɛd]"

    Example: 在影片 World Record 點選名詞與動詞念法不同的 record
      # 預設值：影片 "World Record" 的 YouTube 字幕已打開並選擇英文，其中一句是 "She broke the world record."
      When 開啟影片 "World Record"
      And 影片播放到句子 "She broke the world record."
      And 滑鼠移到插件字幕上
      And 點選單字 "record"
      Then 解釋面板在 "record" 旁顯示標音 "名詞 [ˋrɛkɚd]、動詞 [rɪˋkɔrd]"

    Example: 在單字庫查看動詞另有相近念法的 present
      # 預設值：present 的動詞另有一種只是發音變體的念法 pɚˋzɛnt
      Given 單字庫另有下列項目：
        | 語言 | 原文    | 翻譯 | 狀態   | 例句                        |
        | 英文 | present | 禮物 | 記憶中 | I bought a present for her. |
      And 點選側邊選單的 "單字庫"
      When 在單字庫查看 "present" 的解釋
      Then 單字庫在 "present" 的解釋顯示標音 "名詞 [ˋprɛzṇt]、動詞 [prɪˋzɛnt]"

  Rule: 一個單字的多種念法分不出時態或詞性時，不能標示

    Example: 在單字庫查看 either 的解釋
      # 預設值：either 的兩種念法和時態、詞性無關
      Given 單字庫另有下列項目：
        | 語言 | 原文   | 翻譯 | 狀態   | 例句                     |
        | 英文 | either | 也   | 記憶中 | I don't like it, either. |
      And 點選側邊選單的 "單字庫"
      When 在單字庫查看 "either" 的解釋
      Then 單字庫在 "either" 的解釋顯示標音 "[ˋiðɚ]、[ˋaɪðɚ]"

  Rule: 查不到標音時，不能提供標音

    Example: 在法文影片 Bonjour Paris 點選 café
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文還沒有標音資料
      When 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      Then 解釋面板沒有標音

    Example: 複習到日文的 YouTube
      # 預設值：日文辭典沒有收錄 "YouTube"，也無法依字面推得它的讀音
      Given 單字庫另有下列項目：
        | 語言 | 原文    | 翻譯 | 狀態   | 例句                |
        | 日文 | YouTube |      | 記憶中 | YouTubeを見ました。 |
      And 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "複習"
      And 點一下 "行きました" 的卡片，翻到背面
      # 預設值：先出現較早加入的行きました，下一張是 YouTube
      When 對 "行きました" 選擇 "記得"
      Then 卡片正面在 "YouTube" 旁沒有標音

  Rule: 查不到標音時，發音必須照常

    Example: 在法文影片 Bonjour Paris 點選 café 後按下發音
      Given 電腦有 "法文" 的本機語音
      # 預設值：影片 "Bonjour Paris" 的 YouTube 字幕已打開並選擇法文，其中一句是 "J'aime ce café."；法文還沒有標音資料
      And 開啟影片 "Bonjour Paris"
      And 影片播放到句子 "J'aime ce café."
      And 滑鼠移到插件字幕上
      And 點選單字 "café"
      When 按下解釋面板的發音
      Then 以 "法文" 念出 "café"

  Rule: 單字庫的解釋必須附上項目本身的標音

    Example: 在單字庫查看 apple 的解釋
      Given 點選側邊選單的 "單字庫"
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫在 "apple" 的解釋顯示標音 "[ˋæpḷ]"

  Rule: 取得標音時，不能把單字或片語傳送給外部服務

    Example: 在 Morning Talk 點選 apple
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 取得標音的期間沒有把 "apple" 傳送給外部服務

  Rule: 無法取得標音時，解釋面板的其他內容必須照常

    Example: 無法取得標音時點選 apple
      Given 標音無法取得
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      And 滑鼠移到插件字幕上
      And 點選單字 "apple"
      Then 解釋面板顯示下列內容：
        | 項目       | 內容                         |
        | 選取的內容 | apple                        |
        | 原句       | I ate an apple this morning. |
        | 辭典解釋   | 蘋果                         |
