# 進捗報告 / Báo cáo tiến độ — MVP Phase 2

更新日 / Ngày cập nhật: 2026/12/14

表2（進捗管理表）の「進捗状況」「問題点・原因・対策」「メモ」欄にそのまま貼り付けられる内容です。
Nội dung để dán vào các cột 進捗状況 / 問題点・原因・対策 / メモ của Bảng 2.

進捗状況の基準 / Mức tiến độ: 0 未着手 / 20 ほぼ未着手 / 40 半分 / 60 ほぼ終了 / 80 開発終了 / 100 最終確認OK

## 表2：進捗管理表（更新）

| No | 機能 / Chức năng | 進捗状況 | 問題点・原因・対策 | メモ |
|----|------------------|:-------:|--------------------|------|
| 追加 | アカウント登録・ログイン / Đăng ký, đăng nhập | 100 | 【解決済み・12/14】アカウント画面（下から出るシート）が画面の上にずれて、ログアウトボタンしか見えない → 原因：シートをヘッダー（ぼかし効果あり）の中に置いていたため、位置が画面ではなくヘッダー基準になった → 対策：シートを body 直下に描画（portal）。テストで「シートが画面の下端に収まること」も確認するようにした。12/14 対応済み。<br>【Đã xử lý・14/12】Bảng tài khoản (trượt từ dưới lên) bị lệch lên trên, chỉ thấy nút Đăng xuất → Nguyên nhân: bảng nằm trong header có hiệu ứng làm mờ nên vị trí tính theo header chứ không theo màn hình → Cách xử lý: vẽ bảng thẳng dưới body (portal); kiểm thử thêm bước kiểm tra bảng nằm sát đáy màn hình. Xong 14/12. | デモ用アカウント：demo / demo1234。アカウントはこの端末のブラウザに保存（MVP、サーバーなし）。パスワードはハッシュで保存。<br>Tài khoản demo: demo / demo1234. Tài khoản lưu trong trình duyệt của máy (MVP, chưa có máy chủ). Mật khẩu lưu dạng băm. |
| 1 | 共通 / Chung | 100 | 【解決済み】言語を切り替えても、アプリを開き直すと日本語に戻る → 原因：選択を保存していなかった → 対策：ブラウザ（localStorage）に保存。<br>【Đã xử lý】Đổi ngôn ngữ xong mở lại app bị về tiếng Nhật → Nguyên nhân: chưa lưu lựa chọn → Cách xử lý: lưu vào bộ nhớ trình duyệt (localStorage).<br>【解決済み・12/14】ブラウザが保存を禁止している環境（プライベートモード・埋め込み表示）で画面が真っ白になる → 原因：localStorage にアクセスした時点でエラーが出ていた → 対策：アクセスを安全な関数にまとめ、保存できない場合はメモリだけで動かし、「データは保存されない」と表示。12/14 対応済み。<br>【Đã xử lý・14/12】Trình duyệt chặn lưu dữ liệu (chế độ riêng tư, khung nhúng) thì màn hình trắng → Nguyên nhân: lỗi ngay khi truy cập localStorage → Cách xử lý: gom việc truy cập vào hàm an toàn; không lưu được thì vẫn chạy và báo "dữ liệu không được lưu". Xong 14/12. | タブ3つ・JA/VI切替・幅480px。<br>3 tab, nút JA/VI, rộng tối đa 480px. |
| 2 | 店舗評価表示 / Hiển thị đánh giá | 100 | - | 一覧に小さいカメラ画像を追加。衛生スコアの高い順。<br>Thêm ảnh camera nhỏ trên danh sách; xếp theo điểm vệ sinh. |
| 3 | 店舗評価表示 / Hiển thị đánh giá | 100 | 【解決済み】スマホで撮った写真が重く、評価の送信に失敗する → 原因：元画像をそのまま保存していた → 対策：保存前に縮小・圧縮（長辺最大1024px、JPEG、目標150KB以下）。11.9MBの写真が59KBになり、送信できることを確認。<br>【Đã xử lý】Ảnh chụp từ điện thoại quá nặng nên gửi đánh giá bị lỗi → Nguyên nhân: lưu nguyên ảnh gốc → Cách xử lý: thu nhỏ và nén trước khi lưu (cạnh dài tối đa 1024px, JPEG, mục tiêu ≤150KB). Ảnh 11,9MB còn 59KB, gửi thành công. | 評価フォームは下から出るシート。4項目すべて評価するまで送信ボタンは押せない。表示名は任意（アカウント名を初期値に）。<br>Form đánh giá dạng bottom sheet; chưa chấm đủ 4 mục thì nút Gửi bị khoá; tên hiển thị không bắt buộc (điền sẵn tên tài khoản). |
| 4 | 食材記録 / Nguyên liệu | 100 | - | 入荷時刻の早い順。「記録は毎朝、入荷時に店舗が更新します」の注記を追加。<br>Xếp theo giờ nhận hàng; thêm ghi chú "Nhật ký do quầy cập nhật mỗi sáng khi nhập hàng". |
| 5 | 厨房ライブカメラ / Camera bếp | 100 | - | 実際の映像はまだないため模擬表示。「模擬カメラ」と明記し、視聴者数を表示。<br>Chưa có video thật nên dùng cảnh mô phỏng, ghi rõ "Camera mô phỏng", hiện số người đang xem. |
| 6 | 事前注文 / Đặt trước | 100 | 【解決済み・12/14】別の店舗の商品を追加するときの確認ダイアログが、埋め込み表示では出ない → 原因：ブラウザ標準の confirm() が禁止されている → 対策：画面内の確認ダイアログに置き換え（カート入替・食事券購入・データリセット）。12/14 対応済み。<br>【Đã xử lý・14/12】Hộp xác nhận khi thêm món của quầy khác không hiện khi app chạy trong khung nhúng → Nguyên nhân: confirm() của trình duyệt bị chặn → Cách xử lý: thay bằng hộp xác nhận trong trang (đổi giỏ, mua vé, đặt lại dữ liệu). Xong 14/12. | カートは1店舗分のみ。<br>Giỏ hàng chỉ chứa món của 1 quầy. |
| 7 | 事前注文 / Đặt trước | 100 | - | 15分ごとの受け取り枠。各枠に残り食数を表示し、満席の枠は選べない。注文後はトースト表示→「注文」タブへ移動。<br>Khung 15 phút, mỗi khung ghi số suất còn lại, khung đầy bị khoá. Đặt xong hiện toast rồi chuyển sang "Đơn của tôi". |
| 8 | 事前注文 / Đặt trước | 100 | - | デモ：0〜5秒 受付、5〜12秒 調理中、12秒〜 受け取り可能。<br>Demo: 0–5 giây đã nhận đơn, 5–12 giây đang nấu, từ 12 giây sẵn sàng. |
| 9 | 定期食事券 / Vé ăn | 100 | - | 1品＝1食、期限の近い券から消費。プランに1食あたりの価格・お得額・有効期間を表示、プランの追加・編集が可能。<br>Mỗi phần ăn 1 suất, trừ vé sắp hết hạn trước. Gói ghi giá mỗi suất, tiền tiết kiệm, hạn dùng; thêm và sửa gói được. |
| 10 | サンプルデータ / Dữ liệu mẫu | 100 | - | 4店舗、評価サンプル8件、プラン2種。<br>4 quầy, 8 đánh giá mẫu, 2 gói vé. |

## 確認方法 / Cách đã kiểm tra

- 自動テスト58件（ロジック・アカウント・保存・ルーティング・翻訳）がすべて合格。
  58 bài kiểm thử tự động (logic, tài khoản, lưu dữ liệu, điều hướng, bản dịch) đều qua.
- iPhone サイズの画面で、新規アカウント登録から注文・受け取り・評価・食事券まで、詳細表の全項目を60か所で自動確認し、2回連続で全件合格（`e2e/full-flow.cjs`）。
  Trên khung iPhone, chạy tự động toàn bộ luồng từ đăng ký tài khoản mới đến đặt món, nhận đồ, đánh giá, vé ăn, đối chiếu 60 điểm theo bảng chi tiết; 2 lần liên tiếp đều qua hết (`e2e/full-flow.cjs`).
- 保存が禁止されたブラウザでも、注文・食事券購入・言語切替が動くことを確認。
  Kiểm tra trên trình duyệt chặn lưu dữ liệu: đặt món, mua vé, đổi ngôn ngữ vẫn chạy.
