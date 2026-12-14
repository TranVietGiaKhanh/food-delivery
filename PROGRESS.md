# 進捗報告 / Báo cáo tiến độ — MVP Phase 2

更新日 / Ngày cập nhật: 2026/12/14

表2（進捗管理表）の「進捗状況」「問題点・原因・対策」「メモ」欄にそのまま貼り付けられる内容です。
Nội dung để dán vào các cột 進捗状況 / 問題点・原因・対策 / メモ của Bảng 2.

進捗状況の基準 / Mức tiến độ: 0 未着手 / 20 ほぼ未着手 / 40 半分 / 60 ほぼ終了 / 80 開発終了 / 100 最終確認OK

## 表2：進捗管理表（更新）

| No | 機能 / Chức năng | 進捗状況 | 問題点・原因・対策 | メモ |
|----|------------------|:-------:|--------------------|------|
| 1 | 共通 / Chung | 100 | 【解決済み】言語を切り替えても、アプリを開き直すと日本語に戻る → 原因：選択を保存していなかった → 対策：ブラウザ（localStorage）に保存。<br>【Đã xử lý】Đổi ngôn ngữ xong mở lại app bị về tiếng Nhật → Nguyên nhân: chưa lưu lựa chọn → Cách xử lý: lưu vào bộ nhớ trình duyệt (localStorage).<br>【解決済み・12/14】ブラウザが保存を禁止している環境（プライベートモード・埋め込み表示）で画面が真っ白になる → 原因：localStorage にアクセスした時点でエラーが出ていた → 対策：アクセスを安全な関数にまとめ、保存できない場合はメモリだけで動かし、「データは保存されない」と表示。12/14 対応済み。<br>【Đã xử lý・14/12】Trình duyệt chặn lưu dữ liệu (chế độ riêng tư, khung nhúng) thì màn hình trắng → Nguyên nhân: lỗi ngay khi truy cập localStorage → Cách xử lý: gom việc truy cập vào hàm an toàn; không lưu được thì vẫn chạy và báo "dữ liệu không được lưu". Xong 14/12. | タブ3つ・JA/VI切替・幅480px。<br>3 tab, nút JA/VI, rộng tối đa 480px. |
| 2 | 店舗評価表示 / Hiển thị đánh giá | 100 | - | 衛生スコアの高い順に並ぶことをテストで確認。<br>Đã có kiểm thử xếp theo điểm vệ sinh. |
| 3 | 店舗評価表示 / Hiển thị đánh giá | 100 | 【解決済み】スマホで撮った写真が重く、評価の送信に失敗する → 原因：元画像をそのまま保存していた → 対策：保存前に縮小・圧縮（長辺最大1024px、JPEG、目標150KB以下）。11.9MBの写真が59KBになり、送信できることを確認。<br>【Đã xử lý】Ảnh chụp từ điện thoại quá nặng nên gửi đánh giá bị lỗi → Nguyên nhân: lưu nguyên ảnh gốc → Cách xử lý: thu nhỏ và nén trước khi lưu (cạnh dài tối đa 1024px, JPEG, mục tiêu ≤150KB). Ảnh 11,9MB còn 59KB, gửi thành công. | 1注文につき評価は1回のみ。<br>Mỗi đơn chỉ đánh giá 1 lần. |
| 4 | 食材記録 / Nguyên liệu | 100 | - | 入荷時刻の早い順に表示。<br>Xếp theo giờ nhận hàng. |
| 5 | 厨房ライブカメラ / Camera bếp | 100 | - | 実際の映像はまだなく、厨房の様子を模擬表示。<br>Chưa có luồng video thật, đang dùng cảnh bếp mô phỏng. |
| 6 | 事前注文 / Đặt trước | 100 | 【解決済み・12/14】別の店舗の商品を追加するときの確認ダイアログが、埋め込み表示では出ない → 原因：ブラウザ標準の confirm() が禁止されている → 対策：画面内の確認ダイアログに置き換え（カート入替・食事券購入・データリセット）。12/14 対応済み。<br>【Đã xử lý・14/12】Hộp xác nhận khi thêm món của quầy khác không hiện khi app chạy trong khung nhúng → Nguyên nhân: confirm() của trình duyệt bị chặn → Cách xử lý: thay bằng hộp xác nhận trong trang (đổi giỏ, mua vé, đặt lại dữ liệu). Xong 14/12. | カートは1店舗分のみ。<br>Giỏ hàng chỉ chứa món của 1 quầy. |
| 7 | 事前注文 / Đặt trước | 100 | - | 受け取り時間は15分ごと、調理時間を考慮。<br>Khung giờ 15 phút, tính cả thời gian chuẩn bị. |
| 8 | 事前注文 / Đặt trước | 100 | - | デモ：0〜5秒 受付、5〜12秒 調理中、12秒〜 受け取り可能。<br>Demo: 0–5 giây đã nhận đơn, 5–12 giây đang nấu, từ 12 giây sẵn sàng. |
| 9 | 定期食事券 / Vé ăn | 100 | - | 1品＝1食。期限の近い券から消費。<br>Mỗi phần ăn dùng 1 suất, trừ vé sắp hết hạn trước. |
| 10 | サンプルデータ / Dữ liệu mẫu | 100 | - | 4店舗、評価サンプル8件、プラン2種。<br>4 quầy, 8 đánh giá mẫu, 2 gói vé. |

## 確認方法 / Cách đã kiểm tra

- 自動テスト42件（ロジック・保存・ルーティング・翻訳）がすべて合格。
  42 bài kiểm thử tự động (logic, lưu dữ liệu, điều hướng, bản dịch) đều qua.
- iPhone サイズの画面で、注文から評価までの流れを最初から最後まで実行し、エラーなし。
  Chạy toàn bộ luồng từ đặt món đến đánh giá trên khung iPhone, không có lỗi.
- 保存が禁止されたブラウザでも、注文・食事券購入・言語切替が動くことを確認。
  Kiểm tra trên trình duyệt chặn lưu dữ liệu: đặt món, mua vé, đổi ngôn ngữ vẫn chạy.
