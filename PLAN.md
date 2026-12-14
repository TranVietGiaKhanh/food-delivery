# Kế hoạch MVP Phase 2 – App đặt món trước tại quầy ăn

Nguồn: *MVP資料_水2_世界 – MVPPhase2開発進捗管理シート_B* (bảng quản lý tiến độ, 10 task) và bảng chi tiết task (cột 詳細).

## 1. Mục tiêu

App web chạy trên điện thoại (rộng tối đa 480px), song ngữ **tiếng Nhật / tiếng Việt**, cho phép:

- đăng ký, đăng nhập; mỗi tài khoản có giỏ hàng, đơn và vé ăn riêng,
- xem các quầy ăn, điểm vệ sinh và đánh giá,
- xem camera bếp (mô phỏng) và nguồn gốc nguyên liệu trong ngày,
- đặt món trước, chọn giờ nhận (có giới hạn số suất mỗi khung giờ) và cách trả tiền,
- theo dõi trạng thái đơn,
- mua và dùng vé ăn tuần/tháng (không thu tiền thật),
- viết đánh giá sau khi nhận đồ.

Đây là bản MVP/demo. Không có máy chủ: dữ liệu mẫu nằm sẵn trong app; tài khoản, đơn, đánh giá, vé ăn và ngôn ngữ lưu trong `localStorage` của trình duyệt.

## 2. Công nghệ

| Hạng mục | Lựa chọn |
|---|---|
| Khung | React 19 + TypeScript + Vite |
| Giao diện | CSS thuần (biến màu), bố cục mobile-first rộng tối đa 480px |
| Trạng thái | `useReducer` + Context, tự lưu vào `localStorage` (khóa `fd.state.v2`) |
| Tài khoản | Lưu trong trình duyệt; mật khẩu lưu dạng muối + SHA-256 băm lặp (`src/domain/auth.ts`) |
| Song ngữ | Từ điển `ja` / `vi` tự viết, lựa chọn lưu trong `localStorage` |
| Kiểm thử | Vitest (logic nghiệp vụ, lưu trữ, điều hướng, bản dịch) + Playwright (`e2e/full-flow.cjs`, toàn bộ luồng) |

## 3. Bảng chi tiết task → cách hiện thực

| No | Chi tiết (theo bảng 詳細) | Hiện thực |
|----|---------------------------|-----------|
| 0 | **Đăng ký / đăng nhập** (bổ sung) | `screens/AuthScreen.tsx`: chưa đăng nhập thì hiện màn hình đăng nhập/đăng ký. Đăng ký cần tên đăng nhập (3–20 ký tự a-z, 0-9, `.`, `_`, không trùng), tên hiển thị, mật khẩu ≥ 6 ký tự và nhập lại. Có tài khoản demo dựng sẵn. Nút tròn góc phải header mở thông tin tài khoản và **Đăng xuất**. |
| 1 | 1. Tab dưới Quầy ăn / Đơn của tôi / Vé ăn · 2. Nút đổi Việt/Nhật, lưu khi mở lại · 3. Bố cục điện thoại, header và kiểu chữ chung | `components/TabBar.tsx`, `components/Header.tsx`, `i18n/*`, `styles.css` |
| 2 | 1. Danh sách quầy: tên, **ảnh camera nhỏ**, điểm vệ sinh, số đánh giá · 2. Xếp theo vệ sinh, bấm vào mở chi tiết · 3. Tab "Đánh giá": điểm TB 4 mục · 4. Mỗi đánh giá: người chấm, ngày, nhận xét; chưa có thì "Chưa có đánh giá nào" | `screens/StallListScreen.tsx` (`MiniCamera`), tab Đánh giá trong `screens/StallScreen.tsx` |
| 3 | 1. Nút "Viết đánh giá" chỉ ở đơn đã nhận đồ → mở **bottom sheet** · 2. 4 mục sao (bắt buộc), tên hiển thị, nhận xét, ảnh (không bắt buộc) · 3. Chưa đủ 4 mục thì **không cho gửi**; mỗi đơn 1 lần · 4. Nút **Huỷ / Gửi đánh giá**; gửi xong toast cảm ơn, đánh giá hiện ngay ở tab Đánh giá | `screens/ReviewSheet.tsx`, `components/BottomSheet.tsx`; ảnh nén trước khi lưu (`utils/resizeImage.ts`) |
| 4 | 1. Tab "Nguyên liệu" trong ngày · 2. Tên, nguồn gốc, nhà cung cấp, giờ nhập, người kiểm tra · 3. Ghi chú "Nhật ký do quầy cập nhật mỗi sáng khi nhập hàng" | tab Nguyên liệu trong `screens/StallScreen.tsx` |
| 5 | 1. Camera đầu trang quầy, nhãn "TRỰC TIẾP", đồng hồ chạy · 2. **Số người đang xem**; ảnh camera nhỏ ở trang đầu · 3. Ghi rõ **"Camera mô phỏng"** | `components/KitchenCamera.tsx`, `domain/camera.ts` |
| 6 | 1. Thực đơn: tên, giá, hình, nút "Thêm" · 2. Tăng/giảm, về 0 thì bỏ món · 3. Thanh giỏ cố định dưới (số món, tổng tiền); **bấm vào cuộn xuống phần đặt món** | `screens/StallScreen.tsx` (`CartBar`), `screens/OrderSection.tsx` |
| 7 | 1. Khung giờ nhận, **mỗi khung ghi số suất còn lại** · 2. **Khung đầy thì khoá** · 3. Trả bằng vé / khi nhận; thiếu suất thì báo lỗi · 4. Nút "Đặt món"; chưa chọn giờ → "Hãy chọn giờ nhận đồ"; đặt xong toast + mã nhận đồ, **chuyển sang Đơn của tôi** | `screens/OrderSection.tsx`, `domain/pickup.ts` (`slotRemaining`), `domain/checkout.ts` |
| 8 | 1. Đơn: mã nhận đồ, quầy, món, giờ nhận, nơi nhận · 2. Thanh trạng thái 4 bước · 3. Demo tự chuyển; sẵn sàng thì toast + số đỏ trên tab · 4. "Tôi đã nhận đồ" → đã nhận, mở nút "Viết đánh giá" | `screens/OrdersScreen.tsx`, `App.tsx` (`ReadyNotifier`) |
| 9 | 1. Gói tuần/tháng: số suất, giá, **giá mỗi suất, tiền tiết kiệm, hạn dùng** · 2. "Mua gói" → cộng suất vào ví + toast, không thu tiền thật · 3. "Vé hiện có": suất còn lại, ngày hết hạn; đặt bằng vé thì trừ · 4. Thông tin gói để chung, **thêm / sửa gói** | `screens/TicketsScreen.tsx`, `domain/tickets.ts` |
| 10 | 1. Dữ liệu quầy: tên, nơi nhận, thực đơn · 2. Nhật ký nguyên liệu mẫu · 3. Vài đánh giá mẫu · 4. Câu chữ có cả tiếng Việt và tiếng Nhật | `data/sampleData.ts`, `i18n/dict.ts` |

## 4. Quy tắc nghiệp vụ

- **Tài khoản:** lưu trên trình duyệt đang dùng. Giỏ hàng, đơn và vé ăn là riêng từng tài khoản; đánh giá và các gói vé dùng chung. Tài khoản demo `demo` / `demo1234` luôn có sẵn.
- **Số suất vé ăn:** mỗi phần món (số lượng) dùng 1 suất. Ưu tiên trừ vào vé sắp hết hạn trước.
- **Sức chứa khung giờ:** mỗi quầy nhận tối đa 12 phần mỗi khung 15 phút. Số phần người khác đã đặt được mô phỏng (cố định theo quầy và giờ, khoảng 1/4 khung đã đầy), cộng với các đơn đặt trên máy này. Khung không đủ chỗ cho giỏ hiện tại thì bị khoá.
- **Tiền tiết kiệm của gói:** số suất × 45.000₫ (giá lẻ trung bình) − giá gói.
- **Trạng thái demo:** tính theo thời gian từ lúc đặt: 0–5 giây "Đã nhận đơn", 5–12 giây "Đang nấu", từ 12 giây "Sẵn sàng". Mở lại app vẫn đúng trạng thái. "Đã nhận đồ" chỉ đổi khi người dùng bấm nút.
- **Mã nhận đồ:** 4 ký tự (chữ cái quầy + 3 số), không trùng với đơn đang chờ.
- **Điểm vệ sinh của quầy:** trung bình mục vệ sinh của mọi đánh giá (mẫu + người dùng).

## 5. Tiến độ

| # | Task | Trạng thái | Cách kiểm tra |
|---|------|-----------|---------------|
| 0 | Đăng ký / đăng nhập | ✅ Xong | `auth.test.ts`, `store.test.ts`; e2e: đăng ký, các lỗi nhập, đăng xuất, đăng nhập lại, dữ liệu riêng từng tài khoản |
| 1 | Bố cục, tab, đổi ngôn ngữ | ✅ Xong | `i18n.test.ts`, `safeStorage.test.ts`; e2e T1.1–T1.3 |
| 2 | Danh sách quầy + điểm | ✅ Xong | `ratings` test; e2e T2.1–T2.4 |
| 3 | Form đánh giá (bottom sheet) | ✅ Xong | e2e T3.1–T3.4; ảnh 4,8 MB nén còn dưới 150 KB |
| 4 | Nguyên liệu trong ngày | ✅ Xong | e2e T4.1–T4.3 |
| 5 | Camera bếp | ✅ Xong | `extra.test.ts`; e2e T5.1–T5.3 |
| 6 | Thực đơn + giỏ hàng | ✅ Xong | `cart` test; e2e T6.1–T6.3 |
| 7 | Giờ nhận + thanh toán + mã nhận | ✅ Xong | `pickup`, `checkout`, `extra` test; e2e T7.1–T7.4 |
| 8 | Trạng thái đơn + thông báo | ✅ Xong | e2e T8.1–T8.4 |
| 9 | Vé ăn | ✅ Xong | `tickets`, `extra` test; e2e T9.1–T9.4 |
| 10 | Dữ liệu mẫu | ✅ Xong | e2e T10.4 |

Báo cáo tiến độ song ngữ theo mẫu Bảng 2 của sheet: xem [PROGRESS.md](PROGRESS.md).
