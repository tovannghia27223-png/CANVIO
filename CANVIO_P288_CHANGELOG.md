# P288 — Âm thanh / video đi thẳng vào Video Engine (2026-12-04)

> Lô chỉ-thêm, nối trước `</body>` cuối tệp. Nguồn: `canvio-p288-media-to-video.js` (script `canvio-p288`, API `CVMediaToVideoP288` v288.0.0) + `<style id="canvio-p288-css">`. Không `fetch`, không store, không dependency, không `<script src>`.

## Vấn đề thật đã phát hiện (khi đối chiếu với index mới nhất, có P293/P294)
1. **Thẻ Asset Library hiện hành (`#cv264-card`, P264) chỉ liệt kê ảnh png/jpg/webp** (`locals()`), nên âm thanh/video đã lưu trong `CV.assets` (kể cả âm thanh P291 "Thêm vào kho") **không hiện ở đâu** trong giao diện nhìn thấy.
2. Lưới cũ `#assetGrid` vẫn còn trong DOM nhưng **bị P264 ẩn**; nút "Chèn/Xoá" của nó gọi `Assets.use(...)` trong khi `Assets` **không phải biến toàn cục** (nằm trong closure; chỉ `CV.assets` được xuất) → `ReferenceError: Assets is not defined`.
3. Bản P288 cũ chỉ gắn vào lưới ẩn đó nên không có tác dụng nhìn thấy; chưa có CSS cho `.p288-tile/.p288-vid`; boot bỏ cuộc sau 60 giây.

## Đã làm
| Hạng mục | Nội dung |
|---|---|
| Dải "Âm thanh & video của bạn" | `#cv288-media` gắn **bên trong `#cv264-card`**, trước `.cv264-main`. Đọc `CV.assets.list()` (lọc không phải ảnh). Mỗi hàng: ô ♪ hoặc khung video, tên, loại · dung lượng, nghe thử (audio), nút **Vào Video**. Hiện ở tab "Tất cả" và "Quản lý", ẩn ở tab khác và khi kho không có âm thanh/video. Chỉ ghi bằng `textContent`. |
| Đường dữ liệu | **Không mới**: nút → `sendToVideo` → `CV.go('videoEngine')` → `CV.engines.video.addAsset(id)` → kiểm tra số clip tăng → toast. Ảnh vẫn đi đường Poster gốc. |
| `CV.assets.use` | Bọc đúng một lần: âm thanh/video → Video Engine; ảnh → hàm gốc (kể cả nút "Thêm & chèn" của P264). |
| Làm mới | Bọc một lần `CV.assets.addBlob/remove` để dải cập nhật khi thêm/xoá (kết quả gốc giữ nguyên); thêm quan sát lớp `active` của `#page-assets`. |
| Lưới cũ `#assetGrid` | Nút thẻ âm thanh/video đổi "Chèn" → "Vào Video" và `onclick` đổi sang `CV.assets.use('id')` (sửa lỗi `Assets` chưa định nghĩa cho các nút này). **Nút "Chèn/Xoá" của ảnh trong lưới ẩn vẫn dùng `Assets.*` (lỗi có sẵn, lưới đang ẩn, không sửa để khỏi đụng module cũ).** |
| Khung `#vtAssetPicker` (trong Video Engine) | `<img>` vỡ của âm thanh/video thay bằng ô ♪ / khung video; thao tác thêm giữ nguyên. |
| Gắn muộn | Chờ `#cv264-card` bằng MutationObserver không giới hạn theo số đột biến (quy ước P280/P291) + polling dự phòng. |
| Giao diện | Chỉ token sẵn có (`--line`, `--surface`, `--surface-2`, `--ink`, `--cv-accent*`), cỡ chữ thang P281 (12/13/14/24), nút dùng `btn btn-primary sm` nên đổi theo theme P293/P294; mobile ≤640px một cột. |

## Kiểm thử đã chạy (Chromium headless, file://, không mạng ngoài)
- `tests/p288/run-p288-browser.py` **28/28 PASS**: API, `tests()` nội bộ 17/17, bọc 1 lần, dải trong thẻ P264 (2 hàng, không `<img>`), ẩn/hiện theo tab, bấm "Vào Video" → clip audio/video đúng loại + chuyển trang + toast, xóa/thêm làm mới dải, ảnh vẫn vào Poster, picker không còn ảnh vỡ và bấm được, mobile 390px không tràn ngang, không gọi mạng, không lỗi console của P288.
- Hồi quy: 149 API `tests()` của bản gốc trùng khớp bản mới (chỉ thêm `CVMediaToVideoP288`); `node --check` OK; số `fetch(` giữ 76; thẻ script 309 → 310; id `canvio-p288` duy nhất.
- Console còn thông báo có từ trước ở file:// (`packs/library/index.json`, WebGL driver) — không thuộc P288.

## NOT TESTED
Safari/Firefox/máy thật; GitHub Pages thật; `tests/p281/p283/p287/p291/p292/p293`, P143 (cặp nguồn/inline: nguồn và bản nhúng được dựng từ cùng một tệp), workflow CI; kho đầy 200 mục; âm thanh/video dung lượng lớn (kho `CV.assets` lưu base64 trong localStorage, giới hạn 3 MB cho âm thanh từ P291). Video thử là webm 16×16 do MediaRecorder tạo.

## Ràng buộc cho lần sau
- Không dùng biến `Assets` trong inline `onclick`; luôn `CV.assets.*`.
- Muốn liệt kê thêm loại tệp vào Asset Library: mở rộng dải `#cv288-media` hoặc `locals()` của P264, không tạo kho/tab mới.
- Picker Video Engine chỉ hiện 12 tài nguyên đầu (`slice(0,12)` của `vAssetPicker`, có sẵn); âm thanh nằm sau 12 ảnh sẽ không hiện ở đó — dùng dải trong Asset Library.

## Việc tiếp (miễn phí)
Nút "Vào Video" ngay sau "Thêm vào kho" trong P291/P292; nút Xoá trong dải; nhập HDRI/GLB vào Spatial Studio.

---

# Sửa lỗi "mất chữ" trên nút (2026-12-05) — P151 + P295

## Triệu chứng
Panel "Chuyển động & 3D" (và nhiều nút `.btn-soft` khác): chữ **trắng** trên nền xanh nhạt, gần như vô hình. Không do P288.

## Nguyên nhân gốc (đã tái hiện bằng Chromium)
Chuyển theme **Midnight → Glass** (tối → sáng) làm chữ nút kẹt ở `rgb(238,242,250) !important` (inline style) vĩnh viễn. Thủ phạm là **P151 Contrast Guard** (`canvio-lot151g` / `canvio-p151-contrast-guard.js`):
1. `parse()` đọc chuỗi `color(srgb 0.88 0.93 0.96)` / `oklab(...)` bằng regex lấy số, tức coi 0–1 là 0–255 → nền xanh nhạt bị hiểu là **gần đen** → chữ tối bị "sửa" thành trắng. `color-mix` của P293/P294 sinh ra đúng các định dạng này.
2. Quét sau 700 ms khi màu theme còn đang chuyển (transition) → đo ra tương phản giả.

## Đã sửa
| Nơi | Thay đổi |
|---|---|
| `canvio-p151-contrast-guard.js` + bản nhúng trong `index.html` (giữ khớp P143, thay đúng 2 chỗ) | `parse()`: rgb()/rgba() đọc trực tiếp, mọi định dạng khác (color(srgb), oklab, lab, color-mix…) quy về RGB qua canvas 1×1. `later()`: chờ `CSSTransition` đang chạy xong (tối đa 12 lần × 0,7 s) rồi mới quét. |
| `<style id="canvio-p295-css">` (`p295.css`) | Nút `.cvg-dsg-btn` của Design Engine ở theme tối: `color:var(--ink)` (trước đó #344256 trên nền navy, tương phản 1,2). Tab đang chọn `[role=tab][aria-selected=true]`: `color:var(--cv-on-accent)` (trước đó chữ trắng trên nền cyan của Cyber, 1,35). |

## Kiểm thử
- Chuỗi đổi theme midnight→glass→cyber→neonlight→aurora→midnight→graffiti→glass→neonlight→midnight→aurora (mỗi bước chờ 4,2 s): không còn nút nào kẹt chữ trắng, `data-cvg` kẹt = 0.
- Quét 6 theme × 6 trang (autodesign, designEngine, templates, home, assets, videoEngine): không còn nút tương phản < 2,4 ở trạng thái ổn định (các giá trị đo khi đang chuyển theme là nhiễu).
- `tests/p288` 28/28 PASS; 149 API `tests()` trùng khớp bản gốc (+P288); `node --check` 239/239 script inline; `fetch(` vẫn 76.
- NOT TESTED: Safari/Firefox (canvas `fillStyle` với `color(srgb…)` cần trình duyệt hỗ trợ; trình duyệt cũ không hiểu sẽ trả `a=0` và guard bỏ qua phần tử, không ép màu sai); `tests/p143` (cặp nguồn/inline P151 được sửa giống hệt); CI; các trang chưa quét.
- Còn lại, thuộc nội dung thiết kế nên không đụng: thumbnail trang `.th.on` ở Poster có ảnh nền.
