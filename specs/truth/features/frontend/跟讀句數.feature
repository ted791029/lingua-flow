@module:跟讀句數
Feature: 跟讀句數

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，沒有跟讀過，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 跟讀句數必須只計入念出聲並對過答案的句子

    Example: 看影片 10 分鐘後跟讀三句，前兩句念出聲、第三句沒有出聲，都對過答案，中間停下 5 分鐘
      When 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      # 預設值：第一、二句有錄到聲音而且對過答案，各算 1 句；第三句沒有出聲，不算，所以是 1＋1＝2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"

  Rule: 總跟讀句數必須加總當前學習語言的所有跟讀紀錄

    Example: 看影片 10 分鐘後跟讀三句，前兩句念出聲、第三句沒有出聲，都對過答案，中間停下 5 分鐘
      When 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      # 預設值：總跟讀句數是目前學習語言所有日期的加總；之前沒有跟讀過，所以只有今天的 2 句
      Then 首頁的總跟讀句數為 "2 句"

  Rule: 跟讀停下的時間不能計入學習時間

    Example: 看影片 10 分鐘後跟讀三句，前兩句念出聲、第三句沒有出聲，都對過答案，中間停下 5 分鐘
      When 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      # 預設值：學習時間只算影片播放的時間：先播放 10 分鐘，再加上跟讀的三句各約 4 秒，共約 10 分 12 秒，四捨五入為 10 分鐘；停下來的 5 分鐘不算
      Then 首頁的 "每天" 顯示今天的學習時間 "10 分鐘"
      And 首頁的總學習時數為 "10 分鐘"

  Rule: 跟讀句數必須是查看的期間內的總和

    Example: 今天跟讀三句並計入兩句後，把統計期間切換為每週
      Given 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      When 把統計期間切換為 "每週"
      # 預設值：第一、二句有錄到聲音而且對過答案，各算 1 句；第三句沒有出聲，不算，所以是 1＋1＝2 句
      Then 首頁的 "每週" 顯示本週的跟讀句數 "2 句"

    Example: 在每週查看前一週
      Given 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      And 把統計期間切換為 "每週"
      When 查看前一個期間
      # 預設值：上週沒有跟讀過，所以是 0 句；總跟讀句數不隨查看的期間改變，仍是 2 句
      Then 首頁的跟讀句數為 "0 句"

  Rule: 總跟讀句數不能隨查看的期間改變

    Example: 在每週查看前一週
      Given 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      And 把統計期間切換為 "每週"
      When 查看前一個期間
      # 預設值：上週沒有跟讀過，今天計入 2 句；總跟讀句數不隨查看的期間改變，仍是 2 句
      Then 首頁的總跟讀句數為 "2 句"

  Rule: 跟讀句數與總跟讀句數必須只計入當前學習語言

    Example: 今天跟讀英文後把當前學習語言切換為日文
      Given 影片播放 10 分鐘
      And 影片播放到句子 "I ate an apple this morning."
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 等待 5 分鐘
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Let's call it a day."
      And 依序按下跟讀的按鈕 "開始錄音、停止錄音、對答案"
      And 關閉跟讀
      And 打開網站
      And 把統計期間切換為 "每週"
      And 查看前一個期間
      When 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "首頁"
      # 預設值：各學習語言分開計算，日文還沒有跟讀過
      Then 首頁的 "每天" 顯示今天的跟讀句數 "0 句"
      And 首頁的總跟讀句數為 "0 句"

  Rule: 離開之前的同一句，包括合併的句子，只能計入一次跟讀句數

    Example: 第一句練習兩次並都對答案，第二、三句合併後一起對答案
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、重播"
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "I ate an apple this morning"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Let's call it a day."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great let's call it a day"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 打開網站
      # 預設值：第一句練了兩次，只算 1 句；第二、三句合併後一起對答案，也只算 1 句，所以是 1＋1＝2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"

  Rule: 合併的句子計入後，拖到合併範圍內的另一句不算離開，再對答案也不能重複計入

    Example: 合併第一、二句念出聲並對答案後，拖到第二句再念一次並對答案
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "合併下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning apple pie is great"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 把進度條拖到句子 "Apple pie is great." 的開頭
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 打開網站
      # 預設值：拖到的句子在合併範圍內，仍是同一句，只算 1 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "1 句"

  Rule: LinguaFlow 服務無法連線時的跟讀句數，必須在恢復後補記

    Example: LinguaFlow 服務無法連線時跟讀兩句，恢復連線後打開網站
      Given LinguaFlow 服務無法連線
      When 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 關閉跟讀
      And LinguaFlow 服務恢復連線
      And 等待 1 分鐘
      And 打開網站
      # 預設值：連不上服務時跟讀的兩句先存在插件，恢復連線後補記，所以是 2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"

  Rule: 補記過的跟讀句數不能重複計入

    Example: 跟讀句數補記後重新開啟瀏覽器再打開網站
      Given LinguaFlow 服務無法連線
      And 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 依序按下跟讀的按鈕 "停止錄音、對答案、下一句"
      And 影片播完句子 "Apple pie is great."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "Apple pie is great"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 關閉跟讀
      And LinguaFlow 服務恢復連線
      And 等待 1 分鐘
      And 打開網站
      When 重新開啟瀏覽器
      And 打開網站
      # 預設值：已經補記過的不會再算一次，所以仍是 2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"

  Rule: 辨識服務中斷前已聽到聲音的句子，對答案後仍必須計入跟讀句數

    Example: 念到 I ate an apple 時語音辨識服務連線中斷，再對答案
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple"
      And 語音辨識服務連線中斷
      When 按下跟讀的按鈕 "對答案"
      And 打開網站
      # 預設值：中斷前已聽到 "I ate an apple"，對過答案後算 1 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "1 句"
