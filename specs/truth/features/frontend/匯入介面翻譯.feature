@module:介面語言
Feature: 匯入介面翻譯

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關已打開
    # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 匯入介面翻譯後，重新整理的網站必須以那個語言顯示

    Example: 母語是法文時匯入完整的法文翻譯檔，再重新整理網站
      Given 在網站把母語改為 "法文"
      And 匯入 "法文" 的介面翻譯檔
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulaire、Révision、Paramètres"

  Rule: 匯入介面翻譯後，重新整理的影片頁必須以那個語言顯示插件

    Example: 母語是法文時匯入完整的法文翻譯檔，再重新整理影片頁
      Given 在網站把母語改為 "法文"
      And 匯入 "法文" 的介面翻譯檔
      And 重新整理網站
      When 重新整理影片頁
      And 開啟插件的設定
      Then 插件設定顯示下列文字：
        | 項目         | 文字                                   |
        | 標題         | Paramètres de LinguaFlow               |
        | 顯示字幕翻譯 | Afficher la traduction des sous-titres |
        | 快速切換     | Navigation rapide                      |

  Rule: 匯入的翻譯缺少的文字，網站必須以英文顯示

    Example: 母語是法文時匯入缺少「單字庫」的法文翻譯檔，再重新整理網站
      Given 在網站把母語改為 "法文"
      And 匯入缺少選單文字 "單字庫" 的 "法文" 介面翻譯檔
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulary、Révision、Paramètres"

  Rule: 再次匯入同一種語言時，必須以新的翻譯整份取代原本的翻譯

    Example: 匯入過缺少「單字庫」的法文翻譯檔後匯入完整的法文翻譯檔，再重新整理網站
      Given 在網站把母語改為 "法文"
      And 匯入缺少選單文字 "單字庫" 的 "法文" 介面翻譯檔
      And 重新整理網站
      And 匯入 "法文" 的介面翻譯檔
      When 重新整理網站
      Then 側邊選單依序顯示 "Accueil、Vocabulaire、Révision、Paramètres"

  Rule: 匯入失敗後，原本的介面文字不能改變

    Example: 母語是日文時匯入格式錯誤的日文翻譯檔，再重新整理網站
      Given 在網站把母語改為 "日文"
      And 匯入格式錯誤的 "日文" 介面翻譯檔
      When 重新整理網站
      Then 側邊選單依序顯示 "ホーム、単語帳、復習、設定"

    Example: 母語是日文時匯入少了語言名稱位置的日文翻譯檔，再重新整理網站
      Given 在網站把母語改為 "日文"
      And 匯入格式錯誤的 "日文" 介面翻譯檔
      And 重新整理網站
      # 預設值：「母語已改為○○」這一段的○○是會變動的語言名稱，翻譯檔中的這一段沒有寫出它的位置
      And 匯入 "母語已改為○○" 少了語言名稱位置的 "日文" 介面翻譯檔
      When 重新整理網站
      Then 側邊選單依序顯示 "ホーム、単語帳、復習、設定"
