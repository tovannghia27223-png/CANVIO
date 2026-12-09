/* CANVIO P301 — Kho mẫu TalentCraft: 18 bố cục (poster · slide · story · vuông) × bảng màu đã lọc trùng, chuyển sang lớp Poster của CANVIO.
 * Bỏ 200 mẫu web (đã có web cuộn 3D ở P289); ảnh stock thay bằng khung giữ chỗ. Doc dựng lười khi hiển thị/áp mẫu. */
(function(w,d){
'use strict';
if(!w||!d||w.CVTemplateBankP301)return;
var FACT={'palettes':function(exports){
exports.PALETTE_MOODS = exports.palettesById = exports.HR_PALETTES = void 0;
/** Bảng màu dành cho ấn phẩm tuyển dụng: trầm, in tốt, không chói. */
exports.HR_PALETTES = [
    { id: "paper-ink", name: "Giấy & mực", ink: "#14202A", accent: "#D9502B", mid: "#8C9AA5", soft: "#E8E0D2", paper: "#F6F2EA", mood: "Trung tính" },
    { id: "forest", name: "Rừng thông", ink: "#0F3D3E", accent: "#B9893F", mid: "#6E8F83", soft: "#DCE7DF", paper: "#F4F7F2", mood: "Thiên nhiên" },
    { id: "navy", name: "Biển đêm", ink: "#1F4E79", accent: "#E2793B", mid: "#7FA6C4", soft: "#DEE8F1", paper: "#F5F8FB", mood: "Doanh nghiệp" },
    { id: "wine", name: "Rượu vang", ink: "#5B1F2A", accent: "#C98A4B", mid: "#A4727A", soft: "#EFDFE1", paper: "#FAF3F3", mood: "Cao cấp" },
    { id: "sage", name: "Xô thơm", ink: "#3B5B3B", accent: "#C0723F", mid: "#8FA98B", soft: "#E3EBDD", paper: "#F6F9F2", mood: "Thiên nhiên" },
    { id: "charcoal", name: "Than chì", ink: "#242424", accent: "#E0A33C", mid: "#8F8F8F", soft: "#E6E6E6", paper: "#F7F7F5", mood: "Trung tính" },
    { id: "teal", name: "Ngọc lam", ink: "#0E4F52", accent: "#E4694F", mid: "#6FA3A6", soft: "#D8E9E8", paper: "#F3FAF9", mood: "Thiên nhiên" },
    { id: "plum", name: "Mận chín", ink: "#3F2547", accent: "#C2703D", mid: "#8E7396", soft: "#E7DCEB", paper: "#F9F5FA", mood: "Sáng tạo" },
    { id: "ochre", name: "Đất nung", ink: "#4A3520", accent: "#C25B2E", mid: "#A89070", soft: "#EDE2D0", paper: "#FBF6EC", mood: "Thiên nhiên" },
    { id: "sky", name: "Trời sớm", ink: "#17445C", accent: "#E4633F", mid: "#7FA8BC", soft: "#DDEBF2", paper: "#F4FAFD", mood: "Doanh nghiệp" },
    { id: "midnight", name: "Nửa đêm", ink: "#141F38", accent: "#2C35B4", mid: "#6D7EA7", soft: "#D6DBE6", paper: "#F3F4F6", mood: "Doanh nghiệp" },
    { id: "steel", name: "Thép xanh", ink: "#1C2830", accent: "#44639D", mid: "#798C9A", soft: "#DADFE2", paper: "#F4F5F6", mood: "Doanh nghiệp" },
    { id: "graphite", name: "Than mờ", ink: "#22252A", accent: "#4A5296", mid: "#79849A", soft: "#DCDDE0", paper: "#F4F5F5", mood: "Doanh nghiệp" },
    { id: "indigo", name: "Chàm sâu", ink: "#1A1637", accent: "#5F31B0", mid: "#766FA4", soft: "#D9D7E5", paper: "#F4F3F6", mood: "Doanh nghiệp" },
    { id: "royal", name: "Hoàng gia", ink: "#131739", accent: "#3E29B7", mid: "#6B70A8", soft: "#D6D7E6", paper: "#F3F3F7", mood: "Doanh nghiệp" },
    { id: "cobalt", name: "Coban", ink: "#11233B", accent: "#2040C1", mid: "#6685AE", soft: "#D4DDE7", paper: "#F3F5F7", mood: "Doanh nghiệp" },
    { id: "arctic", name: "Băng tuyết", ink: "#192D33", accent: "#3A72A6", mid: "#75949F", soft: "#D8E1E3", paper: "#F4F5F6", mood: "Doanh nghiệp" },
    { id: "olive", name: "Ô liu", ink: "#2A311C", accent: "#6D9E42", mid: "#909B79", soft: "#E0E2D9", paper: "#F5F6F4", mood: "Thiên nhiên" },
    { id: "moss", name: "Rêu đá", ink: "#202F1D", accent: "#469B4B", mid: "#7F9A79", soft: "#DBE2DA", paper: "#F4F6F4", mood: "Thiên nhiên" },
    { id: "clay", name: "Đất sét", ink: "#352118", accent: "#AB7836", mid: "#A18272", soft: "#E4DCD8", paper: "#F6F4F3", mood: "Thiên nhiên" },
    { id: "cocoa", name: "Cacao", ink: "#33251A", accent: "#A4823C", mid: "#9E8776", soft: "#E3DDD9", paper: "#F6F5F4", mood: "Thiên nhiên" },
    { id: "pine", name: "Tùng xanh", ink: "#19332A", accent: "#3AA698", mid: "#759F8F", soft: "#D8E3DF", paper: "#F4F6F5", mood: "Thiên nhiên" },
    { id: "lagoon", name: "Đầm phá", ink: "#183435", accent: "#378BAA", mid: "#729FA1", soft: "#D8E4E4", paper: "#F3F6F6", mood: "Thiên nhiên" },
    { id: "sand", name: "Cát mịn", ink: "#342A19", accent: "#A89938", mid: "#A09074", soft: "#E4DFD8", paper: "#F6F5F4", mood: "Thiên nhiên" },
    { id: "coral", name: "San hô", ink: "#3B1711", accent: "#BF5B22", mid: "#AD7067", soft: "#E7D7D5", paper: "#F7F3F3", mood: "Sáng tạo" },
    { id: "magenta", name: "Cánh sen", ink: "#39132E", accent: "#B7296B", mid: "#A86B96", soft: "#E6D6E1", paper: "#F7F3F6", mood: "Sáng tạo" },
    { id: "violet", name: "Tím huỳnh quang", ink: "#271438", accent: "#952CB4", mid: "#8C6DA7", soft: "#DED6E6", paper: "#F5F3F6", mood: "Sáng tạo" },
    { id: "lime", name: "Chanh tươi", ink: "#2A3814", accent: "#5EB42C", mid: "#90A76D", soft: "#DFE6D6", paper: "#F5F6F3", mood: "Sáng tạo" },
    { id: "tangerine", name: "Quýt chín", ink: "#3B2511", accent: "#C3911D", mid: "#B38761", soft: "#E8DDD3", paper: "#F7F5F2", mood: "Sáng tạo" },
    { id: "azure", name: "Xanh ngọc bích", ink: "#112F3B", accent: "#236BBE", mid: "#6797AC", soft: "#D5E1E7", paper: "#F3F6F7", mood: "Sáng tạo" },
    { id: "bubblegum", name: "Kẹo cao su", ink: "#3B1121", accent: "#BE2337", mid: "#AC6781", soft: "#E7D5DB", paper: "#F7F3F4", mood: "Pastel" },
    { id: "lavender", name: "Oải hương", ink: "#241736", accent: "#8333AE", mid: "#8570A3", soft: "#DDD7E5", paper: "#F5F3F6", mood: "Pastel" },
    { id: "mint", name: "Bạc hà", ink: "#19342B", accent: "#38A89D", mid: "#74A091", soft: "#D8E4E0", paper: "#F4F6F5", mood: "Pastel" },
    { id: "peach", name: "Đào chín", ink: "#3B2111", accent: "#C3811D", mid: "#B08064", soft: "#E8DBD4", paper: "#F7F4F3", mood: "Pastel" },
    { id: "butter", name: "Bơ vàng", ink: "#3B3111", accent: "#C3C31D", mid: "#B09E64", soft: "#E8E3D4", paper: "#F7F6F3", mood: "Pastel" },
    { id: "powder", name: "Phấn xanh", ink: "#152937", accent: "#2F5AB2", mid: "#6E8DA5", soft: "#D7DFE5", paper: "#F3F5F6", mood: "Pastel" },
    { id: "noir", name: "Đen tuyền", ink: "#F4F1F1", accent: "#A48C84", mid: "#6B6B6B", soft: "#2B2B2B", paper: "#141414", mood: "Nền tối" },
    { id: "night-blue", name: "Xanh đêm", ink: "#F1F2F4", accent: "#5454D4", mid: "#556081", soft: "#252832", paper: "#101219", mood: "Nền tối" },
    { id: "forest-night", name: "Rừng đêm", ink: "#F1F4F2", accent: "#5EC9AF", mid: "#5A7C6B", soft: "#26312B", paper: "#111814", mood: "Nền tối" },
    { id: "wine-night", name: "Vang đêm", ink: "#F4F1F2", accent: "#CF5959", mid: "#7E5861", soft: "#312528", paper: "#181012", mood: "Nền tối" },
    { id: "gold-ink", name: "Mực & vàng", ink: "#372C16", accent: "#B0A331", mid: "#A4926F", soft: "#E5E0D7", paper: "#F6F5F3", mood: "Cao cấp" },
    { id: "emerald", name: "Ngọc lục bảo", ink: "#15372D", accent: "#2FB2A9", mid: "#6EA595", soft: "#D7E5E1", paper: "#F3F6F5", mood: "Cao cấp" },
    { id: "sapphire", name: "Lam ngọc", ink: "#121E3A", accent: "#252FBB", mid: "#697DAA", soft: "#D5DAE6", paper: "#F3F4F7", mood: "Cao cấp" },
    { id: "burgundy", name: "Đỏ rượu", ink: "#36171C", accent: "#AE3B33", mid: "#A37079", soft: "#E5D7D9", paper: "#F6F3F4", mood: "Cao cấp" },
    { id: "amethyst", name: "Thạch anh tím", ink: "#2B1835", accent: "#9F36AB", mid: "#9272A1", soft: "#E0D8E4", paper: "#F5F3F6", mood: "Cao cấp" },
    { id: "bronze", name: "Đồng cổ", ink: "#362717", accent: "#AE9133", mid: "#A38B70", soft: "#E5DED7", paper: "#F6F5F3", mood: "Cao cấp" },
    { id: "slate", name: "Đá phiến", ink: "#20262C", accent: "#4A5E96", mid: "#798A9A", soft: "#DBDEE0", paper: "#F4F5F5", mood: "Trung tính" },
    { id: "stone", name: "Đá xám", ink: "#2A2623", accent: "#96824A", mid: "#9A8A79", soft: "#DFDEDC", paper: "#F5F5F4", mood: "Trung tính" },
    { id: "ivory", name: "Ngà voi", ink: "#2D291F", accent: "#968F4A", mid: "#9A8F79", soft: "#E1DFDB", paper: "#F5F5F4", mood: "Trung tính" },
    { id: "ash", name: "Tro nhạt", ink: "#242629", accent: "#4A5E96", mid: "#798A9A", soft: "#DDDEDF", paper: "#F5F5F5", mood: "Trung tính" },
];
const palettesById = (id) => { var _a; return (_a = exports.HR_PALETTES.find((p) => p.id === id)) !== null && _a !== void 0 ? _a : exports.HR_PALETTES[0]; };
exports.palettesById = palettesById;
/** Các nhóm cảm xúc để lọc nhanh trong kho. */
exports.PALETTE_MOODS = [
    ...new Set(exports.HR_PALETTES.map((p) => p.mood).filter(Boolean)),
];

},
'templatesGen':function(exports){
exports.GENERATED_TEMPLATES = void 0;
const palettes_1 = req("palettes");
/**
 * Sinh mẫu thiết kế từ công thức: bố cục × bảng màu.
 * Doc được dựng LƯỜI (chỉ khi thẻ mẫu thật sự hiển thị) để bundle không phình.
 */
const SANS = "'Be Vietnam Pro', sans-serif";
const SERIF = "'Playfair Display', serif";
let seq = 0;
const nid = (p) => `${p}-${++seq}`;
/** Hiệu ứng chuyển động gắn sẵn vào phần tử — xem được ngay trong trình biên tập. */
const ANIM = {
    up: {
        name: "tc-rise",
        keyframes: "from { opacity: 0; transform: translateY(46px) } to { opacity: 1; transform: translateY(0) }",
        duration: 0.85,
        easing: "cubic-bezier(.22,1,.36,1)",
        delay: 0,
    },
    fade: {
        name: "tc-fade",
        keyframes: "from { opacity: 0 } to { opacity: 1 }",
        duration: 0.9,
        easing: "ease-out",
        delay: 0,
    },
    zoom: {
        name: "tc-zoom",
        keyframes: "from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: scale(1) }",
        duration: 1.1,
        easing: "cubic-bezier(.22,1,.36,1)",
        delay: 0,
    },
    slide: {
        name: "tc-slide",
        keyframes: "from { opacity: 0; transform: translateX(-60px) } to { opacity: 1; transform: translateX(0) }",
        duration: 0.9,
        easing: "cubic-bezier(.22,1,.36,1)",
        delay: 0,
    },
    pop: {
        name: "tc-pop",
        keyframes: "0% { opacity: 0; transform: scale(.82) } 60% { opacity: 1; transform: scale(1.04) } 100% { transform: scale(1) }",
        duration: 0.75,
        easing: "cubic-bezier(.22,1,.36,1)",
        delay: 0,
    },
    flip: {
        name: "tc-flip",
        keyframes: "from { opacity: 0; transform: perspective(900px) rotateY(-22deg) } to { opacity: 1; transform: perspective(900px) rotateY(0) }",
        duration: 1,
        easing: "cubic-bezier(.22,1,.36,1)",
        delay: 0,
    },
};
const withDelay = (a, delay) => ({ ...ANIM[a], delay });
const T = (o) => { var _a, _b; return ({
    id: nid("txt"),
    type: "text",
    x: 0,
    y: 0,
    w: 600,
    h: Math.round(((_a = o.fontSize) !== null && _a !== void 0 ? _a : 32) * ((_b = o.lineHeight) !== null && _b !== void 0 ? _b : 1.35) * 1.25),
    rotation: 0,
    opacity: 1,
    fontFamily: SANS,
    fontSize: 32,
    fontWeight: 400,
    color: "#14202A",
    align: "left",
    lineHeight: 1.35,
    letterSpacing: 0,
    ...o,
}); };
const S = (o) => ({
    id: nid("shp"),
    type: "shape",
    rotation: 0,
    opacity: 1,
    shape: "rect",
    fill: "#D9502B",
    stroke: "transparent",
    strokeWidth: 0,
    radius: 0,
    ...o,
});
const I = (o) => ({
    id: nid("img"),
    type: "image",
    rotation: 0,
    opacity: 1,
    radius: 0,
    fit: "cover",
    ...o,
});
const PHOTOS = [
    "/generated/team.jpg",
    "/generated/office2.jpg",
    "/generated/meeting2.jpg",
    "/generated/handshake.jpg",
    "/generated/portrait-w.jpg",
    "/generated/portrait-m.jpg",
    "/generated/training.jpg",
    "/generated/creative.jpg",
    "/generated/retail.jpg",
    "/generated/warehouse.jpg",
];
const pick = (i) => PHOTOS[i % PHOTOS.length];
/* ------------------------------------------------------------------ POSTER A4 */
const POSTER_LAYOUTS = {
    "poster-hero": {
        w: 1240,
        h: 1754,
        label: "Poster tiêu đề lớn",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1240, h: 1754, fill: p.paper, name: "Nền" }),
            S({ x: 0, y: 0, w: 18, h: 1754, fill: p.accent, name: "Dải dọc", anim: withDelay("fade", 0) }),
            T({ x: 78, y: 92, w: 700, text: "TUYỂN DỤNG · " + p.name.toUpperCase(), fontSize: 24, fontWeight: 700, letterSpacing: 4, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0.05) }),
            T({ x: 78, y: 146, w: 860, h: 300, text: "Trưởng nhóm\nKinh doanh", fontFamily: SERIF, fontSize: 108, fontWeight: 700, lineHeight: 1.02, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            S({ x: 78, y: 470, w: 120, h: 8, radius: 4, fill: p.accent, name: "Gạch nhấn", anim: withDelay("up", 0.22) }),
            T({ x: 78, y: 520, w: 620, h: 120, text: "Thu nhập 25 – 35 triệu\nToàn thời gian · Quận 1, TP.HCM", fontSize: 30, lineHeight: 1.6, color: p.ink, opacity: 0.78, name: "Thông tin", anim: withDelay("up", 0.3) }),
            I({ x: 78, y: 700, w: 1084, h: 560, src: pick(i), radius: 14, name: "Ảnh chính", anim: withDelay("zoom", 0.16) }),
            S({ x: 78, y: 1300, w: 1084, h: 2, fill: p.mid, opacity: 0.35, name: "Đường chia" }),
            T({ x: 78, y: 1336, w: 1084, h: 150, text: "Bạn thích làm việc với con số, thích dẫn dắt đội nhóm và muốn thu nhập không giới hạn?", fontSize: 30, lineHeight: 1.5, color: p.ink, opacity: 0.85, name: "Mô tả", anim: withDelay("up", 0.4) }),
            S({ x: 78, y: 1540, w: 1084, h: 108, radius: 54, fill: p.ink, name: "Nút CTA", anim: withDelay("pop", 0.5) }),
            T({ x: 78, y: 1572, w: 1084, text: "GỬI CV: hr@congty.vn · 028 3822 6688", fontSize: 28, fontWeight: 600, color: p.paper, align: "center", name: "CTA", anim: withDelay("fade", 0.6) }),
        ],
    },
    "poster-photo": {
        w: 1240,
        h: 1754,
        label: "Poster ảnh toàn khổ",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1240, h: 1754, fill: p.ink, name: "Nền" }),
            I({ x: 0, y: 0, w: 1240, h: 1100, src: pick(i + 2), radius: 0, name: "Ảnh nền", anim: withDelay("zoom", 0) }),
            S({ x: 0, y: 640, w: 1240, h: 460, fill: p.ink, opacity: 0.72, name: "Lớp tối" }),
            T({ x: 80, y: 700, w: 1080, text: "CHÚNG TÔI ĐANG TÌM", fontSize: 26, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0.1) }),
            T({ x: 80, y: 756, w: 1080, h: 260, text: "Chuyên viên\nTuyển dụng", fontFamily: SERIF, fontSize: 104, fontWeight: 700, lineHeight: 1.04, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.16) }),
            S({ x: 0, y: 1100, w: 1240, h: 654, fill: p.paper, name: "Khối dưới" }),
            T({ x: 80, y: 1160, w: 1080, h: 240, text: "Môi trường trẻ, lộ trình thăng tiến rõ ràng, làm 5 ngày/tuần và có thưởng theo dự án.", fontSize: 32, lineHeight: 1.55, color: p.ink, name: "Mô tả", anim: withDelay("up", 0.3) }),
            S({ x: 80, y: 1420, w: 520, h: 120, radius: 16, fill: p.soft, name: "Hộp lương" }),
            T({ x: 108, y: 1448, w: 480, text: "12 – 20 triệu", fontSize: 40, fontWeight: 700, color: p.ink, name: "Lương", anim: withDelay("pop", 0.4) }),
            T({ x: 108, y: 1500, w: 480, text: "Thỏa thuận theo năng lực", fontSize: 22, color: p.ink, opacity: 0.6, name: "Ghi chú lương" }),
            S({ x: 640, y: 1420, w: 520, h: 120, radius: 16, fill: p.accent, name: "Hộp CTA", anim: withDelay("pop", 0.46) }),
            T({ x: 640, y: 1456, w: 520, text: "Ứng tuyển ngay", fontSize: 36, fontWeight: 700, color: p.paper, align: "center", name: "CTA" }),
            T({ x: 80, y: 1600, w: 1080, text: `hotro@${"congty"}.vn · 028 3822 6688 · ${p.name}`, fontSize: 24, color: p.ink, opacity: 0.55, name: "Liên hệ" }),
        ],
    },
    "poster-split": {
        w: 1240,
        h: 1754,
        label: "Poster hai cột",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1240, h: 1754, fill: p.paper, name: "Nền" }),
            S({ x: 700, y: 0, w: 540, h: 1754, fill: p.soft, name: "Cột phải" }),
            I({ x: 760, y: 120, w: 420, h: 620, src: pick(i + 4), radius: 200, name: "Ảnh tròn", anim: withDelay("zoom", 0.1) }),
            T({ x: 760, y: 800, w: 420, h: 200, text: "4 vị trí\nđang mở", fontFamily: SERIF, fontSize: 66, fontWeight: 700, lineHeight: 1.1, color: p.ink, align: "center", name: "Số vị trí", anim: withDelay("up", 0.3) }),
            T({ x: 760, y: 1030, w: 420, text: "Sales · Marketing · CSKH · Kế toán", fontSize: 24, align: "center", color: p.ink, opacity: 0.65, name: "Danh sách" }),
            T({ x: 80, y: 120, w: 560, text: "CƠ HỘI NGHỀ NGHIỆP", fontSize: 24, fontWeight: 700, letterSpacing: 4, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0.05) }),
            T({ x: 80, y: 180, w: 580, h: 420, text: "Gia nhập\nđội ngũ\ncủa chúng tôi", fontFamily: SERIF, fontSize: 96, fontWeight: 700, lineHeight: 1.06, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.12) }),
            T({ x: 80, y: 640, w: 560, h: 300, text: "• Lương cứng + hoa hồng\n• Bảo hiểm đầy đủ, 14 ngày phép\n• Đào tạo 2 tuần có lương\n• Laptop và điện thoại công ty", fontSize: 28, lineHeight: 1.9, color: p.ink, opacity: 0.8, name: "Quyền lợi", anim: withDelay("up", 0.26) }),
            S({ x: 80, y: 1000, w: 560, h: 3, fill: p.mid, opacity: 0.4, name: "Đường chia" }),
            T({ x: 80, y: 1040, w: 560, h: 180, text: "Gửi CV trước 30/12\nPhỏng vấn trong 48 giờ", fontSize: 30, lineHeight: 1.6, color: p.ink, name: "Hạn nộp", anim: withDelay("up", 0.4) }),
            I({ x: 80, y: 1260, w: 560, h: 300, src: pick(i + 6), radius: 16, name: "Ảnh văn phòng", anim: withDelay("flip", 0.5) }),
            S({ x: 80, y: 1600, w: 560, h: 82, radius: 41, fill: p.accent, name: "Nút", anim: withDelay("pop", 0.6) }),
            T({ x: 80, y: 1624, w: 560, text: "ỨNG TUYỂN NGAY", fontSize: 26, fontWeight: 700, color: p.paper, align: "center", name: "CTA" }),
        ],
    },
    "poster-minimal": {
        w: 1240,
        h: 1754,
        label: "Poster tối giản",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1240, h: 1754, fill: p.paper, name: "Nền" }),
            S({ x: 60, y: 60, w: 1120, h: 1634, fill: "transparent", stroke: p.ink, strokeWidth: 3, name: "Khung viền", anim: withDelay("fade", 0) }),
            T({ x: 120, y: 150, w: 1000, text: p.name.toUpperCase(), fontSize: 22, fontWeight: 600, letterSpacing: 6, color: p.mid, align: "center", name: "Thương hiệu" }),
            T({ x: 120, y: 300, w: 1000, h: 340, text: "Tuyển\nNhân viên\nKinh doanh", fontFamily: SERIF, fontSize: 118, fontWeight: 700, lineHeight: 1.05, color: p.ink, align: "center", name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            S({ x: 560, y: 700, w: 120, h: 3, fill: p.accent, name: "Gạch", anim: withDelay("fade", 0.3) }),
            T({ x: 200, y: 760, w: 840, h: 220, text: "Nơi bạn được đo bằng kết quả,\nkhông phải bằng số năm thâm niên.", fontSize: 34, lineHeight: 1.6, color: p.ink, opacity: 0.75, align: "center", name: "Thông điệp", anim: withDelay("up", 0.38) }),
            I({ x: 340, y: 1030, w: 560, h: 420, src: pick(i + 1), radius: 280, name: "Ảnh", anim: withDelay("zoom", 0.26) }),
            T({ x: 120, y: 1530, w: 1000, text: "hr@congty.vn · 028 3822 6688", fontSize: 30, fontWeight: 600, color: p.ink, align: "center", name: "Liên hệ", anim: withDelay("fade", 0.55) }),
            T({ x: 120, y: 1580, w: 1000, text: "Hạn nhận hồ sơ: 30/12", fontSize: 24, color: p.mid, align: "center", name: "Hạn", anim: withDelay("fade", 0.62) }),
        ],
    },
    "poster-grid": {
        w: 1240,
        h: 1754,
        label: "Poster lưới thông tin",
        build: (p, i) => {
            const boxes = [
                ["LƯƠNG", "18 – 25 tr"],
                ["HÌNH THỨC", "Toàn thời gian"],
                ["ĐỊA ĐIỂM", "Quận 1, TP.HCM"],
                ["KINH NGHIỆM", "1 năm trở lên"],
            ];
            const els = [
                S({ x: 0, y: 0, w: 1240, h: 1754, fill: p.paper, name: "Nền" }),
                S({ x: 0, y: 0, w: 1240, h: 500, fill: p.ink, name: "Khối đầu" }),
                T({ x: 80, y: 90, w: 900, text: "WE ARE HIRING", fontSize: 24, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 80, y: 150, w: 1080, h: 260, text: "Chuyên viên\nMarketing", fontFamily: SERIF, fontSize: 104, fontWeight: 700, lineHeight: 1.04, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            boxes.forEach(([label, value], k) => {
                const col = k % 2;
                const row = Math.floor(k / 2);
                const x = 80 + col * 550;
                const y = 560 + row * 260;
                els.push(S({ x, y, w: 510, h: 220, radius: 18, fill: p.soft, name: `Hộp ${k + 1}`, anim: withDelay("pop", 0.2 + k * 0.08) }));
                els.push(T({ x: x + 30, y: y + 40, w: 450, text: label, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: p.accent, name: `Nhãn ${k + 1}` }));
                els.push(T({ x: x + 30, y: y + 92, w: 450, h: 90, text: value, fontSize: 40, fontWeight: 700, lineHeight: 1.25, color: p.ink, name: `Giá trị ${k + 1}` }));
            });
            els.push(I({ x: 80, y: 1110, w: 1080, h: 380, src: pick(i + 3), radius: 18, name: "Ảnh", anim: withDelay("zoom", 0.5) }));
            els.push(S({ x: 80, y: 1530, w: 1080, h: 96, radius: 48, fill: p.ink, name: "Nút", anim: withDelay("pop", 0.58) }));
            els.push(T({ x: 80, y: 1562, w: 1080, text: "GỬI CV: hr@congty.vn", fontSize: 28, fontWeight: 600, color: p.paper, align: "center", name: "CTA" }));
            return els;
        },
    },
};
/* ------------------------------------------------------------------ SLIDE 16:9 */
const SLIDE_LAYOUTS = {
    "slide-cover": {
        w: 1920,
        h: 1080,
        label: "Slide bìa",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.paper, name: "Nền" }),
            I({ x: 1080, y: 0, w: 840, h: 1080, src: pick(i), radius: 0, name: "Ảnh phải", anim: withDelay("fade", 0) }),
            S({ x: 0, y: 0, w: 1080, h: 1080, fill: p.paper, name: "Khối chữ" }),
            T({ x: 110, y: 210, w: 900, text: "BÁO CÁO TUYỂN DỤNG Q4", fontSize: 24, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0.05) }),
            T({ x: 110, y: 280, w: 900, h: 320, text: "Tăng trưởng\nđội ngũ 2026", fontFamily: SERIF, fontSize: 108, fontWeight: 700, lineHeight: 1.05, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.12) }),
            S({ x: 110, y: 640, w: 130, h: 6, fill: p.accent, name: "Gạch", anim: withDelay("fade", 0.3) }),
            T({ x: 110, y: 690, w: 820, h: 120, text: "Phòng Nhân sự · 08/12/2026", fontSize: 30, color: p.ink, opacity: 0.65, name: "Phụ đề", anim: withDelay("up", 0.36) }),
            T({ x: 110, y: 940, w: 820, text: "01", fontSize: 34, fontWeight: 700, color: p.mid, name: "Số trang" }),
        ],
    },
    "slide-stats": {
        w: 1920,
        h: 1080,
        label: "Slide số liệu",
        build: (p) => {
            const stats = [
                ["128", "hồ sơ nhận được"],
                ["34", "ứng viên vào vòng 2"],
                ["12", "người nhận việc"],
            ];
            const els = [
                S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.ink, name: "Nền" }),
                T({ x: 120, y: 110, w: 1000, text: "KẾT QUẢ TUYỂN DỤNG", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 120, y: 160, w: 1500, h: 140, text: "Ba tháng, ba con số", fontFamily: SERIF, fontSize: 84, fontWeight: 700, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            stats.forEach(([n, label], k) => {
                const x = 120 + k * 580;
                els.push(S({ x, y: 400, w: 520, h: 420, radius: 24, fill: p.paper, opacity: 0.08, name: `Hộp ${k + 1}`, anim: withDelay("pop", 0.2 + k * 0.1) }));
                els.push(T({ x: x + 40, y: 470, w: 440, text: n, fontSize: 150, fontWeight: 700, color: k === 1 ? p.accent : p.paper, name: `Số ${k + 1}`, anim: withDelay("up", 0.3 + k * 0.12) }));
                els.push(T({ x: x + 40, y: 660, w: 440, h: 100, text: label, fontSize: 32, color: p.paper, opacity: 0.75, name: `Nhãn số ${k + 1}`, anim: withDelay("fade", 0.5 + k * 0.1) }));
            });
            els.push(T({ x: 120, y: 900, w: 1680, text: "Nguồn: dữ liệu nội bộ ATS, tháng 10 – 12/2026", fontSize: 22, color: p.paper, opacity: 0.45, name: "Nguồn" }));
            return els;
        },
    },
    "slide-steps": {
        w: 1920,
        h: 1080,
        label: "Slide quy trình",
        build: (p) => {
            const steps = ["Đăng tin", "Sàng lọc", "Phỏng vấn", "Nhận việc"];
            const els = [
                S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.paper, name: "Nền" }),
                T({ x: 120, y: 110, w: 1200, text: "QUY TRÌNH 4 BƯỚC", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 120, y: 160, w: 1500, h: 130, text: "Từ CV đến ngày đầu tiên", fontFamily: SERIF, fontSize: 80, fontWeight: 700, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            steps.forEach((label, k) => {
                const x = 150 + k * 420;
                els.push(S({ x, y: 430, w: 150, h: 150, radius: 75, fill: k === 3 ? p.accent : p.ink, name: `Vòng ${k + 1}`, anim: withDelay("pop", 0.2 + k * 0.1) }));
                els.push(T({ x, y: 478, w: 150, text: String(k + 1), fontSize: 56, fontWeight: 700, color: p.paper, align: "center", name: `Số ${k + 1}` }));
                els.push(T({ x: x - 40, y: 620, w: 230, h: 90, text: label, fontSize: 34, fontWeight: 600, color: p.ink, align: "center", name: `Bước ${k + 1}`, anim: withDelay("up", 0.4 + k * 0.1) }));
                if (k < 3)
                    els.push(S({ x: x + 170, y: 500, w: 220, h: 4, fill: p.mid, opacity: 0.5, name: `Mũi tên ${k + 1}` }));
            });
            els.push(I({ x: 120, y: 800, w: 1680, h: 180, src: "/generated/office2.jpg", radius: 20, name: "Ảnh chân", anim: withDelay("zoom", 0.6) }));
            return els;
        },
    },
    "slide-compare": {
        w: 1920,
        h: 1080,
        label: "Slide so sánh",
        build: (p) => [
            S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.paper, name: "Nền" }),
            T({ x: 120, y: 100, w: 1400, text: "PHỎNG VẤN: NÊN VÀ CHƯA NÊN", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
            S({ x: 120, y: 200, w: 810, h: 720, radius: 24, fill: p.soft, name: "Cột trái", anim: withDelay("slide", 0.1) }),
            S({ x: 990, y: 200, w: 810, h: 720, radius: 24, fill: p.ink, name: "Cột phải", anim: withDelay("slide", 0.2) }),
            T({ x: 180, y: 250, w: 690, text: "Nên làm", fontSize: 44, fontWeight: 700, color: p.ink, name: "Tiêu đề trái" }),
            T({ x: 1050, y: 250, w: 690, text: "Chưa nên", fontSize: 44, fontWeight: 700, color: p.paper, name: "Tiêu đề phải" }),
            T({ x: 180, y: 350, w: 700, h: 520, text: "• Kể câu chuyện có số liệu\n• Hỏi lại khi chưa rõ ý\n• Nêu câu hỏi về đội nhóm\n• Chuẩn bị 2 ví dụ thất bại\n• Gửi lời cảm ơn sau buổi", fontSize: 30, lineHeight: 2.05, color: p.ink, opacity: 0.8, name: "Danh sách trái", anim: withDelay("up", 0.3) }),
            T({ x: 1050, y: 350, w: 700, h: 520, text: "• Học thuộc câu trả lời mẫu\n• Nói xấu công ty cũ\n• Hỏi lương ngay câu đầu\n• Nhận mình giỏi mọi thứ\n• Im lặng khi bị hỏi khó", fontSize: 30, lineHeight: 2.05, color: p.paper, opacity: 0.78, name: "Danh sách phải", anim: withDelay("up", 0.4) }),
        ],
    },
    "slide-quote": {
        w: 1920,
        h: 1080,
        label: "Slide trích dẫn",
        build: (p) => [
            S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.ink, name: "Nền" }),
            S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.accent, opacity: 0.08, name: "Lớp màu" }),
            T({ x: 150, y: 130, w: 400, text: "“", fontFamily: SERIF, fontSize: 320, color: p.accent, name: "Ngoặc", anim: withDelay("pop", 0) }),
            T({ x: 260, y: 330, w: 1400, h: 420, text: "Tuyển đúng người không làm công ty mạnh hơn.\nTuyển đúng người rồi để họ phát triển mới làm được điều đó.", fontFamily: SERIF, fontSize: 58, lineHeight: 1.45, color: p.paper, name: "Trích dẫn", anim: withDelay("up", 0.15) }),
            S({ x: 260, y: 790, w: 120, h: 4, fill: p.accent, name: "Gạch", anim: withDelay("fade", 0.4) }),
            T({ x: 260, y: 830, w: 900, text: "Trần Mai Anh · Giám đốc Nhân sự", fontSize: 28, color: p.paper, opacity: 0.65, name: "Tác giả", anim: withDelay("fade", 0.5) }),
        ],
    },
    "slide-team": {
        w: 1920,
        h: 1080,
        label: "Slide đội ngũ",
        build: (p, i) => {
            const people = [
                ["Nguyễn Hà", "Tuyển dụng"],
                ["Trần Minh", "Đào tạo"],
                ["Lê Thảo", "C&B"],
            ];
            const els = [
                S({ x: 0, y: 0, w: 1920, h: 1080, fill: p.paper, name: "Nền" }),
                T({ x: 120, y: 110, w: 1200, text: "ĐỘI NGŨ NHÂN SỰ", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 120, y: 160, w: 1500, h: 130, text: "Người đồng hành của bạn", fontFamily: SERIF, fontSize: 78, fontWeight: 700, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            people.forEach(([name, role], k) => {
                const x = 180 + k * 520;
                els.push(I({ x, y: 400, w: 340, h: 340, src: pick(i + k + 4), radius: 170, name: `Ảnh ${k + 1}`, anim: withDelay("zoom", 0.2 + k * 0.12) }));
                els.push(T({ x: x - 40, y: 780, w: 420, text: name, fontSize: 40, fontWeight: 700, color: p.ink, align: "center", name: `Tên ${k + 1}`, anim: withDelay("up", 0.4 + k * 0.1) }));
                els.push(T({ x: x - 40, y: 840, w: 420, text: role, fontSize: 28, color: p.ink, opacity: 0.6, align: "center", name: `Vai trò ${k + 1}` }));
            });
            return els;
        },
    },
};
/* ------------------------------------------------------------------ STORY 9:16 */
const STORY_LAYOUTS = {
    "story-bold": {
        w: 1080,
        h: 1920,
        label: "Story tiêu đề lớn",
        build: (p, i) => [
            S({ x: 0, y: 0, w: 1080, h: 1920, fill: p.ink, name: "Nền" }),
            T({ x: 90, y: 220, w: 900, text: "TUYỂN GẤP", fontSize: 30, fontWeight: 700, letterSpacing: 8, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
            T({ x: 90, y: 290, w: 900, h: 520, text: "Nhân viên\nbán hàng", fontFamily: SERIF, fontSize: 128, fontWeight: 700, lineHeight: 1.02, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.12) }),
            T({ x: 90, y: 850, w: 900, h: 200, text: "Lương 12 triệu + hoa hồng\nLàm tại Quận 7, xoay ca", fontSize: 40, lineHeight: 1.6, color: p.paper, opacity: 0.75, name: "Thông tin", anim: withDelay("up", 0.3) }),
            I({ x: 90, y: 1120, w: 900, h: 460, src: pick(i + 8), radius: 26, name: "Ảnh", anim: withDelay("zoom", 0.24) }),
            S({ x: 90, y: 1650, w: 900, h: 120, radius: 60, fill: p.accent, name: "Nút", anim: withDelay("pop", 0.4) }),
            T({ x: 90, y: 1688, w: 900, text: "VUỐT LÊN ĐỂ ỨNG TUYỂN", fontSize: 32, fontWeight: 700, color: p.paper, align: "center", name: "CTA" }),
        ],
    },
    "story-full": {
        w: 1080,
        h: 1920,
        label: "Story ảnh toàn khổ",
        build: (p, i) => [
            I({ x: 0, y: 0, w: 1080, h: 1920, src: pick(i + 5), radius: 0, name: "Ảnh nền", anim: withDelay("zoom", 0) }),
            S({ x: 0, y: 0, w: 1080, h: 1920, fill: p.ink, opacity: 0.55, name: "Lớp tối" }),
            T({ x: 90, y: 1180, w: 900, text: "CÂU CHUYỆN NHÂN VIÊN", fontSize: 26, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0.05) }),
            T({ x: 90, y: 1250, w: 900, h: 340, text: "Từ thực tập\nđến trưởng ca\nsau 18 tháng", fontFamily: SERIF, fontSize: 84, fontWeight: 700, lineHeight: 1.1, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.15) }),
            T({ x: 90, y: 1640, w: 900, text: "Xem toàn bộ câu chuyện →", fontSize: 34, color: p.paper, opacity: 0.85, name: "CTA", anim: withDelay("fade", 0.4) }),
        ],
    },
    "story-list": {
        w: 1080,
        h: 1920,
        label: "Story checklist",
        build: (p) => {
            const items = ["CV rõ vị trí ứng tuyển", "Ảnh chân dung nền sáng", "Ghi rõ mức lương mong muốn", "Sẵn sàng phỏng vấn trong 48h"];
            const els = [
                S({ x: 0, y: 0, w: 1080, h: 1920, fill: p.paper, name: "Nền" }),
                S({ x: 0, y: 0, w: 1080, h: 360, fill: p.soft, name: "Khối đầu" }),
                T({ x: 90, y: 130, w: 900, text: "CHECKLIST", fontSize: 26, fontWeight: 700, letterSpacing: 8, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 90, y: 190, w: 900, h: 130, text: "4 thứ nên có trong CV", fontFamily: SERIF, fontSize: 72, fontWeight: 700, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            items.forEach((t, k) => {
                const y = 460 + k * 250;
                els.push(S({ x: 90, y, w: 900, h: 190, radius: 22, fill: p.paper, stroke: p.mid, strokeWidth: 2, name: `Thẻ ${k + 1}`, anim: withDelay("up", 0.2 + k * 0.1) }));
                els.push(S({ x: 120, y: y + 55, w: 80, h: 80, radius: 40, fill: k === 0 ? p.accent : p.ink, name: `Số ${k + 1}` }));
                els.push(T({ x: 120, y: y + 78, w: 80, text: String(k + 1), fontSize: 38, fontWeight: 700, color: p.paper, align: "center", name: `Số text ${k + 1}` }));
                els.push(T({ x: 230, y: y + 62, w: 740, h: 80, text: t, fontSize: 34, lineHeight: 1.35, color: p.ink, name: `Nội dung ${k + 1}` }));
            });
            els.push(T({ x: 90, y: 1560, w: 900, text: "TalentCraft Studio", fontSize: 26, color: p.ink, opacity: 0.45, align: "center", name: "Chân" }));
            return els;
        },
    },
};
/* ------------------------------------------------------------------ VUÔNG 1:1 */
const SQUARE_LAYOUTS = {
    "square-quote": {
        w: 1080,
        h: 1080,
        label: "Vuông trích dẫn",
        build: (p) => [
            S({ x: 0, y: 0, w: 1080, h: 1080, fill: p.ink, name: "Nền" }),
            T({ x: 90, y: 120, w: 300, text: "“", fontFamily: SERIF, fontSize: 220, color: p.accent, name: "Ngoặc", anim: withDelay("pop", 0) }),
            T({ x: 150, y: 300, w: 800, h: 380, text: "Người ta không rời công ty.\nHọ rời người quản lý.", fontFamily: SERIF, fontSize: 62, lineHeight: 1.4, color: p.paper, name: "Trích dẫn", anim: withDelay("up", 0.15) }),
            S({ x: 150, y: 730, w: 100, h: 4, fill: p.accent, name: "Gạch", anim: withDelay("fade", 0.4) }),
            T({ x: 150, y: 770, w: 700, text: "Marcus Buckingham", fontSize: 28, color: p.paper, opacity: 0.6, name: "Tác giả", anim: withDelay("fade", 0.5) }),
            T({ x: 150, y: 930, w: 700, text: p.name, fontSize: 22, color: p.paper, opacity: 0.35, name: "Thương hiệu" }),
        ],
    },
    "square-tip": {
        w: 1080,
        h: 1080,
        label: "Vuông mẹo",
        build: (p) => [
            S({ x: 0, y: 0, w: 1080, h: 1080, fill: p.paper, name: "Nền" }),
            S({ x: 0, y: 0, w: 1080, h: 300, fill: p.accent, name: "Khối đầu" }),
            T({ x: 80, y: 90, w: 900, text: "MẸO TUYỂN DỤNG", fontSize: 24, fontWeight: 700, letterSpacing: 6, color: p.paper, opacity: 0.85, name: "Nhãn", anim: withDelay("fade", 0) }),
            T({ x: 80, y: 150, w: 920, h: 120, text: "3 câu hỏi phỏng vấn hay", fontFamily: SERIF, fontSize: 62, fontWeight: 700, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            T({ x: 80, y: 400, w: 920, h: 420, text: "1. Kể về lần bạn phải từ chối một việc quan trọng.\n2. Bạn học điều gì từ người quản lý tồi nhất?\n3. Nếu có thêm 20% thời gian, bạn dùng vào việc gì?", fontSize: 32, lineHeight: 2.1, color: p.ink, opacity: 0.85, name: "Nội dung", anim: withDelay("up", 0.25) }),
            I({ x: 80, y: 830, w: 920, h: 180, src: "/generated/meeting2.jpg", radius: 18, name: "Ảnh", anim: withDelay("zoom", 0.4) }),
        ],
    },
    "square-event": {
        w: 1080,
        h: 1080,
        label: "Vuông sự kiện",
        build: (p) => [
            S({ x: 0, y: 0, w: 1080, h: 1080, fill: p.soft, name: "Nền" }),
            I({ x: 560, y: 0, w: 520, h: 1080, src: "/generated/creative.jpg", radius: 0, name: "Ảnh phải", anim: withDelay("fade", 0) }),
            S({ x: 60, y: 80, w: 480, h: 920, radius: 20, fill: p.paper, name: "Thẻ", anim: withDelay("flip", 0.1) }),
            T({ x: 110, y: 140, w: 380, text: "WORKSHOP NỘI BỘ", fontSize: 20, fontWeight: 700, letterSpacing: 4, color: p.accent, name: "Nhãn" }),
            T({ x: 110, y: 200, w: 380, h: 300, text: "Kỹ năng\nphản hồi\nhiệu quả", fontFamily: SERIF, fontSize: 66, fontWeight: 700, lineHeight: 1.1, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.2) }),
            T({ x: 110, y: 540, w: 380, h: 220, text: "Thứ Năm\n18/12/2026\n14:00 – 16:30", fontSize: 34, lineHeight: 1.6, fontWeight: 600, color: p.ink, opacity: 0.8, name: "Thời gian", anim: withDelay("up", 0.35) }),
            S({ x: 110, y: 800, w: 380, h: 80, radius: 40, fill: p.ink, name: "Nút", anim: withDelay("pop", 0.45) }),
            T({ x: 110, y: 824, w: 380, text: "Đăng ký ngay", fontSize: 26, fontWeight: 600, color: p.paper, align: "center", name: "CTA" }),
        ],
    },
    "square-hiring": {
        w: 1080,
        h: 1080,
        label: "Vuông đang tuyển",
        build: (p) => {
            const roles = ["Nhân viên Kinh doanh", "Chuyên viên Marketing", "Kế toán tổng hợp", "CSKH Online"];
            const els = [
                S({ x: 0, y: 0, w: 1080, h: 1080, fill: p.ink, name: "Nền" }),
                T({ x: 80, y: 90, w: 900, text: "CHÚNG TÔI ĐANG TUYỂN", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 80, y: 140, w: 920, h: 130, text: "4 vị trí đang mở", fontFamily: SERIF, fontSize: 76, fontWeight: 700, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            roles.forEach((r, k) => {
                const y = 330 + k * 145;
                els.push(S({ x: 80, y, w: 920, h: 118, radius: 16, fill: p.paper, opacity: 0.08, name: `Dòng ${k + 1}`, anim: withDelay("slide", 0.2 + k * 0.1) }));
                els.push(T({ x: 120, y: y + 34, w: 700, text: r, fontSize: 34, fontWeight: 600, color: p.paper, name: `Vị trí ${k + 1}` }));
                els.push(T({ x: 820, y: y + 38, w: 160, text: "→", fontSize: 38, color: p.accent, align: "right", name: `Mũi tên ${k + 1}` }));
            });
            els.push(S({ x: 80, y: 930, w: 920, h: 92, radius: 46, fill: p.accent, name: "Nút", anim: withDelay("pop", 0.6) }));
            els.push(T({ x: 80, y: 958, w: 920, text: "ỨNG TUYỂN: hr@congty.vn", fontSize: 28, fontWeight: 700, color: p.paper, align: "center", name: "CTA" }));
            return els;
        },
    },
};
/* ------------------------------------------------------------------ WEB / PORTFOLIO */
const WEB_LAYOUTS = {
    "web-portfolio": {
        w: 1440,
        h: 2400,
        label: "Web portfolio",
        build: (p) => [
            S({ x: 0, y: 0, w: 1440, h: 2400, fill: p.paper, name: "Nền" }),
            S({ x: 0, y: 0, w: 1440, h: 900, fill: p.ink, name: "Hero" }),
            T({ x: 100, y: 200, w: 700, text: "PORTFOLIO 2026", fontSize: 22, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
            T({ x: 100, y: 260, w: 700, h: 300, text: "Nguyễn\nMinh Anh", fontFamily: SERIF, fontSize: 116, fontWeight: 700, lineHeight: 1.02, color: p.paper, name: "Tên", anim: withDelay("up", 0.1) }),
            T({ x: 100, y: 600, w: 620, h: 120, text: "Chuyên viên Tuyển dụng & Thương hiệu nhà tuyển dụng · 6 năm kinh nghiệm", fontSize: 28, lineHeight: 1.55, color: p.paper, opacity: 0.72, name: "Mô tả", anim: withDelay("up", 0.25) }),
            I({ x: 860, y: 140, w: 460, h: 620, src: "/generated/portrait-w.jpg", radius: 24, name: "Ảnh chân dung", anim: withDelay("zoom", 0.15) }),
            T({ x: 100, y: 1000, w: 1240, text: "DỰ ÁN TIÊU BIỂU", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn 2" }),
            I({ x: 100, y: 1060, w: 380, h: 300, src: "/generated/team.jpg", radius: 16, name: "Dự án 1", anim: withDelay("up", 0.3) }),
            I({ x: 530, y: 1060, w: 380, h: 300, src: "/generated/training.jpg", radius: 16, name: "Dự án 2", anim: withDelay("up", 0.4) }),
            I({ x: 960, y: 1060, w: 380, h: 300, src: "/generated/creative.jpg", radius: 16, name: "Dự án 3", anim: withDelay("up", 0.5) }),
            T({ x: 100, y: 1390, w: 380, h: 90, text: "Chiến dịch tuyển 50 kỹ sư", fontSize: 26, fontWeight: 600, color: p.ink, name: "Tên dự án 1" }),
            T({ x: 530, y: 1390, w: 380, h: 90, text: "Chương trình đào tạo nội bộ", fontSize: 26, fontWeight: 600, color: p.ink, name: "Tên dự án 2" }),
            T({ x: 960, y: 1390, w: 380, h: 90, text: "Rebrand thương hiệu tuyển dụng", fontSize: 26, fontWeight: 600, color: p.ink, name: "Tên dự án 3" }),
            S({ x: 100, y: 1560, w: 1240, h: 2, fill: p.mid, opacity: 0.3, name: "Đường chia" }),
            T({ x: 100, y: 1620, w: 700, text: "KINH NGHIỆM", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn 3" }),
            T({ x: 100, y: 1680, w: 900, h: 400, text: "2023 – nay · Trưởng nhóm Tuyển dụng, Công ty ABC\n2020 – 2023 · Chuyên viên Tuyển dụng, Công ty XYZ\n2019 – 2020 · Thực tập sinh Nhân sự", fontSize: 28, lineHeight: 2, color: p.ink, opacity: 0.8, name: "Kinh nghiệm", anim: withDelay("up", 0.2) }),
            S({ x: 100, y: 2140, w: 1240, h: 180, radius: 24, fill: p.accent, name: "CTA", anim: withDelay("pop", 0.3) }),
            T({ x: 140, y: 2190, w: 900, text: "Cùng làm việc nhé →", fontSize: 46, fontWeight: 700, color: p.paper, name: "CTA text" }),
            T({ x: 140, y: 2260, w: 900, text: "minhanh@email.com", fontSize: 26, color: p.paper, opacity: 0.8, name: "Email" }),
        ],
    },
    "web-recruit": {
        w: 1440,
        h: 2200,
        label: "Landing tuyển dụng",
        build: (p) => {
            const benefits = [
                ["Lương & thưởng", "13 tháng lương, thưởng KPI theo quý"],
                ["Phát triển", "Ngân sách học tập 12 triệu/năm"],
                ["Sức khoẻ", "Bảo hiểm PVI cho cả gia đình"],
                ["Linh hoạt", "2 ngày làm từ xa mỗi tuần"],
            ];
            const els = [
                S({ x: 0, y: 0, w: 1440, h: 2200, fill: p.paper, name: "Nền" }),
                I({ x: 0, y: 0, w: 1440, h: 760, src: "/generated/office2.jpg", radius: 0, name: "Ảnh hero", anim: withDelay("zoom", 0) }),
                S({ x: 0, y: 0, w: 1440, h: 760, fill: p.ink, opacity: 0.62, name: "Lớp tối" }),
                T({ x: 120, y: 240, w: 900, text: "GIA NHẬP ĐỘI NGŨ", fontSize: 22, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 120, y: 300, w: 1000, h: 220, text: "Làm việc ở nơi\nbạn được nhìn thấy", fontFamily: SERIF, fontSize: 82, fontWeight: 700, lineHeight: 1.1, color: p.paper, name: "Tiêu đề", anim: withDelay("up", 0.12) }),
                S({ x: 120, y: 590, w: 340, h: 90, radius: 45, fill: p.accent, name: "Nút", anim: withDelay("pop", 0.35) }),
                T({ x: 120, y: 616, w: 340, text: "Xem vị trí đang mở", fontSize: 26, fontWeight: 600, color: p.paper, align: "center", name: "Nút text" }),
            ];
            benefits.forEach(([title, body], k) => {
                const col = k % 2;
                const row = Math.floor(k / 2);
                const x = 120 + col * 620;
                const y = 860 + row * 300;
                els.push(S({ x, y, w: 560, h: 240, radius: 20, fill: p.soft, name: `Lợi ích ${k + 1}`, anim: withDelay("up", 0.2 + k * 0.1) }));
                els.push(T({ x: x + 36, y: y + 44, w: 480, text: title, fontSize: 34, fontWeight: 700, color: p.ink, name: `Tiêu đề ${k + 1}` }));
                els.push(T({ x: x + 36, y: y + 100, w: 480, h: 110, text: body, fontSize: 26, lineHeight: 1.5, color: p.ink, opacity: 0.7, name: `Mô tả ${k + 1}` }));
            });
            els.push(T({ x: 120, y: 1520, w: 1200, text: "VỊ TRÍ ĐANG TUYỂN", fontSize: 22, fontWeight: 700, letterSpacing: 5, color: p.accent, name: "Nhãn 2" }));
            els.push(T({ x: 120, y: 1570, w: 1200, h: 300, text: "Senior Recruiter · TP.HCM\nProduct Designer · Remote\nData Analyst · Hà Nội", fontSize: 40, lineHeight: 1.8, color: p.ink, name: "Danh sách", anim: withDelay("up", 0.3) }));
            els.push(S({ x: 120, y: 1940, w: 1200, h: 130, radius: 20, fill: p.ink, name: "CTA cuối" }));
            els.push(T({ x: 120, y: 1985, w: 1200, text: "Gửi CV về tuyendung@congty.vn", fontSize: 34, fontWeight: 600, color: p.paper, align: "center", name: "CTA text" }));
            return els;
        },
    },
    "web-culture": {
        w: 1440,
        h: 2000,
        label: "Landing văn hoá",
        build: (p) => [
            S({ x: 0, y: 0, w: 1440, h: 2000, fill: p.soft, name: "Nền" }),
            T({ x: 100, y: 140, w: 1240, text: "VĂN HOÁ CÔNG TY", fontSize: 22, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
            T({ x: 100, y: 200, w: 1240, h: 240, text: "Chúng tôi làm việc\nbằng sự tin cậy", fontFamily: SERIF, fontSize: 92, fontWeight: 700, lineHeight: 1.1, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            I({ x: 100, y: 500, w: 760, h: 520, src: "/generated/team.jpg", radius: 24, name: "Ảnh lớn", anim: withDelay("zoom", 0.2) }),
            T({ x: 900, y: 520, w: 440, h: 460, text: "Mỗi tuần một buổi chia sẻ.\nMỗi quý một buổi retro.\nMỗi năm một chuyến team-building.\n\nKhông đánh giá con người qua giờ làm thêm.", fontSize: 30, lineHeight: 1.9, color: p.ink, opacity: 0.8, name: "Nội dung", anim: withDelay("up", 0.35) }),
            S({ x: 100, y: 1100, w: 1240, h: 2, fill: p.mid, opacity: 0.3, name: "Chia" }),
            I({ x: 100, y: 1180, w: 380, h: 340, src: "/generated/handshake.jpg", radius: 18, name: "Ảnh 1", anim: withDelay("up", 0.2) }),
            I({ x: 530, y: 1180, w: 380, h: 340, src: "/generated/training.jpg", radius: 18, name: "Ảnh 2", anim: withDelay("up", 0.3) }),
            I({ x: 960, y: 1180, w: 380, h: 340, src: "/generated/meeting2.jpg", radius: 18, name: "Ảnh 3", anim: withDelay("up", 0.4) }),
            T({ x: 100, y: 1580, w: 1240, h: 200, text: "98% nhân viên ở lại sau năm đầu tiên · 4,7/5 điểm hài lòng nội bộ", fontSize: 38, fontWeight: 600, color: p.ink, name: "Số liệu", anim: withDelay("pop", 0.5) }),
            S({ x: 100, y: 1820, w: 1240, h: 110, radius: 55, fill: p.accent, name: "CTA" }),
            T({ x: 100, y: 1852, w: 1240, text: "Xem vị trí đang tuyển →", fontSize: 32, fontWeight: 700, color: p.paper, align: "center", name: "CTA text" }),
        ],
    },
    "web-gallery": {
        w: 1440,
        h: 1900,
        label: "Trang lưới ảnh",
        build: (p, i) => {
            const els = [
                S({ x: 0, y: 0, w: 1440, h: 1900, fill: p.paper, name: "Nền" }),
                T({ x: 100, y: 120, w: 1240, text: "GALLERY SỰ KIỆN NỘI BỘ", fontSize: 22, fontWeight: 700, letterSpacing: 6, color: p.accent, name: "Nhãn", anim: withDelay("fade", 0) }),
                T({ x: 100, y: 170, w: 1240, h: 180, text: "Những ngày ở công ty", fontFamily: SERIF, fontSize: 84, fontWeight: 700, color: p.ink, name: "Tiêu đề", anim: withDelay("up", 0.1) }),
            ];
            for (let k = 0; k < 6; k++) {
                const col = k % 3;
                const row = Math.floor(k / 3);
                const x = 100 + col * 420;
                const y = 400 + row * 420;
                els.push(I({ x, y, w: 380, h: 380, src: pick(i + k), radius: 18, name: `Ảnh ${k + 1}`, anim: withDelay("up", 0.15 + k * 0.08) }));
            }
            els.push(T({ x: 100, y: 1300, w: 1240, h: 300, text: "Team-building 2026 · Workshop kỹ năng · Ngày hội tuyển dụng · Gala cuối năm", fontSize: 34, lineHeight: 1.9, color: p.ink, opacity: 0.75, name: "Chú thích", anim: withDelay("fade", 0.4) }));
            els.push(S({ x: 100, y: 1680, w: 600, h: 110, radius: 55, fill: p.ink, name: "CTA" }));
            els.push(T({ x: 100, y: 1712, w: 600, text: "Xem tất cả album", fontSize: 30, fontWeight: 600, color: p.paper, align: "center", name: "CTA text" }));
            return els;
        },
    },
};
/* ------------------------------------------------------------------ registry */
const GROUPS = [
    { key: "poster", layouts: POSTER_LAYOUTS, category: "Tuyển dụng", tags: ["poster", "a4", "in ấn", "tuyển dụng"] },
    { key: "slide", layouts: SLIDE_LAYOUTS, category: "Tài liệu HR", tags: ["slide", "thuyết trình", "16:9"] },
    { key: "story", layouts: STORY_LAYOUTS, category: "Tuyển dụng", tags: ["story", "instagram", "tiktok", "dọc"] },
    { key: "square", layouts: SQUARE_LAYOUTS, category: "Thương hiệu", tags: ["vuông", "facebook", "linkedin"] },
    { key: "web", layouts: WEB_LAYOUTS, category: "Web & Portfolio", tags: ["web", "portfolio", "landing", "cuộn"] },
];
const PALETTE_POOL = palettes_1.HR_PALETTES.slice(0, 50);
function buildSpecs() {
    const specs = [];
    GROUPS.forEach((group) => {
        Object.entries(group.layouts).forEach(([layoutKey, layout]) => {
            PALETTE_POOL.forEach((palette, pi) => {
                specs.push({
                    id: `${layoutKey}-${palette.id}`,
                    name: `${layout.label} · ${palette.name}`,
                    category: group.category,
                    sizeLabel: `${layout.w} × ${layout.h}`,
                    tags: [...group.tags, palette.mood || "", layoutKey],
                    layout,
                    palette,
                    index: pi,
                });
            });
        });
    });
    return specs;
}
const SPECS = buildSpecs();
function docFromSpec(spec) {
    return {
        id: spec.id,
        name: spec.name,
        w: spec.layout.w,
        h: spec.layout.h,
        bg: spec.palette.paper,
        elements: spec.layout.build(spec.palette, spec.index),
    };
}
/** Danh sách mẫu sinh sẵn — `doc` chỉ dựng khi thật sự cần (giữ bundle nhẹ). */
exports.GENERATED_TEMPLATES = SPECS.map((spec) => {
    let cached = null;
    const def = {
        id: spec.id,
        name: spec.name,
        category: spec.category,
        sizeLabel: spec.sizeLabel,
        tags: spec.tags,
        get doc() {
            if (!cached)
                cached = docFromSpec(spec);
            return cached;
        },
    };
    return def;
});

}};
var CACHE={};
function req(n){if(CACHE[n])return CACHE[n];var e={};CACHE[n]=e;FACT[n](e);return e;}
/* ===== P301 UI ===== */
var G=req('templatesGen').GENERATED_TEMPLATES,PAL=req('palettes').HR_PALETTES,PAGE=24,SKIP_WEB=/^web-/;
function hx(x){return[1,3,5].map(function(i){return parseInt(String(x).slice(i,i+2),16)||0;});}
function dist(a,b){var A=hx(a),B=hx(b);return Math.sqrt(Math.pow(A[0]-B[0],2)+Math.pow(A[1]-B[1],2)+Math.pow(A[2]-B[2],2));}
var KEEP=[],DROPPED=[];PAL.forEach(function(p){var c=[p.paper,p.accent,p.ink],k=KEEP.find(function(q){return q.c.every(function(x,i){return dist(x,c[i])<26;});});if(k)DROPPED.push(p.id);else KEEP.push({p:p,c:c});});
var KEEPID={};KEEP.forEach(function(k){KEEPID[k.p.id]=k.p;});
var ROWS=[];
G.forEach(function(t){var m=/^([a-z]+-[a-z]+)-(.+)$/.exec(t.id);if(!m)return;var lay=m[1],pid=m[2];if(SKIP_WEB.test(lay)||!KEEPID[pid])return;
 var fmt=lay.split('-')[0];ROWS.push({t:t,id:t.id,lay:lay,pid:pid,pal:KEEPID[pid],fmt:fmt,cat:t.category,name:t.name,size:t.sizeLabel,q:norm(t.name+' '+(t.tags||[]).join(' ')+' '+t.category)});});
var FMT={poster:'Poster A4',slide:'Slide 16:9',story:'Story 9:16',square:'Vuông 1:1'};
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();}
function uid(p){return p+'-'+Math.random().toString(36).slice(2,9);}
function clone(o){return JSON.parse(JSON.stringify(o));}
function slotUri(pal,wd,h,rad){var s='<svg xmlns="http://www.w3.org/2000/svg" width="'+wd+'" height="'+h+'" viewBox="0 0 '+wd+' '+h+'"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+pal.soft+'"/><stop offset="1" stop-color="'+pal.mid+'" stop-opacity=".55"/></linearGradient></defs><rect width="'+wd+'" height="'+h+'" rx="'+(rad||0)+'" fill="url(#g)"/><g fill="none" stroke="'+pal.ink+'" stroke-opacity=".45" stroke-width="'+Math.max(3,Math.round(Math.min(wd,h)/60))+'" stroke-linecap="round" stroke-linejoin="round" transform="translate('+(wd/2)+' '+(h/2)+') scale('+Math.min(wd,h)/260+')"><rect x="-60" y="-42" width="120" height="84" rx="10"/><circle cx="-26" cy="-14" r="10"/><path d="M-60 34 L-18 -2 L10 22 L30 4 L60 30"/></g></svg>';return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);}
function layer(o){var f=w.CV&&w.CV.designer&&w.CV.designer.mkLayer;var base={type:'rect',text:'',x:0,y:0,w:100,h:100,size:14,weight:700,font:'sans',color:'#101828',bg:'transparent',opacity:1,rotate:0,align:'left',spacing:0,radius:0,lineHeight:1.2,src:'',shadow:'',visible:true};if(typeof f==='function'){try{return f(o);}catch(e){}}return Object.assign({id:uid('ly')},base,o);}
function convert(row){
 var s=row.t.doc,L=[];
 s.elements.forEach(function(e){if(e.hidden)return;var b={x:Math.round(e.x),y:Math.round(e.y),w:Math.round(e.w),h:Math.round(e.h),opacity:e.opacity==null?1:e.opacity,rotate:e.rotation||0};
  if(e.type==='text'){var tx=e.uppercase?String(e.text).toUpperCase():String(e.text);L.push(layer(Object.assign(b,{type:'text',text:tx,size:e.fontSize,weight:e.fontWeight>=700?700:e.fontWeight>=600?600:400,font:/Playfair|serif/i.test(e.fontFamily)?'cvDisplay':'cvText',color:e.color,align:e.align||'left',lineHeight:e.lineHeight||1.2,spacing:e.letterSpacing||0})));}
  else if(e.type==='shape'){L.push(layer(Object.assign(b,{type:e.shape==='ellipse'?'ellipse':'rect',bg:e.fill,radius:e.radius||0})));}
  else if(e.type==='image'){L.push(layer(Object.assign(b,{type:'image',src:slotUri(row.pal,b.w,b.h,e.radius||0),radius:e.radius||0,altText:'Ảnh giữ chỗ: dùng Thay ảnh để gắn ảnh của bạn'})));}});
 return {id:uid('doc'),name:row.name,w:s.w,h:s.h,ratio:s.w>s.h?'landscape':s.w===s.h?'square':'portrait',layers:L};
}
function layersOk(dc){var ids={};return dc.layers.length>=3&&dc.layers.every(function(l){if(!l||!l.id||ids[l.id])return false;ids[l.id]=1;return isFinite(l.x)&&isFinite(l.y)&&isFinite(l.w)&&isFinite(l.h)&&((l.type!=='text')||String(l.text).trim());});}
var f={fmt:'all',cat:'all',lay:'all',pal:'all',q:''},rows=[],shown=0,sel=null,card=null;
function $(i){return card.querySelector('#cv301-'+i);}
function say(t){if(card)$('status').textContent=t;}
function thumb(row){
 var dc=row.t.doc,box=d.createElement('div');box.className='cv301-th';box.style.aspectRatio=dc.w+' / '+dc.h;
 var inner=d.createElement('div');inner.className='cv301-in';inner.style.cssText='width:'+dc.w+'px;height:'+dc.h+'px;background:'+dc.bg;
 dc.elements.forEach(function(e){if(e.hidden)return;var n=d.createElement('div');n.style.cssText='position:absolute;left:'+e.x+'px;top:'+e.y+'px;width:'+e.w+'px;height:'+e.h+'px;opacity:'+(e.opacity==null?1:e.opacity)+';transform:rotate('+(e.rotation||0)+'deg)';
  if(e.type==='shape'){n.style.background=e.fill;n.style.borderRadius=e.shape==='ellipse'?'50%':(e.radius||0)+'px';}
  else if(e.type==='image'){n.style.background=row.pal.soft;n.style.borderRadius=(e.radius||0)+'px';}
  else{n.textContent=e.uppercase?String(e.text).toUpperCase():e.text;n.style.cssText+=';color:'+e.color+';font-size:'+e.fontSize+'px;font-weight:'+e.fontWeight+';line-height:'+(e.lineHeight||1.2)+';text-align:'+(e.align||'left')+';letter-spacing:'+(e.letterSpacing||0)+'px;overflow:hidden;white-space:pre-wrap';}
  inner.appendChild(n);});
 box.appendChild(inner);
 var fit=function(){var k=box.clientWidth/dc.w;if(k>0)inner.style.transform='scale('+k+')';};
 if(w.ResizeObserver)new w.ResizeObserver(fit).observe(box);w.setTimeout(fit,0);return box;
}
function cell(row){var b=d.createElement('button');b.type='button';b.className='cv301-item';b.setAttribute('aria-pressed','false');b.title=row.name;b.appendChild(thumb(row));var n=d.createElement('span');n.textContent=row.name;b.appendChild(n);
 b.addEventListener('click',function(){card.querySelectorAll('.cv301-item[aria-pressed="true"]').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');choose(row);});return b;}
function more(){var g=$('grid'),end=Math.min(rows.length,shown+PAGE),i;for(i=shown;i<end;i++)g.appendChild(cell(rows[i]));shown=end;$('more').hidden=shown>=rows.length;say(rows.length+' mẫu'+(shown<rows.length?' · đang hiện '+shown:''));}
function run(){var q=norm(f.q).trim();rows=ROWS.filter(function(r){return(f.fmt==='all'||r.fmt===f.fmt)&&(f.cat==='all'||r.cat===f.cat)&&(f.lay==='all'||r.lay===f.lay)&&(f.pal==='all'||r.pid===f.pal)&&(!q||q.split(/\s+/).every(function(t){return r.q.indexOf(t)>=0;}));});shown=0;$('grid').replaceChildren();more();if(!rows.length)say('Không có mẫu nào — nới bộ lọc.');$('edit').hidden=true;}
function opt(v,l){return'<option value="'+String(v).replace(/[&<>"]/g,'')+'">'+String(l).replace(/[&<>]/g,'')+'</option>';}
function fillFilters(){var cats={},lays={};ROWS.forEach(function(r){cats[r.cat]=1;lays[r.lay]=r.fmt;});
 $('fmt').innerHTML=opt('all','Mọi định dạng')+Object.keys(FMT).map(function(k){return opt(k,FMT[k]);}).join('');
 $('cat').innerHTML=opt('all','Mọi danh mục')+Object.keys(cats).map(function(k){return opt(k,k);}).join('');
 $('lay').innerHTML=opt('all','Mọi bố cục')+Object.keys(lays).map(function(k){return opt(k,k.replace('-',' · '));}).join('');
 $('pal').innerHTML=opt('all','Mọi bảng màu')+KEEP.map(function(k){return opt(k.p.id,k.p.name);}).join('');}
function choose(r){sel=r;$('edit').hidden=false;$('name').textContent=r.name;$('meta').textContent=r.size+' · '+r.cat+' · '+r.pal.name;$('append').hidden=r.fmt!=='slide';}
function go(p){try{if(w.CV&&w.CV.go)w.CV.go(p);}catch(e){}}
function toast(t){say(t);try{if(w.CV&&w.CV.toast)w.CV.toast(t);}catch(e){}}
function open(r){r=r||sel;var P=w.CV&&w.CV.poster;if(!r||!P||typeof P.setDoc!=='function'){toast('Poster Studio chưa sẵn sàng');return false;}P.setDoc(convert(r));go('poster');toast('Đã mở “'+r.name+'”. Chọn khung ảnh rồi bấm Thay ảnh để gắn ảnh của bạn.');return true;}
function append(r){r=r||sel;var Pg=w.CVPages,P=w.CV&&w.CV.poster;if(!r||!Pg||!P||typeof P.setDoc!=='function'){toast('Trình nhiều trang chưa sẵn sàng');return false;}if(Pg.pages.length>=60){toast('Tối đa 60 trang');return false;}var dc=convert(r),at=Pg.pages.length;Pg.pages.push({id:uid('pg'),doc:dc,dur:5,notes:''});Pg.go(at);go('poster');toast('Đã thêm “'+r.name+'” vào cuối bộ trang.');return true;}
var CSS='.cv301{margin:0 0 12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);min-width:0}.cv301-bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.cv301-bar .input{flex:1 1 140px;min-width:0}.cv301-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;align-items:start}.cv301-item{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;min-width:0}.cv301-item[aria-pressed="true"]{border-color:#2563eb;box-shadow:0 0 0 2px #2563eb33}.cv301-th{position:relative;overflow:hidden;border-radius:8px;width:100%;background:var(--bg,#f5f5f7)}.cv301-in{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}.cv301-item span{font-size:12px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.cv301 [hidden]{display:none!important}.cv301-edit{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px}.cv301-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}';
function mount(){
 var page=d.getElementById('page-templates');if(!page||d.getElementById('cv301-card'))return !!page&&!!d.getElementById('cv301-card');
 card=d.createElement('section');card.id='cv301-card';card.className='cv301';
 card.innerHTML='<b>Kho mẫu TalentCraft · '+ROWS.length+' mẫu</b><div class="tiny">Poster · Slide · Story · Vuông — đã lọc '+DROPPED.length+' bảng màu trùng và bỏ mẫu web (CANVIO đã có web cuộn 3D). Ảnh là khung giữ chỗ để bạn thay bằng ảnh của mình.</div><div class="cv301-bar"><select id="cv301-fmt" class="input" aria-label="Định dạng"></select><select id="cv301-cat" class="input" aria-label="Danh mục"></select><select id="cv301-lay" class="input" aria-label="Bố cục"></select><select id="cv301-pal" class="input" aria-label="Bảng màu"></select><input id="cv301-q" class="input" type="search" placeholder="Tìm: tuyển dụng, sự kiện, số liệu…" aria-label="Tìm mẫu"></div><div id="cv301-status" class="tiny" role="status" aria-live="polite"></div><div id="cv301-grid" class="cv301-grid"></div><div class="cv301-actions"><button type="button" class="btn btn-soft sm" id="cv301-more" hidden>Xem thêm</button></div><div id="cv301-edit" class="cv301-edit" hidden><b id="cv301-name"></b><div id="cv301-meta" class="tiny"></div><div class="cv301-actions"><button type="button" class="btn btn-primary sm" id="cv301-open">Mở trong Poster</button><button type="button" class="btn btn-soft sm" id="cv301-append" hidden>Thêm vào cuối bộ trang</button></div></div>';
 var st=d.createElement('style');st.id='cv301-css';st.textContent=CSS;d.head.appendChild(st);
 var anchor=d.getElementById('cv289-card');if(anchor){card.style.marginTop='12px';anchor.appendChild(card);}else{var head=page.querySelector('.head');if(head&&head.parentNode)head.parentNode.insertBefore(card,head.nextSibling);else page.insertBefore(card,page.firstChild);}
 fillFilters();
 ['fmt','cat','lay','pal'].forEach(function(k){$(k).addEventListener('change',function(){f[k]=$(k).value;run();});});
 var tm=0;$('q').addEventListener('input',function(){w.clearTimeout(tm);tm=w.setTimeout(function(){f.q=$('q').value;run();},180);});
 $('more').addEventListener('click',more);$('open').addEventListener('click',function(){open();});$('append').addEventListener('click',function(){append();});
 if(w.IntersectionObserver){var io=new w.IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){io.disconnect();run();}});io.observe(card);}else run();
 return true;
}
w.CVTemplateBankP301={version:'301.0.0',mount:mount,selected:function(){return sel;},rows:function(){return ROWS;},convert:convert,open:open,append:append,dropped:function(){return DROPPED.slice();},
 tests:function(){var t=[];function ck(n,c){t.push([n,!!c]);}
  ck('đã lọc bảng màu trùng',DROPPED.length>=10&&KEEP.length>=25);ck('không còn mẫu web',ROWS.every(function(r){return r.fmt!=='web';}));
  ck('4 định dạng',['poster','slide','story','square'].every(function(k){return ROWS.some(function(r){return r.fmt===k;});}));
  ck('hơn 500 mẫu',ROWS.length>=500);
  var bad=0;[0,57,133,251,399,ROWS.length-1].forEach(function(i){if(!layersOk(convert(ROWS[i])))bad++;});ck('chuyển đổi lớp hợp lệ',bad===0);
  ck('không trùng id mẫu',new Set(ROWS.map(function(r){return r.id;})).size===ROWS.length);
  return{passed:t.filter(function(x){return x[1];}).length,total:t.length,failed:t.filter(function(x){return!x[1];}).map(function(x){return x[0];})};}};
function boot(){if(!mount()){var n=0,iv=w.setInterval(function(){if(mount()||++n>80)w.clearInterval(iv);},250);}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})(window,document);
