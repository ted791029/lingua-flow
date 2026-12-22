Feature: 跟讀句數

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，單字庫與學習紀錄都是空的，沒有跟讀過，插件開關已打開，電腦有可用的麥克風，跟讀為關閉，插件設定的「顯示字幕翻譯」是預設的開啟，還沒有回答過瀏覽器的麥克風權限要求
    # 預設值：正在播放影片 "Morning Talk"，影片是英文原音，YouTube 字幕已打開並選擇英文；英文依序為 "I ate an apple this morning."、"Apple pie is great."、"Let's call it a day."，另有日文 "映画を見に行きました。"
    Given 系統處於 "觀看英文影片"

  Rule: 念出聲並對過答案的句子必須計入該期間與累計的跟讀句數，停下的時間不能計入學習時間

    # 涵蓋：US4、FR-028、FR-030、FR-032、FR-037
    Example: AC-09 看影片 10 分鐘後，前兩句錄音念出聲並對答案、第三句錄音時沒有出聲並對答案，在首頁切換為每週、查看前一週，再把學習語言換成日文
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
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
      And 影片播完句子 "Let's call it a day."
      And 按下跟讀的按鈕 "開始錄音"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 關閉跟讀
      And 打開網站
      # 預設值：第一、二句有錄到聲音而且對過答案，各算 1 句；第三句沒有出聲，不算，所以是 1＋1＝2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"
      # 預設值：總跟讀句數是目前學習語言所有日期的加總；之前沒有跟讀過，所以只有今天的 2 句
      And 首頁的總跟讀句數為 "2 句"
      # 預設值：學習時間只算影片播放的時間：先播放 10 分鐘，再加上跟讀的三句各約 4 秒，共約 10 分 12 秒，四捨五入為 10 分鐘；停下來的 5 分鐘不算
      And 首頁的 "每天" 顯示今天的學習時間 "10 分鐘"
      And 首頁的總學習時數為 "10 分鐘"
      When 把統計期間切換為 "每週"
      Then 首頁的 "每週" 顯示本週的跟讀句數 "2 句"
      When 查看前一個期間
      # 預設值：上週沒有跟讀過，所以是 0 句；總跟讀句數不隨查看的期間改變，仍是 2 句
      Then 首頁的跟讀句數為 "0 句"
      And 首頁的總跟讀句數為 "2 句"
      When 在網站選擇當前學習語言 "日文"
      And 點選側邊選單的 "首頁"
      # 預設值：各學習語言分開計算，日文還沒有跟讀過
      Then 首頁的 "每天" 顯示今天的跟讀句數 "0 句"
      And 首頁的總跟讀句數為 "0 句"

  Rule: 同一句在離開之前重複練習，或合併的句子一起對答案，都只能算 1 句

    # 涵蓋：US4、FR-028、FR-029
    Example: AC-10 第一句念出聲並對答案後重播再練一次，到第二句時合併第三句一起念並對答案
      Given 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      When 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "重播"
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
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

  Rule: LinguaFlow 服務無法連線時的跟讀句數必須在恢復後補記，而且只能計入一次

    # 涵蓋：US4、FR-031
    Example: AC-11 LinguaFlow 服務無法連線時跟讀兩句，恢復連線後打開網站，再重新開啟瀏覽器
      Given LinguaFlow 服務無法連線
      When 打開跟讀
      And 影片播完句子 "I ate an apple this morning."
      And 按下跟讀的按鈕 "開始錄音"
      And 在瀏覽器允許使用麥克風
      And 念出 "I ate an apple this morning"
      And 按下跟讀的按鈕 "停止錄音"
      And 按下跟讀的按鈕 "對答案"
      And 按下跟讀的按鈕 "下一句"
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
      When 重新開啟瀏覽器
      And 打開網站
      # 預設值：已經補記過的不會再算一次，所以仍是 2 句
      Then 首頁的 "每天" 顯示今天的跟讀句數 "2 句"

  Rule: 合併的句子計入後，拖到合併範圍內的另一句不算離開，再對答案也不能重複計入

    # 開發發現：domain-design；`specs/plans/20261221-205519-shadowing-mode/domain/ooa-linguaflow.md` 的 Q4（S157）以預設讀法回答，使用者確認照預設；`specs/plans/20261221-205519-shadowing-mode/spec.md` 的 FR-029 寫拖動進度條到其他句子後重新計算，沒有寫拖到合併範圍內的另一句算不算離開；使用者改為拖動後再錄音念一次才對答案
    @開發發現
    Example: AC-18 合併第一、二句念出聲並對答案後，把進度條拖到第二句的開頭，再念一次並對答案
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
