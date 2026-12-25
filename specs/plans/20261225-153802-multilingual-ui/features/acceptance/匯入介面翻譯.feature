Feature: 匯入介面翻譯

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 匯入一種語言的翻譯後，網站與插件必須不用更新產品就能以那個語言顯示

    # 涵蓋：US3、FR-013、FR-014
    Example: AC-06 母語是法文時匯入完整的法文翻譯檔，重新整理網站與影片頁
      When 在網站把母語改為 "法文"
      Then 側邊選單依序顯示 "Home、Vocabulary、Settings"
      When 匯入 "法文" 的介面翻譯檔
      Then 介面翻譯匯入成功
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulaire、Paramètres"
      When 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字                                 |
        | 標題         | Paramètres de LinguaFlow             |
        | 顯示字幕翻譯 | Afficher la traduction des sous-titres |
        | 快速切換     | Navigation rapide                    |

  Rule: 翻譯檔缺少的文字必須以英文顯示並列出，再次匯入必須整份取代

    # 涵蓋：US3、FR-004、FR-015、FR-017
    Example: AC-07 母語是法文時匯入缺少「單字庫」的法文翻譯檔，再匯入完整的法文翻譯檔
      Given 在網站把母語改為 "法文"
      When 匯入缺少選單文字 "單字庫" 的 "法文" 介面翻譯檔
      Then 介面翻譯匯入成功，並列出缺少選單文字 "單字庫"
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulary、Paramètres"
      When 匯入 "法文" 的介面翻譯檔
      Then 介面翻譯匯入成功
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulaire、Paramètres"

  Rule: 翻譯檔不正確時必須整份不匯入並說明位置，原本的介面不能改變

    # 涵蓋：US3、FR-016、NFR-002
    Example: AC-08 母語是日文時依序匯入格式錯誤的日文翻譯檔，與少了語言名稱位置的日文翻譯檔
      Given 在網站把母語改為 "日文"
      When 匯入格式錯誤的 "日文" 介面翻譯檔
      Then 介面翻譯匯入失敗，並說明格式錯誤的位置
      When 重新整理網站
      Then 側邊選單依序顯示 "ホーム、単語帳、設定"
      # 預設值：「母語已改為○○」這一段的○○是會變動的語言名稱，翻譯檔中的這一段沒有寫出它的位置
      When 匯入 "母語已改為○○" 少了語言名稱位置的 "日文" 介面翻譯檔
      Then 介面翻譯匯入失敗，並指出是 "母語已改為○○" 這一段
      When 重新整理網站
      Then 側邊選單依序顯示 "ホーム、単語帳、設定"
