/**
 * Kiểm thử đầu-cuối toàn bộ luồng (đăng ký → đặt món → nhận đồ → đánh giá → vé ăn) trên khung iPhone,
 * đối chiếu từng mục trong bảng chi tiết task (T1–T10).
 *
 * Chạy:  npm run build && npm run preview   (cửa sổ khác)
 *        node e2e/full-flow.cjs
 * Cần Playwright + Chromium:  npm i -D playwright && npx playwright install chromium
 * Biến môi trường: E2E_BASE (mặc định http://localhost:4173/), E2E_SHOTS (thư mục ảnh chụp).
 */
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');
const S = (process.env.E2E_SHOTS || path.join(__dirname, 'screenshots')) + '/';
fs.mkdirSync(S, { recursive: true });
const BASE = process.env.E2E_BASE || 'http://localhost:4173/';
const NEW = { username: 'khachtest01', name: 'Khách Test', password: 'test1234' };
const results = [];
const check = (label, ok, extra = '') => { results.push([ok ? 'PASS' : 'FAIL', label, extra]); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', (d) => { errors.push('native dialog: ' + d.message()); d.accept(); });
  const origClick = page.click.bind(page);
  page.click = async (...a) => { await origClick(...a); await page.waitForTimeout(250); };
  const txt = (sel) => page.locator(sel).first().textContent();
  const shot = (n) => page.screenshot({ path: S + n + '.png' });

  // ---------- Đăng ký / đăng nhập ----------
  await page.goto(BASE);
  await page.click('.lang-toggle button:has-text("VI")');
  check('Chưa đăng nhập thì hiện màn hình đăng nhập, không có tab bar', (await page.locator('.auth-form').count()) === 1 && (await page.locator('.tabbar').count()) === 0);
  await shot('01-login');
  await page.fill('input[name=username]', 'demo'); await page.fill('input[name=password]', 'sai-mat-khau');
  await page.click('button[type=submit]');
  check('Sai mật khẩu → báo lỗi', /Sai tên đăng nhập hoặc mật khẩu/.test(await txt('.alert')), await txt('.alert'));
  await page.click('.seg a:has-text("Đăng ký")');
  await page.fill('input[name=username]', 'Có dấu'); await page.fill('input[name=displayName]', NEW.name);
  await page.fill('input[name=password]', NEW.password); await page.fill('input[name=confirm]', NEW.password);
  await page.click('button[type=submit]');
  check('Đăng ký: tên đăng nhập không hợp lệ → báo lỗi', /3–20 ký tự/.test(await txt('.alert')));
  await page.fill('input[name=username]', 'demo'); await page.click('button[type=submit]');
  check('Đăng ký: tên đăng nhập đã có → báo lỗi', /đã có người dùng/.test(await txt('.alert')));
  await page.fill('input[name=username]', NEW.username); await page.fill('input[name=password]', '123'); await page.fill('input[name=confirm]', '123');
  await page.click('button[type=submit]');
  check('Đăng ký: mật khẩu ngắn → báo lỗi', /ít nhất 6 ký tự/.test(await txt('.alert')));
  await page.fill('input[name=password]', NEW.password); await page.fill('input[name=confirm]', 'khac1234');
  await page.click('button[type=submit]');
  check('Đăng ký: nhập lại mật khẩu không khớp → báo lỗi', /không khớp/.test(await txt('.alert')));
  await page.fill('input[name=confirm]', NEW.password);
  await shot('02-register');
  await page.click('button[type=submit]');
  await page.waitForSelector('.tabbar');
  check('Đăng ký thành công → vào app, hiện toast chào', /Đăng ký thành công/.test(await txt('.toast')));
  const stored = await page.evaluate(() => localStorage.getItem('fd.state.v2'));
  check('Mật khẩu không lưu dạng chữ trong bộ nhớ', !stored.includes(NEW.password));
  await page.reload();
  check('Tải lại trang vẫn đăng nhập', (await page.locator('.tabbar').count()) === 1);

  // ---------- Task 1 ----------
  check('T1.1 Tab dưới: Quầy ăn / Đơn của tôi / Vé ăn', (await txt('.tabbar')).replace(/\s/g, '') === '🏪Quầyăn🧾Đơncủatôi🎫Véăn');
  check('T1.2 Đổi ngôn ngữ được lưu khi mở lại', (await txt('.header-title')) === 'Danh sách quầy');
  const width = await page.evaluate(() => document.querySelector('.app').getBoundingClientRect().width);
  check('T1.3 Bố cục điện thoại (≤480px), header chung', width <= 480 && (await page.locator('.header').count()) === 1, `width=${width}`);

  // ---------- Task 2 + 5 (danh sách) ----------
  const cards = page.locator('.stall-card');
  check('T2.1 Danh sách quầy: tên, ảnh camera nhỏ, điểm vệ sinh, số đánh giá', (await cards.count()) === 4 && (await page.locator('.stall-card .camera-mini').count()) === 4 && (await page.locator('.stall-card .hygiene-score').count()) === 4 && /đánh giá/.test(await txt('.stall-card .stall-rating')));
  const hy = (await page.$$eval('.hygiene-score', (e) => e.map((x) => +x.textContent)));
  check('T2.2 Xếp theo vệ sinh cao → thấp', hy.every((v, i) => i === 0 || hy[i - 1] >= v), hy.join(','));
  await shot('03-stalls');
  await page.click('.stall-card:has-text("Phở Hà Nội")');
  check('T2.2 Bấm vào quầy mở trang chi tiết', (await txt('.header-title')) === 'Phở Hà Nội');

  // ---------- Task 5 ----------
  const live = await txt('.camera-live');
  const c1 = await txt('.camera-clock'); await page.waitForTimeout(1200); const c2 = await txt('.camera-clock');
  check('T5.1 Camera có nhãn TRỰC TIẾP và đồng hồ chạy', (await page.locator('.camera-live').evaluate((e) => getComputedStyle(e).textTransform)) === 'uppercase' && /Trực tiếp/.test(live) && c1 !== c2, `${c1} → ${c2}`);
  check('T5.2 Hiện số người đang xem', /\d+ người đang xem/.test(await txt('.camera-viewers')), await txt('.camera-viewers'));
  check('T5.3 Ghi rõ "Camera mô phỏng"', (await txt('.camera-sim')) === 'Camera mô phỏng');
  await shot('04-stall');

  // ---------- Task 2 (tab Đánh giá) ----------
  await page.click('.seg a:has-text("Đánh giá")');
  check('T2.3 Tab Đánh giá: điểm TB giá, vị, hình thức, vệ sinh', (await page.locator('.bar-row').count()) === 4);
  check('T2.4 Mỗi đánh giá có người chấm, ngày, nhận xét', /\d{2}\/\d{2}\/\d{4}/.test(await txt('.review .review-head')) && (await page.locator('.review .review-comment').count()) > 0);

  // ---------- Task 4 ----------
  await page.click('.seg a:has-text("Nguyên liệu")');
  check('T4.1/4.2 Danh sách nguyên liệu với đủ 5 thông tin', (await page.locator('.ingredient').count()) === 4 && (await page.locator('.ingredient').first().locator('dt').count()) === 4);
  check('T4.3 Dòng ghi chú nhật ký mỗi sáng', /Nhật ký do quầy cập nhật mỗi sáng khi nhập hàng/.test(await page.locator('main').textContent()));
  await shot('05-ingredients');

  // ---------- Task 6 ----------
  await page.click('.seg a:has-text("Thực đơn")');
  check('T6.1 Thực đơn: tên, giá, nút Thêm', (await page.locator('.menu-item').count()) === 4 && (await page.locator('.menu-item button:has-text("Thêm")').count()) === 4);
  await page.click('.menu-item:has-text("Phở bò") button');
  await page.click('.menu-item:has-text("Phở bò") .stepper button:has-text("+")');
  await page.click('.menu-item:has-text("Bánh mì") button');
  await page.click('.menu-item:has-text("Trà đá") button');
  await page.click('.menu-item:has-text("Trà đá") .stepper button:has-text("−")');
  check('T6.2 Tăng/giảm, về 0 thì bỏ món', (await page.locator('.menu-item:has-text("Trà đá") .stepper').count()) === 0 && (await page.locator('#order-section .line-list li').count()) === 2);
  check('T6.3 Thanh giỏ cố định dưới: số món, tổng tiền', /3 món/.test(await txt('.cart-bar')) && /115\.000₫/.test(await txt('.cart-bar')));
  await shot('06-menu-cart');
  await page.click('.cart-bar button');
  await page.waitForTimeout(800);
  const inView = await page.locator('#order-section').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; });
  check('T6.3 Bấm thanh giỏ → cuộn xuống phần đặt món', inView);

  // ---------- Task 7 ----------
  const slotTexts = await page.$$eval('.slot', (e) => e.map((x) => x.textContent));
  check('T7.1 Khung giờ ghi số suất còn lại', slotTexts.every((s) => /Còn \d+ suất|Đã đầy/.test(s)), slotTexts.slice(0, 4).join(' | '));
  const disabledCount = await page.locator('.slot:disabled').count();
  check('T7.2 Khung đã đầy bị khoá', disabledCount > 0 && (await page.locator('.slot:disabled').first().isDisabled()), `${disabledCount} khung bị khoá`);
  await page.click('label.radio:has-text("Trả khi nhận đồ")');
  await page.click('#order-section button.btn-lg');
  check('T7.4 Chưa chọn giờ → "Hãy chọn giờ nhận đồ"', /Hãy chọn giờ nhận đồ/.test(await txt('#order-section .alert')));
  await page.click('label.radio:has-text("Vé ăn định kỳ")');
  check('T7.3 Dùng vé mà không đủ suất → báo lỗi', /chưa có vé ăn|không đủ suất/i.test(await txt('#order-section .alert')));
  await page.locator('.slot:not(:disabled)').first().scrollIntoViewIfNeeded();
  await shot('07-order-section');

  // ---------- Task 9 ----------
  await page.click('.tab:has-text("Vé ăn")');
  const plan = await txt('.plan');
  check('T9.1 Gói: số suất, giá, giá mỗi suất, tiết kiệm, hạn dùng', /10 suất/.test(plan) && /380\.000₫/.test(plan) && /38\.000₫\/suất/.test(plan) && /Tiết kiệm 70\.000₫/.test(plan) && /Hạn dùng 7 ngày/.test(plan), plan);
  await page.click('.plan >> nth=0 >> button:has-text("Sửa")');
  await page.locator('.plan-editor input').nth(2).fill('12');
  await page.click('.plan-editor button:has-text("Lưu")');
  check('T9.4 Sửa gói', /12 suất/.test(await txt('.plan')));
  await page.click('button:has-text("Thêm gói")');
  const ed = page.locator('.plan-editor');
  await ed.locator('input').nth(0).fill('2週間食事券'); await ed.locator('input').nth(1).fill('Vé ăn 2 tuần');
  await ed.locator('button:has-text("Lưu")').click();
  check('T9.4 Thêm gói mới', (await page.locator('.plan').count()) === 3 && /Vé ăn 2 tuần/.test(await page.locator('.plan').nth(2).textContent()));
  await page.click('.plan >> nth=0 >> button:has-text("Mua gói")');
  check('T9.2 Bấm Mua gói → hỏi xác nhận (không thu tiền thật)', /không thanh toán thật/.test(await txt('.dialog p')));
  await page.click('.dialog button:has-text("Mua gói")');
  check('T9.2 Mua xong: cộng suất vào ví + toast', /cộng 12 suất vào ví vé/.test(await page.locator('.toasts').textContent()));
  check('T9.3 "Vé hiện có": số suất còn lại và ngày hết hạn', /Vé hiện có/.test(await page.locator('main').textContent()) && /Còn 12 \/ 12 suất/.test(await txt('.ticket')) && /Hạn dùng \d{2}\/\d{2}\/\d{4}/.test(await txt('.ticket')));
  await shot('08-tickets');

  // ---------- Task 7 (đặt món) ----------
  await page.click('.tab:has-text("Quầy ăn")');
  await page.click('.stall-card:has-text("Phở Hà Nội")');
  check('Giỏ hàng vẫn còn sau khi chuyển tab', /3 món/.test(await txt('.cart-bar')));
  await page.locator('.slot:not(:disabled)').first().click();
  await page.click('label.radio:has-text("Vé ăn định kỳ")');
  await page.click('#order-section button.btn-lg');
  await page.waitForSelector('.order');
  const toastText = await page.locator('.toasts').textContent();
  check('T7.4 Đặt xong: toast có mã nhận đồ và chuyển sang Đơn của tôi', /Đặt món thành công! Mã nhận đồ A\d{3}/.test(toastText) && (await txt('.header-title')) === 'Đơn của tôi', toastText);

  // ---------- Task 8 ----------
  const card = await txt('.order');
  check('T8.1 Đơn hiện mã, quầy, món, giờ nhận, nơi nhận', /A\d{3}/.test(card) && /Phở Hà Nội/.test(card) && /Phở bò ×2/.test(card) && /\d{2}:\d{2}/.test(card) && /Quầy A/.test(card));
  check('T8.2 Thanh trạng thái 4 bước', (await page.locator('.order .progress li').count()) === 4);
  check('Bắt đầu ở "Đã nhận đơn"', (await txt('.order .status')) === 'Đã nhận đơn');
  const cookingOk = await page.waitForFunction(() => document.querySelector('.order .status')?.textContent === 'Đang nấu', null, { timeout: 8000 }).then(() => true, () => false);
  check('Tự chuyển "Đang nấu"', cookingOk, await txt('.order .status'));
  await page.waitForSelector('.order-ready', { timeout: 10000 });
  await page.waitForTimeout(300);
  check('T8.3 Sẵn sàng: toast + số đỏ trên tab', /đã sẵn sàng/.test(await page.locator('.toasts').textContent()) && (await txt('.badge')) === '1');
  await shot('09-ready');
  check('Chưa nhận đồ thì chưa có nút Viết đánh giá', (await page.locator('.order a:has-text("Viết đánh giá")').count()) === 0);
  await page.click('button:has-text("Tôi đã nhận đồ")');
  check('T8.4 "Tôi đã nhận đồ" → Đã nhận đồ + mở nút Viết đánh giá', (await txt('.order .status')) === 'Đã nhận đồ' && (await page.locator('.order a:has-text("Viết đánh giá")').count()) === 1 && (await page.locator('.badge').count()) === 0);

  // ---------- Task 3 ----------
  await page.click('.order a:has-text("Viết đánh giá")');
  await page.waitForSelector('.sheet');
  await page.waitForTimeout(400);
  const rb = await page.locator('.sheet').boundingBox();
  check('T3.1 Form đánh giá dạng bottom sheet (sát đáy màn hình)', (await page.locator('.sheet[role=dialog]').count()) === 1 && Math.abs(rb.y + rb.height - page.viewportSize().height) < 2);
  check('T3.2 Tên hiển thị điền sẵn từ tài khoản', (await page.locator('.sheet input[maxlength="30"]').inputValue()) === NEW.name);
  const sendBtn = page.locator('.sheet-actions button:has-text("Gửi đánh giá")');
  check('T3.3 Chưa chấm đủ 4 mục → không cho gửi', await sendBtn.isDisabled());
  for (const [k, v] of [['Giá', 4], ['Vị', 5], ['Hình thức', 4]]) await page.click(`.sheet button[aria-label="${k} ${v}"]`);
  check('T3.3 Chấm 3/4 mục vẫn khoá', await sendBtn.isDisabled());
  await page.click('.sheet button[aria-label="Vệ sinh 5"]');
  check('T3.3 Đủ 4 mục → mở khoá nút Gửi', await sendBtn.isEnabled());
  await page.fill('.sheet textarea', 'Nước dùng đậm đà, nhận đồ đúng giờ!');
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 4000; c.height = 3000; const x = c.getContext('2d'); const img = x.createImageData(4000, 3000); for (let i = 0; i < img.data.length; i++) img.data[i] = i % 4 === 3 ? 255 : Math.random() * 255; x.putImageData(img, 0, 0); return c.toDataURL('image/jpeg', 0.95).split(',')[1]; });
  const buf = Buffer.from(b64, 'base64');
  await page.setInputFiles('.sheet input[type=file]', { name: 'phone.jpg', mimeType: 'image/jpeg', buffer: buf });
  await page.waitForSelector('.photo-preview', { timeout: 20000 });
  const sizeLabel = await txt('.photo-preview .small');
  check('Ảnh nặng được nén trước khi lưu', +sizeLabel.match(/(\d+)KB/)[1] <= 150, `${(buf.length / 1048576).toFixed(1)} MB → ${sizeLabel}`);
  check('T3.4 Có nút Huỷ và Gửi đánh giá', (await page.locator('.sheet-actions button:has-text("Hủy")').count()) === 1);
  await shot('10-review-sheet');
  await sendBtn.click();
  await page.waitForSelector('.review-list');
  check('T3.4 Gửi xong: toast cảm ơn + đánh giá mới hiện ngay trong tab Đánh giá', /Cảm ơn/.test(await page.locator('.toasts').textContent()) && /Khách Test/.test(await txt('.review')) && /đúng giờ/.test(await txt('.review')));
  await shot('11-review-posted');
  await page.click('.tab:has-text("Đơn của tôi")');
  check('T3.3 Mỗi đơn chỉ đánh giá 1 lần', (await page.locator('.order a:has-text("Viết đánh giá")').count()) === 0 && /Đã đánh giá/.test(await txt('.order')));
  await page.click('.tab:has-text("Vé ăn")');
  check('Đặt bằng vé: trừ 3 suất', /Còn 9 \/ 12 suất/.test(await txt('.ticket')));

  // ---------- Đăng xuất / đăng nhập lại / dữ liệu riêng ----------
  await page.click('.avatar-btn');
  await page.waitForTimeout(400);
  const sheetBox = await page.locator('.sheet').boundingBox();
  const vp = page.viewportSize();
  check('Bấm avatar → xem tài khoản (sheet nằm trọn trong màn hình, sát đáy)', /khachtest01/.test(await txt('.sheet')) && sheetBox.y >= 0 && Math.abs(sheetBox.y + sheetBox.height - vp.height) < 2, JSON.stringify(sheetBox));
  await shot('12-account');
  await page.click('.sheet-foot button:has-text("Đăng xuất")');
  await page.click('.dialog button:has-text("Đăng xuất")');
  check('Đăng xuất → về màn hình đăng nhập', (await page.locator('.auth-form').count()) === 1);
  await page.click('button:has-text("Điền tài khoản demo")');
  await page.click('button[type=submit]');
  await page.waitForSelector('.tabbar');
  await page.click('.tab:has-text("Đơn của tôi")');
  check('Tài khoản demo có sẵn đăng nhập được, không thấy đơn của tài khoản khác', /Bạn chưa có đơn nào/.test(await page.locator('main').textContent()));
  await page.click('.avatar-btn'); await page.click('.sheet-foot button:has-text("Đăng xuất")'); await page.click('.dialog button:has-text("Đăng xuất")');
  await page.fill('input[name=username]', NEW.username); await page.fill('input[name=password]', NEW.password);
  await page.click('button[type=submit]');
  await page.waitForSelector('.tabbar');
  await page.click('.tab:has-text("Đơn của tôi")');
  check('Đăng nhập lại tài khoản mới: thấy lại đơn của mình', (await page.locator('.order').count()) === 1);

  // ---------- Task 10 ----------
  await page.click('.lang-toggle button:has-text("JA")');
  await page.click('.tab:has-text("店舗")');
  check('T10.4 Có cả tiếng Nhật', (await txt('.header-title')) === '店舗一覧');
  await shot('13-ja');

  for (const [r, l, e] of results) console.log(`${r}  ${l}${e && r === 'FAIL' ? '  ← ' + e : ''}`);
  console.log(`\n${results.filter((r) => r[0] === 'PASS').length}/${results.length} PASS`);
  console.log('ERRORS:', JSON.stringify(errors));
  await browser.close();
  if (results.some((r) => r[0] === 'FAIL') || errors.length) process.exitCode = 1;
})().catch((e) => { for (const [r, l] of results) console.log(r, l); console.error(e); process.exit(1); });
