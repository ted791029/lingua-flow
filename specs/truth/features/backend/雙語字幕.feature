@module:字幕
Feature: 雙語字幕

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，插件開關與插件設定的「顯示字幕翻譯」都從未操作過
    # 預設值：影片 "Morning Talk" 有英文與日文字幕，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，日文為 "映画を見に行きました。"
    Given 系統處於 "設定完成"

  Rule: 插件取得的母語必須是網站上最新設定的母語

    Example: 在網站把母語改為韓文後插件重新取得設定
      Given 在網站把母語改為 "韓文"
      When 插件重新取得設定與單字庫
      Then 插件取得的母語為 "韓文"
