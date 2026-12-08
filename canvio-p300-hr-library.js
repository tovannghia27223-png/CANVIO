/* CANVIO P300 — Kho HR: ảnh thật (ghi công tác giả) · icon · đồ họa · biểu đồ · motion · animation · mockup · hình khối · bảng màu · gradient · font (≈ 33.000 món).
 * Nguồn dữ liệu & bộ sinh: TalentCraft Studio (đã kiểm tra bảo mật). Dữ liệu ở packs/hr/, chỉ tải khi người dùng mở thẻ.
 * Mọi tài nguyên được thêm vào CV.assets hiện có kèm siêu dữ liệu giấy phép canvio145:meta; không tạo kho riêng. */
(function(w,d){
'use strict';
if(!w||!d||w.CVHrLibraryP300)return;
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
    { v: "cubic-bezier(0.19,1,0.22,1)", n: "Xuất sắc" },
    { v: "cubic-bezier(0.6,0.04,1,0.34)", n: "Tăng tốc" },
    { v: "cubic-bezier(0.87,0,0.13,1)", n: "Vào ra mạnh" },
    { v: "cubic-bezier(0.5,1.6,0.4,0.7)", n: "Nảy rõ" },
    { v: "cubic-bezier(0.45,0,0.55,1)", n: "Mượt đôi" },
    { v: "cubic-bezier(0.1,0.9,0.2,1)", n: "Khởi động nhanh" },
    { v: "cubic-bezier(0.95,0.05,0.79,0.04)", n: "Thoát mạnh" },
    { v: "cubic-bezier(0.32,0.72,0,1)", n: "Tự tin" },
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
    { d: 1.4, s: 0.05 },
    { d: 0.35, s: 0.12 },
    { d: 1.6, s: 0.25 },
    { d: 0.55, s: 0.45 },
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

},
'brand':function(exports){
/**
 * Bộ màu thương hiệu (brand palettes) — dựng bằng công thức màu thật:
 * 40 tông gốc × 8 kiểu phối × 3 độ sáng = 960 bộ, mỗi bộ 6 màu dùng được ngay.
 */
exports.BRAND_PALETTES = void 0;
exports.paletteSvg = paletteSvg;
exports.paletteCss = paletteCss;
function hsl(h, s, l) {
    const hh = ((h % 360) + 360) % 360 / 360;
    const ss = Math.max(0, Math.min(100, s)) / 100;
    const ll = Math.max(0, Math.min(100, l)) / 100;
    const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
    const p = 2 * ll - q;
    const conv = (t) => {
        let x = t;
        if (x < 0)
            x += 1;
        if (x > 1)
            x -= 1;
        if (x < 1 / 6)
            return p + (q - p) * 6 * x;
        if (x < 1 / 2)
            return q;
        if (x < 2 / 3)
            return p + (q - p) * (2 / 3 - x) * 6;
        return p;
    };
    const r = Math.round(conv(hh + 1 / 3) * 255);
    const g = Math.round(conv(hh) * 255);
    const b = Math.round(conv(hh - 1 / 3) * 255);
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0").toUpperCase()).join("")}`;
}
const HUES = [
    { key: "do", name: "Đỏ", h: 4 },
    { key: "cam", name: "Cam", h: 22 },
    { key: "hong-dao", name: "Hồng đào", h: 345 },
    { key: "vang", name: "Vàng", h: 44 },
    { key: "chanh", name: "Chanh", h: 72 },
    { key: "oliu", name: "Ô liu", h: 92 },
    { key: "la", name: "Lá", h: 118 },
    { key: "reu", name: "Rêu", h: 142 },
    { key: "ngoc", name: "Ngọc", h: 162 },
    { key: "min", name: "Mòng két", h: 178 },
    { key: "xanh-bien", name: "Xanh biển", h: 196 },
    { key: "xanh-troi", name: "Xanh trời", h: 210 },
    { key: "thanh-thien", name: "Thanh thiên", h: 224 },
    { key: "cham", name: "Chàm", h: 240 },
    { key: "tim", name: "Tím", h: 266 },
    { key: "oai-huong", name: "Oải hương", h: 280 },
    { key: "man", name: "Mận", h: 300 },
    { key: "sen", name: "Sen", h: 322 },
    { key: "dautay", name: "Dâu tây", h: 352 },
    { key: "gan", name: "Gan", h: 12 },
    { key: "dat", name: "Đất", h: 30 },
    { key: "dong", name: "Đồng", h: 38 },
    { key: "cat", name: "Cát", h: 46 },
    { key: "khoai", name: "Khoai", h: 60 },
    { key: "co", name: "Cỏ", h: 104 },
    { key: "bac-ha", name: "Bạc hà", h: 158 },
    { key: "ngoc-lam", name: "Ngọc lam", h: 188 },
    { key: "xanh-ha", name: "Xanh hạ", h: 202 },
    { key: "bien-sau", name: "Biển sâu", h: 218 },
    { key: "hoang-gia", name: "Hoàng gia", h: 232 },
    { key: "tu-dinh-huong", name: "Tử đinh hương", h: 258 },
    { key: "thach-anh", name: "Thạch anh", h: 288 },
    { key: "hoa-giap", name: "Hoa giáp", h: 310 },
    { key: "hong-sam", name: "Hồng sâm", h: 336 },
    { key: "go", name: "Gỗ", h: 18 },
    { key: "re", name: "Rễ", h: 34 },
    { key: "tran", name: "Trấu", h: 52 },
    { key: "vai", name: "Vải", h: 88 },
    { key: "tung", name: "Tùng", h: 152 },
    { key: "da-troi", name: "Da trời", h: 206 },
];
const SCHEMES = [
    {
        key: "don-sac",
        label: "Đơn sắc",
        mood: "Doanh nghiệp",
        build: (h, t) => [
            hsl(h, 42 - t * 6, 14 + t * 4),
            hsl(h, 62 - t * 8, 44 + t * 5),
            hsl(h, 34, 56 + t * 3),
            hsl(h, 32, 87 + t),
            hsl(h, 26, 96),
            hsl(h, 70 - t * 8, 66 + t * 3),
        ],
    },
    {
        key: "tuong-phan",
        label: "Tương phản",
        mood: "Sáng tạo",
        build: (h, t) => [
            hsl(h, 40, 14 + t * 3),
            hsl(h + 180, 66 - t * 6, 45 + t * 4),
            hsl(h + 180, 26, 60),
            hsl(h, 28, 88),
            hsl(h, 22, 96),
            hsl(h + 40, 62, 62),
        ],
    },
    {
        key: "tuong-dong",
        label: "Tương đồng",
        mood: "Thiên nhiên",
        build: (h, t) => [
            hsl(h, 38, 15 + t * 3),
            hsl(h + 32, 58, 46 + t * 4),
            hsl(h - 22, 32, 58),
            hsl(h - 8, 30, 87 + t),
            hsl(h, 24, 96),
            hsl(h + 14, 60, 64),
        ],
    },
    {
        key: "bo-ba",
        label: "Bộ ba",
        mood: "Sáng tạo",
        build: (h, t) => [
            hsl(h, 36, 15 + t * 3),
            hsl(h + 120, 54, 44 + t * 4),
            hsl(h + 240, 30, 58),
            hsl(h, 26, 88),
            hsl(h, 20, 96),
            hsl(h + 60, 60, 62),
        ],
    },
    {
        key: "chia-doi",
        label: "Chia đôi",
        mood: "Cao cấp",
        build: (h, t) => [
            hsl(h, 34, 13 + t * 3),
            hsl(h + 150, 48, 42 + t * 4),
            hsl(h + 210, 24, 56),
            hsl(h + 20, 26, 86 + t),
            hsl(h + 12, 22, 95),
            hsl(h + 180, 52, 60),
        ],
    },
    {
        key: "bien-tap",
        label: "Biên tập",
        mood: "Doanh nghiệp",
        build: (h, t) => [
            hsl(h, 16, 13 + t * 3),
            hsl(h, 58, 42 + t * 4),
            hsl(h, 8, 52),
            hsl(h, 12, 88),
            hsl(40, 18, 96),
            hsl(h, 66, 60),
        ],
    },
    {
        key: "pastel",
        label: "Pastel",
        mood: "Pastel",
        build: (h, t) => [
            hsl(h, 30, 22 + t * 3),
            hsl(h, 52, 62 + t * 2),
            hsl(h + 24, 34, 72),
            hsl(h, 42, 90),
            hsl(h, 34, 97),
            hsl(h + 12, 46, 78),
        ],
    },
    {
        key: "nen-toi",
        label: "Nền tối",
        mood: "Nền tối",
        build: (h, t) => [
            hsl(h, 10, 94),
            hsl(h, 56, 58 + t * 2),
            hsl(h, 18, 46),
            hsl(h, 22, 20 + t * 2),
            hsl(h, 26, 9 + t),
            hsl(h + 24, 60, 68),
        ],
    },
];
const TONES = [
    { key: "chuan", label: "", t: 0 },
    { key: "dam", label: "đậm", t: 1 },
    { key: "nhat", label: "nhạt", t: 2 },
];
function buildBrandPalettes() {
    const out = [];
    HUES.forEach((hue) => {
        SCHEMES.forEach((scheme) => {
            TONES.forEach((tone) => {
                const colors = scheme.build(hue.h, tone.t);
                const id = `bp-${hue.key}-${scheme.key}-${tone.key}`;
                out.push({
                    id,
                    name: `${scheme.label} ${hue.name}${tone.label ? ` ${tone.label}` : ""}`,
                    mood: scheme.mood,
                    scheme: scheme.key,
                    schemeLabel: scheme.label,
                    colors,
                    tags: ["bảng màu", "brand", "thương hiệu", hue.name.toLowerCase(), scheme.label.toLowerCase()],
                });
            });
        });
    });
    return out;
}
exports.BRAND_PALETTES = buildBrandPalettes();
/** Dải màu xếp ngang để chèn vào thiết kế (ảnh SVG thật). */
function paletteSvg(item, w = 720, h = 180) {
    const n = item.colors.length;
    const barW = w / n;
    const bars = item.colors
        .map((c, i) => `<rect x="${(i * barW).toFixed(1)}" y="0" width="${barW.toFixed(1)}" height="${h}" fill="${c}"/>`)
        .join("");
    const labels = item.colors
        .map((c, i) => `<text x="${(i * barW + barW / 2).toFixed(1)}" y="${h - 14}" text-anchor="middle" font-family="monospace" font-size="13" fill="${i > 2 ? "#14202A" : "#FFFFFF"}">${c}</text>`)
        .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${bars}${labels}</svg>`;
}
function paletteCss(item) {
    const names = ["ink", "accent", "mid", "soft", "paper", "highlight"];
    return `/* ${item.name} — TalentCraft Studio */\n:root {\n${item.colors
        .map((c, i) => `  --brand-${names[i]}: ${c};`)
        .join("\n")}\n}`;
}

},
'gradients':function(exports){
/**
 * Gradient / chuyển sắc — dựng bằng công thức màu: 4 kiểu × 24 góc × 12 cặp màu
 * × 3 kiểu dừng = 3.276 món (mỗi món là CSS thật, copy dán là chạy).
 */
exports.GRADIENTS = void 0;
exports.gradientCss = gradientCss;
exports.gradientBlock = gradientBlock;
const TYPE_LABEL = {
    linear: "Tuyến tính",
    radial: "Tỏa tròn",
    conic: "Xoay tròn",
    duotone: "Hai tông",
};
/** Bảng màu gốc dùng để trộn gradient — trầm, in ra không bị chói. */
const COLORS = [
    "#14202A", "#1F4E79", "#0F3D3E", "#3B5B3B", "#5B1F2A", "#3F2547",
    "#2C35B4", "#2040C1", "#3E29B7", "#5F31B0", "#952CB4", "#B7296B",
    "#D9502B", "#C25B2E", "#BF5B22", "#C3911D", "#B0A331", "#469B4B",
    "#3AA698", "#38A89D", "#236BBE", "#378BAA", "#6D9EA5", "#8C9AA5",
    "#E8E0D2", "#F6F2EA", "#F4F7F2", "#DCE7DF", "#EFDFE1", "#E8DCC6",
    "#0B0F14", "#101219", "#181012", "#141414", "#FFFFFF", "#FAF7F0",
    "#E4633F", "#E2793B", "#C0723F", "#B9893F", "#6FA3A6", "#7FA6C4",
    "#A4727A", "#8E7396", "#6E8F83", "#8FA98B", "#C98A4B", "#A89070",
];
const ANGLES = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 345];
const STOP_STYLES = [
    { key: "2-diem", label: "2 điểm", pos: () => [{ color: 0, pos: 0 }, { color: 1, pos: 100 }] },
    {
        key: "3-diem",
        label: "3 điểm",
        pos: () => [{ color: 0, pos: 0 }, { color: 1, pos: 55 }, { color: 2, pos: 100 }],
    },
    {
        key: "cua-so",
        label: "Cửa sổ",
        pos: () => [{ color: 0, pos: 0 }, { color: 0, pos: 45 }, { color: 1, pos: 100 }],
    },
];
function buildGradients() {
    const out = [];
    const types = ["linear", "radial", "conic", "duotone"];
    const pairs = COLORS.length;
    types.forEach((type, ti) => {
        ANGLES.forEach((angle, ai) => {
            STOP_STYLES.forEach((style, si) => {
                for (let k = 0; k < 4; k++) {
                    const i0 = (ai * 7 + k * 11 + ti * 5) % pairs;
                    const i1 = (i0 + 9 + si * 4) % pairs;
                    const i2 = (i1 + 13) % pairs;
                    const pool = [COLORS[i0], COLORS[i1], COLORS[i2]];
                    const stops = style.pos(3).map((s) => { var _a; return ({ color: (_a = pool[s.color]) !== null && _a !== void 0 ? _a : pool[0], pos: s.pos }); });
                    const id = `gr-${type}-${angle}-${style.key}-${k}`;
                    out.push({
                        id,
                        name: `${TYPE_LABEL[type]} ${angle}° · ${style.label} ${k + 1}`,
                        type,
                        typeLabel: TYPE_LABEL[type],
                        angle,
                        stops,
                        familyLabel: TYPE_LABEL[type],
                        tags: ["gradient", "chuyển sắc", "nền", "background", TYPE_LABEL[type].toLowerCase()],
                    });
                }
            });
        });
    });
    return out;
}
exports.GRADIENTS = buildGradients();
function gradientCss(item) {
    const stops = item.stops.map((s) => `${s.color} ${s.pos}%`).join(", ");
    if (item.type === "radial")
        return `radial-gradient(circle at 50% 50%, ${stops})`;
    if (item.type === "conic")
        return `conic-gradient(from ${item.angle}deg, ${stops})`;
    if (item.type === "duotone")
        return `linear-gradient(${item.angle}deg, ${stops})`;
    return `linear-gradient(${item.angle}deg, ${stops})`;
}
function gradientBlock(item, w = 720, h = 405) {
    const stops = item.stops
        .map((s) => `<stop offset="${s.pos}%" stop-color="${s.color}"/>`)
        .join("");
    const paint = item.type === "radial"
        ? `<radialGradient id="g" cx="50%" cy="50%" r="70%">${stops}</radialGradient>`
        : `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${item.angle} 0.5 0.5)">${stops}</linearGradient>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none"><defs>${paint}</defs><rect width="${w}" height="${h}" fill="url(#g)"/></svg>`;
}

},
'mockups':function(exports){
exports.MOCKUPS = void 0;
exports.mockupSvg = mockupSvg;
const palettes_1 = req("palettes");
const svg_1 = req("svg");
const FAMILY_LABEL = {
    browser: "Cửa sổ trình duyệt",
    laptop: "Laptop",
    phone: "Điện thoại",
    tablet: "Máy tính bảng",
    "poster-wall": "Poster treo tường",
    polaroid: "Khung Polaroid",
    card: "Danh thiếp",
    badge: "Thẻ nhân viên",
    billboard: "Biển quảng cáo",
    social: "Bài đăng mạng xã hội",
    certificate: "Chứng nhận",
    tote: "Túi tote",
    folder: "Bìa hồ sơ",
    magazine: "Tạp chí mở",
    envelope: "Phong bì",
};
const FAMILY_TAGS = {
    browser: ["mockup", "website", "landing", "web"],
    laptop: ["mockup", "website", "slide", "device"],
    phone: ["mockup", "story", "mobile", "device"],
    tablet: ["mockup", "mobile", "slide", "device"],
    "poster-wall": ["mockup", "poster", "tuyển dụng", "in ấn"],
    polaroid: ["mockup", "ảnh", "kỷ niệm", "in ấn"],
    card: ["mockup", "danh thiếp", "liên hệ", "in ấn"],
    badge: ["mockup", "nhân sự", "onboarding", "in ấn"],
    billboard: ["mockup", "quảng cáo", "tuyển dụng", "ngoài trời"],
    social: ["mockup", "facebook", "linkedin", "mạng xã hội"],
    certificate: ["mockup", "chứng nhận", "khen thưởng", "in ấn"],
    tote: ["mockup", "merch", "sự kiện", "thương hiệu"],
    folder: ["mockup", "hồ sơ", "văn phòng", "in ấn"],
    magazine: ["mockup", "ấn phẩm", "tuyển dụng", "in ấn"],
    envelope: ["mockup", "thư mời", "phỏng vấn", "in ấn"],
};
const VARIANTS = 4;
const W = 480;
const H = 360;
function shadow(x, y, w, h, r = 10) {
    return `<rect x="${x + 4}" y="${y + 7}" width="${w}" height="${h}" rx="${r}" fill="#14202A" opacity="0.13"/>`;
}
/** Nội dung bên trong khung — 4 kiểu: ảnh, chữ, lưới ảnh, biểu đồ. */
function content(x, y, w, h, p, variant, r = 6) {
    const clipId = `mk${Math.round(x)}${Math.round(y)}${variant}`;
    const clip = `<defs><clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath></defs>`;
    const inner = [];
    if (variant === 0) {
        inner.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.soft}"/>`);
        inner.push(`<path d="M${x} ${y + h} L${x + w * 0.42} ${y + h * 0.34} L${x + w * 0.68} ${y + h * 0.72} L${x + w} ${y + h * 0.18} L${x + w} ${y + h} Z" fill="${p.mid}" opacity="0.85"/>`);
        inner.push(`<circle cx="${x + w * 0.78}" cy="${y + h * 0.24}" r="${Math.max(6, w * 0.06)}" fill="${p.accent}"/>`);
    }
    else if (variant === 1) {
        inner.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.paper}"/>`);
        const lines = 4;
        for (let i = 0; i < lines; i++) {
            const lw = w * (i === 0 ? 0.62 : i === lines - 1 ? 0.44 : 0.82);
            inner.push(`<rect x="${x + w * 0.1}" y="${y + h * (0.24 + i * 0.16)}" width="${lw}" height="${Math.max(3, h * 0.055)}" rx="2" fill="${i === 0 ? p.ink : p.mid}" opacity="${i === 0 ? 1 : 0.6}"/>`);
        }
        inner.push(`<rect x="${x + w * 0.1}" y="${y + h * 0.12}" width="${w * 0.22}" height="${Math.max(4, h * 0.07)}" rx="2" fill="${p.accent}"/>`);
    }
    else if (variant === 2) {
        inner.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.paper}"/>`);
        const cols = 2;
        const rows = 2;
        const gap = Math.max(4, w * 0.03);
        const cw = (w - gap * (cols + 1)) / cols;
        const ch = (h - gap * (rows + 1)) / rows;
        const tones = [p.ink, p.accent, p.mid, p.soft];
        for (let c = 0; c < cols; c++) {
            for (let rw = 0; rw < rows; rw++) {
                inner.push(`<rect x="${x + gap + c * (cw + gap)}" y="${y + gap + rw * (ch + gap)}" width="${cw}" height="${ch}" rx="3" fill="${tones[(c + rw) % tones.length]}" opacity="0.88"/>`);
            }
        }
    }
    else {
        inner.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.paper}"/>`);
        const bars = 5;
        const bw = w / (bars * 1.8);
        for (let i = 0; i < bars; i++) {
            const bh = h * (0.22 + (0, svg_1.seeded)(i * 37 + Math.round(w))() * 0.62);
            inner.push(`<rect x="${x + w * 0.08 + i * (bw * 1.55)}" y="${y + h * 0.9 - bh}" width="${bw}" height="${bh}" rx="2" fill="${i % 2 ? p.mid : p.ink}"/>`);
        }
        inner.push(`<path d="M${x + w * 0.08} ${y + h * 0.3} L${x + w * 0.32} ${y + h * 0.46} L${x + w * 0.56} ${y + h * 0.28} L${x + w * 0.88} ${y + h * 0.14}" stroke="${p.accent}" stroke-width="3" fill="none"/>`);
    }
    return `${clip}<g clip-path="url(#${clipId})">${inner.join("")}</g>`;
}
function mockupBody(family, p, v) {
    switch (family) {
        case "browser": {
            const x = 40;
            const y = 56;
            const w = 400;
            const h = 250;
            return `${shadow(x, y, w, h, 14)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${p.paper}" stroke="${p.ink}" stroke-width="3"/>
        <path d="M${x} ${y + 34} h${w}" stroke="${p.ink}" stroke-width="3"/>
        <circle cx="${x + 20}" cy="${y + 17}" r="5" fill="${p.accent}"/>
        <circle cx="${x + 38}" cy="${y + 17}" r="5" fill="${p.mid}"/>
        <circle cx="${x + 56}" cy="${y + 17}" r="5" fill="${p.soft}" stroke="${p.mid}" stroke-width="1.5"/>
        <rect x="${x + 78}" y="${y + 9}" width="${w - 100}" height="16" rx="8" fill="${p.soft}"/>
        ${content(x + 10, y + 46, w - 20, h - 58, p, v, 8)}`;
        }
        case "laptop": {
            const x = 96;
            const y = 44;
            const w = 288;
            const h = 186;
            return `${shadow(x, y, w, 214, 12)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${p.paper}" stroke="${p.ink}" stroke-width="3"/>
        ${content(x + 9, y + 9, w - 18, h - 18, p, v, 6)}
        <path d="M${x - 26} ${y + h + 12} h${w + 52} l12 22 h-${w + 76} z" fill="${p.ink}" opacity="0.92"/>
        <rect x="${x + w / 2 - 26}" y="${y + h + 16}" width="52" height="6" rx="3" fill="${p.soft}" opacity="0.7"/>`;
        }
        case "phone": {
            const x = 176;
            const y = 32;
            const w = 128;
            const h = 292;
            return `${shadow(x, y, w, h, 22)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${p.ink}"/>
        <rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="17" fill="${p.paper}"/>
        ${content(x + 12, y + 26, w - 24, h - 52, p, v, 10)}
        <rect x="${x + w / 2 - 20}" y="${y + 13}" width="40" height="7" rx="3.5" fill="${p.ink}" opacity="0.75"/>
        <rect x="${x + w / 2 - 16}" y="${y + h - 18}" width="32" height="5" rx="2.5" fill="${p.mid}" opacity="0.6"/>`;
        }
        case "tablet": {
            const x = 128;
            const y = 40;
            const w = 224;
            const h = 280;
            return `${shadow(x, y, w, h, 16)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${p.ink}"/>
        <rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="10" fill="${p.paper}"/>
        ${content(x + 18, y + 20, w - 36, h - 40, p, v, 8)}`;
        }
        case "poster-wall": {
            const x = 148;
            const y = 40;
            const w = 184;
            const h = 268;
            const rnd = (0, svg_1.seeded)(v * 53 + 11);
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.55"/>
        <path d="M0 ${H - 40} h${W}" stroke="${p.mid}" stroke-width="2" opacity="0.35"/>
        ${shadow(x, y, w, h, 4)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${p.paper}" stroke="${p.ink}" stroke-width="2"/>
        ${content(x + 14, y + 14, w - 28, h - 84, p, v, 3)}
        <rect x="${x + 14}" y="${y + h - 62}" width="${w - 80}" height="9" rx="2" fill="${p.ink}" opacity="${0.8 + rnd() * 0.2}"/>
        <rect x="${x + 14}" y="${y + h - 44}" width="${w - 100}" height="6" rx="2" fill="${p.mid}" opacity="0.8"/>`;
        }
        case "polaroid": {
            const x = 160;
            const y = 46;
            const w = 168;
            const h = 236;
            const rot = -4 + v * 2.5;
            return `<g transform="rotate(${rot} ${W / 2} ${H / 2})">
        ${shadow(x, y, w, h, 3)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#FFFFFF"/>
        ${content(x + 12, y + 12, w - 24, h - 76, p, v, 2)}
        <rect x="${x + 12}" y="${y + h - 48}" width="${w - 60}" height="8" rx="2" fill="${p.ink}" opacity="0.85"/>
      </g>`;
        }
        case "card": {
            const w = 210;
            const h = 124;
            return `${shadow(52, 84, w, h, 8)}
        ${shadow(180, 156, w, h, 8)}
        <rect x="180" y="156" width="${w}" height="${h}" rx="8" fill="${p.ink}"/>
        ${content(194, 170, 74, 74, p, v, 4)}
        <rect x="282" y="176" width="92" height="9" rx="3" fill="${p.paper}" opacity="0.9"/>
        <rect x="282" y="194" width="70" height="6" rx="3" fill="${p.soft}" opacity="0.75"/>
        <rect x="282" y="208" width="80" height="5" rx="2.5" fill="${p.soft}" opacity="0.55"/>
        <rect x="282" y="240" width="52" height="5" rx="2.5" fill="${p.accent}" opacity="0.95"/>
        <rect x="52" y="84" width="${w}" height="${h}" rx="8" fill="${p.paper}" stroke="${p.ink}" stroke-width="2"/>
        <rect x="68" y="100" width="60" height="8" rx="3" fill="${p.accent}"/>
        <rect x="68" y="118" width="120" height="7" rx="3" fill="${p.ink}" opacity="0.8"/>
        <rect x="68" y="134" width="96" height="5" rx="2.5" fill="${p.mid}" opacity="0.7"/>
        <rect x="68" y="164" width="130" height="5" rx="2.5" fill="${p.mid}" opacity="0.5"/>
        <rect x="68" y="178" width="104" height="5" rx="2.5" fill="${p.mid}" opacity="0.4"/>`;
        }
        case "badge": {
            const x = 180;
            const y = 54;
            const w = 140;
            const h = 250;
            const lanyard = `<path d="M250 54 L232 10 L268 10 Z" fill="${p.mid}" opacity="0.7"/>`;
            return `${lanyard}
        ${shadow(x, y, w, h, 12)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${p.paper}" stroke="${p.ink}" stroke-width="2.5"/>
        <rect x="${x}" y="${y}" width="${w}" height="44" rx="12" fill="${p.ink}"/>
        <rect x="${x}" y="${y + 32}" width="${w}" height="12" fill="${p.ink}"/>
        <circle cx="${W / 2}" cy="${y + 46}" r="20" fill="${p.paper}" stroke="${p.accent}" stroke-width="4"/>
        <circle cx="${W / 2}" cy="${y + 40}" r="6" fill="${p.accent}"/>
        <path d="M${W / 2 - 11} ${y + 62} q11 -16 22 0" fill="${p.accent}"/>
        <rect x="${x + 22}" y="${y + 92}" width="${w - 70}" height="9" rx="3" fill="${p.ink}" opacity="0.85"/>
        <rect x="${x + 22}" y="${y + 110}" width="${w - 92}" height="6" rx="3" fill="${p.mid}" opacity="0.75"/>
        ${content(x + 22, y + 136, 52, 52, p, v, 4)}
        <rect x="${x + 86}" y="${y + 146}" width="${w - 108}" height="6" rx="3" fill="${p.mid}" opacity="0.6"/>
        <rect x="${x + 86}" y="${y + 162}" width="${w - 122}" height="6" rx="3" fill="${p.mid}" opacity="0.45"/>
        <rect x="${x + 18}" y="${y + 208}" width="${w - 36}" height="24" rx="6" fill="${p.accent}" opacity="0.92"/>`;
        }
        case "billboard": {
            const x = 56;
            const y = 46;
            const w = 368;
            const h = 196;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.4"/>
        <rect x="232" y="${y + h}" width="16" height="98" fill="${p.ink}" opacity="0.8"/>
        ${shadow(x, y, w, h, 6)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${p.ink}"/>
        ${content(x + 10, y + 10, w - 20, h - 20, p, v, 4)}
        <rect x="${x + 8}" y="${y + h - 34}" width="${w - 16}" height="20" rx="4" fill="${p.ink}" opacity="0.55"/>`;
        }
        case "social": {
            const x = 120;
            const y = 34;
            const w = 240;
            const h = 292;
            return `${shadow(x, y, w, h, 14)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${p.paper}" stroke="${p.ink}" stroke-width="2.5"/>
        <circle cx="${x + 34}" cy="${y + 34}" r="16" fill="${p.mid}"/>
        <circle cx="${x + 34}" cy="${y + 29}" r="5" fill="${p.paper}"/>
        <path d="M${x + 26} ${y + 44} q8 -12 16 0" fill="${p.paper}"/>
        <rect x="${x + 60}" y="${y + 24}" width="82" height="8" rx="3" fill="${p.ink}" opacity="0.85"/>
        <rect x="${x + 60}" y="${y + 38}" width="54" height="5" rx="2.5" fill="${p.mid}" opacity="0.65"/>
        ${content(x + 14, y + 62, w - 28, 160, p, v, 8)}
        <rect x="${x + 14}" y="${y + 236}" width="${w - 80}" height="7" rx="3" fill="${p.ink}" opacity="0.55"/>
        <rect x="${x + 14}" y="${y + 252}" width="${w - 46}" height="6" rx="3" fill="${p.mid}" opacity="0.4"/>
        <circle cx="${x + 24}" cy="${y + 276}" r="7" fill="none" stroke="${p.accent}" stroke-width="2.5"/>`;
        }
        case "certificate": {
            const x = 52;
            const y = 70;
            const w = 376;
            const h = 222;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.35"/>
        ${shadow(x, y, w, h, 4)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${p.paper}" stroke="${p.ink}" stroke-width="3"/>
        <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="2" fill="none" stroke="${p.accent}" stroke-width="2"/>
        <rect x="${W / 2 - 60}" y="${y + 34}" width="120" height="10" rx="4" fill="${p.ink}" opacity="0.85"/>
        <rect x="${W / 2 - 40}" y="${y + 54}" width="80" height="6" rx="3" fill="${p.mid}" opacity="0.6"/>
        <rect x="${W / 2 - 96}" y="${y + 92}" width="192" height="13" rx="4" fill="${p.ink}" opacity="0.9"/>
        <rect x="${W / 2 - 70}" y="${y + 120}" width="140" height="7" rx="3" fill="${p.mid}" opacity="0.55"/>
        <circle cx="${x + 76}" cy="${y + h - 52}" r="24" fill="none" stroke="${p.accent}" stroke-width="3"/>
        <path d="M${x + 76 - 10} ${y + h - 52} l7 8 14 -16" stroke="${p.accent}" stroke-width="3.5" fill="none"/>
        <rect x="${x + w - 150}" y="${y + h - 66}" width="110" height="4" rx="2" fill="${p.mid}" opacity="0.7"/>
        <rect x="${x + w - 130}" y="${y + h - 54}" width="70" height="4" rx="2" fill="${p.mid}" opacity="0.5"/>`;
        }
        case "tote": {
            const x = 146;
            const y = 96;
            const w = 190;
            const h = 210;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.35"/>
        <path d="M${x + 44} ${y + 6} q-2 -48 28 -48 q30 0 28 48" stroke="${p.ink}" stroke-width="7" fill="none"/>
        <path d="M${x + 92} ${y + 6} q-2 -48 28 -48 q30 0 28 48" stroke="${p.ink}" stroke-width="7" fill="none"/>
        ${shadow(x, y, w, h, 8)}
        <path d="M${x} ${y} h${w} l-10 ${h} h-${w - 20} z" fill="${p.paper}" stroke="${p.ink}" stroke-width="3"/>
        ${content(x + 24, y + 46, w - 48, 118, p, v, 6)}`;
        }
        case "folder": {
            const x = 76;
            const y = 96;
            const w = 328;
            const h = 186;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.3"/>
        ${shadow(x, y, w, h, 8)}
        <path d="M${x} ${y + 28} v-28 h112 l18 22 h${w - 130} v${h - 22} h-${w} z" fill="${p.ink}"/>
        <rect x="${x}" y="${y + 30}" width="${w}" height="${h - 30}" rx="8" fill="${p.paper}" stroke="${p.ink}" stroke-width="2.5"/>
        <rect x="${x + 16}" y="${y + 44}" width="${w - 32}" height="${h - 60}" rx="6" fill="${p.soft}" opacity="0.55"/>
        ${content(x + 30, y + 58, 132, 104, p, v, 5)}
        <rect x="${x + 178}" y="${y + 66}" width="${w - 210}" height="9" rx="3" fill="${p.ink}" opacity="0.85"/>
        <rect x="${x + 178}" y="${y + 86}" width="${w - 240}" height="6" rx="3" fill="${p.mid}" opacity="0.65"/>
        <rect x="${x + 178}" y="${y + 104}" width="${w - 226}" height="6" rx="3" fill="${p.mid}" opacity="0.5"/>
        <rect x="${x + 178}" y="${y + 134}" width="${w - 260}" height="22" rx="5" fill="${p.accent}" opacity="0.9"/>`;
        }
        case "magazine": {
            const x = 44;
            const y = 78;
            const w = 392;
            const h = 210;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.32"/>
        ${shadow(x, y, w, h, 4)}
        <rect x="${x}" y="${y}" width="${w / 2 - 2}" height="${h}" rx="4" fill="${p.paper}" stroke="${p.ink}" stroke-width="2"/>
        <rect x="${x + w / 2 + 2}" y="${y}" width="${w / 2 - 2}" height="${h}" rx="4" fill="${p.paper}" stroke="${p.ink}" stroke-width="2"/>
        <path d="M${W / 2} ${y} v${h}" stroke="${p.mid}" stroke-width="1.5" opacity="0.6"/>
        ${content(x + 14, y + 14, w / 2 - 28, 118, p, v, 3)}
        <rect x="${x + 14}" y="${y + 146}" width="${w / 2 - 60}" height="10" rx="3" fill="${p.ink}" opacity="0.88"/>
        <rect x="${x + 14}" y="${y + 164}" width="${w / 2 - 40}" height="5" rx="2.5" fill="${p.mid}" opacity="0.6"/>
        <rect x="${x + w / 2 + 16}" y="${y + 18}" width="${w / 2 - 40}" height="8" rx="3" fill="${p.accent}"/>
        <rect x="${x + w / 2 + 16}" y="${y + 38}" width="${w / 2 - 62}" height="5" rx="2.5" fill="${p.mid}" opacity="0.6"/>
        <rect x="${x + w / 2 + 16}" y="${y + 56}" width="${w / 2 - 44}" height="5" rx="2.5" fill="${p.mid}" opacity="0.45"/>
        ${content(x + w / 2 + 16, y + 78, w / 2 - 32, 108, p, (v + 1) % 4, 3)}`;
        }
        case "envelope": {
            const x = 112;
            const y = 126;
            const w = 256;
            const h = 150;
            return `<rect width="${W}" height="${H}" fill="${p.soft}" opacity="0.3"/>
        ${shadow(x, y, w, h, 6)}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${p.paper}" stroke="${p.ink}" stroke-width="2.5"/>
        <path d="M${x} ${y} l${w / 2} ${h * 0.52} l${w / 2} -${h * 0.52}" stroke="${p.ink}" stroke-width="2.5" fill="none"/>
        ${shadow(x - 18, y - 120, 148, 130, 4)}
        <rect x="${x - 18}" y="${y - 120}" width="148" height="130" rx="4" fill="${p.paper}" stroke="${p.ink}" stroke-width="2"/>
        ${content(x - 6, y - 108, 124, 74, p, v, 3)}
        <rect x="${x - 16}" y="${y - 74}" width="80" height="7" rx="3" fill="${p.ink}" opacity="0.6"/>
        <circle cx="${x + w / 2}" cy="${y + h * 0.78}" r="14" fill="${p.accent}"/>
        <path d="M${x + w / 2 - 6} ${y + h * 0.78} l4 5 8 -10" stroke="${p.paper}" stroke-width="2.6" fill="none"/>`;
        }
        default:
            return "";
    }
}
function buildMockups() {
    const out = [];
    const families = Object.keys(FAMILY_LABEL);
    families.forEach((family) => {
        palettes_1.HR_PALETTES.forEach((palette) => {
            for (let v = 0; v < VARIANTS; v++) {
                out.push({
                    id: `mk-${family}-${palette.id}-${v}`,
                    name: `${FAMILY_LABEL[family]} ${palette.name} ${String(v + 1).padStart(2, "0")}`,
                    family,
                    familyLabel: FAMILY_LABEL[family],
                    paletteId: palette.id,
                    palette,
                    variant: v,
                    tags: [...FAMILY_TAGS[family], palette.mood || ""].filter(Boolean),
                });
            }
        });
    });
    return out;
}
exports.MOCKUPS = buildMockups();
function mockupSvg(item) {
    return (0, svg_1.wrapSvg)(W, H, mockupBody(item.family, item.palette, item.variant));
}

},
'shapes':function(exports){
exports.SHAPES = void 0;
exports.shapeSvg = shapeSvg;
const palettes_1 = req("palettes");
const svg_1 = req("svg");
const FAMILY_LABEL = {
    rect: "Khối chữ nhật",
    circle: "Khối tròn",
    triangle: "Tam giác",
    diamond: "Hình thoi",
    hexagon: "Lục giác",
    star: "Ngôi sao",
    burst: "Tia bùng nổ",
    bubble: "Bong bóng thoại",
    tag: "Nhãn treo",
    ribbon: "Ruy băng",
    chevron: "Mũi tên liền",
    arrow: "Mũi tên",
    step: "Nút số bước",
    quote: "Ngoặc trích dẫn",
    divider: "Đường chia",
    wave: "Sóng chia mục",
    ticket: "Vé / coupon",
    ring: "Vòng tròn rỗng",
    "badge-line": "Huy hiệu viền",
    progress: "Vòng tiến độ",
};
const FAMILY_TAGS = {
    rect: ["nền", "khối", "poster"],
    circle: ["khối", "nền", "chấm"],
    triangle: ["khối", "trang trí", "poster"],
    diamond: ["khối", "bullet", "infographic"],
    hexagon: ["khối", "infographic", "quy trình"],
    star: ["đánh giá", "nhấn mạnh", "trang trí"],
    burst: ["nhấn mạnh", "khuyến mãi", "tuyển gấp"],
    bubble: ["chú thích", "trích dẫn", "infographic"],
    tag: ["nhãn", "giá", "phân loại"],
    ribbon: ["tiêu đề", "nhãn", "poster"],
    chevron: ["quy trình", "bước", "infographic"],
    arrow: ["chỉ dẫn", "quy trình", "infographic"],
    step: ["số bước", "quy trình", "infographic"],
    quote: ["trích dẫn", "truyền cảm hứng", "slide"],
    divider: ["chia mục", "đường kẻ", "slide"],
    wave: ["chia mục", "footer", "slide"],
    ticket: ["vé", "sự kiện", "tuyển dụng"],
    ring: ["viền", "khung", "nhấn mạnh"],
    "badge-line": ["huy hiệu", "chứng nhận", "trang trí"],
    progress: ["tiến độ", "số liệu", "infographic"],
};
const VARIANTS = 3;
const BOX = 400;
function shapeBody(family, p, v) {
    const fillA = v === 0 ? p.ink : v === 1 ? p.accent : p.mid;
    const fillB = v === 0 ? p.accent : v === 1 ? p.paper : p.soft;
    switch (family) {
        case "rect": {
            const r = 8 + v * 26;
            return `<rect x="${40 + v * 12}" y="${60 + v * 10}" width="${300 - v * 20}" height="${240 - v * 20}" rx="${r}" fill="${fillA}"/>`;
        }
        case "circle":
            return `<circle cx="200" cy="200" r="${130 - v * 22}" fill="${fillA}"/>`;
        case "triangle":
            return `<path d="M200 62 L${330 - v * 24} ${318 - v * 20} L${70 + v * 24} ${318 - v * 20} Z" fill="${fillA}"/>`;
        case "diamond":
            return `<path d="M200 ${60 + v * 22} L${340 - v * 26} 200 L200 ${340 - v * 22} L${60 + v * 26} 200 Z" fill="${fillA}"/>`;
        case "hexagon": {
            const r = 138 - v * 22;
            const pts = Array.from({ length: 6 }, (_, i) => {
                const a = (Math.PI / 3) * i - Math.PI / 6;
                return `${(200 + Math.cos(a) * r).toFixed(1)},${(200 + Math.sin(a) * r).toFixed(1)}`;
            });
            return `<polygon points="${pts.join(" ")}" fill="${fillA}"/>`;
        }
        case "star": {
            const outer = 150 - v * 20;
            const inner = outer * 0.45;
            const pts = Array.from({ length: 10 }, (_, i) => {
                const r = i % 2 === 0 ? outer : inner;
                const a = (Math.PI / 5) * i - Math.PI / 2;
                return `${(200 + Math.cos(a) * r).toFixed(1)},${(200 + Math.sin(a) * r).toFixed(1)}`;
            });
            return `<polygon points="${pts.join(" ")}" fill="${fillA}"/>`;
        }
        case "burst": {
            const spikes = 14 + v * 4;
            const outer = 160;
            const inner = 118 - v * 10;
            const pts = Array.from({ length: spikes * 2 }, (_, i) => {
                const r = i % 2 === 0 ? outer : inner;
                const a = (Math.PI / spikes) * i - Math.PI / 2;
                return `${(200 + Math.cos(a) * r).toFixed(1)},${(200 + Math.sin(a) * r).toFixed(1)}`;
            });
            return `<polygon points="${pts.join(" ")}" fill="${fillB}" stroke="${fillA}" stroke-width="${3 + v * 2}"/>`;
        }
        case "bubble": {
            const tail = v === 0 ? "M120 300 l-24 56 62 -30" : v === 1 ? "M280 300 l26 54 -64 -28" : "M120 300 l-20 52 58 -26";
            return `<path d="M64 74 h272 a24 24 0 0 1 24 24 v150 a24 24 0 0 1 -24 24 h-212 z" fill="${fillA}" opacity="0.96"/><path d="${tail}" fill="${fillA}" opacity="0.96"/><rect x="96" y="112" width="180" height="12" rx="6" fill="${p.paper}" opacity="0.9"/><rect x="96" y="140" width="140" height="10" rx="5" fill="${p.paper}" opacity="0.65"/><rect x="96" y="166" width="164" height="10" rx="5" fill="${p.paper}" opacity="0.5"/>`;
        }
        case "tag": {
            const notch = `<path d="M300 200 l-40 40 v-80z" fill="${p.paper}" opacity="0.35"/>`;
            return `<path d="M70 150 h250 l40 50 -40 50 h-250 a16 16 0 0 1 -16 -16 v-68 a16 16 0 0 1 16 -16z" fill="${fillA}"/>${notch}<circle cx="70" cy="200" r="9" fill="${p.paper}"/>`;
        }
        case "ribbon": {
            const fold = v === 2 ? 44 : 28;
            return `<path d="M60 150 h280 v100 h-280 l${fold} -50z" fill="${fillA}"/><path d="M60 150 l${fold} 50 -${fold} 50z" fill="${p.paper}" opacity="0.35"/><rect x="120" y="188" width="150" height="12" rx="6" fill="${p.paper}" opacity="0.85"/><rect x="120" y="210" width="104" height="8" rx="4" fill="${p.paper}" opacity="0.55"/>`;
        }
        case "chevron": {
            const n = 3 + v;
            const w = 84;
            const gap = 8;
            const total = n * (w + gap) - gap;
            const startX = (BOX - total) / 2;
            let out = "";
            for (let i = 0; i < n; i++) {
                const x = startX + i * (w + gap);
                out += `<path d="M${x} 140 h${w - 22} l28 60 -28 60 h-${w - 22} l28 -60z" fill="${i === n - 1 ? p.accent : fillA}" opacity="${(0.55 + i * 0.15).toFixed(2)}"/>`;
            }
            return out;
        }
        case "arrow": {
            const shapes = [
                `<path d="M50 180 h230 v-52 l72 72 -72 72 v-52 h-230z" fill="${fillA}"/>`,
                `<path d="M200 60 q120 0 120 120 q0 120 -120 120" stroke="${fillA}" stroke-width="26" fill="none"/><path d="M300 250 l46 40 -60 14z" fill="${fillA}"/>`,
                `<path d="M60 200 L200 90 200 160 340 160 340 240 200 240 200 310 Z" fill="${fillA}"/>`,
            ];
            return shapes[v % shapes.length];
        }
        case "step": {
            const label = v + 1;
            return `<circle cx="200" cy="200" r="112" fill="${fillA}"/><circle cx="200" cy="200" r="112" fill="none" stroke="${p.paper}" stroke-width="${v === 2 ? 6 : 0}" opacity="0.35"/><text x="200" y="200" text-anchor="middle" dominant-baseline="central" font-family="'Be Vietnam Pro', system-ui, sans-serif" font-size="${v === 2 ? 130 : 120}" font-weight="700" fill="${p.paper}">${label}</text>`;
        }
        case "quote": {
            const q = `<path d="M120 120 q-52 8 -52 66 v94 h96 v-96 h-52 q0 -34 34 -40z" fill="${fillA}"/>` +
                `<path d="M264 120 q-52 8 -52 66 v94 h96 v-96 h-52 q0 -34 34 -40z" fill="${fillA}" opacity="0.75"/>`;
            return q;
        }
        case "divider": {
            const mid = `<rect x="40" y="196" width="${BOX - 80}" height="${3 + v * 2}" rx="3" fill="${fillA}"/>`;
            if (v === 0)
                return `${mid}<circle cx="200" cy="200" r="10" fill="${p.accent}"/>`;
            if (v === 1)
                return `${mid}<path d="M200 172 l28 28 -28 28 -28 -28z" fill="${p.accent}"/>`;
            return `<rect x="60" y="196" width="130" height="5" rx="2.5" fill="${fillA}"/><rect x="60" y="212" width="80" height="4" rx="2" fill="${p.mid}" opacity="0.7"/><circle cx="330" cy="200" r="9" fill="${p.accent}"/>`;
        }
        case "wave": {
            const amp = 22 + v * 12;
            const y = 220 + v * 20;
            let d = `M0 ${y}`;
            for (let x = 0; x <= BOX; x += 16) {
                d += ` L ${x} ${(y + Math.sin((x / BOX) * Math.PI * (1.2 + v * 0.4)) * amp).toFixed(1)}`;
            }
            d += ` L ${BOX} ${BOX} L 0 ${BOX} Z`;
            return `<path d="${d}" fill="${fillA}"/><path d="${d}" fill="${p.soft}" opacity="0.4" transform="translate(0,-26)"/>`;
        }
        case "ticket": {
            const notches = `<circle cx="140" cy="${v === 2 ? 260 : 120}" r="14" fill="${p.paper}"/><circle cx="140" cy="${v === 2 ? 384 : 280}" r="14" fill="${p.paper}"/>`;
            return `<path d="M60 ${v === 2 ? 220 : 80} h260 a14 14 0 0 1 14 14 v${v === 2 ? 70 : 80} a18 18 0 0 0 0 32 v${v === 2 ? 70 : 80} a14 14 0 0 1 -14 14 h-260z" fill="${fillA}"/>${notches}<path d="M140 ${v === 2 ? 224 : 84} v${v === 2 ? 176 : 200}" stroke="${p.paper}" stroke-width="2" stroke-dasharray="8 8" opacity="0.6"/><rect x="172" y="${v === 2 ? 268 : 138}" width="120" height="12" rx="6" fill="${p.paper}" opacity="0.9"/><rect x="172" y="${v === 2 ? 292 : 162}" width="86" height="8" rx="4" fill="${p.paper}" opacity="0.6"/>`;
        }
        case "ring":
            return `<circle cx="200" cy="200" r="${140 - v * 20}" fill="none" stroke="${fillA}" stroke-width="${8 + v * 8}"/><circle cx="200" cy="200" r="${140 - v * 20}" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="14 12"/>`;
        case "badge-line": {
            const r = 130 - v * 16;
            return `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${fillA}" stroke-width="6"/><circle cx="200" cy="200" r="${r - 18}" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="6 10"/><path d="M${200 - r * 0.42} 200 l${r * 0.3} ${r * 0.32} l${r * 0.56} -${r * 0.62}" stroke="${p.accent}" stroke-width="${7 + v}" fill="none" stroke-linecap="round"/>`;
        }
        case "progress": {
            const pct = v === 0 ? 72 : v === 1 ? 46 : 88;
            const r = 128;
            const c = 2 * Math.PI * r;
            return `<circle cx="200" cy="200" r="${r}" fill="none" stroke="${p.soft}" stroke-width="26"/><circle cx="200" cy="200" r="${r}" fill="none" stroke="${fillA}" stroke-width="26" stroke-linecap="round" stroke-dasharray="${((c * pct) / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 200 200)"/><text x="200" y="200" text-anchor="middle" dominant-baseline="central" font-family="'Be Vietnam Pro', system-ui, sans-serif" font-size="78" font-weight="700" fill="${p.ink}">${pct}%</text>`;
        }
        default:
            return "";
    }
}
function buildShapes() {
    const out = [];
    const families = Object.keys(FAMILY_LABEL);
    families.forEach((family) => {
        palettes_1.HR_PALETTES.forEach((palette) => {
            for (let v = 0; v < VARIANTS; v++) {
                out.push({
                    id: `sh-${family}-${palette.id}-${v}`,
                    name: `${FAMILY_LABEL[family]} ${palette.name} ${String(v + 1).padStart(2, "0")}`,
                    family,
                    familyLabel: FAMILY_LABEL[family],
                    paletteId: palette.id,
                    palette,
                    variant: v,
                    tags: [...FAMILY_TAGS[family], palette.mood || ""].filter(Boolean),
                });
            }
        });
    });
    return out;
}
exports.SHAPES = buildShapes();
function shapeSvg(item) {
    return (0, svg_1.wrapSvg)(BOX, BOX, shapeBody(item.family, item.palette, item.variant));
}

}};
var CACHE={};
function req(n){if(CACHE[n])return CACHE[n];var e={};CACHE[n]=e;FACT[n](e);return e;}
/* ===== UI ===== */
var BASE='packs/hr/',PAGE=48,LIMIT=200,TABS=[['icon','Icon'],['photo','Ảnh thật'],['graphic','Đồ họa'],['chart','Biểu đồ'],['motion','Motion'],['anim','Animation'],['mockup','Mockup'],['shape','Hình khối'],['palette','Bộ màu'],['gradient','Gradient'],['font','Font']];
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
  var R={graphic:['graphics','GRAPHICS'],chart:['charts','CHARTS'],motion:['motion','MOTIONS'],anim:['animations','ANIMATIONS'],mockup:['mockups','MOCKUPS'],shape:['shapes','SHAPES'],palette:['brand','BRAND_PALETTES'],gradient:['gradients','GRADIENTS']}[kind];
  if(kind==='font')return get(BASE+'fonts.json').then(function(j){data.font=j.map(function(o){return{kind:'font',id:o.f,label:o.f,family:o.f,cat:o.c,w:o.w,vi:o.v,group:o.c||'khác',q:norm(o.f+' '+(o.c||'')+(o.v?' tieng viet vietnamese':''))};});return data.font;});
  var list=req(R[0])[R[1]];
  data[kind]=list.map(function(o){o.kind=kind;o.label=o.name;o.group=o.familyLabel||o.typeLabel||o.schemeLabel||o.mood||'khác';o.q=norm(o.name+' '+o.group+' '+(o.palette&&o.palette.name||'')+' '+(o.tags||[]).join(' '));return o;});return data[kind];});
}
function svgOf(r){if(r.kind==='icon')return iconSvg(r,'#1f2937',96);if(r.kind==='graphic')return req('graphics').graphicSvg(r);if(r.kind==='chart')return req('charts').chartSvg(r);if(r.kind==='anim')return req('animations').animationSvg(r);if(r.kind==='palette')return req('brand').paletteSvg(r);if(r.kind==='gradient')return req('gradients').gradientBlock(r);if(r.kind==='mockup')return req('mockups').mockupSvg(r);if(r.kind==='shape')return req('shapes').shapeSvg(r);return '';}
function uri(s){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace(/\s+/g,' '));}
function $(id){return card.querySelector('#cv300-'+id);}
var card=null;
function say(t){if(card)$('status').textContent=t;}
function cell(r){
 var b=d.createElement('button');b.type='button';b.className='cv300-item';b.setAttribute('aria-pressed','false');b.title=r.label;
 var art=d.createElement('div');art.className='cv300-art';
 if(r.kind==='motion'){var s=d.createElement('i');s.className='cv300-dot';art.appendChild(s);b.addEventListener('mouseenter',function(){play(s,r);});}
 else if(r.kind==='font'){var ft=d.createElement('div');ft.className='cv300-font';ft.textContent='Aa';ft.style.fontFamily='"'+r.family+'",system-ui,sans-serif';art.appendChild(ft);}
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
function licLabel(l){l=String(l||'');if(/^(BY|BY-SA)$/.test(l))return 'CC '+l;return l;}
function licKey(l){l=String(l||'');if(/^(CC0|PDM|PUBLIC DOMAIN)/i.test(l))return 'cc0';if(/BY-SA/i.test(l))return 'cc-by-sa';if(/^(CC )?BY/i.test(l))return 'cc-by';if(/^MIT$/i.test(l))return 'mit';if(/^Apache/i.test(l))return 'apache-2.0';if(/^ISC$/i.test(l))return 'isc';return 'own';}
function needCredit(r){return(r.kind==='photo'||r.kind==='icon')&&/^(CC )?BY/i.test(String(r.license||''));}
function licenseText(r){if(r.kind==='photo')return 'Ảnh: '+r.author+' · '+licLabel(r.license)+' · '+r.source;if(r.kind==='icon')return 'Icon: '+r.author+' · '+r.license+' · '+r.source;if(r.kind==='font')return 'Font Google (SIL OFL / Apache) · '+r.cat+(r.vi?' · hỗ trợ tiếng Việt':'');return 'Do CANVIO/TalentCraft sinh bằng mã · dùng tự do';}
function choose(r){
 sel=r;var e=$('edit');e.hidden=false;var pv=$('preview');pv.replaceChildren();
 if(r.kind==='motion'){var s=d.createElement('i');s.className='cv300-dot big';pv.appendChild(s);play(s,r);}
 else if(r.kind==='font'){loadFont(r.family);var ft=d.createElement('div');ft.className='cv300-fontpv';ft.style.fontFamily='"'+r.family+'",system-ui,sans-serif';ft.textContent='Tuyển dụng nhân tài 123';pv.appendChild(ft);}
 else{var im=d.createElement('img');im.alt='';im.referrerPolicy='no-referrer';im.src=r.kind==='photo'?r.thumb:uri(svgOf(r));pv.appendChild(im);}
 $('name').textContent=r.label;$('lic').textContent=licenseText(r);
 var link=$('src');link.hidden=r.kind!=='photo';if(r.kind==='photo'){link.href=r.page;}
 $('colorw').hidden=r.kind!=='icon';$('add').hidden=r.kind==='motion'||r.kind==='font';$('css').hidden=!(r.kind==='motion'||r.kind==='font');$('css').textContent=r.kind==='font'?'Chép tên + @import':'Chép CSS';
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
   try{var m=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');var lic=licKey(r.license);
    m[a.id]={license:lic,source:r.kind==='photo'?r.page:(r.source||'CANVIO · Kho HR'),author:r.author||'TalentCraft Studio',packId:'canvio-hr-'+r.kind,tags:[r.group,r.kind]};w.localStorage.setItem('canvio145:meta',JSON.stringify(m));}
   catch(e){return Promise.resolve(assets.remove(a.id)).then(function(){throw new Error('Không lưu được thông tin giấy phép; đã hoàn tác.');});}
   say('Đã thêm vào Asset Library'+(needCredit(r)?' · nhớ ghi công: '+licenseText(r):'')+'.');});
 }).catch(function(e){say(e.message||'Không thêm được.');}).then(function(){busy=false;$('add').disabled=false;});
}
var fonts={};function loadFont(fam){if(fonts[fam])return;fonts[fam]=1;var l=d.createElement('link');l.rel='stylesheet';l.referrerPolicy='no-referrer';l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(fam).replace(/%20/g,'+')+':wght@400;700&display=swap&subset=vietnamese';d.head.appendChild(l);say('Font được tải từ Google Fonts khi bạn chọn xem thử.');}
function copyCss(){if(!sel||(sel.kind!=='motion'&&sel.kind!=='font'))return;var t=sel.kind==='font'?"@import url('https://fonts.googleapis.com/css2?family="+encodeURIComponent(sel.family).replace(/%20/g,'+')+":wght@400;700&display=swap');\nfont-"+"family: '"+sel.family+"', sans-serif;":req('motion').motionCss(sel);(w.navigator.clipboard&&w.navigator.clipboard.writeText?w.navigator.clipboard.writeText(t):Promise.reject()).then(function(){say('Đã chép CSS.');},function(){var a=d.createElement('textarea');a.value=t;d.body.appendChild(a);a.select();try{d.execCommand('copy');say('Đã chép CSS.');}catch(e){say('Không chép được.');}a.remove();});}
var CSS='#page-assets#page-assets#page-assets#page-assets#page-assets#page-assets[data-cv264-lib]>#cv300-card{display:block!important;order:-2}.cv300{margin:0 0 12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);min-width:0}.cv300-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.cv300-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.cv300-bar .input{flex:1 1 180px;min-width:0}.cv300-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px}.cv300-item{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);text-align:left;cursor:pointer;min-width:0}.cv300-item[aria-pressed="true"]{border-color:#2563eb;box-shadow:0 0 0 2px #2563eb33}.cv300-art{aspect-ratio:1;display:grid;place-items:center;overflow:hidden;border-radius:8px;background:var(--bg,#f5f5f7)}.cv300-art img{width:100%;height:100%;object-fit:cover}.cv300-item span{font-size:12px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.cv300-font{font-size:32px;line-height:1}.cv300-fontpv{font-size:20px;padding:8px;text-align:center}.cv300-dot{display:block;width:28px;height:28px;border-radius:8px;background:#2563eb}.cv300-dot.big{width:64px;height:64px}.cv300-edit{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:start}.cv300-edit[hidden],.cv300 [hidden]{display:none!important}.cv300-preview{height:120px;display:grid;place-items:center;border-radius:10px;background:var(--bg,#f5f5f7);overflow:hidden}.cv300-preview img{max-width:100%;max-height:100%}.cv300-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}@media(max-width:560px){.cv300-edit{grid-template-columns:1fr}}';
function mount(){
 var page=d.getElementById('page-assets');if(!page||d.getElementById('cv300-card'))return false;
 card=d.createElement('section');card.id='cv300-card';card.className='cv300';
 card.innerHTML='<b>Kho HR · 11 loại tài nguyên</b><div class="tiny">Ảnh thật · icon · đồ họa · biểu đồ · motion · animation — tìm, xem, thêm vào Asset Library (kèm giấy phép &amp; tác giả)</div><div class="cv300-tabs" role="group" aria-label="Loại tài nguyên HR">'+TABS.map(function(t){return'<button type="button" class="btn btn-soft sm" data-tab="'+t[0]+'" aria-pressed="'+(t[0]===tab)+'">'+t[1]+'</button>';}).join('')+'</div><div class="cv300-bar"><input id="cv300-q" class="input" type="search" placeholder="Tìm: văn phòng, phỏng vấn, biểu đồ cột…" aria-label="Tìm trong Kho HR"><select id="cv300-grp" class="input" aria-label="Nhóm"><option value="all">Mọi nhóm</option></select></div><div id="cv300-status" class="tiny" role="status" aria-live="polite"></div><div id="cv300-grid" class="cv300-grid"></div><div class="cv300-actions"><button type="button" class="btn btn-soft sm" id="cv300-more" hidden>Xem thêm</button></div><div id="cv300-edit" class="cv300-edit" hidden><div id="cv300-preview" class="cv300-preview"></div><div><b id="cv300-name"></b><div id="cv300-lic" class="tiny"></div><label id="cv300-colorw" class="tiny" hidden>Màu <input type="color" id="cv300-color" value="#1f2937" aria-label="Màu icon"></label><div class="cv300-actions"><button type="button" class="btn btn-primary sm" id="cv300-add">Thêm vào thư viện</button><button type="button" class="btn btn-primary sm" id="cv300-css" hidden>Chép CSS</button><a id="cv300-src" class="btn btn-soft sm" target="_blank" rel="noreferrer noopener" hidden>Trang gốc</a></div></div></div>';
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
 return Promise.all(['icon','graphic','chart','motion','anim','mockup','shape','palette','gradient','font'].map(load)).then(function(){
  ck('đồ họa/biểu đồ/animation 5000',data.graphic.length===5000&&data.chart.length===5000&&data.anim.length===5000);ck('motion 2520',data.motion.length===2520);ck('mockup/hình khối 3000',data.mockup.length===3000&&data.shape.length===3000);ck('bộ màu 960, gradient 1152',data.palette.length===960&&data.gradient.length===1152);ck('font >=1900',data.font.length>=1900);ck('icon có giấy phép',data.icon.length>=6000&&data.icon.every(function(r){return r.license;}));
  ck('svg hợp lệ',['graphic','chart','anim','palette','gradient','mockup','shape'].every(function(k){return/^<svg[\s\S]*<\/svg>\s*$/.test(svgOf(data[k][7]));}));
  ck('chặn icon độc',!okBody('<path onclick="x"/>')&&!okBody('<scr'+'ipt>x<\/scr'+'ipt>')&&!okBody('<path fill="url(http://a)"/>')&&okBody('<path d="M0 0"/>'));
  return load('photo');}).then(function(){ck('ảnh >=3000 có tác giả+giấy phép',data.photo.length>=3000&&data.photo.every(function(p){return p.author&&p.license&&/^https:\/\//.test(p.full);}));
  return{passed:t.filter(function(x){return x[1];}).length,total:t.length,failed:t.filter(function(x){return!x[1];}).map(function(x){return x[0];})};});}};
function boot(){if(!mount()){var n=0,iv=w.setInterval(function(){if(mount()||++n>60)w.clearInterval(iv);},1000);}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})(window,document);
