# Kế hoạch Triển khai: Chuyển ngữ Tiếng Việt cho *The Rust Programming Language*

**Branch**: `001-vietnamese-translation` | **Date**: 2026-12-16 | **Spec**: [specs/001-vietnamese-translation/spec.md](spec.md)  
**Input**: Feature specification từ `/specs/001-vietnamese-translation/spec.md`

## Tóm tắt

Chuyển ngữ toàn bộ cuốn *The Rust Programming Language* (Rust 2024 Edition, 112 file Markdown / ~25.966 dòng trong `src/`, kèm `book.toml`) sang tiếng Việt tự nhiên, chuẩn kỹ thuật (`vi-VN`) nhưng vẫn bảo toàn thuật ngữ tiếng Anh chuyên ngành theo Chính sách Thuật ngữ 3 tầng (`keep_english`, `gloss_first`, `translate`). Toàn bộ tính toàn vẹn của code block Rust, chỉ thị `{{#rustdoc_include}}`, thẻ `<Listing>`, callout `> Note:`, anchor tiêu đề và reference link cho `link2print` được kiểm soát tự động trên từng chương thông qua skill tự dựng `tech-doc-translate-vi` (`validate_translation.py`), kết hợp với skill `vietnamese-tech-writing` đã cài từ `skills.sh`, và triển khai tuần tự theo 8 Wave (`Wave 0`–`Wave 7`) lưu vết trong `translation/manifest.json`.

## Ngữ cảnh Kỹ thuật (Technical Context)

**Language/Version**: Markdown (CommonMark + `mdBook` 0.5.1 + `pulldown-cmark` 0.12), Rust `1.99` (2024 Edition), Python `3` (script validator thuần stdlib)  
**Primary Dependencies**: `mdbook` 0.5.1, `packages/mdbook-trpl` (`mdbook-trpl-note`, `mdbook-trpl-listing`, `mdbook-trpl-heading`, `mdbook-trpl-figure`), `packages/tools` (`link2print`, `lfp`), hai skill `vietnamese-tech-writing` và `tech-doc-translate-vi`  
**Storage**: Git repository dạng file (`src/*.md`, `book.toml`, `translation/glossary.json`, `translation/manifest.json`)  
**Testing**: `validate_translation.py` (đối chiếu từng file với `git show main:src/<file>`), `bash ci/validate.sh` (`link2print`), `cargo test` (root + `packages/mdbook-trpl`), `mdbook build`, `cargo run --bin lfp src`, `mdbook test --library-path packages/trpl/target/debug/deps`  
**Target Platform**: HTML tĩnh (đầu ra `mdbook build` tại `book/`) + trình duyệt và terminal đa nền tảng  
**Project Type**: Quy trình bản địa hoá & kiểm định sách kỹ thuật `mdBook` đa chương  
**Performance Goals**: Dịch song song theo từng wave qua subagent (2–6 chương đồng thời mỗi batch) với thời gian kiểm định tự động < 1 giây/file  
**Constraints**: Tuyệt đối không sửa `listings/`, các phiên bản cũ (`2018-edition/`, `first-edition/`, `second-edition/`), hoặc `nostarch/`; bắt buộc dùng NFC Unicode, dấu thanh *kiểu mới*, không gãy anchor tiêu đề hay reference link của `link2print`  
**Scale/Scope**: 112 file `src/*.md` (~25.966 dòng), 1 `book.toml`, 50+ thuật ngữ khởi tạo trong glossary, theo dõi các file ảnh trong `src/img/` (`asset_deferred` cho nhãn nhúng trong ảnh; `alt` text được dịch trong Waves 0–7)

## Kiểm tra Hiến chương (Constitution Check)

*GATE: Phải PASS trước Phase 0 research. Kiểm tra lại sau Phase 1 design.*

| Nguyên tắc | Pre-Design | Post-Design | Cơ chế Kiểm chứng |
|---|---|---|---|
| **I. Trung thực Kỹ thuật & Khái niệm** | PASS | PASS | Bảo toàn ngữ nghĩa theo `contracts/translation-contract.md`; không lược bỏ ngữ nghĩa Rust 2024 |
| **II. Bảo toàn Thuật ngữ Tiếng Anh** | PASS | PASS | Khoá `translation/glossary.json` (`contracts/glossary-schema.json`) + bộ quét calque của `validate_translation.py` |
| **III. Toàn vẹn Cấu trúc Code & Markup** | PASS | PASS | `validate_translation.py` kiểm tra code fence, directive, `<Listing>`, `> Note: `, `<a id>`, ref def; kết hợp `ci/validate.sh` + `mdbook test` |
| **IV. Văn phong Tiếng Việt Tự nhiên** | PASS | PASS | Tuân thủ `vietnamese-tech-writing` + `tech-doc-translate-vi`; ép chuẩn NFC Unicode tự động |
| **V. Cổng Kiểm định Tự động** | PASS | PASS | State machine trong `translation/manifest.json` cấm chuyển sang `validated` nếu thiếu `validator_passed && link2print_passed` |
| **Giới hạn Phạm vi & Ranh giới** | PASS | PASS | Phase 1 chỉ chạm tới `src/`, `book.toml` và `translation/`; các ấn bản cũ và `listings/` giữ nguyên |

## Cấu trúc Dự án

### Tài liệu Đặc tả (Feature Documentation)

```text
specs/001-vietnamese-translation/
├── plan.md                                  # File này (đầu ra của /speckit-plan)
├── research.md                              # Kết quả Phase 0 (R1-R8)
├── data-model.md                            # Thực thể dữ liệu & state machine
├── quickstart.md                            # Hướng dẫn chạy kiểm định đầu-cuối
├── contracts/
│   ├── glossary-schema.json                 # JSON Schema cho translation/glossary.json
│   ├── translation-manifest.schema.json     # JSON Schema cho translation/manifest.json
│   └── translation-contract.md              # Hợp đồng từng chương + bảng 50 thuật ngữ mẫu
└── tasks.md                                 # Đầu ra Phase 2 (/speckit-tasks - chưa tạo ở bước này)
```

### Mã nguồn & Tài liệu Sách (Repository Root)

```text
book.toml                                    # Đặt language = "vi" và tiêu đề tiếng Việt (giữ nguyên preprocessors & redirects)
src/
├── SUMMARY.md                               # Dịch nhãn mục lục; giữ nguyên tên file .md
├── title-page.md, foreword.md               # Phần mở đầu sách
├── ch00-00-*.md .. ch21-03-*.md             # 21 chương (dịch trực tiếp in-place sang tiếng Việt)
├── appendix-00.md .. appendix-07-*.md       # 8 file phụ lục
└── img/                                     # Ảnh SVG/PNG (dịch alt text; nhãn trong SVG để asset_deferred)
translation/                                 # Tạo ở bước Wave 0 khi triển khai
├── glossary.json                            # Bảng thuật ngữ EN -> VI & quy tắc chống calque đã khoá
└── manifest.json                            # Theo dõi tiến độ & trạng thái kiểm định qua Waves 0-7
listings/                                    # Mã nguồn Rust giữ nguyên (biên dịch bởi mdbook test)
packages/
├── mdbook-trpl/                             # Giữ nguyên trong MVP (preprocessor > Note: & <Listing>)
└── tools/                                   # Giữ nguyên (cung cấp link2print & lfp)
```

**Quyết định Cấu trúc**: Dịch trực tiếp (in-place) các file `src/*.md` trên nhánh `001-vietnamese-translation` (giữ `main` làm baseline tiếng Anh gốc) giúp tránh nhân bản `listings/`, `theme/`, `ferris.*` hay phải sửa đường dẫn `{{#rustdoc_include ../listings/...}}`, đồng thời để `mdbook build`, `mdbook test`, `ci/validate.sh` và `lfp` chạy nguyên bản như upstream.

## Chiến lược Thực thi theo Wave

| Wave | Phạm vi | Số lượng file | Song song hoá & Cổng kiểm định |
|---|---|---|---|
| **Wave 0** | Tạo `translation/glossary.json` + `translation/manifest.json`; Pilot: `title-page`, `foreword`, `ch00`, `ch01-00`..`ch01-03` | 7 file + cấu hình | Chạy pilot & review để hiệu chỉnh glossary trước khi nhân rộng |
| **Wave 1** | Chương 2–4 (Guessing Game, Common Concepts, Ownership) | 11 file | Song song theo chương sau khi khoá glossary; `validate_translation.py` + `ci/validate.sh` |
| **Wave 2** | Chương 5–7 (Structs, Enums, Packages/Crates/Modules) | 14 file | Song song theo chương; kiểm định qua cổng |
| **Wave 3** | Chương 8–10 (Collections, Error Handling, Generics/Traits/Lifetimes) | 12 file | Song song theo chương; kiểm định qua cổng |
| **Wave 4** | Chương 11–13 (Testing, I/O Project, Closures & Iterators) | 16 file | Song song theo chương; kiểm định qua cổng |
| **Wave 5** | Chương 14–16 (Cargo/Crates.io, Smart Pointers, Concurrency) | 18 file | Song song theo chương; kiểm định qua cổng |
| **Wave 6** | Chương 17–19 (Async/Await, OOP, Patterns & Matching) | 15 file | Song song theo chương; kiểm định qua cổng |
| **Wave 7** | Chương 20–21 (Advanced Features, Web Server), Phụ lục 00–07, `src/SUMMARY.md`, `book.toml` | 19 file + `book.toml` | Song song theo chương + cổng release: `mdbook build`, `lfp` và `mdbook test` |

## Các Skill Đã cài & Tự dựng

1. **Cài từ `skills.sh`**: [`vietnamese-tech-writing`](file:///home/tranhuong/.gemini/config/skills/vietnamese-tech-writing/SKILL.md) (`trussary/vietnamese-language-skill@vietnamese-tech-writing`) — chuẩn văn phong kỹ thuật `vi-VN`, code-switching, chống calque, NFC và đặt dấu thanh.
2. **Skill Tự dựng Tái sử dụng**: [`tech-doc-translate-vi`](file:///home/tranhuong/.gemini/config/skills/tech-doc-translate-vi/SKILL.md) — chính sách thuật ngữ 3 tầng, bất biến cấu trúc `mdBook`/`mdbook-trpl`, quy trình dịch đa chương và script kiểm định tự động [`validate_translation.py`](file:///home/tranhuong/.agents/skills/tech-doc-translate-vi/scripts/validate_translation.py).

## Theo dõi Độ phức tạp (Complexity Tracking)

> Không có vi phạm Hiến chương. Không phát sinh độ phức tạp ngoài phạm vi cần thiết.
