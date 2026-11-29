# CANVIO — Gap & Acceptance Matrix (E1) · 2026-11-28 UTC · commit `bafea5a`

> Cập nhật 2026-11-29: các dòng gắn B1–B7 phản ánh hiện trạng trước bản sửa trong nhánh `fix/data-loss-reload`; xem đầu `CANVIO_BASELINE_AUDIT.md`. Các module HR của PR #113 chưa được đưa vào bảng.

Trạng thái: **Lỗi** · **Một phần** · **Candidate** (có code, chưa đủ bằng chứng) · **CI PASS** (suite tự động qua) · **Chỉ kế hoạch**. Không dòng nào được ghi "Runtime PASS" hay "Đã nghiệm thu": chưa thử trên thiết bị thật.
Môi trường mọi dòng "đã thử": Chrome for Testing 153 headless, Linux, fixture tổng hợp do test tạo. Mã test và giờ chạy: xem `CANVIO_BASELINE_AUDIT.md` (B1–B11, T1–T5). "Probe" = kiểm tra E1 ngoài CI.

Bảng ưu tiên theo 9 nhóm của mục tiêu. Đây là kiểm kê theo luồng, **không** phải rà từng mã P1–P250.

| # | Mã P / chức năng | Owner / API | Data owner | Trạng thái | Test & kết quả | Còn mở | Mức · phụ thuộc |
|---|---|---|---|---|---|---|---|
| 1.1 | Home, điều hướng, 48 trang | `CV.go` | — | CI PASS | `p146`, `p171`, `p230`, `p114n`, `p150`, `p131-app-smoke` OK; probe 48/48 | chưa thử bàn phím/trình đọc màn hình | P2 |
| 1.2 | Hướng dẫn, palette lệnh (P144, P237) | palette Ctrl+K | `localStorage` | CI PASS | `p144`, `p144t`, `p237` OK | — | P3 |
| 2.1 | Poster: tạo/lưu/mở lại | `CV.poster`, `CV.project` | `canvio5:currentDoc` + Vault | **Lỗi** | probe 9/9 mất dữ liệu; không suite nào bắt | B1 | **P0** |
| 2.2 | Project Vault autosave/phiên bản (18.7) | `CANVIOPersistentProjects` | IndexedDB `CANVIO_PROJECT_VAULT_18_7` | **Lỗi** với video; một phần | probe: video mất; Design/Layout giữ được | B2; các editor khác chưa thử | **P0** |
| 2.3 | Danh sách dự án & xuất toàn bộ (cũ) | `CV.project.save/exportAll/importJSON` | `localStorage canvio5:*` | **Lỗi** | probe | B4, B5, B6 | P1 |
| 3.1 | Asset Library, ảnh lớn (P133.6) | `CV.assets` | `localStorage` + IndexedDB | Một phần | `p133a` OK; probe addBlob | B7; relink asset thiếu chưa thử | P1 |
| 3.2 | Media lớn OPFS, proxy (P133.3–.5) | `CVMediaOPFSP133` | OPFS + IndexedDB | CI PASS | `p133`, `p133m`, `p133r2`, `p133-proxy` OK | quota/mất quyền thật chưa thử | P1 · 3.1 |
| 4.1 | Timeline video, lưu/mở lại | `CV.engines.video` | Vault | **Lỗi** | probe | B2 | **P0** · 2.2 |
| 4.2 | Chuyển cảnh, keyframe, hiệu ứng (P119, P145.2) | `CV.engines.video` | snapshot video | CI PASS | `p119`, `p119v`, `p1452` OK | `p119v` flaky trên CI (B8) | P2 |
| 4.3 | Âm thanh, nhạc, SFX, denoise (P127, P138, P145.3–.4) | Video Engine | media store | Một phần | `p138`, `p145s`, `p1454`, `p1454b` OK; `p133w` FAIL 3/3 cục bộ | B8; nghe thử thật | P2 |
| 4.4 | Phụ đề, director, reframe (P127.2, P134.2) | Video Engine | snapshot video | CI PASS (fixture) | `p1272` OK; `p134r` OK khi chạy riêng, FAIL 1 lần khi chạy song song | Whisper với mô hình thật chưa nghiệm thu; chưa xác minh timing theo từng từ | P1 |
| 4.5 | Preview → xuất → mở tệp (GIF/APNG/WebM, P132) | Video Engine | — | Một phần | `p132g`, `p134r` (ffprobe) OK | chưa có kịch bản end-to-end E4 với media thật | P1 · 2.2 |
| 5.1 | Poster: sửa, undo/redo, xuất PNG, tranh mẫu (P249) | `CV.poster` | như 2.1 | Một phần | `p249` OK; probe undo/redo, PNG OK | phụ thuộc B1 | P0 · 2.1 |
| 5.2 | Design/Pixel/Vector/Layout/Chart/Font (P135–P141) | `CVNativeEngines`, `CV.engines.design` | Vault | CI PASS | `p135`,`p136`,`p137`,`p137f`,`p139`,`p140`,`p141`,`p118` OK | PDF/PPTX mở bằng phần mềm đích (E5) | P1 |
| 5.3 | Website, storyboard, motion web (P119.4, P124, P125) | `CV.engines.web` | snapshot web | CI PASS | `p119w`,`p124`,`p125f`,`p1252`,`p1254` OK | lưu/mở lại web chưa probe; B9 | P1 |
| 5.4 | Brand Kit / Brand Voice (P76/P77/P83) | panel `canvio-p76-p77-p83-brand` | Brand Kit | **Lỗi phụ** | test nguồn OK | panel kích hoạt B1 khi boot | **P0** · 2.1 |
| 5.5 | Template, icon, asset pack (P145.5–.10, P153, P159–P170) | Template Factory | `CV.assets`/Cloud | CI PASS | `p145*`,`p153`,`p160-166`,`p167`,`p168`,`p169` OK | giấy phép theo từng pack cần rà ở E7 | P2 |
| 5.6 | Editor Shell & Studio (P231–P236) | Shell chung | như từng studio | CI PASS | `p231`,`p233`–`p236` OK | UX E3 | P2 |
| 6.1 | Unified Layers, undo/redo, history | `CVUnifiedLayers` | bộ nhớ phiên + Vault | Một phần | probe poster OK; `p135` OK | chưa kiểm undo→tải lại cho mọi editor | P1 · 2.2 |
| 7.1 | Backup/nhập Vault (+ P20 preflight) | `backup`, `importBackup` | Vault | **Lỗi** | probe | B3; khôi phục A→B cần kiểm lại sau B1 | **P0** |
| 7.2 | Đồng bộ/kho cloud (P130, P170) | P130/P170 | Supabase do người dùng cấu hình | Candidate | `p130`, `p170` OK (giả lập) | Supabase thật; không phải full project backup | P2 |
| 7.3 | Gói portable `.canvio` / round-trip (P242) | Studio Pro, P250 bundle | Vault + media | Candidate | `p239-248`, `p250` OK | E6: hồ sơ A→B, xung đột, rollback, ZIP bomb | P1 · 2.2, 7.1 |
| 8.1 | AI orchestrator, trợ lý trong editor (P128, P238) | `CVAIProviderAdapter` | không lưu khóa trong dự án | CI PASS (giả lập) | `p128`, `p238` OK | provider thật; rà redaction khi xuất (`p131` OK) | P2 |
| 8.2 | ComfyUI cục bộ, suy luận cục bộ (P120/P126, P248) | bridge | máy người dùng | Candidate | `p120` OK (giả lập) | cần ComfyUI/model thật | P2 |
| 9.1 | Parity P143, boot-order, manifest | `tests/p143` | — | CI PASS | T1: 40 OK; manifest 599/599 | boot-order là heuristic; B1/B2 là lỗi thứ tự khởi tạo mà nó không phát hiện | P1 |
| 9.2 | Release gate (P70) | manifest | — | Chưa đạt | 0/14 manual gate | thiết bị thật, E7–E8 | P1 |
| 9.3 | Vệ sinh phát hành | `_site`, smoke cũ, title | — | Một phần | T3 FAIL 5 | B11 | P3 |
| — | HR Content Pack, Asset Packs, P251–P313 trong tài liệu đính kèm | chưa có | — | Chỉ kế hoạch | không có | trùng mã P249/P250 (B10) | P3 · E2–E6 |
| — | P240–P248 phần còn giới hạn (cộng tác máy chủ P246, tách `index.html` P247, suy luận thật P248) | Studio Pro | — | Một phần | `p239-248`, `p250` OK | cần Supabase, quyết định, model của người dùng | P3 |

## Danh sách owner/tệp liên quan cho E2
- `index.html`: Poster core (`init`, `setDoc`, `restoreState`); `Project` (`autosave`, `save`, `restore`, `exportAll`, `importJSON`); `canvio-lot20` (`CVPages.pages`/`ensure`); `canvio-p76-p77-p83-brand` (`targetStatus`); `canvio187-persistent-projects` (`queueFromEvent`, `queueSave`, `saveEditor`, `importBackup`, `wireNavigation`, `hookMutators`); `canvio-lot133a` (bọc `LS`).
- `tests/e1/probe-reload-persistence.py`, `.github/workflows/canvio-candidate-runtime.yml`, `tests/p143/source-module-map.json`.
