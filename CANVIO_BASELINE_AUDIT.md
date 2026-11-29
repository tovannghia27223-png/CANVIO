# CANVIO — Baseline & Reality Audit (E0 + E1) · 2026-11-28 UTC

Phạm vi theo `CANVIO_NEXT_OBJECTIVES_EXECUTION_2026-11-25` mục 8. **Không thêm tính năng, không sửa mã ứng dụng.** Chỉ thêm 2 tài liệu này và 1 kịch bản tái hiện lỗi `tests/e1/probe-reload-persistence.py` (không nối vào CI).

## Cập nhật 2026-11-29 — đã sửa B1–B7

Các mục 0–7 bên dưới mô tả hiện trạng tại commit `bafea5a` **trước khi sửa**. Trên nhánh `fix/data-loss-reload` (nền `3e0ef8d`):

| Lỗi | Sửa |
|---|---|
| B1 | `Poster.init` khôi phục bản đã lưu, chỉ tạo bản mặc định khi chưa có |
| B2 | Chỉ trình sửa đang mở mới được xếp lịch autosave từ sự kiện |
| B3 | Giải mã toàn bộ bản sao lưu trước, ghi trong một giao dịch IndexedDB (khi không có IndexedDB vẫn ghi tuần tự) |
| B4 | Ghi thất bại thì không báo "Đã lưu" |
| B5 | Bỏ việc cắt danh sách ở 24 dự án và 200/40 tài nguyên |
| B6 | Nhập được tệp "Xuất toàn bộ dữ liệu"; chỉ thêm dự án và phiên bản, không ghi đè, không nhập Brand/ghi chú |
| B7 | Từ chối tệp rỗng, tệp chương trình, ảnh raster hỏng. Tệp trùng vẫn được nhận như trước |

Kiểm thử `tests/e1/run-e1-data-safety-browser.py` (thay cho kịch bản tái hiện nêu ở T5): 45/45. Test nguồn 40 bước OK; 67/67 suite trình duyệt OK trên máy audit. Chưa thử trên thiết bị thật. Dữ liệu đã bị ghi đè trước bản sửa chỉ lấy lại được từ phiên bản còn trong Project Vault.

`p133w` đo trong lúc app còn khởi động nên fail ngẫu nhiên (cả trên `main`); đã thêm bước chờ khởi động xong, giữ nguyên ngưỡng.

Còn mở: B8 phần `p119v`, B9–B11. Quan sát thêm: `p250` "scenes are placed back to back" từng fail 2 lần trên `main` (1 trong bộ đầy đủ, 1 trong 3 lần chạy lại) rồi đạt; nghi tranh chấp với khôi phục Vault ngay sau khi mở trang video, chưa xác minh.

## 0. Kết luận ngắn

**Chưa đạt để phát hành: có lỗi P0 mất dữ liệu.** Test tự động hiện có gần như xanh nhưng không kiểm tra việc poster/video còn nguyên sau khi tải lại trang.

| Mức | Mã | Lỗi | Bằng chứng |
|---|---|---|---|
| **P0** | B1 | Sửa poster → tải lại → poster bị thay bằng bản mặc định, kể cả sau khi bấm lưu | 9/9 lần (3 kiểu thao tác × 3) |
| **P0** | B2 | Sửa video → chuyển sang trình sửa khác → tải lại → bản video hiện tại bị thay bằng bản trống | 2/2 (probe8) + kịch bản tái hiện |
| **P0** | B3 | Nhập bản sao lưu Project Vault hỏng ở bản ghi thứ 2 → bản ghi 1 đã bị ghi (không rollback) | 1/1: 13 → 14 bản ghi dù báo lỗi |
| P1 | B4 | `localStorage` đầy: dữ liệu không được ghi nhưng ô trạng thái vẫn hiện "Đã lưu" (có thêm banner cảnh báo đầy) | 1/1 |
| P1 | B5 | Danh sách dự án cũ (`CV.project.save`) chỉ giữ 24; lưu cái thứ 25 làm rơi cái cũ nhất, không cảnh báo | Lưu 26, còn 24 |
| P1 | B6 | Tệp từ nút "Xuất toàn bộ dữ liệu" bị chính nút nhập dự án từ chối ("Tệp không hợp lệ") | 1/1 |
| P1 | B7 | `CV.assets.addBlob` nhận cả tệp rỗng, PNG hỏng, `.exe`, tệp trùng (danh sách 0 → 4) | 1/1; chưa kiểm đường tải lên qua giao diện |
| P2 | B8 | `p133w` (trang vẫn phản hồi khi Worker chạy) fail 3/3 trên máy audit 2 CPU; `p119v` từng fail ngẫu nhiên trên CI | log |
| P2 | B9 | Khi duyệt các trang có 1 yêu cầu mạng ra ngoài (Font Awesome từ cdnjs), trái nguyên tắc local-first | probe chặn mạng |
| P2 | B10 | Mã P trùng nghĩa giữa tài liệu kế hoạch và repo (xem mục 5) | so tài liệu |
| P3 | B11 | `_site/index.html` đang commit là bản cũ `23.3.76-p62`; 5 smoke test cũ (P55–P70) còn đòi marker cũ; `<title>` chưa nhắc P250 | log |

### Nếu đang dùng CANVIO ngay bây giờ
- Với việc quan trọng, bấm **Tải xuống** (xuất tệp dự án) trước khi đóng/tải lại trang.
- Nếu đã mất: mở **Dự án của tôi (Project Vault)**, xem danh sách phiên bản của poster/video, khôi phục rồi **ghim** và xuất tệp. Kho chỉ giữ vài phiên bản không ghim, nên làm sớm. Lỗi vẫn còn nên tải lại có thể mất tiếp.

## 1. Nguyên nhân đã khoanh vùng

**B1 (poster).** Lúc mở trang, panel Brand (`canvio-p76-p77-p83-brand`, `targetStatus('poster')`) đọc `CVPages.pages`. Getter này (`canvio-lot20`, `ensure()`) gọi `CV.poster.init()`. `init()` chạy `if(!doc) setDoc(blankDoc('portrait'))`, **không đọc bản đã lưu**; `setDoc` gọi autosave, ghi bản trống đè `canvio5:currentDoc` và bản ghi Vault. Vault sau đó "khôi phục" chính bản trống.

**B2 (video).** Trong lúc khởi động, `queueFromEvent` của Project Vault (`canvio187-persistent-projects`) nhận sự kiện cho trang video chưa mở và xếp lịch autosave `videoStudio`; engine lúc đó còn trống nên đè bản đã lưu. Nếu video là trình sửa dùng cuối cùng thì giữ được (3/3); nếu không thì mất.

**Thử sửa trên bản sao tạm (chưa đưa vào repo):**
1. `init()`: `setDoc(Project.restore()||blankDoc('portrait'))`
2. `queueFromEvent`: bỏ qua khi `editorForPage(activePage())!==id`

Kịch bản tái hiện: `main` **FAIL 3/4** kịch bản; bản sao có 2 sửa đổi **PASS 4/4**, không có page error. Chưa chạy toàn bộ regression với 2 sửa đổi này. Sửa 2 chỉ chặn autosave do sự kiện; cần rà thêm các đường `wrapMethod` và các trình sửa khác trong E2.

## 2. E0 — Baseline

| Mục | Giá trị |
|---|---|
| Repo / nhánh | `tovannghia27223-png/CANVIO` · `main` (clone mới, depth 1) |
| HEAD | `bafea5a90bf514a0750fedcc4c3a34e1962ea01d` · 2026-11-28 15:21:42 +0000 |
| Working tree lúc clone | sạch (0 thay đổi) |
| `CANVIO_BUILD.version` (runtime) | `23.3.112-p239-p248-studio-pro` |
| `CANVIO_RELEASE.version` (runtime) | `23.3.0` (guide ghi đây là quy tắc tương thích lịch sử) |
| `<title>` | `CANVIO 23.3.112 — Studio Pro P239–P248 Candidate` |
| Manifest candidate | `23.3.112-p239-p248-studio-pro`, `releaseCertified:false`, 14/14 manual gate còn mở |
| `index.html` SHA-256 | `3c4415139d0dfbe0b5dc81f6e88f2f899f76a714a0aa40091f615e01834393f0` (6.528.558 byte) |
| `CANVIO_MANIFEST.json` SHA-256 | `9e718eff4d1777354fe6f09370de36de237bd3a8a1ffc112f1d5f0ad0e39e617` |
| Đối chiếu manifest | 599/599 tệp khớp hash, 0 thiếu; 10 tệp tracked không liệt kê (5 override `.canvio/p70`, chính manifest, 4 tệp `dist/`) |
| Script inline `canvio-lot*` / module `canvio-*.js` ở gốc | 139 (không trùng id) / 101 |
| CI | `.github/workflows/canvio-candidate-runtime.yml`; merge vào `main` phát hành GitHub Pages |

**Nguồn sự thật và tệp sinh ra**
- Canonical chạy thật: `index.html` (được workflow tích hợp và bot commit lại).
- Nguồn module: `canvio-*.js` ở gốc; cặp parity khai trong `tests/p143/source-module-map.json`. Phần lớn lõi chỉ nằm inline trong `index.html`, gồm cả hai chỗ lỗi ở trên.
- Tệp sinh: `CANVIO_MANIFEST.json`, `tests/p143/*inventory*.json`, `dist/`, `_site/`.

## 3. Test đã chạy

Môi trường: Ubuntu 24.04.5, Linux 6.18.44, 2 CPU, ~7 GB RAM, Node 22.23.5, Python 3.13.18, Chrome for Testing 153.0.8010.12 headless. Commit `bafea5a`.

| # | Lệnh | Giờ UTC | Kết quả |
|---|---|---|---|
| T1 | `ci.py … "Restore complete" "Run integrated source contracts"` (chạy đúng các bước `run:` của workflow) | 16:22:05–16:23:52 | 40 bước OK, 5 bước cài đặt/provision bỏ qua. `index.html` không đổi hash; 2 inventory chỉ đổi `generatedAt` (đã hoàn nguyên) |
| T2 | 65 suite Playwright trong workflow, 3 luồng song song | 16:23:57–16:33:52 | 63 OK; `p134r`, `p133w` FAIL |
| T2b | Chạy lại riêng từng suite | sau T2 | `p134r` OK 2/2; `p133w` FAIL 2/2 (`ticks` 3–7, cần ≥ ~29) |
| T3 | 5 smoke cũ P55, P56, P62, P63–67, P68–70 (workflow không gọi) | sau T2b | 5 FAIL do đòi marker phiên bản cũ |
| T4 | Probe luồng P0 (boot, 48 trang, lưu, backup, import lỗi, giới hạn, quota, 3 cỡ màn hình) | sau T3 | xem mục 4 |
| T5 | `python3 tests/e1/probe-reload-persistence.py` | cuối | `main`: FAIL · bản sao thử sửa: PASS |

Giới hạn: không cài thêm vendor (các bước provision bỏ qua; suite dùng những gì có trong repo); chỉ Chromium headless trên Linux; yêu cầu mạng ngoài bị chặn trong probe; chưa thử thiết bị thật, Firefox/Safari, trình đọc màn hình, mất quyền thư mục, đầy quota IndexedDB/OPFS, tab tải lại giữa lúc đang ghi.

## 4. Luồng P0 đã đạt (trong phạm vi trên)
- Boot sẵn sàng ~3 s; 0 page error và 0 yêu cầu mạng ngoài lúc khởi động; không trùng DOM id.
- Mở được 48/48 trang, quay lại Home, không page error, không tràn ngang ở 1366 px.
- 390 / 820 / 1920 px: 7 trang chính không tràn ngang.
- Poster trong cùng phiên: thêm lớp → undo → redo đúng (8→9→8→9); xuất PNG 880×1100 đúng chữ ký.
- Design Engine và Layout Foundry: dấu đánh thử còn nguyên sau tải lại.
- Backup Vault: tải được; tệp rác và sai định dạng bị chặn, không ghi.

Chưa kiểm trong probe này: nội dung khôi phục đầy đủ sang hồ sơ khác (danh sách nhập đủ nhưng dữ liệu poster nguồn đã bị B1 làm hỏng), Pixel/Luma/Vector/Motion/Clarity/Portfolio/Web sau tải lại, phát lại tệp video xuất trên máy thật.

## 5. Tài liệu lệch nhau
- Bản AI Guide/Roadmap đính kèm (`…EXECUTION_READY_2026-11-25`) có kế hoạch đến P312–P313; repo `main` ghi đến P250 (cập nhật 2026-11-28).
- Header AI Guide vẫn ghi `main 7df9865` (2026-11-23), cũ hơn HEAD hiện tại.
- **Trùng mã:** tài liệu đính kèm đặt P249 = xuất PPTX bản địa, P250 = tài liệu → dàn ý deck HR (đợt "HR Content Pack" P249–P256). Repo đã dùng P249 = tranh/mẫu poster, P250 = hoàn thiện Studio Pro. Cần chủ dự án chọn: đánh lại mã kế hoạch HR (khuyến nghị, vì mã trong repo đã có code và test) hoặc đổi mã đã làm. Audit này không đổi gì.

## 6. Việc còn mở ngoài mã
- PR #104, #105, #111 còn mở và đang conflict; giữ nguyên. #111 đã được #112 thay nội dung.
- Nhiều nhánh nháp cũ trên GitHub chưa được kiểm tra.
- Chưa nghiệm thu thật: Whisper, giọng đọc, nhạc, GitHub publish, Supabase, ComfyUI, thiết bị.

## 7. Đề xuất sprint E2 đầu tiên: "Không mất việc khi tải lại" (B1 + B2)

Một mục nhỏ nhất có tác động lớn nhất. Phạm vi: 2 owner hiện hữu (Poster init, Project Vault autosave); không đổi schema, không thêm store.

**PASS khi tất cả đúng:**
1. `tests/e1/probe-reload-persistence.py` exit 0 (4/4), chạy 3 lần liên tiếp.
2. Mở rộng cùng kiểm tra cho mọi editor trong `CVUnifiedLayers.editorIds()` có thao tác sửa được: sửa → đổi editor → tải lại 3 lần → dấu đánh còn ở bản hiện tại.
3. Khởi động không ghi vào bản ghi Vault hay `canvio5:currentDoc` đã có (so `savedAt` và nội dung trước/sau).
4. Hồ sơ mới vẫn có poster mặc định; panel Brand vẫn báo trạng thái đúng.
5. Toàn bộ T1 và T2 không có lỗi mới; parity P143 giữ nguyên; kịch bản mới được nối vào CI.

**FAIL nếu:** còn bất kỳ lần mất dữ liệu nào, phải nới assertion cũ, hoặc xuất hiện page error.

Thứ tự tiếp theo: B3 (import nguyên tử) → B4 (trạng thái lưu trung thực) → B6/B5 (xuất–nhập toàn bộ, giới hạn 24) → B7 (kiểm tệp nhập).
