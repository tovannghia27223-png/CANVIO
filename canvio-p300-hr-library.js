/* CANVIO P300 — Kho HR: 1.000 ảnh thật (ghi công tác giả) · icon có giấy phép MIT/Apache/ISC · 1.000 đồ họa · 1.000 biểu đồ · 1.000 motion · 1.000 animation.
 * Nguồn dữ liệu & bộ sinh: TalentCraft Studio (đã kiểm tra bảo mật). Dữ liệu ở packs/hr/, chỉ tải khi người dùng mở thẻ.
 * Mọi tài nguyên được thêm vào CV.assets hiện có kèm siêu dữ liệu giấy phép canvio145:meta; không tạo kho riêng. */
(function(w,d){
'use strict';
if(!w||!d||w.CVHrLibraryP300)return;
var FACT={'palettes':function(exports){
exports.palettesById = exports.HR_PALETTES = void 0;
/** Bảng màu dành cho ấn phẩm tuyển dụng: trầm, in tốt, không chói. */
exports.HR_PALETTES = [
    { id: "paper-ink", name: "Giấy & mực", ink: "#14202A", accent: "#D9502B", mid: "#8C9AA5", soft: "#E8E0D2", paper: "#F6F2EA" },
    { id: "forest", name: "Rừng thông", ink: "#0F3D3E", accent: "#B9893F", mid: "#6E8F83", soft: "#DCE7DF", paper: "#F4F7F2" },
    { id: "navy", name: "Biển đêm", ink: "#1F4E79", accent: "#E2793B", mid: "#7FA6C4", soft: "#DEE8F1", paper: "#F5F8FB" },
    { id: "wine", name: "Rượu vang", ink: "#5B1F2A", accent: "#C98A4B", mid: "#A4727A", soft: "#EFDFE1", paper: "#FAF3F3" },
    { id: "sage", name: "Xô thơm", ink: "#3B5B3B", accent: "#C0723F", mid: "#8FA98B", soft: "#E3EBDD", paper: "#F6F9F2" },
    { id: "charcoal", name: "Than chì", ink: "#242424", accent: "#E0A33C", mid: "#8F8F8F", soft: "#E6E6E6", paper: "#F7F7F5" },
    { id: "teal", name: "Ngọc lam", ink: "#0E4F52", accent: "#E4694F", mid: "#6FA3A6", soft: "#D8E9E8", paper: "#F3FAF9" },
    { id: "plum", name: "Mận chín", ink: "#3F2547", accent: "#C2703D", mid: "#8E7396", soft: "#E7DCEB", paper: "#F9F5FA" },
    { id: "ochre", name: "Đất nung", ink: "#4A3520", accent: "#C25B2E", mid: "#A89070", soft: "#EDE2D0", paper: "#FBF6EC" },
    { id: "sky", name: "Trời sớm", ink: "#17445C", accent: "#E4633F", mid: "#7FA8BC", soft: "#DDEBF2", paper: "#F4FAFD" },
];
const palettesById = (id) => { var _a; return (_a = exports.HR_PALETTES.find((p) => p.id === id)) !== null && _a !== void 0 ? _a : exports.HR_PALETTES[0]; };
exports.palettesById = palettesById;

},
'svg':function(exports){
/** Helpers for turning SVG strings into things the studio (and the browser) can use. */
exports.svgToDataUrl = svgToDataUrl;
exports.seeded = seeded;
exports.clamp = clamp;
exports.wrapSvg = wrapSvg;
function svgToDataUrl(svg) {
    const clean = svg.replace(/\s+/g, " ").trim();
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;
}
/** Deterministic pseudo random so the same asset always renders the same. */
function seeded(seed) {
    let s = Math.floor(Math.abs(seed)) * 9301 + 49297;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}
function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}
function wrapSvg(width, height, inner, extra = "") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" ${extra}>${inner}</svg>`;
}

},
'graphics':function(exports){
exports.GRAPHICS = void 0;
exports.graphicSvg = graphicSvg;
const palettes_1 = req("palettes");
const svg_1 = req("svg");
const FAMILY_LABEL = {
    blob: "Khối mềm",
    wave: "Đường lượn",
    dots: "Chấm",
    lines: "Sọc",
    grid: "Lưới",
    mesh: "Chuyển sắc",
    badge: "Huy hiệu",
    arrow: "Mũi tên",
    frame: "Khung viền",
    confetti: "Pháo giấy",
};
const FAMILY_TAGS = {
    blob: ["nền", "poster", "trang trí"],
    wave: ["chia mục", "footer", "slide"],
    dots: ["nền", "tiết chế", "slide"],
    lines: ["nền", "sọc", "slide"],
    grid: ["nền", "lưới", "slide"],
    mesh: ["nền", "gradient", "hero"],
    badge: ["nhãn", "huy hiệu", "tuyển dụng"],
    arrow: ["chỉ dẫn", "quy trình", "infographic"],
    frame: ["khung", "viền", "poster"],
    confetti: ["trang trí", "chúc mừng", "onboarding"],
};
const VARIANTS = 10;
const BOX = 400;
function blobPath(seed, radius, cx, cy) {
    const rnd = (0, svg_1.seeded)(seed);
    const points = 7;
    const pts = [];
    for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const r = radius * (0.72 + rnd() * 0.5);
        pts.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < points; i++) {
        const p0 = pts[(i - 1 + points) % points];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % points];
        const c1x = p1[0] + (p2[0] - p0[0]) / 6;
        const c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const p3 = pts[(i + 2) % points];
        const c2x = p2[0] - (p3[0] - p1[0]) / 6;
        const c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return `${d} Z`;
}
function graphicBody(family, p, v) {
    const rnd = (0, svg_1.seeded)(v * 977 + family.length * 31);
    switch (family) {
        case "blob": {
            const fill = [p.ink, p.accent, p.mid, p.soft][v % 4];
            return `<path d="${blobPath(v + 3, 130 + v * 5, 200, 200)}" fill="${fill}" opacity="${(0.75 + rnd() * 0.25).toFixed(2)}"/>`;
        }
        case "wave": {
            const amp = 26 + v * 7;
            const y = 150 + v * 6;
            let d = `M 0 ${y}`;
            for (let x = 0; x <= BOX; x += 20) {
                d += ` L ${x} ${(y + Math.sin((x / BOX) * Math.PI * (1.2 + v * 0.22)) * amp).toFixed(1)}`;
            }
            d += ` L ${BOX} ${BOX} L 0 ${BOX} Z`;
            return `<path d="${d}" fill="${v % 3 === 0 ? p.accent : p.ink}" opacity="0.9"/><path d="${d}" fill="${p.soft}" opacity="0.35" transform="translate(0,26)"/>`;
        }
        case "dots": {
            const step = 18 + v * 4;
            const r = 2 + (v % 5);
            let circles = "";
            for (let x = step / 2; x < BOX; x += step) {
                for (let y = step / 2; y < BOX; y += step) {
                    circles += `<circle cx="${x}" cy="${y}" r="${r}" fill="${v % 2 ? p.ink : p.accent}"/>`;
                }
            }
            return `<rect width="${BOX}" height="${BOX}" fill="${p.paper}"/>${circles}`;
        }
        case "lines": {
            const gap = 10 + v * 4;
            const angle = v * 18;
            return `<defs><pattern id="ln${v}" width="${gap}" height="${gap}" patternTransform="rotate(${angle})" patternUnits="userSpaceOnUse"><rect width="${gap}" height="${gap}" fill="${p.paper}"/><rect width="${Math.max(2, gap * 0.32)}" height="${gap}" fill="${v % 2 ? p.ink : p.accent}"/></pattern></defs><rect width="${BOX}" height="${BOX}" fill="url(#ln${v})"/>`;
        }
        case "grid": {
            const cell = 22 + v * 6;
            return `<defs><pattern id="gd${v}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><rect width="${cell}" height="${cell}" fill="${p.paper}"/><path d="M ${cell} 0 L 0 0 0 ${cell}" stroke="${p.mid}" stroke-width="1.2"/></pattern></defs><rect width="${BOX}" height="${BOX}" fill="url(#gd${v})"/>`;
        }
        case "mesh": {
            const spots = [
                [90 + v * 12, 100, p.accent],
                [300 - v * 9, 140, p.mid],
                [160, 300 - v * 8, p.ink],
                [320, 320, p.soft],
            ];
            const defs = spots
                .map(([cx, cy, c], i) => `<radialGradient id="mg${v}${i}" cx="${cx}" cy="${cy}" r="180" gradientUnits="userSpaceOnUse"><stop stop-color="${c}" stop-opacity="0.85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)
                .join("");
            return `<defs>${defs}</defs><rect width="${BOX}" height="${BOX}" fill="${p.paper}"/>${spots
                .map((_spot, i) => `<rect width="${BOX}" height="${BOX}" fill="url(#mg${v}${i})"/>`)
                .join("")}`;
        }
        case "badge": {
            const shapes = [
                `<rect x="60" y="150" width="280" height="100" rx="14" fill="${p.ink}"/><path d="M60 150 l-30 50 30 50z" fill="${p.accent}"/><path d="M340 150 l30 50 -30 50z" fill="${p.accent}"/>`,
                `<circle cx="200" cy="200" r="120" fill="${p.ink}"/><circle cx="200" cy="200" r="98" fill="none" stroke="${p.accent}" stroke-width="6"/>`,
                `<path d="M200 70 l110 55 v90 l-110 55 -110 -55 v-90z" fill="${p.ink}"/><path d="M200 100 l80 40 v62 l-80 40 -80 -40 v-62z" fill="none" stroke="${p.accent}" stroke-width="5"/>`,
                `<path d="M120 120 h160 a20 20 0 0 1 20 20 v120 a20 20 0 0 1 -20 20 h-160 a20 20 0 0 1 -20 -20 v-120 a20 20 0 0 1 20 -20z" fill="${p.paper}" stroke="${p.ink}" stroke-width="4"/><circle cx="120" cy="200" r="18" fill="${p.paper}" stroke="${p.ink}" stroke-width="4"/><circle cx="280" cy="200" r="18" fill="${p.paper}" stroke="${p.ink}" stroke-width="4"/>`,
                `<path d="M200 80 l28 60 62 8 -46 44 12 62 -56 -30 -56 30 12 -62 -46 -44 62 -8z" fill="${p.accent}"/>`,
                `<path d="M80 180 h200 l40 20 -40 20 h-200z" fill="${p.ink}"/><path d="M300 200 l-30 -34 v68z" fill="${p.accent}"/>`,
                `<ellipse cx="200" cy="200" rx="140" ry="90" fill="${p.ink}"/><ellipse cx="200" cy="200" rx="120" ry="72" fill="none" stroke="${p.accent}" stroke-width="4" stroke-dasharray="10 8"/>`,
                `<path d="M100 140 h200 v100 l-100 70 -100 -70z" fill="${p.ink}"/><rect x="150" y="170" width="100" height="10" rx="5" fill="${p.accent}"/>`,
                `<rect x="110" y="130" width="180" height="140" rx="70" fill="${p.accent}"/><rect x="128" y="148" width="144" height="104" rx="52" fill="${p.paper}"/>`,
                `<path d="M200 60 l140 70 -140 70 -140 -70z" fill="${p.ink}"/><path d="M200 150 l140 70 -140 70 -140 -70z" fill="${p.accent}" opacity="0.9"/>`,
            ];
            return shapes[v % shapes.length];
        }
        case "arrow": {
            const rot = v * 36;
            const shape = [
                `<path d="M40 180 h240 v-60 l80 80 -80 80 v-60 h-240z" fill="${p.ink}"/>`,
                `<path d="M200 40 l120 120 -120 120 -40 -40 80 -80 -80 -80z" fill="${p.accent}"/>`,
                `<path d="M60 200 q140 -120 280 0" stroke="${p.ink}" stroke-width="22" fill="none"/><path d="M320 160 l40 40 -54 14z" fill="${p.ink}"/>`,
                `<path d="M80 320 L200 80 320 320" stroke="${p.accent}" stroke-width="26" fill="none" stroke-linejoin="round"/>`,
            ];
            return `<g transform="rotate(${rot} 200 200)">${shape[v % shape.length]}</g>`;
        }
        case "frame": {
            const corner = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 60 V0 H60" stroke="${p.ink}" stroke-width="${4 + (v % 4)}" fill="none"/><circle cx="60" cy="60" r="${4 + (v % 3) * 2}" fill="${p.accent}"/></g>`;
            const inset = 24 + v * 3;
            return `${corner(inset, inset, 1, 1)}${corner(BOX - inset, inset, -1, 1)}${corner(inset, BOX - inset, 1, -1)}${corner(BOX - inset, BOX - inset, -1, -1)}`;
        }
        case "confetti": {
            let out = "";
            const colors = [p.ink, p.accent, p.mid, p.soft];
            const count = 18 + v * 9;
            for (let i = 0; i < count; i++) {
                const x = 20 + rnd() * (BOX - 40);
                const y = 20 + rnd() * (BOX - 40);
                const c = colors[Math.floor(rnd() * colors.length)];
                const kind = Math.floor(rnd() * 3);
                if (kind === 0)
                    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + rnd() * 6).toFixed(1)}" fill="${c}"/>`;
                else if (kind === 1)
                    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(6 + rnd() * 10).toFixed(1)}" height="${(4 + rnd() * 6).toFixed(1)}" rx="2" fill="${c}" transform="rotate(${(rnd() * 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
                else
                    out += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l10 6 -6 10z" fill="${c}" opacity="0.9"/>`;
            }
            return out;
        }
        default:
            return "";
    }
}
function buildGraphics() {
    const out = [];
    const families = Object.keys(FAMILY_LABEL);
    families.forEach((family) => {
        palettes_1.HR_PALETTES.forEach((palette) => {
            for (let v = 0; v < VARIANTS; v++) {
                out.push({
                    id: `g-${family}-${palette.id}-${v}`,
                    name: `${FAMILY_LABEL[family]} ${palette.name} ${String(v + 1).padStart(2, "0")}`,
                    family,
                    familyLabel: FAMILY_LABEL[family],
                    paletteId: palette.id,
                    palette,
                    variant: v,
                    tags: FAMILY_TAGS[family],
                });
            }
        });
    });
    return out;
}
exports.GRAPHICS = buildGraphics();
function graphicSvg(item, size = BOX) {
    return (0, svg_1.wrapSvg)(size, size, graphicBody(item.family, item.palette, item.variant));
}

},
'charts':function(exports){
exports.CHARTS = void 0;
exports.chartSvg = chartSvg;
const palettes_1 = req("palettes");
const svg_1 = req("svg");
const TYPE_LABEL = {
    column: "Cột đứng",
    barH: "Thanh ngang",
    line: "Đường",
    area: "Vùng",
    donut: "Vòng khuyên",
    pie: "Tròn",
    ring: "Tiến độ vòng",
    funnel: "Phễu",
    gauge: "Đồng hồ đo",
    stacked: "Cột chồng",
};
const TYPE_TAGS = {
    column: ["báo cáo", "tuyển dụng", "slide"],
    barH: ["so sánh", "kênh", "slide"],
    line: ["xu hướng", "theo tháng", "báo cáo"],
    area: ["xu hướng", "tăng trưởng", "slide"],
    donut: ["tỷ trọng", "kênh", "poster"],
    pie: ["tỷ trọng", "cơ cấu", "poster"],
    ring: ["tiến độ", "KPI", "poster"],
    funnel: ["phễu", "tuyển dụng", "slide"],
    gauge: ["KPI", "đồng hồ", "slide"],
    stacked: ["cơ cấu", "so sánh", "báo cáo"],
};
const DATASETS = [
    {
        title: "Ứng viên theo tháng",
        unit: "ứng viên",
        months: [42, 58, 63, 71, 85, 92, 78, 96, 110, 124, 118, 140],
        cats: [
            { label: "Kinh doanh", value: 84 },
            { label: "Kỹ thuật", value: 71 },
            { label: "CSKH", value: 56 },
            { label: "Marketing", value: 43 },
            { label: "Kế toán", value: 29 },
            { label: "Nhân sự", value: 18 },
        ],
        slices: [
            { label: "LinkedIn", value: 34 },
            { label: "Facebook", value: 26 },
            { label: "Website", value: 18 },
            { label: "Giới thiệu", value: 14 },
            { label: "Khác", value: 8 },
        ],
        stages: [
            { label: "Ứng tuyển", value: 420 },
            { label: "Sàng lọc", value: 260 },
            { label: "Phỏng vấn", value: 140 },
            { label: "Offer", value: 62 },
            { label: "Nhận việc", value: 48 },
        ],
        percent: 72,
        stacks: [
            { label: "Q1", series: [28, 14, 8] },
            { label: "Q2", series: [34, 18, 11] },
            { label: "Q3", series: [31, 21, 9] },
            { label: "Q4", series: [42, 24, 14] },
        ],
        seriesNames: ["Đã tuyển", "Đang xử lý", "Từ chối"],
    },
    {
        title: "Thời gian tuyển dụng trung bình",
        unit: "ngày",
        months: [38, 36, 34, 33, 31, 30, 29, 28, 27, 26, 25, 24],
        cats: [
            { label: "Thực tập", value: 12 },
            { label: "Nhân viên", value: 24 },
            { label: "Chuyên viên", value: 32 },
            { label: "Trưởng nhóm", value: 41 },
            { label: "Quản lý", value: 52 },
            { label: "Giám đốc", value: 68 },
        ],
        slices: [
            { label: "0–2 tuần", value: 22 },
            { label: "2–4 tuần", value: 38 },
            { label: "1–2 tháng", value: 27 },
            { label: "2–3 tháng", value: 13 },
        ],
        stages: [
            { label: "Đăng tin", value: 100 },
            { label: "Sàng lọc CV", value: 78 },
            { label: "Phỏng vấn 1", value: 52 },
            { label: "Phỏng vấn 2", value: 31 },
            { label: "Offer", value: 19 },
        ],
        percent: 64,
        stacks: [
            { label: "IT", series: [18, 9, 4] },
            { label: "Sales", series: [26, 12, 6] },
            { label: "Ops", series: [15, 7, 3] },
            { label: "HR", series: [9, 5, 2] },
        ],
        seriesNames: ["≤30 ngày", "31–60 ngày", ">60 ngày"],
    },
    {
        title: "Nhân sự theo phòng ban",
        unit: "người",
        months: [120, 128, 134, 141, 148, 152, 156, 163, 171, 178, 184, 190],
        cats: [
            { label: "Kinh doanh", value: 62 },
            { label: "Kỹ thuật", value: 48 },
            { label: "Vận hành", value: 34 },
            { label: "CSKH", value: 27 },
            { label: "Marketing", value: 15 },
            { label: "Hành chính", value: 9 },
        ],
        slices: [
            { label: "Kinh doanh", value: 32 },
            { label: "Kỹ thuật", value: 25 },
            { label: "Vận hành", value: 18 },
            { label: "CSKH", value: 14 },
            { label: "Hỗ trợ", value: 11 },
        ],
        stages: [
            { label: "Headcount", value: 190 },
            { label: "Đang tuyển", value: 132 },
            { label: "Đã offer", value: 86 },
            { label: "Onboard", value: 61 },
            { label: "Qua thử việc", value: 44 },
        ],
        percent: 58,
        stacks: [
            { label: "2022", series: [96, 42, 18] },
            { label: "2023", series: [112, 51, 22] },
            { label: "2024", series: [134, 63, 27] },
            { label: "2025", series: [151, 72, 31] },
        ],
        seriesNames: ["Chính thức", "Thử việc", "Cộng tác"],
    },
    {
        title: "Chi phí tuyển dụng theo kênh",
        unit: "triệu đồng",
        months: [58, 54, 61, 57, 52, 49, 47, 44, 41, 39, 37, 35],
        cats: [
            { label: "LinkedIn", value: 46 },
            { label: "Facebook", value: 28 },
            { label: "Job board", value: 34 },
            { label: "Headhunt", value: 62 },
            { label: "Giới thiệu", value: 9 },
            { label: "Sự kiện", value: 21 },
        ],
        slices: [
            { label: "Headhunt", value: 38 },
            { label: "LinkedIn", value: 24 },
            { label: "Job board", value: 18 },
            { label: "Facebook", value: 12 },
            { label: "Nội bộ", value: 8 },
        ],
        stages: [
            { label: "Ngân sách", value: 620 },
            { label: "Đã dùng", value: 466 },
            { label: "Cam kết", value: 318 },
            { label: "Đã chi", value: 214 },
            { label: "Tiết kiệm", value: 96 },
        ],
        percent: 74,
        stacks: [
            { label: "Kênh trả phí", series: [42, 18, 6] },
            { label: "Kênh nội bộ", series: [24, 9, 3] },
            { label: "Headhunt", series: [31, 14, 5] },
            { label: "Khác", series: [12, 5, 2] },
        ],
        seriesNames: ["Ngân sách", "Đã chi", "Còn lại"],
    },
    {
        title: "Mức độ hài lòng nhân viên",
        unit: "điểm / 5",
        months: [3.6, 3.7, 3.7, 3.8, 3.9, 3.9, 4.0, 4.0, 4.1, 4.1, 4.2, 4.2],
        cats: [
            { label: "Môi trường", value: 86 },
            { label: "Lương thưởng", value: 68 },
            { label: "Quản lý", value: 79 },
            { label: "Đào tạo", value: 74 },
            { label: "Cân bằng", value: 71 },
            { label: "Ghi nhận", value: 66 },
        ],
        slices: [
            { label: "Rất hài lòng", value: 34 },
            { label: "Hài lòng", value: 41 },
            { label: "Bình thường", value: 17 },
            { label: "Chưa hài lòng", value: 8 },
        ],
        stages: [
            { label: "Khảo sát gửi đi", value: 190 },
            { label: "Đã trả lời", value: 158 },
            { label: "Đóng góp ý kiến", value: 96 },
            { label: "Đã xử lý", value: 61 },
            { label: "Đã cải thiện", value: 38 },
        ],
        percent: 83,
        stacks: [
            { label: "Văn phòng", series: [56, 18, 6] },
            { label: "Nhà máy", series: [48, 22, 9] },
            { label: "Chi nhánh", series: [39, 15, 5] },
            { label: "Remote", series: [21, 6, 2] },
        ],
        seriesNames: ["Tích cực", "Trung lập", "Tiêu cực"],
    },
    {
        title: "Tiến độ onboarding 30–60–90",
        unit: "% hoàn thành",
        months: [22, 34, 48, 58, 66, 74, 79, 84, 88, 91, 94, 96],
        cats: [
            { label: "Ngày 1", value: 100 },
            { label: "Tuần 1", value: 88 },
            { label: "Ngày 30", value: 74 },
            { label: "Ngày 60", value: 61 },
            { label: "Ngày 90", value: 52 },
            { label: "Qua thử việc", value: 47 },
        ],
        slices: [
            { label: "Hoàn thành sớm", value: 28 },
            { label: "Đúng hạn", value: 47 },
            { label: "Chậm", value: 18 },
            { label: "Bỏ dở", value: 7 },
        ],
        stages: [
            { label: "Nhận việc", value: 48 },
            { label: "Đủ tài khoản", value: 45 },
            { label: "Có buddy", value: 42 },
            { label: "Xong đào tạo", value: 38 },
            { label: "Đạt KPI 90 ngày", value: 31 },
        ],
        percent: 91,
        stacks: [
            { label: "Tuần 1", series: [44, 4, 0] },
            { label: "Ngày 30", series: [36, 9, 3] },
            { label: "Ngày 60", series: [30, 11, 7] },
            { label: "Ngày 90", series: [27, 10, 11] },
        ],
        seriesNames: ["Đúng kế hoạch", "Chậm", "Rủi ro"],
    },
    {
        title: "Hoàn thành đào tạo nội bộ",
        unit: "lượt",
        months: [64, 72, 88, 95, 102, 118, 126, 139, 148, 162, 175, 188],
        cats: [
            { label: "Kỹ năng mềm", value: 78 },
            { label: "Tuân thủ", value: 96 },
            { label: "Chuyên môn", value: 64 },
            { label: "Lãnh đạo", value: 32 },
            { label: "An toàn", value: 54 },
            { label: "Ngoại ngữ", value: 27 },
        ],
        slices: [
            { label: "Đã hoàn thành", value: 52 },
            { label: "Đang học", value: 26 },
            { label: "Chưa bắt đầu", value: 15 },
            { label: "Vắng", value: 7 },
        ],
        stages: [
            { label: "Được giao", value: 188 },
            { label: "Đã mở khoá", value: 164 },
            { label: "Học >50%", value: 128 },
            { label: "Hoàn thành", value: 97 },
            { label: "Đạt chứng chỉ", value: 81 },
        ],
        percent: 66,
        stacks: [
            { label: "Q1", series: [42, 16, 6] },
            { label: "Q2", series: [51, 19, 8] },
            { label: "Q3", series: [58, 22, 9] },
            { label: "Q4", series: [66, 24, 11] },
        ],
        seriesNames: ["Hoàn thành", "Đang học", "Chưa học"],
    },
    {
        title: "Biến động nhân sự theo quý",
        unit: "%",
        months: [12, 11, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5],
        cats: [
            { label: "Tự nguyện", value: 46 },
            { label: "Hết hợp đồng", value: 28 },
            { label: "Không đạt", value: 18 },
            { label: "Tái cơ cấu", value: 12 },
            { label: "Nghỉ hưu", value: 6 },
            { label: "Khác", value: 4 },
        ],
        slices: [
            { label: "Ở lại", value: 84 },
            { label: "Nghỉ việc", value: 9 },
            { label: "Chuyển nội bộ", value: 5 },
            { label: "Tạm hoãn", value: 2 },
        ],
        stages: [
            { label: "Đầu quý", value: 190 },
            { label: "Tuyển mới", value: 148 },
            { label: "Nghỉ việc", value: 121 },
            { label: "Chuyển bộ phận", value: 108 },
            { label: "Cuối quý", value: 102 },
        ],
        percent: 45,
        stacks: [
            { label: "2022", series: [22, 8, 4] },
            { label: "2023", series: [17, 6, 3] },
            { label: "2024", series: [13, 5, 2] },
            { label: "2025", series: [10, 4, 2] },
        ],
        seriesNames: ["Nghỉ việc", "Tuyển mới", "Chuyển nội bộ"],
    },
    {
        title: "Hiệu quả kênh tuyển dụng",
        unit: "CV / tháng",
        months: [28, 33, 39, 44, 51, 58, 62, 69, 74, 81, 88, 94],
        cats: [
            { label: "LinkedIn", value: 94 },
            { label: "Facebook", value: 76 },
            { label: "Website", value: 52 },
            { label: "Referral", value: 41 },
            { label: "Job board", value: 33 },
            { label: "Sự kiện", value: 14 },
        ],
        slices: [
            { label: "LinkedIn", value: 41 },
            { label: "Facebook", value: 27 },
            { label: "Referral", value: 16 },
            { label: "Website", value: 11 },
            { label: "Khác", value: 5 },
        ],
        stages: [
            { label: "Hiển thị", value: 12000 },
            { label: "Nhấp", value: 2600 },
            { label: "CV", value: 640 },
            { label: "Phỏng vấn", value: 210 },
            { label: "Tuyển", value: 62 },
        ],
        percent: 78,
        stacks: [
            { label: "LinkedIn", series: [56, 22, 9] },
            { label: "Facebook", series: [41, 18, 12] },
            { label: "Website", series: [29, 12, 7] },
            { label: "Referral", series: [22, 8, 4] },
        ],
        seriesNames: ["CV đạt", "Phỏng vấn", "Nhận việc"],
    },
    {
        title: "Cơ cấu kinh nghiệm nhân sự",
        unit: "người",
        months: [34, 38, 43, 49, 54, 58, 63, 69, 74, 79, 84, 88],
        cats: [
            { label: "Dưới 1 năm", value: 34 },
            { label: "1–2 năm", value: 41 },
            { label: "3–5 năm", value: 52 },
            { label: "5–8 năm", value: 33 },
            { label: "8–10 năm", value: 18 },
            { label: "Trên 10 năm", value: 12 },
        ],
        slices: [
            { label: "Dưới 1 năm", value: 18 },
            { label: "1–2 năm", value: 22 },
            { label: "3–5 năm", value: 28 },
            { label: "5–8 năm", value: 18 },
            { label: "Trên 8 năm", value: 14 },
        ],
        stages: [
            { label: "Tổng nhân sự", value: 190 },
            { label: "Dưới 1 năm", value: 148 },
            { label: "1–3 năm", value: 112 },
            { label: "3–5 năm", value: 78 },
            { label: "Trên 5 năm", value: 46 },
        ],
        percent: 62,
        stacks: [
            { label: "Junior", series: [48, 16, 5] },
            { label: "Mid", series: [39, 14, 4] },
            { label: "Senior", series: [27, 9, 3] },
            { label: "Lead", series: [12, 4, 1] },
        ],
        seriesNames: ["Chính thức", "Thử việc", "Học việc"],
    },
];
const W = 480;
const H = 320;
const PAD = { l: 42, r: 18, t: 46, b: 40 };
function axis(p, max, unit) {
    const innerW = W - PAD.l - PAD.r;
    const innerH = H - PAD.t - PAD.b;
    let g = "";
    for (let i = 0; i <= 4; i++) {
        const y = PAD.t + (innerH / 4) * i;
        g += `<line x1="${PAD.l}" y1="${y}" x2="${PAD.l + innerW}" y2="${y}" stroke="${p.soft}" stroke-width="1"/>`;
        g += `<text x="${PAD.l - 8}" y="${y + 4}" text-anchor="end" font-size="9" fill="${p.mid}">${Math.round((max / 4) * (4 - i))}</text>`;
    }
    g += `<text x="${PAD.l}" y="${PAD.t - 26}" font-size="13" font-weight="700" fill="${p.ink}" font-family="sans-serif">${unit}</text>`;
    return g;
}
function chartBody(item) {
    const { palette: p, dataset: d, type } = item;
    const innerW = W - PAD.l - PAD.r;
    const innerH = H - PAD.t - PAD.b;
    if (type === "column" || type === "stacked") {
        const data = d.cats;
        const max = Math.max(...data.map((c) => c.value)) * 1.15;
        const step = innerW / data.length;
        const bw = step * (type === "stacked" ? 0.4 : 0.52);
        let bars = "";
        data.forEach((c, i) => {
            const x = PAD.l + step * i + (step - bw) / 2;
            if (type === "stacked") {
                const total = d.stacks[i % d.stacks.length].series.reduce((a, b) => a + b, 0);
                let yTop = PAD.t + innerH;
                d.stacks[i % d.stacks.length].series.forEach((s, si) => {
                    const h = (s / Math.max(total, 1)) * innerH * 0.86;
                    yTop -= h;
                    const col = [p.ink, p.accent, p.mid][si % 3];
                    bars += `<rect x="${x}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${col}"/>`;
                });
                bars += `<text x="${x + bw / 2}" y="${H - PAD.b + 14}" text-anchor="middle" font-size="9" fill="${p.mid}" font-family="sans-serif">${c.label.slice(0, 9)}</text>`;
                return;
            }
            const h = (c.value / max) * innerH;
            bars += `<rect x="${x}" y="${(PAD.t + innerH - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${i % 3 === 0 ? p.accent : p.ink}" opacity="${0.92 - i * 0.03}"/>`;
            bars += `<text x="${x + bw / 2}" y="${(PAD.t + innerH - h - 6).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="600" fill="${p.ink}" font-family="sans-serif">${c.value}</text>`;
            bars += `<text x="${x + bw / 2}" y="${H - PAD.b + 14}" text-anchor="middle" font-size="8.5" fill="${p.mid}" font-family="sans-serif">${c.label.slice(0, 10)}</text>`;
        });
        return axis(p, max, d.unit) + bars;
    }
    if (type === "barH") {
        const data = d.cats;
        const max = Math.max(...data.map((c) => c.value)) * 1.1;
        const rowH = innerH / data.length;
        let bars = "";
        data.forEach((c, i) => {
            const y = PAD.t + rowH * i + rowH * 0.18;
            const w = (c.value / max) * (innerW - 54);
            bars += `<text x="${PAD.l - 6}" y="${y + rowH * 0.42}" text-anchor="end" font-size="9" fill="${p.ink}" font-family="sans-serif">${c.label.slice(0, 11)}</text>`;
            bars += `<rect x="${PAD.l + 4}" y="${y}" width="${w.toFixed(1)}" height="${(rowH * 0.56).toFixed(1)}" rx="4" fill="${i % 2 ? p.ink : p.accent}"/>`;
            bars += `<text x="${(PAD.l + 10 + w).toFixed(1)}" y="${y + rowH * 0.42}" font-size="9" font-weight="600" fill="${p.mid}" font-family="sans-serif">${c.value}</text>`;
        });
        return bars;
    }
    if (type === "line" || type === "area") {
        const values = d.months;
        const max = Math.max(...values) * 1.12;
        const stepX = innerW / (values.length - 1);
        const pts = values.map((v, i) => [PAD.l + stepX * i, PAD.t + innerH - (v / max) * innerH]);
        const path = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(" ");
        const areaPath = `${path} L ${(PAD.l + innerW).toFixed(1)} ${PAD.t + innerH} L ${PAD.l} ${PAD.t + innerH} Z`;
        const dots = pts
            .map((pt) => `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="2.6" fill="${p.paper}" stroke="${p.accent}" stroke-width="2"/>`)
            .join("");
        const labels = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"]
            .map((m, i) => `<text x="${(PAD.l + stepX * i).toFixed(1)}" y="${H - PAD.b + 14}" text-anchor="middle" font-size="8" fill="${p.mid}" font-family="sans-serif">${m}</text>`)
            .join("");
        return (axis(p, max, d.unit) +
            (type === "area" ? `<path d="${areaPath}" fill="${p.accent}" opacity="0.16"/>` : "") +
            `<path d="${path}" fill="none" stroke="${p.ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
            dots +
            labels);
    }
    if (type === "donut" || type === "pie") {
        const slices = d.slices;
        const total = slices.reduce((a, b) => a + b.value, 0);
        const cx = W / 2 - 50;
        const cy = H / 2 + 10;
        const r = 92;
        let a0 = -Math.PI / 2;
        let arcs = "";
        slices.forEach((s, i) => {
            const a1 = a0 + (s.value / total) * Math.PI * 2;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const x0 = cx + Math.cos(a0) * r;
            const y0 = cy + Math.sin(a0) * r;
            const x1 = cx + Math.cos(a1) * r;
            const y1 = cy + Math.sin(a1) * r;
            const col = [p.ink, p.accent, p.mid, p.soft, "#C9B79C"][i % 5];
            if (type === "donut") {
                const ri = 54;
                const xi0 = cx + Math.cos(a0) * ri;
                const yi0 = cy + Math.sin(a0) * ri;
                const xi1 = cx + Math.cos(a1) * ri;
                const yi1 = cy + Math.sin(a1) * ri;
                arcs += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ri} ${ri} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${col}"/>`;
            }
            else {
                arcs += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${col}"/>`;
            }
            a0 = a1;
        });
        const legend = slices
            .map((s, i) => `<g transform="translate(${W - 168} ${PAD.t + 6 + i * 24})"><rect width="10" height="10" rx="2" fill="${[p.ink, p.accent, p.mid, p.soft, "#C9B79C"][i % 5]}"/><text x="16" y="9" font-size="9.5" fill="${p.ink}" font-family="sans-serif">${s.label.slice(0, 14)} · ${Math.round((s.value / total) * 100)}%</text></g>`)
            .join("");
        return arcs + legend;
    }
    if (type === "ring") {
        const pct = d.percent;
        const cx = W / 2;
        const cy = H / 2 + 6;
        const r = 86;
        const c = 2 * Math.PI * r;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${p.soft}" stroke-width="24" fill="none"/><circle cx="${cx}" cy="${cy}" r="${r}" stroke="${p.accent}" stroke-width="24" fill="none" stroke-linecap="round" stroke-dasharray="${((c * pct) / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="42" font-weight="700" fill="${p.ink}" font-family="sans-serif">${pct}%</text><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11" fill="${p.mid}" font-family="sans-serif">${d.unit}</text>`;
    }
    if (type === "funnel") {
        const stages = d.stages;
        const max = stages[0].value;
        const rowH = innerH / stages.length;
        let out = "";
        stages.forEach((s, i) => {
            const w = (s.value / max) * (innerW - 40);
            const x = PAD.l + (innerW - 40 - w) / 2;
            const y = PAD.t + rowH * i + 4;
            out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(rowH - 10).toFixed(1)}" rx="5" fill="${i % 2 ? p.ink : p.accent}" opacity="${(1 - i * 0.08).toFixed(2)}"/>`;
            out += `<text x="${W / 2 - 20}" y="${(y + rowH / 2).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="${p.paper}" font-family="sans-serif">${s.label} · ${s.value}</text>`;
        });
        return out;
    }
    if (type === "gauge") {
        const pct = d.percent;
        const cx = W / 2;
        const cy = H / 2 + 44;
        const r = 108;
        const start = Math.PI;
        const end = Math.PI + (pct / 100) * Math.PI;
        const x0 = cx + Math.cos(start) * r;
        const y0 = cy + Math.sin(start) * r;
        const x1 = cx + Math.cos(end) * r;
        const y1 = cy + Math.sin(end) * r;
        return `<path d="M ${(cx - r).toFixed(1)} ${cy} A ${r} ${r} 0 0 1 ${(cx + r).toFixed(1)} ${cy}" stroke="${p.soft}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${p.accent}" stroke-width="26" fill="none" stroke-linecap="round"/><text x="${cx}" y="${cy - 14}" text-anchor="middle" font-size="40" font-weight="700" fill="${p.ink}" font-family="sans-serif">${pct}%</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11" fill="${p.mid}" font-family="sans-serif">${d.unit}</text>`;
    }
    return "";
}
function buildCharts() {
    const out = [];
    const types = Object.keys(TYPE_LABEL);
    types.forEach((type) => {
        palettes_1.HR_PALETTES.forEach((palette) => {
            DATASETS.forEach((dataset) => {
                out.push({
                    id: `c-${type}-${palette.id}-${DATASETS.indexOf(dataset)}`,
                    name: `${TYPE_LABEL[type]} · ${dataset.title}`,
                    type,
                    typeLabel: TYPE_LABEL[type],
                    paletteId: palette.id,
                    palette,
                    dataset,
                    tags: TYPE_TAGS[type],
                });
            });
        });
    });
    return out;
}
exports.CHARTS = buildCharts();
function chartSvg(item) {
    const p = item.palette;
    const head = `<rect width="${W}" height="${H}" rx="10" fill="${p.paper}"/><text x="${PAD.l - 14}" y="30" font-size="15" font-weight="700" fill="${p.ink}" font-family="sans-serif">${item.dataset.title}</text>`;
    return (0, svg_1.wrapSvg)(W, H, head + chartBody(item));
}

},
'motion':function(exports){
exports.MOTIONS = void 0;
exports.motionCss = motionCss;
const palettes_1 = req("palettes");
const FAMILY_LABEL = {
    fade: "Mờ dần",
    "slide-up": "Trượt lên",
    "slide-side": "Trượt ngang",
    zoom: "Phóng to",
    pop: "Bật nảy",
    "rotate-in": "Xoay vào",
    "blur-in": "Nhoè vào",
    clip: "Mở từ cạnh",
    drop: "Rơi nhẹ",
    flip: "Lật 3D",
};
const FAMILY_KEYFRAMES = {
    fade: `from { opacity: 0 } to { opacity: 1 }`,
    "slide-up": `from { opacity: 0; transform: translateY(48px) } to { opacity: 1; transform: translateY(0) }`,
    "slide-side": `from { opacity: 0; transform: translateX(-56px) } to { opacity: 1; transform: translateX(0) }`,
    zoom: `from { opacity: 0; transform: scale(0.72) } to { opacity: 1; transform: scale(1) }`,
    pop: `0% { opacity: 0; transform: scale(0.6) } 60% { opacity: 1; transform: scale(1.06) } 100% { transform: scale(1) }`,
    "rotate-in": `from { opacity: 0; transform: rotate(-8deg) scale(0.94) } to { opacity: 1; transform: rotate(0) scale(1) }`,
    "blur-in": `from { opacity: 0; filter: blur(14px) } to { opacity: 1; filter: blur(0) }`,
    clip: `from { clip-path: inset(0 100% 0 0); opacity: 0.2 } to { clip-path: inset(0 0 0 0); opacity: 1 }`,
    drop: `0% { opacity: 0; transform: translateY(-60px) } 70% { transform: translateY(6px) } 100% { opacity: 1; transform: translateY(0) }`,
    flip: `from { opacity: 0; transform: perspective(600px) rotateX(42deg) } to { opacity: 1; transform: perspective(600px) rotateX(0) }`,
};
const EASINGS = [
    { v: "cubic-bezier(0.25,0.1,0.25,1)", n: "Mượt chuẩn" },
    { v: "cubic-bezier(0.4,0,0.2,1)", n: "Vào nhanh" },
    { v: "cubic-bezier(0,0,0.2,1)", n: "Ra chậm" },
    { v: "cubic-bezier(0.34,1.56,0.64,1)", n: "Nảy nhẹ" },
    { v: "cubic-bezier(0.68,-0.55,0.27,1.55)", n: "Bật mạnh" },
    { v: "cubic-bezier(0.16,1,0.3,1)", n: "Trượt êm" },
    { v: "cubic-bezier(0.7,0,0.84,0)", n: "Vào gấp" },
    { v: "cubic-bezier(0.22,1,0.36,1)", n: "Thoát mượt" },
    { v: "cubic-bezier(0.5,0,0.75,0)", n: "Chậm dần đều" },
    { v: "linear", n: "Đều" },
];
const VARIANTS = [
    { d: 0.3, s: 0 },
    { d: 0.4, s: 0.05 },
    { d: 0.5, s: 0.1 },
    { d: 0.6, s: 0.15 },
    { d: 0.7, s: 0.2 },
    { d: 0.8, s: 0.3 },
    { d: 0.9, s: 0.4 },
    { d: 1.0, s: 0.5 },
    { d: 1.1, s: 0.65 },
    { d: 1.2, s: 0.8 },
];
function buildMotion() {
    const out = [];
    Object.keys(FAMILY_LABEL).forEach((family) => {
        EASINGS.forEach((easing, ei) => {
            VARIANTS.forEach((variant, vi) => {
                const keyframes = `@keyframes tc-${family}-${ei}-${vi} { ${FAMILY_KEYFRAMES[family]} }`;
                out.push({
                    id: `m-${family}-${ei}-${vi}`,
                    name: `${FAMILY_LABEL[family]} · ${easing.n} · ${variant.d}s`,
                    family,
                    familyLabel: FAMILY_LABEL[family],
                    easing: easing.v,
                    easingLabel: easing.n,
                    duration: variant.d,
                    delay: variant.s,
                    keyframes,
                    palette: palettes_1.HR_PALETTES[(ei * VARIANTS.length + vi) % palettes_1.HR_PALETTES.length],
                    tags: ["chuyển động", "slide", "video"],
                });
            });
        });
    });
    return out;
}
exports.MOTIONS = buildMotion();
function motionCss(item, selector = ".phan-tu") {
    return `${item.keyframes}\n${selector} {\n  animation: tc-${item.id.replace("m-", "")} ${item.duration}s ${item.easing} ${item.delay}s both;\n}`;
}

},
'animations':function(exports){
exports.ANIMATIONS = void 0;
exports.animationSvg = animationSvg;
const palettes_1 = req("palettes");
const svg_1 = req("svg");
const FAMILY_LABEL = {
    spinner: "Vòng xoay",
    check: "Dấu tích",
    pulse: "Nhịp lan",
    typing: "Đang nhập",
    progress: "Thanh tiến độ",
    bars: "Cột nhạc",
    confetti: "Pháo giấy",
    orbit: "Quỹ đạo",
    flow: "Dòng chảy",
    wave: "Sóng",
};
const FAMILY_TAGS = {
    spinner: ["tải", "chờ", "video"],
    check: ["xác nhận", "onboarding", "slide"],
    pulse: ["nhấn mạnh", "thông báo", "poster"],
    typing: ["chat", "chờ", "slide"],
    progress: ["tiến độ", "tuyển dụng", "báo cáo"],
    bars: ["âm thanh", "podcast", "video"],
    confetti: ["chúc mừng", "onboarding", "video"],
    orbit: ["công nghệ", "hero", "slide"],
    flow: ["quy trình", "mũi tên", "slide"],
    wave: ["nền", "âm thanh", "hero"],
};
const S = 240;
function animBody(family, p, v, key) {
    const rnd = (0, svg_1.seeded)(v * 131 + family.length * 17);
    switch (family) {
        case "spinner": {
            const sw = 6 + v * 2;
            return `<style>@keyframes ${key}{to{transform:rotate(360deg)}}</style>
        <circle cx="120" cy="120" r="72" stroke="${p.soft}" stroke-width="${sw}" fill="none"/>
        <g style="transform-origin:120px 120px;animation:${key} ${(0.6 + v * 0.12).toFixed(2)}s linear infinite">
          <circle cx="120" cy="120" r="72" stroke="${p.accent}" stroke-width="${sw}" fill="none"
            stroke-linecap="round" stroke-dasharray="${Math.round(90 + v * 28)} 460"/>
        </g>`;
        }
        case "check": {
            return `<style>@keyframes ${key}{0%{stroke-dashoffset:120}70%{stroke-dashoffset:0}100%{stroke-dashoffset:0}}</style>
        <circle cx="120" cy="120" r="80" fill="${p.ink}"/>
        <circle cx="120" cy="120" r="62" fill="none" stroke="${p.soft}" stroke-width="2" opacity="0.4"/>
        <path d="M78 122 l30 30 56 -62" fill="none" stroke="${p.accent}" stroke-width="${8 + v}"
          stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="120"
          style="animation:${key} ${(0.9 + v * 0.15).toFixed(2)}s ease-out infinite"/>`;
        }
        case "pulse": {
            const rings = 3 + (v % 3);
            let out = `<style>@keyframes ${key}{0%{r:24;opacity:.7}100%{r:96;opacity:0}}</style>`;
            for (let i = 0; i < rings; i++) {
                out += `<circle cx="120" cy="120" r="24" fill="none" stroke="${p.accent}" stroke-width="${3 + (v % 3)}"
          style="animation:${key} ${(1.6 + v * 0.1).toFixed(1)}s ease-out ${(i * ((1.6 + v * 0.1) / rings)).toFixed(2)}s infinite"/>`;
            }
            return out + `<circle cx="120" cy="120" r="22" fill="${p.ink}"/>`;
        }
        case "typing": {
            let dots = "";
            for (let i = 0; i < 3; i++) {
                dots += `<circle cx="${72 + i * 48}" cy="120" r="${10 + (v % 4)}" fill="${i === 1 ? p.accent : p.ink}"
          style="animation:${key} ${(1 + v * 0.08).toFixed(2)}s ease-in-out ${(i * 0.18).toFixed(2)}s infinite"/>`;
            }
            return `<style>@keyframes ${key}{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-22px)}}</style>${dots}`;
        }
        case "progress": {
            const w = 60 + v * 14;
            return `<style>@keyframes ${key}{0%{width:0}100%{width:${w}px}}</style>
        <rect x="30" y="104" width="180" height="32" rx="16" fill="${p.soft}"/>
        <rect x="30" y="104" width="0" height="32" rx="16" fill="${p.accent}" style="animation:${key} ${(1.4 + v * 0.15).toFixed(2)}s ease-in-out infinite alternate"/>`;
        }
        case "bars": {
            const bars = 5 + (v % 6);
            let out = `<style>@keyframes ${key}{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}</style>`;
            const bw = 150 / bars;
            for (let i = 0; i < bars; i++) {
                out += `<rect x="${(45 + i * bw + bw * 0.15).toFixed(1)}" y="60" width="${(bw * 0.7).toFixed(1)}" height="120" rx="${(bw * 0.3).toFixed(1)}" fill="${i % 2 ? p.accent : p.ink}" style="transform-origin:center bottom;animation:${key} ${(0.7 + i * 0.09 + v * 0.04).toFixed(2)}s ease-in-out infinite"/>`;
            }
            return out;
        }
        case "confetti": {
            const colors = [p.ink, p.accent, p.mid, p.soft];
            let out = `<style>@keyframes ${key}{0%{transform:translateY(-40px) rotate(0)}100%{transform:translateY(260px) rotate(300deg)}}</style>`;
            const count = 10 + v * 2;
            for (let i = 0; i < count; i++) {
                const x = 20 + rnd() * 200;
                const c = colors[Math.floor(rnd() * colors.length)];
                out += `<rect x="${x.toFixed(1)}" y="0" width="${(4 + rnd() * 6).toFixed(1)}" height="${(8 + rnd() * 8).toFixed(1)}" rx="1.5" fill="${c}" style="animation:${key} ${(1.8 + rnd() * 1.6).toFixed(2)}s linear ${(rnd() * 1.5).toFixed(2)}s infinite"/>`;
            }
            return out;
        }
        case "orbit": {
            const r = 62 + v * 3;
            return `<style>@keyframes ${key}{to{transform:rotate(360deg)}}</style>
        <circle cx="120" cy="120" r="${r}" fill="none" stroke="${p.soft}" stroke-width="2"/>
        <circle cx="120" cy="120" r="${Math.round(r / 2)}" fill="${p.ink}" opacity="0.9"/>
        <g style="transform-origin:120px 120px;animation:${key} ${(2 + v * 0.2).toFixed(1)}s linear infinite">
          <circle cx="${120 + r}" cy="120" r="${6 + (v % 4)}" fill="${p.accent}"/>
        </g>`;
        }
        case "flow": {
            return `<style>@keyframes ${key}{to{stroke-dashoffset:-120}}</style>
        <path d="M30 120 H190" stroke="${p.ink}" stroke-width="${6 + v}" stroke-linecap="round" fill="none"/>
        <path d="M30 120 H190" stroke="${p.accent}" stroke-width="${6 + v}" stroke-linecap="round" fill="none"
          stroke-dasharray="18 22" style="animation:${key} ${(0.7 + v * 0.1).toFixed(2)}s linear infinite"/>
        <path d="M186 96 l34 24 -34 24z" fill="${p.ink}"/>`;
        }
        case "wave": {
            const amp = 10 + v * 3;
            let d = "M0 120";
            for (let x = 0; x <= S; x += 12) {
                d += ` L ${x} ${(120 + Math.sin((x / S) * Math.PI * 2) * amp).toFixed(1)}`;
            }
            return `<style>@keyframes ${key}{0%{transform:translateX(0)}100%{transform:translateX(-24px)}}</style>
        <path d="${d}" stroke="${p.accent}" stroke-width="${4 + v}" fill="none" stroke-linecap="round" style="animation:${key} ${(1.2 + v * 0.12).toFixed(2)}s linear infinite"/>`;
        }
        default:
            return "";
    }
}
function buildAnimations() {
    const out = [];
    Object.keys(FAMILY_LABEL).forEach((family) => {
        palettes_1.HR_PALETTES.forEach((palette) => {
            for (let v = 0; v < 10; v++) {
                out.push({
                    id: `a-${family}-${palette.id}-${v}`,
                    name: `${FAMILY_LABEL[family]} · ${palette.name} · ${String(v + 1).padStart(2, "0")}`,
                    family,
                    familyLabel: FAMILY_LABEL[family],
                    paletteId: palette.id,
                    palette,
                    variant: v,
                    tags: FAMILY_TAGS[family],
                });
            }
        });
    });
    return out;
}
exports.ANIMATIONS = buildAnimations();
function animationSvg(item) {
    const key = `tc-${item.id.replace(/[^a-z0-9]/g, "")}`;
    const bg = item.palette.paper;
    return (0, svg_1.wrapSvg)(S, S, `<rect width="${S}" height="${S}" rx="12" fill="${bg}"/>${animBody(item.family, item.palette, item.variant, key)}`);
}

}};
var CACHE={};
function req(n){if(CACHE[n])return CACHE[n];var e={};CACHE[n]=e;FACT[n](e);return e;}
/* ===== UI ===== */
var BASE='packs/hr/',PAGE=48,LIMIT=200,TABS=[['icon','Icon'],['photo','Ảnh thật'],['graphic','Đồ họa'],['chart','Biểu đồ'],['motion','Motion'],['anim','Animation']];
var data={},tab='icon',shown=0,rows=[],sel=null,busy=false;
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();}
function get(u){return w.fetch(u,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('Không tải được '+u);return r.json();});}
var SAFE=/^(?:<\/?(?:path|g|circle|rect|ellipse|line|polyline|polygon|defs|linearGradient|radialGradient|stop|clipPath|mask|use|animate|animateTransform)(?:\s+[\w:-]+="[^"<>]*")*\s*\/?>)*$/;
function okBody(b){return typeof b==='string'&&SAFE.test(b)&&!/javascript:|url\(\s*[^#\s)]|\son\w+=|data:|<script|<style/i.test(b);}
function iconSvg(r,color,size){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+r.w+' '+r.h+'" color="'+color+'">'+r.body+'</svg>';}
function load(kind){
 if(data[kind])return Promise.resolve(data[kind]);
 if(kind==='photo')return get(BASE+'photos.json').then(function(j){var F=j.fields;data.photo=j.items.map(function(a){var o={};F.forEach(function(k,i){o[k]=a[i];});o.kind='photo';o.label=o.title||'Ảnh';o.q=norm(o.title+' '+(o.tags||[]).join(' ')+' '+o.author);o.group=(o.tags&&o.tags[0])||'khác';return o;});return data.photo;});
 if(kind==='icon')return get(BASE+'icons.json').then(function(j){data.icon=j.items.filter(function(a){return okBody(a[5]);}).map(function(a){var s=j.sets[a[0].split(':')[0]]||{};return{kind:'icon',id:a[0],label:a[1],w:a[2]||24,h:a[3]||24,tags:a[4],body:a[5],set:a[0].split(':')[0],license:s.license,author:s.author,source:s.source,group:a[0].split(':')[0],q:norm(a[1]+' '+(a[4]||[]).join(' ')+' '+a[0])};});return data.icon;});
 return Promise.resolve().then(function(){
  var list=kind==='graphic'?req('graphics').GRAPHICS:kind==='chart'?req('charts').CHARTS:kind==='motion'?req('motion').MOTIONS:req('animations').ANIMATIONS;
  data[kind]=list.map(function(o){o.kind=kind;o.label=o.name;o.group=o.familyLabel||o.typeLabel||'khác';o.q=norm(o.name+' '+o.group+' '+(o.palette&&o.palette.name||''));return o;});return data[kind];});
}
function svgOf(r){var m;if(r.kind==='icon')return iconSvg(r,'#1f2937',96);if(r.kind==='graphic')return req('graphics').graphicSvg(r);if(r.kind==='chart')return req('charts').chartSvg(r);if(r.kind==='anim')return req('animations').animationSvg(r);return '';}
function uri(s){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace(/\s+/g,' '));}
function $(id){return card.querySelector('#cv300-'+id);}
var card=null;
function say(t){if(card)$('status').textContent=t;}
function cell(r){
 var b=d.createElement('button');b.type='button';b.className='cv300-item';b.setAttribute('aria-pressed','false');b.title=r.label;
 var art=d.createElement('div');art.className='cv300-art';
 if(r.kind==='motion'){var s=d.createElement('i');s.className='cv300-dot';art.appendChild(s);b.addEventListener('mouseenter',function(){play(s,r);});}
 else{var im=d.createElement('img');im.loading='lazy';im.decoding='async';im.alt='';im.referrerPolicy='no-referrer';im.src=r.kind==='photo'?r.thumb:uri(svgOf(r));im.onerror=function(){art.textContent='·';};art.appendChild(im);}
 var n=d.createElement('span');n.textContent=r.label;b.appendChild(art);b.appendChild(n);
 b.addEventListener('click',function(){card.querySelectorAll('.cv300-item[aria-pressed="true"]').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');choose(r);});
 return b;
}
var styleEl=null;
function play(el,r){if(!styleEl){styleEl=d.createElement('style');styleEl.id='cv300-motion';d.head.appendChild(styleEl);}
 var name='tc-'+r.id.replace('m-','');styleEl.textContent=r.keyframes;el.style.animation='none';void el.offsetWidth;el.style.animation=name+' '+r.duration+'s '+r.easing+' '+r.delay+'s both';}
function more(){var g=$('grid'),end=Math.min(rows.length,shown+PAGE),i;for(i=shown;i<end;i++)g.appendChild(cell(rows[i]));shown=end;$('more').hidden=shown>=rows.length;say(rows.length+' kết quả'+(shown<rows.length?' · đang hiện '+shown:''));}
function run(){
 var q=norm($('q').value).trim(),grp=$('grp').value;
 return load(tab).then(function(all){rows=all.filter(function(r){return(grp==='all'||r.group===grp)&&(!q||q.split(/\s+/).every(function(t){return r.q.indexOf(t)>=0;}));});shown=0;$('grid').replaceChildren();more();if(!rows.length)say('Không có kết quả — thử từ khác.');},function(e){say(e.message);});
}
function groups(){load(tab).then(function(all){var c={},o=['<option value="all">Mọi nhóm</option>'];all.forEach(function(r){c[r.group]=(c[r.group]||0)+1;});Object.keys(c).sort().forEach(function(k){o.push('<option value="'+k.replace(/[&<>"]/g,'')+'">'+k.replace(/[&<>"]/g,'')+' ('+c[k]+')</option>');});$('grp').innerHTML=o.join('');});}
function setTab(t){tab=t;if(t==='photo')say('Ảnh được tải trực tiếp từ nguồn gốc (Flickr, Wikimedia…) khi bạn mở tab này.');sel=null;$('edit').hidden=true;card.querySelectorAll('.cv300-tabs button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tab===t));});$('q').value='';$('grp').innerHTML='<option value="all">Mọi nhóm</option>';groups();run();}
function licenseText(r){if(r.kind==='photo'){var l=r.license==='CC0'||r.license==='PDM'?r.license:'CC '+r.license;return 'Ảnh: '+r.author+' · '+l+' · '+r.source;}if(r.kind==='icon')return 'Icon: '+r.author+' · '+r.license+' · '+r.source;return 'Do CANVIO/TalentCraft sinh bằng mã · dùng tự do';}
function choose(r){
 sel=r;var e=$('edit');e.hidden=false;var pv=$('preview');pv.replaceChildren();
 if(r.kind==='motion'){var s=d.createElement('i');s.className='cv300-dot big';pv.appendChild(s);play(s,r);}
 else{var im=d.createElement('img');im.alt='';im.referrerPolicy='no-referrer';im.src=r.kind==='photo'?r.thumb:uri(svgOf(r));pv.appendChild(im);}
 $('name').textContent=r.label;$('lic').textContent=licenseText(r);
 var link=$('src');link.hidden=r.kind!=='photo';if(r.kind==='photo'){link.href=r.page;}
 $('colorw').hidden=r.kind!=='icon';$('add').hidden=r.kind==='motion';$('css').hidden=r.kind!=='motion';
}
function toFile(r){
 if(r.kind==='photo'){return w.fetch(r.full,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'}).then(function(x){if(!x.ok)throw new Error('Nguồn ảnh không phản hồi');return x.blob();}).then(function(bl){if(!/^image\/(png|jpeg|webp)$/.test(bl.type))throw new Error('Định dạng ảnh không hỗ trợ');return new Promise(function(ok,no){var u=w.URL.createObjectURL(bl),im=new w.Image();im.onload=function(){var k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=d.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);w.URL.revokeObjectURL(u);c.toBlob(function(b2){b2?ok(new w.File([b2],'hr-'+r.id.slice(0,8)+'.jpg',{type:'image/jpeg'})):no(new Error('Không xử lý được ảnh'));},'image/jpeg',.9);};im.onerror=function(){w.URL.revokeObjectURL(u);no(new Error('Ảnh bị lỗi'));};im.src=u;});},function(e){throw new Error('Trình duyệt không cho tải trực tiếp ảnh này ('+(e&&e.message||'CORS')+'). Mở trang gốc để tải tay rồi dùng "Thêm ảnh của tôi".');});}
 var s=r.kind==='icon'?iconSvg(r,$('color').value,128):svgOf(r);
 return Promise.resolve(new w.File([s],'hr-'+String(r.id).replace(/[^a-z0-9]+/gi,'-')+'.svg',{type:'image/svg+xml'}));
}
function add(){
 var r=sel,assets=w.CV&&w.CV.assets;if(!r||busy)return;
 if(!assets||!assets.addBlob||!assets.list){say('Thư viện tài nguyên chưa sẵn sàng.');return;}
 if(assets.list().length>=LIMIT){say('Thư viện đã đạt '+LIMIT+' mục; hãy dọn bớt rồi thêm lại.');return;}
 busy=true;$('add').disabled=true;say('Đang thêm…');
 toFile(r).then(function(f){var before=new Set(assets.list().map(function(a){return String(a.id);}));
  return Promise.resolve(assets.addBlob(f)).then(function(){var a=assets.list().find(function(x){return!before.has(String(x.id));});if(!a)throw new Error('Thư viện không xác nhận đã lưu.');
   try{var m=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');var lic=r.kind==='icon'&&(r.license==='own'||!/^[A-Za-z0-9.-]+$/.test(String(r.license||'')))?'own':r.kind==='photo'?(r.license==='CC0'?'cc0':r.license==='PDM'?'cc0':r.license==='BY'?'cc-by':'cc-by-sa'):r.kind==='icon'?String(r.license||'').toLowerCase():'mit';
    m[a.id]={license:lic,source:r.kind==='photo'?r.page:(r.source||'CANVIO · Kho HR'),author:r.author||'TalentCraft Studio',packId:'canvio-hr-'+r.kind,tags:[r.group,r.kind]};w.localStorage.setItem('canvio145:meta',JSON.stringify(m));}
   catch(e){return Promise.resolve(assets.remove(a.id)).then(function(){throw new Error('Không lưu được thông tin giấy phép; đã hoàn tác.');});}
   say('Đã thêm vào Asset Library'+(r.kind==='photo'&&r.license!=='CC0'&&r.license!=='PDM'?' · nhớ ghi công: '+licenseText(r):'')+'.');});
 }).catch(function(e){say(e.message||'Không thêm được.');}).then(function(){busy=false;$('add').disabled=false;});
}
function copyCss(){if(!sel||sel.kind!=='motion')return;var t=req('motion').motionCss(sel);(w.navigator.clipboard&&w.navigator.clipboard.writeText?w.navigator.clipboard.writeText(t):Promise.reject()).then(function(){say('Đã chép CSS.');},function(){var a=d.createElement('textarea');a.value=t;d.body.appendChild(a);a.select();try{d.execCommand('copy');say('Đã chép CSS.');}catch(e){say('Không chép được.');}a.remove();});}
var CSS='#page-assets#page-assets#page-assets#page-assets#page-assets#page-assets[data-cv264-lib]>#cv300-card{display:block!important;order:-2}.cv300{margin:0 0 12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);min-width:0}.cv300-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.cv300-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.cv300-bar .input{flex:1 1 180px;min-width:0}.cv300-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px}.cv300-item{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;min-width:0}.cv300-item[aria-pressed="true"]{border-color:#2563eb;box-shadow:0 0 0 2px #2563eb33}.cv300-art{aspect-ratio:1;display:grid;place-items:center;overflow:hidden;border-radius:8px;background:var(--bg,#f5f5f7)}.cv300-art img{width:100%;height:100%;object-fit:cover}.cv300-item span{font-size:12px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.cv300-dot{display:block;width:28px;height:28px;border-radius:8px;background:#2563eb}.cv300-dot.big{width:64px;height:64px}.cv300-edit{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:start}.cv300-edit[hidden],.cv300 [hidden]{display:none!important}.cv300-preview{height:120px;display:grid;place-items:center;border-radius:10px;background:var(--bg,#f5f5f7);overflow:hidden}.cv300-preview img{max-width:100%;max-height:100%}.cv300-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}@media(max-width:560px){.cv300-edit{grid-template-columns:1fr}}';
function mount(){
 var page=d.getElementById('page-assets');if(!page||d.getElementById('cv300-card'))return false;
 card=d.createElement('section');card.id='cv300-card';card.className='cv300';
 card.innerHTML='<b>Kho HR · 6 loại tài nguyên</b><div class="tiny">Ảnh thật · icon · đồ họa · biểu đồ · motion · animation — tìm, xem, thêm vào Asset Library (kèm giấy phép &amp; tác giả)</div><div class="cv300-tabs" role="group" aria-label="Loại tài nguyên HR">'+TABS.map(function(t){return'<button type="button" class="btn btn-soft sm" data-tab="'+t[0]+'" aria-pressed="'+(t[0]===tab)+'">'+t[1]+'</button>';}).join('')+'</div><div class="cv300-bar"><input id="cv300-q" class="input" type="search" placeholder="Tìm: văn phòng, phỏng vấn, biểu đồ cột…" aria-label="Tìm trong Kho HR"><select id="cv300-grp" class="input" aria-label="Nhóm"><option value="all">Mọi nhóm</option></select></div><div id="cv300-status" class="tiny" role="status" aria-live="polite"></div><div id="cv300-grid" class="cv300-grid"></div><div class="cv300-actions"><button type="button" class="btn btn-soft sm" id="cv300-more" hidden>Xem thêm</button></div><div id="cv300-edit" class="cv300-edit" hidden><div id="cv300-preview" class="cv300-preview"></div><div><b id="cv300-name"></b><div id="cv300-lic" class="tiny"></div><label id="cv300-colorw" class="tiny" hidden>Màu <input type="color" id="cv300-color" value="#1f2937" aria-label="Màu icon"></label><div class="cv300-actions"><button type="button" class="btn btn-primary sm" id="cv300-add">Thêm vào thư viện</button><button type="button" class="btn btn-primary sm" id="cv300-css" hidden>Chép CSS</button><a id="cv300-src" class="btn btn-soft sm" target="_blank" rel="noreferrer noopener" hidden>Trang gốc</a></div></div></div>';
 var st=d.createElement('style');st.id='cv300-css-style';st.textContent=CSS;d.head.appendChild(st);
 var anchor=page.querySelector('#cv264-card');if(anchor){card.style.marginTop='12px';anchor.appendChild(card);}else page.insertBefore(card,page.firstChild);
 card.querySelectorAll('.cv300-tabs button').forEach(function(b){b.addEventListener('click',function(){setTab(b.dataset.tab);});});
 var tm=0;$('q').addEventListener('input',function(){w.clearTimeout(tm);tm=w.setTimeout(function(){if(!$('grp').options.length||$('grp').options.length<2)groups();run();},180);});$('grp').addEventListener('change',run);
 $('more').addEventListener('click',more);$('add').addEventListener('click',add);$('css').addEventListener('click',copyCss);
 $('color').addEventListener('input',function(){if(sel&&sel.kind==='icon')choose(sel);});
 say('Chọn một loại ở trên (Icon, Ảnh thật, Đồ họa…) để xem tài nguyên — dữ liệu chỉ tải khi bạn chọn.');
 return true;
}
w.CVHrLibraryP300={version:'300.0.0',mount:mount,load:load,tabs:TABS,svgOf:svgOf,okBody:okBody,tests:function(){var t=[];function ck(n,c){t.push([n,!!c]);}
 return Promise.all(['icon','graphic','chart','motion','anim'].map(load)).then(function(){
  ck('đồ họa 1000',data.graphic.length===1000);ck('biểu đồ 1000',data.chart.length===1000);ck('motion 1000',data.motion.length===1000);ck('animation 1000',data.anim.length===1000);ck('icon có giấy phép',data.icon.length>=900&&data.icon.every(function(r){return r.license;}));
  ck('svg hợp lệ',['graphic','chart','anim'].every(function(k){return/^<svg[\s\S]*<\/svg>\s*$/.test(svgOf(data[k][7]));}));
  ck('chặn icon độc',!okBody('<path onclick="x"/>')&&!okBody('<scr'+'ipt>x<\/scr'+'ipt>')&&!okBody('<path fill="url(http://a)"/>')&&okBody('<path d="M0 0"/>'));
  return load('photo');}).then(function(){ck('ảnh 1000 có tác giả+giấy phép',data.photo.length===1000&&data.photo.every(function(p){return p.author&&p.license&&/^https:\/\//.test(p.full);}));
  return{passed:t.filter(function(x){return x[1];}).length,total:t.length,failed:t.filter(function(x){return!x[1];}).map(function(x){return x[0];})};});}};
function boot(){if(!mount()){var n=0,iv=w.setInterval(function(){if(mount()||++n>60)w.clearInterval(iv);},1000);}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})(window,document);
