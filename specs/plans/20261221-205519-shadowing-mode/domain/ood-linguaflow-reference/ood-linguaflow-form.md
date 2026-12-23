# LinguaFlow 的 Ⓒ 後半對照表

第 1 輪承接自 plan 20261125-220826-youtube-language-learning，內容照原文，節裡的版號指的是那個 plan 自己的快照；這次的套用是第 2、3 輪。

## 第 1 輪

- 看的是：v2
- 衝突表：`ood-linguaflow-forces.md` 第 1 輪（衝突 1–4）
- 產生：存成 v3

### 本輪改了什麼

- C1 Strategy：辭典來源 → ExplanationQuery 對 Dictionary 的依賴照卡改成關聯；EcdictDictionary、WiktionaryDictionary 寫出各自的操作
- C2 Strategy：AI 解釋服務 → ExplanationQuery 對 AiService 的依賴照卡改成關聯；ClaudeAiService 寫出操作
- C3 Strategy：機器翻譯服務 → ExplanationQuery、BilingualSubtitle 對 MachineTranslator 的依賴照卡改成關聯；ChromeTranslator 寫出操作
- C4 Strategy：日文斷詞工具 → SubtitleSentence、VocabularyMarker、VocabularyBook 對 JapaneseTokenizer 的依賴照卡改成關聯；KuromojiTokenizer 寫出操作
- 兩張卡疊在同一點：C1、C2、C3 的 Context 都有 ExplanationQuery，但衝突點是不同的抽象角色，各卡各自建立，ExplanationQuery 只依賴各自的抽象
- 照 Form 而和上一版不同：Ⓑ 的依賴線照卡改成一般關聯；Ⓑ 的 SubtitleSentence.splitIntoWords(tokenizer) 改為不帶參數，斷詞工具由 SubtitleSentence 持有
- 卡上沒有、為了需求保留的：Dictionary.isAvailable（S21）、MachineTranslator.canTranslate（S10）、JapaneseTokenizer.readingOf（S40）
- 卡上有但沒用到的：無
- 和 OOA 的關係：沒有新增類別，角色都由 Ⓑ 的類別擔任

**C1 Strategy：辭典來源**（Form：`strategy.puml`；衝突 1）

| 卡上角色                             | 領域元素                                                                                     | 和 Form 不同之處                                                                                           | 卡上沒有、為了需求保留的                |
| ------------------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `Context`                            | `ExplanationQuery`                                                                           | 兼任理由：C1、C2、C3 的衝突點是不同的抽象角色，每張卡各自建立抽象角色，`ExplanationQuery` 只依賴各自的抽象 | —                                       |
| `Context.操作`                       | `ExplanationQuery.lookUp`                                                                    | —                                                                                                          | —                                       |
| `Context --> Strategy`               | `ExplanationQuery --> Dictionary`                                                            | —                                                                                                          | —                                       |
| `Strategy`                           | `Dictionary`                                                                                 | —                                                                                                          | —                                       |
| `Strategy.strategyInterface`         | `Dictionary.explain`                                                                         | —                                                                                                          | —                                       |
| `ConcreteStrategy`                   | `EcdictDictionary`、`WiktionaryDictionary`                                                   | —                                                                                                          | —                                       |
| `ConcreteStrategy.strategyInterface` | `EcdictDictionary.explain`、`WiktionaryDictionary.explain`                                   | —                                                                                                          | —                                       |
| `Strategy <\|.. ConcreteStrategy`    | `Dictionary <\|.. EcdictDictionary`、`Dictionary <\|.. WiktionaryDictionary`                 | —                                                                                                          | —                                       |
| —                                    | `Dictionary.isAvailable`、`EcdictDictionary.isAvailable`、`WiktionaryDictionary.isAvailable` | —                                                                                                          | 沒有可用的母語辭典時改走機器翻譯（S21） |

**C2 Strategy：AI 解釋服務**（Form：`strategy.puml`；衝突 2）

| 卡上角色                             | 領域元素                          | 和 Form 不同之處                                                                                           | 卡上沒有、為了需求保留的 |
| ------------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------ |
| `Context`                            | `ExplanationQuery`                | 兼任理由：C1、C2、C3 的衝突點是不同的抽象角色，每張卡各自建立抽象角色，`ExplanationQuery` 只依賴各自的抽象 | —                        |
| `Context.操作`                       | `ExplanationQuery.askAi`          | —                                                                                                          | —                        |
| `Context --> Strategy`               | `ExplanationQuery --> AiService`  | —                                                                                                          | —                        |
| `Strategy`                           | `AiService`                       | —                                                                                                          | —                        |
| `Strategy.strategyInterface`         | `AiService.explain`               | —                                                                                                          | —                        |
| `ConcreteStrategy`                   | `ClaudeAiService`                 | 目前只有一家供應商                                                                                         | —                        |
| `ConcreteStrategy.strategyInterface` | `ClaudeAiService.explain`         | —                                                                                                          | —                        |
| `Strategy <\|.. ConcreteStrategy`    | `AiService <\|.. ClaudeAiService` | —                                                                                                          | —                        |

**C3 Strategy：機器翻譯服務**（Form：`strategy.puml`；衝突 3）

| 卡上角色                             | 領域元素                                                                            | 和 Form 不同之處                                                                  | 卡上沒有、為了需求保留的    |
| ------------------------------------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------- |
| `Context`                            | `ExplanationQuery`、`BilingualSubtitle`                                             | 兼任理由：`ExplanationQuery` 同時是 C1、C2、C3 的 Context，衝突點是不同的抽象角色 | —                           |
| `Context.操作`                       | `ExplanationQuery.lookUp`、`BilingualSubtitle.start`                                | —                                                                                 | —                           |
| `Context --> Strategy`               | `ExplanationQuery --> MachineTranslator`、`BilingualSubtitle --> MachineTranslator` | —                                                                                 | —                           |
| `Strategy`                           | `MachineTranslator`                                                                 | —                                                                                 | —                           |
| `Strategy.strategyInterface`         | `MachineTranslator.translate`                                                       | —                                                                                 | —                           |
| `ConcreteStrategy`                   | `ChromeTranslator`                                                                  | 目前只有一個翻譯服務                                                              | —                           |
| `ConcreteStrategy.strategyInterface` | `ChromeTranslator.translate`                                                        | —                                                                                 | —                           |
| `Strategy <\|.. ConcreteStrategy`    | `MachineTranslator <\|.. ChromeTranslator`                                          | —                                                                                 | —                           |
| —                                    | `MachineTranslator.canTranslate`、`ChromeTranslator.canTranslate`                   | —                                                                                 | 無法翻成母語時要提示（S10） |

**C4 Strategy：日文斷詞工具**（Form：`strategy.puml`；衝突 4）

| 卡上角色                             | 領域元素                                                                                                                   | 和 Form 不同之處     | 卡上沒有、為了需求保留的    |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------------------------- |
| `Context`                            | `SubtitleSentence`、`VocabularyMarker`、`VocabularyBook`                                                                   | —                    | —                           |
| `Context.操作`                       | `SubtitleSentence.splitIntoWords`、`VocabularyMarker.highlight`、`VocabularyBook.add`                                      | —                    | —                           |
| `Context --> Strategy`               | `SubtitleSentence --> JapaneseTokenizer`、`VocabularyMarker --> JapaneseTokenizer`、`VocabularyBook --> JapaneseTokenizer` | —                    | —                           |
| `Strategy`                           | `JapaneseTokenizer`                                                                                                        | —                    | —                           |
| `Strategy.strategyInterface`         | `JapaneseTokenizer.tokenize`                                                                                               | —                    | —                           |
| `ConcreteStrategy`                   | `KuromojiTokenizer`                                                                                                        | 目前只有一個斷詞工具 | —                           |
| `ConcreteStrategy.strategyInterface` | `KuromojiTokenizer.tokenize`                                                                                               | —                    | —                           |
| `Strategy <\|.. ConcreteStrategy`    | `JapaneseTokenizer <\|.. KuromojiTokenizer`                                                                                | —                    | —                           |
| —                                    | `JapaneseTokenizer.readingOf`、`KuromojiTokenizer.readingOf`                                                               | —                    | 單字庫依字面推得讀音（S40） |

### 直接修

| R#  | 問題 | 怎麼修 | 依據 |
| --- | ---- | ------ | ---- |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
| ---------- | ---- | ---------- | ------------------ | ---------- |

### 推論前提

| 前提 | 用在哪裡 |
| ---- | -------- |

## 第 2 輪

- 看的是：v3
- 衝突表：`ood-linguaflow-forces.md` 第 3 輪（衝突 5）
- 產生：存成 v4

### 本輪改了什麼

- C5 Strategy：語音辨識服務 → Shadowing 對 SpeechRecognizer 的依賴照卡改成關聯，startRecording 委派給 speechRecognizer.recognize；SpeechRecognizer 的操作標成抽象；WebSpeechRecognizer 寫出各自的操作
- 兩張卡疊在同一點：無
- 照 Form 而和上一版不同：Ⓑ 的 Shadowing ..> SpeechRecognizer 依賴線照卡改成一般關聯
- 卡上沒有、為了需求保留的：SpeechRecognizer.stop（S146）、SpeechRecognizer.isSupported（S151）、SpeechRecognizer.isReachable（S151）
- 卡上有但沒用到的：無
- 和 OOA 的關係：沒有新增類別，角色都由 Ⓑ 的類別擔任

**C5 Strategy：語音辨識服務**（Form：`strategy.puml`；衝突 5）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Context` | `Shadowing` | — | — |
| `Context.操作` | `Shadowing.startRecording` | — | — |
| `Context --> Strategy` | `Shadowing --> SpeechRecognizer` | — | — |
| `Strategy` | `SpeechRecognizer` | — | — |
| `Strategy.strategyInterface` | `SpeechRecognizer.recognize` | — | — |
| `ConcreteStrategy` | `WebSpeechRecognizer` | 目前只有一套辨識服務 | — |
| `ConcreteStrategy.strategyInterface` | `WebSpeechRecognizer.recognize` | — | — |
| `Strategy <\|.. ConcreteStrategy` | `SpeechRecognizer <\|.. WebSpeechRecognizer` | — | — |
| — | `SpeechRecognizer.stop`、`WebSpeechRecognizer.stop` | — | 停止錄音時要立刻結束收音與辨識（S146） |
| — | `SpeechRecognizer.isSupported`、`WebSpeechRecognizer.isSupported`、`SpeechRecognizer.isReachable`、`WebSpeechRecognizer.isReachable` | — | 不支援當前學習語言或連不上時改成自己核對（S151） |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|
| R59 | `AnswerComparison ..> JapaneseTokenizer` 只畫成依賴，看不出斷詞工具由誰給定；其他使用斷詞工具的 `SubtitleSentence`、`VocabularyMarker`、`VocabularyBook` 都由外部在建立時給定 | 改成 `AnswerComparison --> JapaneseTokenizer`，附註寫明由外部在建立時給定 | 依賴反轉；斷詞工具可抽換（設計需求 S89）、日文依讀音比對（S149、S170） |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| `AnswerComparison` 要不要標成 C4 Strategy 的 Context | S149「日文中讀音相同但寫法不同的詞」、S89 的斷詞工具可抽換 | 不標：這一輪的衝突表只有衝突 5，C4 的抽象 `JapaneseTokenizer` 已經存在，`AnswerComparison` 只是多一個使用的一方，以 R59 改成同樣由外部給定就夠 | `AnswerComparison` 多一個 `«C4 Context»`，類別與線都不變 | Ⓒ 前半 |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 目前的辨識服務是瀏覽器的語音辨識（取自這個 plan 的技術堆疊，需求沒有指名） | C5 的 `ConcreteStrategy` 是 `WebSpeechRecognizer` |

## 第 3 輪

- 看的是：v9
- 衝突表：`ood-linguaflow-forces.md` 第 4 輪（衝突 6–10）
- 產生：存成 v10

### 本輪改了什麼

- C6 Adapter：AI 解釋服務 → 取代 C2 的 Strategy；AiService 是目標、ClaudeAiService 是 Adapter，新增被轉接的 AnthropicClient，explain 委派給它
- C7 Adapter：機器翻譯服務 → 取代 C3 的 Strategy；MachineTranslator 是目標、ChromeTranslator 是 Adapter，新增被轉接的 Translator，translate、canTranslate 委派給它
- C8 Adapter：日文斷詞工具 → 取代 C4 的 Strategy；JapaneseTokenizer 是目標、KuromojiTokenizer 是 Adapter，新增被轉接的 Kuromoji，tokenize、readingOf 委派給它；AnswerComparison 本來就以同一種線使用目標，補標 Client
- C9 Adapter：語音辨識服務 → 取代 C5 的 Strategy；SpeechRecognizer 是目標、WebSpeechRecognizer 是 Adapter，新增被轉接的 SpeechRecognition，recognize、stop 委派給它
- C10 Adapter：麥克風的權限 → 新標；Microphone 是目標、操作標成抽象，BrowserMicrophone 是 Adapter、寫出介面已有的三個操作，新增被轉接的 MediaDevices
- 兩張卡疊在同一點：C6、C7 的 Client 都有 ExplanationQuery，C9、C10 的 Client 都是 Shadowing；衝突點是不同的目標介面，各卡各自建立，Client 只依賴各自的目標
- 照 Form 而和上一版不同：Client 照卡沒有顏色，拿掉 Context 的黃色；第三方依賴照卡是灰色
- 卡上沒有、為了需求保留的：MachineTranslator.canTranslate 與 Translator.availability（S10）、JapaneseTokenizer.readingOf（S40）、SpeechRecognizer.stop 與 SpeechRecognition.stop（S146）、SpeechRecognizer.isSupported、isReachable（S151）、Microphone.hasPermission（S144）、Microphone.isAvailable 與 MediaDevices.enumerateDevices（S151）
- 卡上有但沒用到的：無
- 和 OOA 的關係：五個 Adaptee 都是第三方，需求沒有替它們命名，名稱與操作取自第三方自己的名稱：AnthropicClient（20261125-220826/R-07、R-20 的 anthropic-java）、Translator（20261125-220826/R-10）、Kuromoji（20261125-220826/R-12、R-21；取函式庫名）、SpeechRecognition 與 MediaDevices（20261221-205519/R-01）；AiService 等目標與 Adapter 都沿用 Ⓑ 的類別
- 標籤：類別的角色與附註改用 C6–C9；關係線依命名與追溯判準 Rule 3 保留 C2–C5，後面加上 C6–C9；C1 沒有模式可以承接，不是這一輪的套用，已先以流程紀錄的 R71 直接修移除並存成 v9

**C6 Adapter：AI 解釋服務**（Form：`adapter.puml`；衝突 6）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Client` | `ExplanationQuery` | 卡上是 actor，這裡由既有的類別擔任；兼任理由：它同時是 C7 的 Client，兩個衝突點是不同的目標介面，它只依賴各自的目標 | — |
| `Client --> 目標` | `ExplanationQuery --> AiService` | — | — |
| `目標` | `AiService` | — | — |
| `目標.請求某項能力` | `AiService.explain` | — | — |
| `目標 <\|.. Adapter` | `AiService <\|.. ClaudeAiService` | — | — |
| `Adapter` | `ClaudeAiService` | — | — |
| `Adapter.請求某項能力` | `ClaudeAiService.explain` | — | — |
| `Adapter --> "1" Adaptee` | `ClaudeAiService --> "1" AnthropicClient` | — | — |
| `Adaptee` | `AnthropicClient` | 新增 | — |
| `Adaptee.目標能力` | `AnthropicClient.messages` | 第三方的入口是 `messages()`，送出一則訊息在它傳回的物件上，見設計決定 | — |
| — | `ExplanationQuery.askAi` | — | 委派給 `aiService.explain`（S20） |

**C7 Adapter：機器翻譯服務**（Form：`adapter.puml`；衝突 7）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Client` | `ExplanationQuery`、`BilingualSubtitle` | 卡上是 actor，這裡由既有的類別擔任；兼任理由：`ExplanationQuery` 同時是 C6 的 Client，兩個衝突點是不同的目標介面 | — |
| `Client --> 目標` | `ExplanationQuery --> MachineTranslator`、`BilingualSubtitle --> MachineTranslator` | — | — |
| `目標` | `MachineTranslator` | — | — |
| `目標.請求某項能力` | `MachineTranslator.translate` | — | — |
| `目標 <\|.. Adapter` | `MachineTranslator <\|.. ChromeTranslator` | — | — |
| `Adapter` | `ChromeTranslator` | — | — |
| `Adapter.請求某項能力` | `ChromeTranslator.translate` | — | — |
| `Adapter --> "1" Adaptee` | `ChromeTranslator --> "1" Translator` | 多重性照卡寫 1；實際上每一組來源語言與目標語言各用一個，寫在 `Translator` 的附註 | — |
| `Adaptee` | `Translator` | 新增 | — |
| `Adaptee.目標能力` | `Translator.translate` | — | — |
| — | `ExplanationQuery.lookUp`、`BilingualSubtitle.start` | — | 委派給 `machineTranslator.translate`（S5、S21） |
| — | `MachineTranslator.canTranslate`、`ChromeTranslator.canTranslate`、`Translator.availability` | — | 無法翻成母語時要提示（S10） |

**C8 Adapter：日文斷詞工具**（Form：`adapter.puml`；衝突 8）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Client` | `SubtitleSentence`、`VocabularyBook`、`AnswerComparison` | 卡上是 actor，這裡由既有的類別擔任；`AnswerComparison` 是這一輪補標的 | — |
| `Client --> 目標` | `SubtitleSentence --> JapaneseTokenizer`、`VocabularyBook --> JapaneseTokenizer`、`AnswerComparison --> JapaneseTokenizer` | — | — |
| `目標` | `JapaneseTokenizer` | — | — |
| `目標.請求某項能力` | `JapaneseTokenizer.tokenize` | — | — |
| `目標 <\|.. Adapter` | `JapaneseTokenizer <\|.. KuromojiTokenizer` | — | — |
| `Adapter` | `KuromojiTokenizer` | — | — |
| `Adapter.請求某項能力` | `KuromojiTokenizer.tokenize` | — | — |
| `Adapter --> "1" Adaptee` | `KuromojiTokenizer --> "1" Kuromoji` | — | — |
| `Adaptee` | `Kuromoji` | 新增 | — |
| `Adaptee.目標能力` | `Kuromoji.tokenize` | — | — |
| — | `SubtitleSentence.splitIntoWords`、`VocabularyBook.add` | — | 委派給 `JapaneseTokenizer` 的 `tokenize`、`readingOf`（S19、S40） |
| — | `JapaneseTokenizer.readingOf`、`KuromojiTokenizer.readingOf` | — | 單字庫依字面推得讀音（S40），比對時判斷讀音相同（S149）；委派給同一個 `Kuromoji.tokenize` |

**C9 Adapter：語音辨識服務**（Form：`adapter.puml`；衝突 9）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Client` | `Shadowing` | 卡上是 actor，這裡由既有的類別擔任；兼任理由：它同時是 C10 的 Client，兩個衝突點是不同的目標介面 | — |
| `Client --> 目標` | `Shadowing --> SpeechRecognizer` | — | — |
| `目標` | `SpeechRecognizer` | — | — |
| `目標.請求某項能力` | `SpeechRecognizer.recognize` | — | — |
| `目標 <\|.. Adapter` | `SpeechRecognizer <\|.. WebSpeechRecognizer` | — | — |
| `Adapter` | `WebSpeechRecognizer` | — | — |
| `Adapter.請求某項能力` | `WebSpeechRecognizer.recognize` | — | — |
| `Adapter --> "1" Adaptee` | `WebSpeechRecognizer --> "1" SpeechRecognition` | — | — |
| `Adaptee` | `SpeechRecognition` | 新增 | — |
| `Adaptee.目標能力` | `SpeechRecognition.start` | — | — |
| — | `Shadowing.startRecording` | — | 委派給 `speechRecognizer.recognize`（S148） |
| — | `SpeechRecognizer.stop`、`WebSpeechRecognizer.stop`、`SpeechRecognition.stop` | — | 停止錄音時要立刻結束收音與辨識（S146） |
| — | `SpeechRecognizer.isSupported`、`WebSpeechRecognizer.isSupported`、`SpeechRecognizer.isReachable`、`WebSpeechRecognizer.isReachable` | — | 不支援當前學習語言或連不上時改成自己核對（S151） |

**C10 Adapter：麥克風的權限**（Form：`adapter.puml`；衝突 10）

| 卡上角色 | 領域元素 | 和 Form 不同之處 | 卡上沒有、為了需求保留的 |
|---|---|---|---|
| `Client` | `Shadowing` | 卡上是 actor，這裡由既有的類別擔任；兼任理由：它同時是 C9 的 Client，兩個衝突點是不同的目標介面 | — |
| `Client --> 目標` | `Shadowing ..> Microphone` | 卡上是關聯，主圖維持 Ⓑ 的依賴線：這次只改標籤、顏色與附註，既有的線不改，見設計決定 | — |
| `目標` | `Microphone` | — | — |
| `目標.請求某項能力` | `Microphone.requestPermission` | — | — |
| `目標 <\|.. Adapter` | `Microphone <\|.. BrowserMicrophone` | — | — |
| `Adapter` | `BrowserMicrophone` | — | — |
| `Adapter.請求某項能力` | `BrowserMicrophone.requestPermission` | — | — |
| `Adapter --> "1" Adaptee` | `BrowserMicrophone --> "1" MediaDevices` | — | — |
| `Adaptee` | `MediaDevices` | 新增 | — |
| `Adaptee.目標能力` | `MediaDevices.getUserMedia` | — | — |
| — | `Microphone.hasPermission`、`BrowserMicrophone.hasPermission` | — | 錄音前要知道有沒有權限（S144）；瀏覽器另有查詢權限的介面，見設計決定 |
| — | `Microphone.isAvailable`、`BrowserMicrophone.isAvailable`、`MediaDevices.enumerateDevices` | — | 沒有麥克風時改成自己核對（S151） |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| kuromoji 的 Adaptee 叫什麼 | 無 | 叫 `Kuromoji`，不用它真正的類別名 `Tokenizer`：主圖的 `SubtitleSentence.splitIntoWords`、`VocabularyBook` 的附註都以 `tokenizer` 稱呼 `JapaneseTokenizer`，加一個 `Tokenizer` 會讀成業務規則直接用第三方；函式庫名也是它自己的名稱，附註寫出它是 kuromoji 的 Tokenizer | 改名 `Tokenizer`，並把這兩處附註的 `tokenizer` 改寫成 `japaneseTokenizer` | Ⓒ 後半 |
| `AnthropicClient` 要列哪個操作 | S20、S87 | 列 `messages`：研究寫的是呼叫 Claude API 的 Messages（20261125-220826/R-07），`AnthropicClient` 上取得它的操作就是 `messages()`；程式為了備援模型走 `beta().messages()`，是同一種能力 | 另畫 SDK 的 `MessageService` 與它的 `create`，多一個第三方類別與一條線 | Ⓒ 後半 |
| `WebSpeechRecognizer` 也用到瀏覽器的麥克風，要不要連到 `MediaDevices` | S144、S148 | 不另畫第二個麥克風，也不加線：`MediaDevices` 是唯一代表瀏覽器麥克風的類別，C9 的卡只有一個 Adaptee，收音的音軌寫在 `WebSpeechRecognizer` 與 `MediaDevices` 的附註，模組圖以標 [Ⓓ] 的灰線畫出這個依賴 | 加一條 `WebSpeechRecognizer --> MediaDevices`，語音辨識插件會依賴麥克風模組 | Ⓒ 後半 |
| `BrowserMicrophone.hasPermission` 用的權限查詢要不要另畫一個 Adaptee | S144 | 不畫：它和 `MediaDevices` 都是瀏覽器的麥克風權限，C10 的卡只有一個 Adaptee，研究也只寫了 `getUserMedia`；附註只寫轉接的內容 | 新增灰色的 `Permissions` 與 `BrowserMicrophone --> "1" Permissions` | Ⓒ 後半 |
| `Shadowing ..> Microphone` 要不要照卡改成關聯 | S144 | 不改：這次限定既有的線不變，只補標 C10；`Shadowing` 認得的已經是目標介面，Adapter 能不能抽換不受影響 | 改成 `Shadowing --> Microphone`，並在 `Shadowing` 的附註寫麥克風由外部在建立時給定 | Ⓒ 後半 |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 瀏覽器內建的翻譯、語音辨識與麥克風由瀏覽器廠商提供，我們不能修改，執行時才呼叫，算第三方 | C7、C9、C10 的 `Adaptee` |
| 目標介面一改，呼叫它的業務規則就要跟著改，所以設計需求的「不能修改業務規則」涵蓋目標介面 | C6–C9 的透明度 |
| 插件與網站各有一個 `ChromeTranslator`，插件與後端各用一種 kuromoji 套件；主圖仍各畫一個，因為給的和要的不合之處相同 | C7、C8 的 `Adapter`、`Adaptee` |
