# 屋台プレオーダー / Đặt món quầy ăn — MVP Phase 2

Ứng dụng web cho điện thoại để **đặt món trước tại các quầy ăn**: đăng ký / đăng nhập, xem điểm vệ sinh, camera bếp, nguyên liệu trong ngày, đặt món và chọn giờ nhận, theo dõi trạng thái đơn, đánh giá sau khi nhận đồ, và dùng vé ăn định kỳ. Có hai ngôn ngữ: tiếng Nhật và tiếng Việt.

Bản chạy thử trực tuyến (riêng tư, chủ sở hữu chia sẻ từ trang claude.ai): https://claude.ai/artifact/1KZgxCTVA5xcDX9xSwNSep

Kế hoạch và cách từng task trong sheet được hiện thực: xem [PLAN.md](PLAN.md). Báo cáo tiến độ song ngữ (JP/VN) theo mẫu sheet: [PROGRESS.md](PROGRESS.md).

## Chạy

Cần Node.js 20 trở lên.

```bash
npm install
```

```bash
npm run dev
```

Mở địa chỉ Vite in ra (mặc định http://localhost:5173). Trên máy tính, nên bật chế độ giả lập điện thoại của trình duyệt (bố cục tối đa 480px).

Các lệnh khác:

```bash
npm test            # kiểm thử logic (Vitest)
npm run typecheck   # kiểm tra kiểu TypeScript
npm run build       # build bản production vào dist/
npm run preview     # chạy bản build
npm run e2e         # kiểm thử toàn bộ luồng trên khung iPhone (cần preview đang chạy và Playwright)
```

## Tài khoản

- **Tài khoản demo có sẵn** (dùng được trên mọi trình duyệt): tên đăng nhập `demo`, mật khẩu `demo1234`. Màn hình đăng nhập có nút **Điền tài khoản demo**.
- Hoặc bấm **Đăng ký** để tạo tài khoản mới (tên đăng nhập 3–20 ký tự: chữ thường không dấu, số, `.` hoặc `_`; mật khẩu ít nhất 6 ký tự).
- Bản MVP chưa có máy chủ nên tài khoản chỉ nằm trong trình duyệt đã tạo nó: tạo trên máy tính thì không đăng nhập được trên điện thoại.
- Mật khẩu không lưu dạng chữ (muối + băm SHA-256 lặp), nhưng đây chỉ là bảo vệ cơ bản cho bản demo, chưa phải bảo mật thật.

## Thử nhanh luồng demo

1. Đăng nhập bằng tài khoản demo hoặc đăng ký tài khoản mới. Bấm nút tròn góc phải để xem tài khoản hoặc đăng xuất.
2. **Quầy ăn**: danh sách có ảnh camera nhỏ, xếp theo điểm vệ sinh. Nút **JA / VI** ở góc trên; lựa chọn được lưu lại khi mở lại app.
3. Chọn một quầy: camera bếp mô phỏng ("Trực tiếp", đồng hồ, số người đang xem), các tab **Thực đơn / Đánh giá / Nguyên liệu**. Bấm **Thêm**, tăng giảm số lượng; bấm thanh giỏ hàng để cuộn xuống phần đặt món.
4. **Đặt món**: chọn giờ nhận (mỗi khung ghi số suất còn lại, khung đầy bị khoá), chọn **Vé ăn định kỳ** hoặc **Trả khi nhận đồ**. Trả bằng vé khi chưa có vé hoặc thiếu suất sẽ báo lỗi; mua vé ở tab **Vé ăn** (không thanh toán thật).
5. Đặt xong hiện thông báo có **mã nhận đồ** và chuyển sang **Đơn của tôi**.
6. **Đơn của tôi**: trạng thái tự chạy (0–5 giây đã nhận đơn → 5–12 giây đang nấu → sẵn sàng). Khi sẵn sàng sẽ hiện thông báo và số trên tab. Bấm **Tôi đã nhận đồ**, rồi **Viết đánh giá** (bottom sheet: 4 tiêu chí 1–5 sao bắt buộc; tên hiển thị, bình luận, ảnh không bắt buộc; ảnh được nén trước khi lưu).
7. Tab **Vé ăn**: mỗi gói ghi số suất, giá, giá mỗi suất, tiền tiết kiệm, hạn dùng; **Mua gói**, sửa và thêm gói; phần **Vé hiện có** ghi suất còn lại và ngày hết hạn. Có nút đặt lại dữ liệu demo.

## Công nghệ và cấu trúc

React 19 + TypeScript + Vite, CSS thuần. Không có máy chủ: dữ liệu mẫu nằm trong mã nguồn, dữ liệu người dùng (tài khoản, giỏ hàng, đơn, đánh giá, vé, gói vé) lưu trong `localStorage` của trình duyệt.

```
src/
  utils/                 tạo mã, nén ảnh, truy cập localStorage an toàn
  data/sampleData.ts     4 quầy, thực đơn, nguyên liệu, đánh giá mẫu, gói vé
  domain/                logic thuần có kiểm thử: tài khoản, điểm đánh giá, giỏ hàng, giờ nhận + sức chứa,
                         trạng thái đơn + mã nhận, vé ăn, đặt đơn, kích thước ảnh, giá tiền
  i18n/                  từ điển ja/vi + lưu ngôn ngữ
  store/                 reducer + lưu/đọc localStorage
  components/            Header (JA/VI, tài khoản), TabBar (số đơn sẵn sàng), KitchenCamera, BottomSheet, Stars, Toast, ConfirmDialog
  screens/               các màn hình
  router.ts              điều hướng bằng hash dạng #ten (#stalls, #stall-pho-menu, #orders, #review-<mã đơn>, #tickets)
e2e/full-flow.cjs        kiểm thử đầu-cuối, đối chiếu từng mục của bảng chi tiết task
```

## Giới hạn của bản MVP

- Camera bếp là cảnh mô phỏng, chưa nối luồng video thật.
- Trạng thái đơn tự chạy theo thời gian để demo; chưa có màn hình cho nhân viên quầy.
- Mua vé không thanh toán thật. Dữ liệu chỉ nằm trên trình duyệt đang dùng; nếu trình duyệt chặn lưu thì dữ liệu mất khi đóng trang (app có báo).
- Thông báo của trình duyệt chỉ hiện khi được cho phép; trong khung nhúng chỉ có thông báo trong app.
