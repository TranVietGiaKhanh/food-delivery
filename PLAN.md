# Kế hoạch MVP Phase 2 – App đặt món trước tại quầy ăn

Nguồn: *MVP資料_水2_世界 – MVPPhase2開発進捗管理シート_B* (bảng quản lý tiến độ, 10 task).

## 1. Mục tiêu

App web chạy trên điện thoại (rộng tối đa 480px), song ngữ **tiếng Nhật / tiếng Việt**, cho phép:

- xem các quầy ăn, điểm vệ sinh và đánh giá,
- xem camera bếp trực tiếp và nguồn gốc nguyên liệu trong ngày,
- đặt món trước, chọn giờ nhận và cách trả tiền,
- theo dõi trạng thái đơn,
- mua và dùng vé ăn tuần/tháng (không thu tiền thật),
- viết đánh giá sau khi nhận đồ.

Đây là bản MVP/demo. Không có máy chủ: dữ liệu mẫu nằm sẵn trong app, dữ liệu người dùng (đơn, đánh giá, vé ăn, ngôn ngữ) lưu trong `localStorage` của trình duyệt.

## 2. Công nghệ

| Hạng mục | Lựa chọn |
|---|---|
| Khung | React 19 + TypeScript + Vite |
| Giao diện | CSS thuần (biến màu), bố cục mobile-first rộng tối đa 480px |
| Trạng thái | `useReducer` + Context, tự lưu vào `localStorage` |
| Song ngữ | Từ điển `ja` / `vi` tự viết, lựa chọn lưu trong `localStorage` |
| Kiểm thử | Vitest (logic nghiệp vụ thuần trong `src/domain`) |

## 3. Danh sách task → cách hiện thực

| No | Chức năng | Task | Hiện thực trong mã nguồn |
|---|---|---|---|
| 1 | 共通 Chung | Bố cục và điều hướng (tab, đổi ngôn ngữ) | `App.tsx`, `components/TabBar.tsx`, `components/Header.tsx`, `i18n/*`. 3 tab dưới: Quầy ăn / Đơn của tôi / Vé ăn. Nút JP/VN góc trên, lưu lựa chọn vào `localStorage`. Khung tối đa 480px. |
| 2 | 店舗評価表示 Hiển thị đánh giá | Danh sách quầy + điểm đánh giá | `screens/StallListScreen.tsx` (xếp theo điểm vệ sinh cao nhất), tab "Đánh giá" trong `screens/StallScreen.tsx`: điểm trung bình giá / vị / hình thức / vệ sinh; mỗi đánh giá có tên người chấm và ngày chấm. |
| 3 | 店舗評価表示 Hiển thị đánh giá | Form đánh giá sau khi nhận đồ | `screens/ReviewFormScreen.tsx`: chỉ đơn "Đã nhận đồ" có nút "Viết đánh giá"; 4 mục 1–5 sao, nhận xét và ảnh không bắt buộc; ảnh được **thu nhỏ trước khi lưu** (xử lý vấn đề ảnh điện thoại quá nặng trong sheet); mỗi đơn chỉ đánh giá 1 lần. |
| 4 | 食材記録 Nguyên liệu | Nguyên liệu trong ngày | Tab "Nguyên liệu" trong trang quầy: tên, nguồn gốc, nhà cung cấp, giờ nhập, người kiểm tra. |
| 5 | 厨房ライブカメラ Camera bếp | Khung camera bếp | `components/KitchenCamera.tsx` ở đầu trang quầy: nhãn "Trực tiếp", đồng hồ chạy theo giây (hình bếp mô phỏng vì chưa có luồng camera thật). |
| 6 | 事前注文 Đặt trước | Thực đơn + giỏ hàng | Tab "Thực đơn": tên món, giá, hình emoji; nút "Thêm", tăng/giảm số lượng; thanh dưới hiện tổng tiền giỏ. |
| 7 | 事前注文 Đặt trước | Chọn giờ nhận + xác nhận | `screens/CheckoutScreen.tsx`: khung giờ nhận (mỗi 15 phút, chỉ giờ còn trong tương lai); chọn vé ăn / trả khi nhận; đặt xong hiện mã nhận đồ và nơi nhận. |
| 8 | 事前注文 Đặt trước | Trạng thái đơn + thông báo | `screens/OrdersScreen.tsx`: đã nhận đơn → đang nấu → sẵn sàng → đã nhận đồ; bản demo tự chuyển trạng thái sau vài giây; khi sẵn sàng hiện thông báo (toast + thông báo trình duyệt nếu cho phép) và số trên tab; nút "Tôi đã nhận đồ". |
| 9 | 定期食事券 Vé ăn | Mua vé tuần/tháng + quản lý số suất | `screens/TicketsScreen.tsx`: sửa thông tin gói vé; mua (không thu tiền thật) → hiện số suất còn lại và hạn dùng; đặt bằng vé thì trừ suất, không đủ suất hoặc vé hết hạn thì báo lỗi. |
| 10 | サンプルデータ Dữ liệu mẫu | Dữ liệu quầy, món, nguyên liệu | `data/sampleData.ts`: 4 quầy với thực đơn, nguyên liệu, nơi nhận; vài đánh giá mẫu. |

## 4. Quy tắc nghiệp vụ

- **Số suất vé ăn:** mỗi phần món (số lượng) dùng 1 suất. Ưu tiên trừ vào vé sắp hết hạn trước.
- **Trạng thái demo:** tính theo thời gian từ lúc đặt: 0–5 giây "Đã nhận đơn", 5–12 giây "Đang nấu", từ 12 giây "Sẵn sàng". Mở lại app vẫn đúng trạng thái. "Đã nhận đồ" chỉ đổi khi người dùng bấm nút.
- **Mã nhận đồ:** 4 ký tự (chữ cái quầy + 3 số), không trùng với đơn đang chờ.
- **Điểm vệ sinh của quầy:** trung bình mục vệ sinh của mọi đánh giá (mẫu + người dùng).

## 5. Thứ tự làm

1. Khung dự án, song ngữ, bố cục, tab (task 1).
2. Dữ liệu mẫu và logic thuần + kiểm thử (task 10).
3. Danh sách quầy, trang quầy: camera, thực đơn, đánh giá, nguyên liệu (task 2, 4, 5, 6).
4. Đặt món, giờ nhận, thanh toán (task 7), vé ăn (task 9).
5. Trạng thái đơn và thông báo (task 8), form đánh giá (task 3).
6. Kiểm thử, build, chạy thử trên khung điện thoại, README.

## 6. Tiến độ

| # | Task | Trạng thái | Cách kiểm tra |
|---|------|-----------|---------------|
| 1 | Bố cục, tab, đổi ngôn ngữ | ✅ Xong | Đổi VI rồi tải lại trang → vẫn tiếng Việt (`i18n.test.ts`, chạy thử trên trình duyệt); trình duyệt chặn lưu dữ liệu vẫn chạy (`safeStorage.test.ts`) |
| 2 | Danh sách quầy + điểm | ✅ Xong | `ratings` test; danh sách xếp theo điểm vệ sinh |
| 3 | Form đánh giá | ✅ Xong | Ảnh 11,9 MB → còn 59 KB, lưu thành công; đơn đã đánh giá không vào lại form được |
| 4 | Nguyên liệu trong ngày | ✅ Xong | Tab "Nguyên liệu" |
| 5 | Camera bếp | ✅ Xong | Nhãn "Trực tiếp", đồng hồ chạy theo giây |
| 6 | Thực đơn + giỏ hàng | ✅ Xong | `cart` test; thanh tổng tiền dưới đáy; hộp xác nhận trong trang khi đổi quầy |
| 7 | Giờ nhận + thanh toán + mã nhận | ✅ Xong | `pickup`, `checkout` test |
| 8 | Trạng thái đơn + thông báo | ✅ Xong | Đặt đơn → 5 giây "Đang nấu" → 12 giây "Sẵn sàng" + thông báo + số trên tab |
| 9 | Vé ăn | ✅ Xong | `tickets` test; trả bằng vé khi thiếu suất → báo lỗi |
| 10 | Dữ liệu mẫu | ✅ Xong | 4 quầy, 8 đánh giá mẫu, 2 gói vé |

Báo cáo tiến độ song ngữ theo mẫu Bảng 2 của sheet: xem [PROGRESS.md](PROGRESS.md).
