# 屋台プレオーダー / Đặt món quầy ăn — MVP Phase 2

Ứng dụng web cho điện thoại để **đặt món trước tại các quầy ăn**: xem điểm vệ sinh, camera bếp, nguyên liệu trong ngày, đặt món và chọn giờ nhận, theo dõi trạng thái đơn, đánh giá sau khi nhận đồ, và dùng vé ăn định kỳ. Có hai ngôn ngữ: tiếng Nhật và tiếng Việt.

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
```

## Thử nhanh luồng demo

1. **Quầy ăn**: danh sách xếp theo điểm vệ sinh. Nút **JA / VI** ở góc trên; lựa chọn được lưu lại khi mở lại app.
2. Chọn một quầy: camera bếp ("Trực tiếp" + đồng hồ), các tab **Thực đơn / Đánh giá / Nguyên liệu**. Bấm **Thêm**, tăng giảm số lượng, xem tổng tiền ở thanh dưới.
3. **Đặt món**: chọn giờ nhận, chọn **Vé ăn định kỳ** hoặc **Trả khi nhận đồ**. Trả bằng vé khi chưa có vé hoặc thiếu suất sẽ báo lỗi; mua vé ở tab **Vé ăn** (không thanh toán thật).
4. Đặt xong sẽ thấy **mã nhận đồ** và **nơi nhận**.
5. **Đơn của tôi**: trạng thái tự chạy (0–5 giây đã nhận đơn → 5–12 giây đang nấu → sẵn sàng). Khi sẵn sàng sẽ hiện thông báo và số trên tab. Bấm **Tôi đã nhận đồ**, rồi **Viết đánh giá** (4 tiêu chí 1–5 sao, bình luận và ảnh không bắt buộc; ảnh được nén trước khi lưu).
6. Tab **Vé ăn**: sửa thông tin gói, mua gói, xem số suất còn lại và hạn dùng. Có nút đặt lại dữ liệu demo.

## Công nghệ và cấu trúc

React 19 + TypeScript + Vite, CSS thuần. Không có máy chủ: dữ liệu mẫu nằm trong mã nguồn, dữ liệu người dùng (giỏ hàng, đơn, đánh giá, vé, gói vé) lưu trong `localStorage` của trình duyệt.

```
src/
  utils/                 tạo mã, nén ảnh, truy cập localStorage an toàn
  data/sampleData.ts     4 quầy, thực đơn, nguyên liệu, đánh giá mẫu, gói vé
  domain/                logic thuần có kiểm thử: điểm đánh giá, giỏ hàng, giờ nhận,
                         trạng thái đơn + mã nhận, vé ăn, đặt đơn, kích thước ảnh, giá tiền
  i18n/                  từ điển ja/vi + lưu ngôn ngữ
  store/                 reducer + lưu/đọc localStorage
  components/            Header (JA/VI), TabBar (số đơn sẵn sàng), KitchenCamera, Stars, Toast, ConfirmDialog
  screens/               các màn hình
  router.ts              điều hướng bằng hash dạng #ten (#stalls, #stall-pho-menu, #checkout, #done-<mã đơn>, ...)
```

## Giới hạn của bản MVP

- Camera bếp là cảnh mô phỏng, chưa nối luồng video thật.
- Trạng thái đơn tự chạy theo thời gian để demo; chưa có màn hình cho nhân viên quầy.
- Mua vé không thanh toán thật. Dữ liệu chỉ nằm trên trình duyệt đang dùng; nếu trình duyệt chặn lưu thì dữ liệu mất khi đóng trang (app có báo).
- Thông báo của trình duyệt chỉ hiện khi được cho phép; trong khung nhúng chỉ có thông báo trong app.
