# LinguaFlow 的 Ⓒ 後半對照表

第 1 輪承接自 plan 20261125-220826-youtube-language-learning，內容照原文，節裡的版號指的是那個 plan 自己的快照；這次的套用是第 2 輪。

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
