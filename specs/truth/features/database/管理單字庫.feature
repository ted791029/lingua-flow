@module:單字庫
Feature: 管理單字庫

  Background:
    # 預設值：英文單字庫項目 apple 為記憶中，沒有翻譯，有兩句例句「I ate an apple.」與「An apple a day keeps the doctor away.」
    Given 系統處於 "已有一筆附例句的單字"

  Rule: 刪除單字庫項目時，它的例句必須一併刪除

    Example: 直接刪除有兩句例句的英文單字 apple
      When 直接刪除單字庫項目 "apple"
      Then 單字庫項目 "apple" 的例句已一併刪除

  Rule: 刪除單字庫項目時，它的複習進度必須一併刪除

    Example: 直接刪除已複習過的英文單字 apple
      Given 已寫入單字庫項目 "apple" 的複習進度
      When 直接刪除單字庫項目 "apple"
      Then 單字庫項目 "apple" 的複習進度已一併刪除
