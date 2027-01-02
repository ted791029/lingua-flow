@module:發音
Feature: 選擇語音

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    # 預設值：所有「記憶中」的項目都還沒複習過
    Given 系統處於 "已有單字"

  Rule: 沒有選過語音時，選擇的語音必須是自動

    Example: 還沒有為英文選過語音時查看設定
      When 查看設定
      Then 設定中 "英文" 的語音為 "自動"

  Rule: 選擇的語音必須保存

    Example: 為英文選擇語音 Hazel
      When 為 "英文" 選擇語音 "Hazel"
      Then 設定中 "英文" 的語音為 "Hazel"

  Rule: 每種學習語言必須各自保存選擇的語音

    Example: 英文已選 Hazel 時為日文選擇 Ayumi
      Given 為 "英文" 選擇語音 "Hazel"
      When 為 "日文" 選擇語音 "Ayumi"
      Then 設定中 "英文" 的語音為 "Hazel"
      And 設定中 "日文" 的語音為 "Ayumi"

  Rule: 選擇的語音必須能改回自動

    Example: 英文已選 Hazel 時把語音改回自動
      Given 為 "英文" 選擇語音 "Hazel"
      When 為 "英文" 把語音改回自動
      Then 設定中 "英文" 的語音為 "自動"

  Rule: 不正確的語音不能保存

    Example: 英文已選 Hazel 時選擇沒有名稱的語音
      Given 為 "英文" 選擇語音 "Hazel"
      When 為 "英文" 選擇沒有名稱的語音
      Then 系統拒絕這次操作，因為 "語音不正確"
