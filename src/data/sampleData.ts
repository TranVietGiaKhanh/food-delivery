import type { Review, Stall, TicketPlan, User } from "../types";

/** Dữ liệu mẫu: 4 quầy với thực đơn, nguyên liệu trong ngày, nơi nhận đồ (task 10). */
export const STALLS: Stall[] = [
  {
    id: "pho",
    code: "A",
    name: { ja: "ハノイ・フォー", vi: "Phở Hà Nội" },
    genre: { ja: "ベトナム麺料理", vi: "Món nước Việt Nam" },
    emoji: "🍜",
    color: "#ef6c3a",
    pickupPlace: { ja: "1階 食堂 Aカウンター", vi: "Quầy A – tầng 1 nhà ăn" },
    openHours: "10:30–14:00",
    prepMinutes: 10,
    menu: [
      { id: "pho-bo", name: { ja: "牛肉フォー", vi: "Phở bò" }, price: 45000, emoji: "🍜", description: { ja: "じっくり煮込んだ牛骨スープ", vi: "Nước dùng xương bò hầm 12 tiếng" } },
      { id: "pho-ga", name: { ja: "鶏肉フォー", vi: "Phở gà" }, price: 40000, emoji: "🍲", description: { ja: "あっさり鶏ガラスープ", vi: "Nước dùng gà thanh ngọt" } },
      { id: "banh-mi", name: { ja: "バインミー", vi: "Bánh mì thịt" }, price: 25000, emoji: "🥖", description: { ja: "パテと焼き豚のサンド", vi: "Pa tê, thịt nướng, đồ chua" } },
      { id: "tra-da", name: { ja: "アイスティー", vi: "Trà đá" }, price: 5000, emoji: "🧊" },
    ],
    ingredients: [
      { id: "i1", name: { ja: "牛肉", vi: "Thịt bò" }, origin: { ja: "ベトナム・モックチャウ", vi: "Mộc Châu, Sơn La" }, supplier: { ja: "モックチャウ畜産", vi: "HTX Chăn nuôi Mộc Châu" }, receivedAt: "06:15", checker: "Nguyễn Văn An" },
      { id: "i2", name: { ja: "フォー麺", vi: "Bánh phở" }, origin: { ja: "ハノイ", vi: "Hà Nội" }, supplier: { ja: "バイン・フォー・ナムディン", vi: "Lò bánh phở Nam Định" }, receivedAt: "05:40", checker: "Nguyễn Văn An" },
      { id: "i3", name: { ja: "香草", vi: "Rau thơm" }, origin: { ja: "ダラット", vi: "Đà Lạt" }, supplier: { ja: "ダラット野菜農園", vi: "Nông trại rau Đà Lạt" }, receivedAt: "06:30", checker: "Trần Thị Bình" },
      { id: "i4", name: { ja: "鶏肉", vi: "Thịt gà" }, origin: { ja: "ドンタップ", vi: "Đồng Tháp" }, supplier: { ja: "CPフーズ", vi: "C.P. Việt Nam" }, receivedAt: "06:05", checker: "Trần Thị Bình" },
    ],
  },
  {
    id: "comtam",
    code: "B",
    name: { ja: "サイゴン・コムタム", vi: "Cơm tấm Sài Gòn" },
    genre: { ja: "ご飯もの", vi: "Cơm" },
    emoji: "🍛",
    color: "#e0a100",
    pickupPlace: { ja: "1階 食堂 Bカウンター", vi: "Quầy B – tầng 1 nhà ăn" },
    openHours: "10:30–14:00",
    prepMinutes: 8,
    menu: [
      { id: "com-suon", name: { ja: "焼き豚コムタム", vi: "Cơm tấm sườn" }, price: 45000, emoji: "🍛", description: { ja: "炭火焼きスペアリブ", vi: "Sườn nướng than hoa" } },
      { id: "com-ga", name: { ja: "鶏の唐揚げご飯", vi: "Cơm gà chiên" }, price: 40000, emoji: "🍗" },
      { id: "canh-chua", name: { ja: "甘酸っぱいスープ", vi: "Canh chua" }, price: 15000, emoji: "🥣" },
      { id: "nuoc-mia", name: { ja: "サトウキビジュース", vi: "Nước mía" }, price: 12000, emoji: "🥤" },
    ],
    ingredients: [
      { id: "i1", name: { ja: "豚スペアリブ", vi: "Sườn heo" }, origin: { ja: "ドンナイ", vi: "Đồng Nai" }, supplier: { ja: "ベトナム・ミート", vi: "Vissan" }, receivedAt: "06:00", checker: "Lê Thị Cúc" },
      { id: "i2", name: { ja: "砕き米", vi: "Gạo tấm" }, origin: { ja: "アンザン", vi: "An Giang" }, supplier: { ja: "メコン米協同組合", vi: "HTX Lúa gạo Mekong" }, receivedAt: "07:10", checker: "Lê Thị Cúc" },
      { id: "i3", name: { ja: "卵", vi: "Trứng gà" }, origin: { ja: "ビンズオン", vi: "Bình Dương" }, supplier: { ja: "バ・フアン", vi: "Ba Huân" }, receivedAt: "06:45", checker: "Phạm Minh Đức" },
    ],
  },
  {
    id: "bento",
    code: "C",
    name: { ja: "和風弁当 さくら", vi: "Cơm hộp Nhật Sakura" },
    genre: { ja: "日本料理", vi: "Món Nhật" },
    emoji: "🍱",
    color: "#d9467a",
    pickupPlace: { ja: "2階 ラウンジ前 Cカウンター", vi: "Quầy C – trước sảnh tầng 2" },
    openHours: "11:00–14:30",
    prepMinutes: 12,
    menu: [
      { id: "karaage", name: { ja: "唐揚げ弁当", vi: "Cơm hộp gà karaage" }, price: 55000, emoji: "🍱" },
      { id: "onigiri", name: { ja: "鮭おにぎり", vi: "Cơm nắm cá hồi" }, price: 20000, emoji: "🍙" },
      { id: "miso", name: { ja: "味噌汁", vi: "Súp miso" }, price: 10000, emoji: "🥢" },
      { id: "matcha", name: { ja: "抹茶ラテ", vi: "Matcha latte" }, price: 25000, emoji: "🍵" },
    ],
    ingredients: [
      { id: "i1", name: { ja: "鶏もも肉", vi: "Đùi gà" }, origin: { ja: "ドンタップ", vi: "Đồng Tháp" }, supplier: { ja: "CPフーズ", vi: "C.P. Việt Nam" }, receivedAt: "06:20", checker: "Sato Yuki" },
      { id: "i2", name: { ja: "鮭", vi: "Cá hồi" }, origin: { ja: "ノルウェー", vi: "Na Uy" }, supplier: { ja: "オーシャンフーズ", vi: "Ocean Foods" }, receivedAt: "05:50", checker: "Sato Yuki" },
      { id: "i3", name: { ja: "米（ジャポニカ）", vi: "Gạo Japonica" }, origin: { ja: "ラムドン", vi: "Lâm Đồng" }, supplier: { ja: "ジャパンライス", vi: "Japan Rice VN" }, receivedAt: "07:00", checker: "Hoàng Thu Hà" },
      { id: "i4", name: { ja: "抹茶パウダー", vi: "Bột matcha" }, origin: { ja: "日本・宇治", vi: "Uji, Nhật Bản" }, supplier: { ja: "宇治茶園", vi: "Uji Tea Farm" }, receivedAt: "08:30", checker: "Hoàng Thu Hà" },
    ],
  },
  {
    id: "salad",
    code: "D",
    name: { ja: "グリーンボウル", vi: "Green Bowl Salad" },
    genre: { ja: "ヘルシー・サラダ", vi: "Salad & đồ uống healthy" },
    emoji: "🥗",
    color: "#2e9d5b",
    pickupPlace: { ja: "1階 中庭側 Dカウンター", vi: "Quầy D – cửa ra sân trong tầng 1" },
    openHours: "10:00–15:00",
    prepMinutes: 6,
    menu: [
      { id: "salad-ga", name: { ja: "グリルチキンサラダ", vi: "Salad gà nướng" }, price: 40000, emoji: "🥗" },
      { id: "sandwich", name: { ja: "全粒粉サンド", vi: "Sandwich nguyên cám" }, price: 35000, emoji: "🥪" },
      { id: "smoothie", name: { ja: "マンゴースムージー", vi: "Sinh tố xoài" }, price: 30000, emoji: "🥭" },
      { id: "fruit", name: { ja: "フルーツカップ", vi: "Cốc trái cây" }, price: 20000, emoji: "🍓" },
    ],
    ingredients: [
      { id: "i1", name: { ja: "レタス", vi: "Xà lách" }, origin: { ja: "ダラット", vi: "Đà Lạt" }, supplier: { ja: "ダラットGAP農園", vi: "Nông trại VietGAP Đà Lạt" }, receivedAt: "06:10", checker: "Vũ Thị Mai" },
      { id: "i2", name: { ja: "マンゴー", vi: "Xoài cát" }, origin: { ja: "ドンタップ", vi: "Đồng Tháp" }, supplier: { ja: "カオラン果樹園", vi: "Vườn xoài Cao Lãnh" }, receivedAt: "07:20", checker: "Vũ Thị Mai" },
      { id: "i3", name: { ja: "鶏むね肉", vi: "Ức gà" }, origin: { ja: "ドンタップ", vi: "Đồng Tháp" }, supplier: { ja: "CPフーズ", vi: "C.P. Việt Nam" }, receivedAt: "06:25", checker: "Đỗ Quang Huy" },
    ],
  },
];

const daysAgo = (d: number, hour = 12) => {
  const x = new Date();
  x.setDate(x.getDate() - d);
  x.setHours(hour, 30, 0, 0);
  return x.toISOString();
};

/** Vài đánh giá mẫu để hiển thị lúc đầu. */
export const SAMPLE_REVIEWS: Review[] = [
  { id: "s1", stallId: "pho", reviewer: "Minh", createdAt: daysAgo(1), scores: { price: 4, taste: 5, look: 4, hygiene: 5 }, comment: "Nước dùng rất đậm đà, quầy sạch sẽ." },
  { id: "s2", stallId: "pho", reviewer: "田中", createdAt: daysAgo(3), scores: { price: 5, taste: 4, look: 4, hygiene: 4 }, comment: "スープが美味しい！" },
  { id: "s3", stallId: "comtam", reviewer: "Lan", createdAt: daysAgo(2), scores: { price: 5, taste: 5, look: 3, hygiene: 3 }, comment: "Sườn ngon, nhưng bàn hơi bừa." },
  { id: "s4", stallId: "comtam", reviewer: "Hùng", createdAt: daysAgo(5), scores: { price: 4, taste: 4, look: 4, hygiene: 4 } },
  { id: "s5", stallId: "bento", reviewer: "佐藤", createdAt: daysAgo(1), scores: { price: 3, taste: 5, look: 5, hygiene: 5 }, comment: "見た目がきれいで、とても清潔です。" },
  { id: "s6", stallId: "bento", reviewer: "Quỳnh", createdAt: daysAgo(4), scores: { price: 3, taste: 4, look: 5, hygiene: 4 }, comment: "Hơi đắt nhưng đáng tiền." },
  { id: "s7", stallId: "salad", reviewer: "Tuấn", createdAt: daysAgo(2), scores: { price: 4, taste: 4, look: 5, hygiene: 5 }, comment: "Rau tươi, đóng hộp gọn gàng." },
  { id: "s8", stallId: "salad", reviewer: "鈴木", createdAt: daysAgo(6), scores: { price: 4, taste: 3, look: 4, hygiene: 5 } },
];

/** Gói vé ăn mặc định (có thể chỉnh sửa trong màn hình Vé ăn). */
export const DEFAULT_TICKET_PLANS: TicketPlan[] = [
  { id: "week", name: { ja: "1週間食事券", vi: "Vé ăn 1 tuần" }, meals: 10, days: 7, price: 380000 },
  { id: "month", name: { ja: "1か月食事券", vi: "Vé ăn 1 tháng" }, meals: 40, days: 30, price: 1400000 },
];

export const findStall = (id: string | null | undefined) => STALLS.find((s) => s.id === id);
export const findMenuItem = (stall: Stall, itemId: string) => stall.menu.find((m) => m.id === itemId);

/** Tài khoản demo có sẵn trên mọi trình duyệt. Mật khẩu chỉ lưu dạng băm. */
export const DEMO_CREDENTIALS = { username: "demo", password: "demo1234" };
export const DEMO_USER: User = {
  id: "u-demo",
  username: "demo",
  displayName: "Khách demo",
  salt: "5eed0d3m0a11ce5a1700ff1ce0b0a7c4",
  passwordHash: "5b16db4c81f236d114d4bccbe53b81242bfb3cb252554dc36b7ce81e9e71a4d0",
  createdAt: "2026-12-01T00:00:00.000Z",
};
