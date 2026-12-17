# Checkpoint Chuyển ngữ (`001-vietnamese-translation`)

- **Thời điểm lưu**: 2026-12-17 13:39 (+07:00)
- **Branch hiện tại**: `001-vietnamese-translation` (tách từ `main`)
- **Trạng thái dừng**: Đã dừng toàn bộ `teamwork` subagent an toàn trước khi tắt máy.

## Tiến độ đã hoàn thành

- **Phase 1 — Setup (`[X]` T001–T003)**: Xong toolchain Rust `1.99.1`, `mdbook v0.5.1`, pre-build `target/debug/link2print` & `target/debug/lfp`, kiểm tra hai skill `vietnamese-tech-writing` & `tech-doc-translate-vi` + `validate_translation.py`.
- **Phase 2 — Foundational (`[X]` T004–T006)**: Đã tạo và kiểm định `translation/glossary.json` (50 thuật ngữ cốt lõi) và `translation/manifest.json` (lập chỉ mục 112/112 file `src/*.md`, tất cả đang `pending` vì chưa dịch nội dung).
- **Phase 3–6 (`[ ]` T007–T046)**: Chưa chạy (0/112 file `src/*.md` bị sửa; `listings/`, `2018-edition/`, `first-edition/`, `second-edition/`, `nostarch/` nguyên vẹn).

## Việc tiếp theo khi chạy lại tối nay

Tiếp tục từ **Phase 3 (`T007` — Wave 0 Pilot)** trong `specs/001-vietnamese-translation/tasks.md`:
- Gõ `/speckit-implement` (hoặc `/speckit-implement call /teamwork [skip-interview] tiếp tục từ T007 theo tasks.md/teamwork`) để bắt đầu dịch Wave 0 (`T007`–`T009`), Wave 1 (`T010`–`T014`) và các Wave tiếp theo dùng `translation/glossary.json` và `translation/manifest.json` đã lưu sẵn.
