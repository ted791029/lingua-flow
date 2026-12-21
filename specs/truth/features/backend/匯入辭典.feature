@module:服務
Feature: 匯入辭典

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 辭典尚未匯入時，查詢辭典必須回覆沒有可用的辭典

    Example: 辭典尚未匯入時在英文句子點選單字 apple
      Given 辭典尚未匯入
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典回覆沒有可用的辭典

  Rule: 執行辭典匯入指令後，必須可以查到辭典解釋

    Example: 辭典尚未匯入時執行辭典匯入指令後在英文句子點選單字 apple
      Given 辭典尚未匯入
      And 執行辭典匯入指令
      # 預設值：匯入的英文辭典中 "apple" 的第一個意思是「蘋果」
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典解釋為 "蘋果"

  Rule: 辭典匯入前加入的單字，匯入後在網站必須查得到辭典解釋

    Example: 辭典尚未匯入時以記憶中加入 apple，執行辭典匯入指令後在單字庫查看 apple 的解釋
      Given 辭典尚未匯入
      # 預設值：加入時沒有可用的辭典，單字庫的 "apple" 沒有翻譯，也沒有記下原形
      And 以 "記憶中" 加入 "英文" 單字 "apple"，例句 "I ate an apple this morning."
      And 執行辭典匯入指令
      # 預設值：匯入的英文辭典中 "apple" 的第一個意思是「蘋果」
      When 在單字庫查看 "apple" 的解釋
      Then 辭典解釋為 "蘋果"

  Rule: 再次匯入辭典時，必須以新的內容整批取代原本的辭典

    Example: 已匯入辭典後以更新過 apple 解釋的辭典檔再次匯入，在英文句子點選單字 apple
      # 預設值：原本的英文辭典中 "apple" 的第一個意思是「蘋果」，更新過的辭典檔中是「蘋果樹的果實」
      Given 執行辭典匯入指令
      And 以更新過的辭典檔執行辭典匯入指令
      When 在句子 "I ate an apple this morning." 點選 "英文" 單字 "apple"
      Then 辭典解釋為 "蘋果樹的果實"

    Example: 以沒有收錄 home 的更新過的辭典檔再次匯入後，在英文句子點選單字 home
      # 預設值：原本的英文辭典收錄 "home"，第一個意思是「家」；更新過的辭典檔沒有收錄 "home"
      Given 以更新過的辭典檔執行辭典匯入指令
      # 預設值：影片 "Morning Talk" 的英文字幕另有一句 "So long story short, we stayed home."
      When 在句子 "So long story short, we stayed home." 點選 "英文" 單字 "home"
      Then 辭典回覆沒有收錄
