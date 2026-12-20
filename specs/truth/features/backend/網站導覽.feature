@module:網站導覽
Feature: 網站導覽

  Rule: 網站取得的設定必須有目前的當前學習語言

    Example: 當前學習語言是英文時查看設定
      # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
      # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
      # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
      Given 系統處於 "已有單字"
      When 查看設定
      Then 設定的當前學習語言為 "英文"

    Example: 尚未選擇學習語言時查看設定
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      When 查看設定
      Then 設定的當前學習語言尚未選擇

    Example: 尚未選擇學習語言時選擇英文後查看設定
      # 預設值：母語是繁體中文，尚未選擇學習語言，單字庫與學習紀錄都是空的，插件開關已打開
      # 預設值：正在播放影片 "Morning Talk"，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
      Given 系統處於 "尚未選擇學習語言"
      And 在網站選擇當前學習語言 "英文"
      When 查看設定
      Then 設定的當前學習語言為 "英文"
