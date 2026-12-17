---

description: "Danh sách task triển khai chuyển ngữ tiếng Việt cho The Rust Programming Language"
---

# Tasks: Chuyển ngữ Tiếng Việt cho *The Rust Programming Language* (`001-vietnamese-translation`)

**Input**: Tài liệu thiết kế tại `/specs/001-vietnamese-translation/`  
**Prerequisites**: `plan.md` (bắt buộc), `spec.md` (bắt buộc), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Chỉ bao gồm các bước kiểm định cấu trúc (`validate_translation.py`), `link2print` (`ci/validate.sh`), `lfp`, `cargo test`, `mdbook build` và `mdbook test` đã được yêu cầu tường minh trong `spec.md` và `plan.md`.

**Organization**: Các task được nhóm theo từng User Story (`US1`, `US2`, `US3`) để triển khai và kiểm thử độc lập theo từng increment (MVP trước, sau đó mở rộng qua các wave song song).

## Định dạng: `[ID] [P?] [Story?] Mô tả`

- **[P]**: Có thể chạy song song (các file khác nhau, không phụ thuộc task chưa hoàn tất)
- **[Story]**: Nhãn User Story tương ứng (`[US1]`, `[US2]`, `[US3]`) — chỉ gắn trong các phase User Story
- Mọi task đều ghi rõ đường dẫn file cụ thể trong repository

## Quy ước Đường dẫn

- `src/`: 112 file Markdown gốc của sách (`rust-lang/book`, Rust 2024 Edition)
- `translation/`: Chứa `translation/glossary.json` và `translation/manifest.json`
- `book.toml`: Cấu hình `mdBook` và preprocessor `mdbook-trpl`
- `packages/`: Giữ nguyên `packages/tools/` (`link2print`, `lfp`), `packages/mdbook-trpl/`, `packages/trpl/`

---

## Phase 1: Setup (Hạ tầng dùng chung)

**Purpose**: Chuẩn bị toolchain, binary kiểm định và xác nhận sẵn sàng hai skill chuyển ngữ trước khi tạo metadata.

- [X] T001 Kiểm tra toolchain Rust `1.99` theo `rust-toolchain` và cài đặt `mdbook` v0.5.1 vào `~/.local/bin/mdbook` theo hướng dẫn trong `specs/001-vietnamese-translation/quickstart.md`
- [X] T002 [P] Pre-build hai binary `link2print` và `lfp` từ `packages/tools/` vào `target/debug/link2print` và `target/debug/lfp` bằng `cargo build --bin link2print --bin lfp`
- [X] T003 [P] Kiểm tra sẵn sàng hai skill `/home/tranhuong/.gemini/config/skills/vietnamese-tech-writing/SKILL.md` và `/home/tranhuong/.gemini/config/skills/tech-doc-translate-vi/SKILL.md` cùng script `/home/tranhuong/.agents/skills/tech-doc-translate-vi/scripts/validate_translation.py` trên bản gốc `src/*.md`

---

## Phase 2: Foundational (Điều kiện Tiên quyết Chặn mọi User Story)

**Purpose**: Khoá nguồn sự thật duy nhất về thuật ngữ (`translation/glossary.json`) và sổ theo dõi 112 file + 28 ảnh (`translation/manifest.json`) trước khi bắt đầu chuyển ngữ bất kỳ chương nào.

**⚠️ CRITICAL**: Không bắt đầu chuyển ngữ nội dung User Story nào trước khi Phase 2 hoàn tất.

- [X] T004 Khởi tạo `translation/glossary.json` từ bảng 50 thuật ngữ trong `specs/001-vietnamese-translation/contracts/translation-contract.md` và tuân thủ `specs/001-vietnamese-translation/contracts/glossary-schema.json`, đáp ứng các ràng buộc tại `specs/001-vietnamese-translation/data-model.md` cho `Glossary.version`, `Glossary.source_language`, `Glossary.target_language`, `Glossary.tone_mark_style`, `Glossary.register`, `Glossary.terms`, `GlossaryTerm.en`, `GlossaryTerm.tier`, `GlossaryTerm.vi_preferred`, `GlossaryTerm.first_occurrence_format`, `GlossaryTerm.forbidden_calques`, `GlossaryTerm.domain` và `GlossaryTerm.notes` (thu hẹp bổ sung cho task: chỉ đưa các calque dịch máy chắc chắn sai vào `GlossaryTerm.forbidden_calques` để tránh false-positive)
- [X] T005 Sinh file `translation/manifest.json` lập chỉ mục đầy đủ 112 file `src/*.md` (Wave 0–Wave 7) từ `git show main:<path>` và quét toàn bộ file SVG/PNG trong `src/img/**`, tuân thủ `specs/001-vietnamese-translation/contracts/translation-manifest.schema.json` và các ràng buộc tại `specs/001-vietnamese-translation/data-model.md` cho `TranslationManifest.version`, `TranslationManifest.source_branch`, `TranslationManifest.target_branch`, `TranslationManifest.chapters`, `TranslationManifest.assets`, `ChapterTranslationUnit.path`, `ChapterTranslationUnit.wave`, `ChapterTranslationUnit.line_count`, `ChapterTranslationUnit.source_sha256`, `ChapterTranslationUnit.status`, `ChapterTranslationUnit.translator_agent`, `ChapterTranslationUnit.validated_at`, `ChapterTranslationUnit.validator_passed`, `ChapterTranslationUnit.link2print_passed`, `ChapterTranslationUnit.notes`, `AssetLocalizationItem.path`, `AssetLocalizationItem.kind`, `AssetLocalizationItem.referenced_in`, `AssetLocalizationItem.alt_text_localized` và `AssetLocalizationItem.image_labels_status`
- [X] T006 [P] Kiểm tra cú pháp JSON của `translation/glossary.json` và `translation/manifest.json` bằng `python3 -m json.tool` và chạy thử `validate_translation.py --glossary translation/glossary.json` trên mẫu baseline `src/ch04-01-what-is-ownership.md`

**Checkpoint**: Nền tảng metadata & validator đã khoá — có thể bắt đầu triển khai các User Story.

---

## Phase 3: User Story 1 - Độc giả Việt Nam học Rust với Thuật ngữ Chính xác & Ví dụ Chạy được (Priority: P1) 🎯 MVP

**Goal**: Chuyển ngữ hoàn chỉnh phần mở đầu và các chương nền tảng cốt lõi (Wave 0 + Wave 1: 18 file `src/*.md`, `book.toml` và mục lục tương ứng trong `src/SUMMARY.md`) để độc giả Việt Nam đọc được sách HTML có thuật ngữ tiếng Anh chuẩn, `<Listing>` caption tiếng Việt, hộp `> Note: ` nguyên vẹn và mọi ví dụ Rust chạy/test bình thường.

**Independent Test**: Chạy `validate_translation.py` + `target/debug/link2print` trên toàn bộ 18 file Wave 0–1, build sách bằng `mdbook build`, mở `book/index.html` kiểm tra `title-page.html`, `ch00-00-introduction.html`, `ch01-02-hello-world.html`, `ch04-01-what-is-ownership.html` về `<section class="note">`, `<figure class="listing">`, anchor `#the-string-type` và code highlighting.

### Implementation for User Story 1

- [X] T007 [P] [US1] Chuyển ngữ nhóm mở đầu Wave 0 gồm `src/title-page.md`, `src/foreword.md` và `src/ch00-00-introduction.md` theo hợp đồng `specs/001-vietnamese-translation/contracts/translation-contract.md` (giữ nguyên Tier 1, NFC Unicode, kiểu mới, anchor tiêu đề và explicit `[nhãn][key]`)
- [X] T008 [P] [US1] Chuyển ngữ Chương 1 Wave 0 gồm `src/ch01-00-getting-started.md`, `src/ch01-01-installation.md`, `src/ch01-02-hello-world.md` và `src/ch01-03-hello-cargo.md` (giữ nguyên `<Listing number/file-name>`, `> Note: `, `<!-- Old headings -->`, `<!-- ignore -->` và code fence)
- [X] T009 [US1] Rà soát pilot Wave 0 (7 file từ T007–T008), tinh chỉnh `translation/glossary.json` nếu cần, chạy `validate_translation.py` + `target/debug/link2print` và cập nhật `ChapterTranslationUnit.status`, `ChapterTranslationUnit.validator_passed`, `ChapterTranslationUnit.link2print_passed`, `ChapterTranslationUnit.validated_at` và `ChapterTranslationUnit.translator_agent` theo `specs/001-vietnamese-translation/data-model.md` trong `translation/manifest.json`
- [X] T010 [P] [US1] Chuyển ngữ Chương 2 Wave 1 tại `src/ch02-00-guessing-game-tutorial.md` (đọc đủ toàn bộ 952 dòng theo lát cắt, giữ nguyên `{{#rustdoc_include ...}}`, `<Listing>` và anchor tiêu đề)
- [X] T011 [P] [US1] Chuyển ngữ Chương 3 Wave 1 gồm `src/ch03-00-common-programming-concepts.md`, `src/ch03-01-variables-and-mutability.md`, `src/ch03-02-data-types.md`, `src/ch03-03-how-functions-work.md`, `src/ch03-04-comments.md` và `src/ch03-05-control-flow.md`
- [X] T012 [P] [US1] Chuyển ngữ Chương 4 Wave 1 gồm `src/ch04-00-understanding-ownership.md`, `src/ch04-01-what-is-ownership.md`, `src/ch04-02-references-and-borrowing.md` và `src/ch04-03-slices.md` (bảo toàn mọi anchor chéo chương như `#the-string-type`, `ownership`, `borrowing`, `slice`)
- [X] T013 [US1] Bản địa hoá `book.toml` (đặt `language = "vi"` và tiêu đề tiếng Việt trong `[book]`, giữ nguyên `[output.html.redirect]`, `[preprocessor.*]` và `[rust] edition = "2024"`) và dịch các tiêu đề mục lục Wave 0–1 trong `src/SUMMARY.md`
- [X] T014 [US1] Chạy kiểm thử độc lập MVP cho Wave 0–1 (18 file): chạy `validate_translation.py` + `target/debug/link2print`, cập nhật `translation/manifest.json` (bao gồm `AssetLocalizationItem.alt_text_localized` theo `specs/001-vietnamese-translation/data-model.md` cho các ảnh `src/img/` trong Wave 0–1), build `mdbook build` và kiểm tra HTML tại `book/index.html`

**Checkpoint**: User Story 1 (MVP — từ mở đầu đến hết Ownership) đã đọc được hoàn chỉnh bằng tiếng Việt và build sạch qua `mdbook build`.

---

## Phase 4: User Story 2 - Chuyển ngữ Toàn bộ 112 File Theo Wave Song song Không lệch Thuật ngữ (Priority: P2)

**Goal**: Chuyển ngữ toàn bộ 94 file còn lại (Wave 2 đến Wave 7: Chương 5–21, Phụ lục A–G và phần còn lại của `src/SUMMARY.md`) song song theo từng wave dùng chung `translation/glossary.json`, kiểm định từng file và ghi vết trạng thái đầy đủ vào `translation/manifest.json`.

**Independent Test**: Với bất kỳ wave nào (Wave 2–7), chạy `validate_translation.py` đối chiếu từng file với `git show main:src/<file>` kèm `--glossary translation/glossary.json` và kiểm tra `target/debug/link2print` đạt exit code `0` cho 100% file trong wave.

### Implementation for User Story 2

- [X] T015 [P] [US2] Chuyển ngữ Chương 5 (Wave 2) gồm `src/ch05-00-structs.md`, `src/ch05-01-defining-structs.md`, `src/ch05-02-example-structs.md` và `src/ch05-03-method-syntax.md`
- [X] T016 [P] [US2] Chuyển ngữ Chương 6 (Wave 2) gồm `src/ch06-00-enums.md`, `src/ch06-01-defining-an-enum.md`, `src/ch06-02-match.md` và `src/ch06-03-if-let.md`
- [X] T017 [P] [US2] Chuyển ngữ Chương 7 (Wave 2) gồm `src/ch07-00-managing-growing-projects-with-packages-crates-and-modules.md`, `src/ch07-01-packages-and-crates.md`, `src/ch07-02-defining-modules-to-control-scope-and-privacy.md`, `src/ch07-03-paths-for-referring-to-an-item-in-the-module-tree.md`, `src/ch07-04-bringing-paths-into-scope-with-the-use-keyword.md` và `src/ch07-05-separating-modules-into-different-files.md`
- [X] T018 [US2] Kiểm định toàn bộ 14 file Wave 2 bằng `validate_translation.py` + `target/debug/link2print` và cập nhật trạng thái trong `translation/manifest.json` (ràng buộc `ChapterTranslationUnit.status` chỉ chuyển sang `validated` khi `ChapterTranslationUnit.validator_passed` và `ChapterTranslationUnit.link2print_passed` đều `true` theo `specs/001-vietnamese-translation/data-model.md`)
- [X] T019 [P] [US2] Chuyển ngữ Chương 8 (Wave 3) gồm `src/ch08-00-common-collections.md`, `src/ch08-01-vectors.md`, `src/ch08-02-strings.md` và `src/ch08-03-hash-maps.md`
- [X] T020 [P] [US2] Chuyển ngữ Chương 9 (Wave 3) gồm `src/ch09-00-error-handling.md`, `src/ch09-01-unrecoverable-errors-with-panic.md`, `src/ch09-02-recoverable-errors-with-result.md` và `src/ch09-03-to-panic-or-not-to-panic.md`
- [X] T021 [P] [US2] Chuyển ngữ Chương 10 (Wave 3) gồm `src/ch10-00-generics.md`, `src/ch10-01-syntax.md`, `src/ch10-02-traits.md` và `src/ch10-03-lifetime-syntax.md`
- [X] T022 [US2] Kiểm định toàn bộ 12 file Wave 3 bằng `validate_translation.py` + `target/debug/link2print` và cập nhật `ChapterTranslationUnit.status`, `ChapterTranslationUnit.validated_at` theo `specs/001-vietnamese-translation/data-model.md` trong `translation/manifest.json`
- [X] T023 [P] [US2] Chuyển ngữ Chương 11 (Wave 4) gồm `src/ch11-00-testing.md`, `src/ch11-01-writing-tests.md`, `src/ch11-02-running-tests.md` và `src/ch11-03-test-organization.md`
- [X] T024 [P] [US2] Chuyển ngữ Chương 12 (Wave 4) gồm `src/ch12-00-an-io-project.md`, `src/ch12-01-accepting-command-line-arguments.md`, `src/ch12-02-reading-a-file.md`, `src/ch12-03-improving-error-handling-and-modularity.md`, `src/ch12-04-testing-the-librarys-functionality.md`, `src/ch12-05-working-with-environment-variables.md` và `src/ch12-06-writing-to-stderr-instead-of-stdout.md`
- [X] T025 [P] [US2] Chuyển ngữ Chương 13 (Wave 4) gồm `src/ch13-00-functional-features.md`, `src/ch13-01-closures.md`, `src/ch13-02-iterators.md`, `src/ch13-03-improving-our-io-project.md` và `src/ch13-04-performance.md`
- [X] T026 [US2] Kiểm định toàn bộ 16 file Wave 4 bằng `validate_translation.py` + `target/debug/link2print` và cập nhật `translation/manifest.json`
- [X] T027 [P] [US2] Chuyển ngữ Chương 14 (Wave 5) gồm `src/ch14-00-more-about-cargo.md`, `src/ch14-01-release-profiles.md`, `src/ch14-02-publishing-to-crates-io.md`, `src/ch14-03-cargo-workspaces.md`, `src/ch14-04-installing-binaries.md` và `src/ch14-05-extending-cargo.md`
- [X] T028 [P] [US2] Chuyển ngữ Chương 15 (Wave 5) gồm `src/ch15-00-smart-pointers.md`, `src/ch15-01-box.md`, `src/ch15-02-deref.md`, `src/ch15-03-drop.md`, `src/ch15-04-rc.md`, `src/ch15-05-interior-mutability.md` và `src/ch15-06-reference-cycles.md`
- [X] T029 [P] [US2] Chuyển ngữ Chương 16 (Wave 5) gồm `src/ch16-00-concurrency.md`, `src/ch16-01-threads.md`, `src/ch16-02-message-passing.md`, `src/ch16-03-shared-state.md` và `src/ch16-04-extensible-concurrency-sync-and-send.md`
- [X] T030 [US2] Kiểm định toàn bộ 18 file Wave 5 bằng `validate_translation.py` + `target/debug/link2print` và cập nhật `translation/manifest.json`
- [X] T031 [P] [US2] Chuyển ngữ Chương 17 (Wave 6) gồm `src/ch17-00-async-await.md`, `src/ch17-01-futures-and-syntax.md`, `src/ch17-02-concurrency-with-async.md`, `src/ch17-03-more-futures.md`, `src/ch17-04-streams.md`, `src/ch17-05-traits-for-async.md` và `src/ch17-06-futures-tasks-threads.md`
- [X] T032 [P] [US2] Chuyển ngữ Chương 18 (Wave 6) gồm `src/ch18-00-oop.md`, `src/ch18-01-what-is-oo.md`, `src/ch18-02-trait-objects.md` và `src/ch18-03-oo-design-patterns.md`
- [X] T033 [P] [US2] Chuyển ngữ Chương 19 (Wave 6) gồm `src/ch19-00-patterns.md`, `src/ch19-01-all-the-places-for-patterns.md`, `src/ch19-02-refutability.md` và `src/ch19-03-pattern-syntax.md`
- [X] T034 [US2] Kiểm định toàn bộ 15 file Wave 6 bằng `validate_translation.py` + `target/debug/link2print` và cập nhật `translation/manifest.json`
- [X] T035 [P] [US2] Chuyển ngữ Chương 20 (Wave 7) gồm `src/ch20-00-advanced-features.md`, `src/ch20-01-unsafe-rust.md`, `src/ch20-02-advanced-traits.md`, `src/ch20-03-advanced-types.md`, `src/ch20-04-advanced-functions-and-closures.md` và `src/ch20-05-macros.md`
- [X] T036 [P] [US2] Chuyển ngữ Chương 21 (Wave 7) gồm `src/ch21-00-final-project-a-web-server.md`, `src/ch21-01-single-threaded.md`, `src/ch21-02-multithreaded.md` và `src/ch21-03-graceful-shutdown-and-cleanup.md`
- [X] T037 [P] [US2] Chuyển ngữ Phụ lục A–G (Wave 7) gồm `src/appendix-00.md`, `src/appendix-01-keywords.md`, `src/appendix-02-operators.md`, `src/appendix-03-derivable-traits.md`, `src/appendix-04-useful-development-tools.md`, `src/appendix-05-editions.md`, `src/appendix-06-translation.md` và `src/appendix-07-nightly-rust.md`
- [X] T038 [US2] Hoàn thiện chuyển ngữ toàn bộ các nhãn mục lục còn lại trong `src/SUMMARY.md` (Wave 7), chạy `validate_translation.py` + `target/debug/link2print` cho toàn bộ 19 file Wave 7 và cập nhật `ChapterTranslationUnit.status` (`validated`) cùng `AssetLocalizationItem.alt_text_localized` (`true`) cho toàn bộ 112 file và 28 ảnh trong `translation/manifest.json`

**Checkpoint**: Cả User Story 1 và User Story 2 hoàn tất — 112/112 file `src/*.md` đã chuyển ngữ và vượt qua kiểm định từng file.

---

## Phase 5: User Story 3 - Cổng Kiểm định CI & Build Tự động Không Regression (Priority: P3)

**Goal**: Xác thực toàn bộ cuốn sách ở mức hệ thống bằng pipeline kiểm tra tự động: đối chiếu cấu trúc 112/112 file, `ci/validate.sh`, test các Rust package, build HTML `mdbook`, kiểm tra đường dẫn `lfp` và chạy 100% Rust doctest.

**Independent Test**: Chạy lần lượt các lệnh trong `specs/001-vietnamese-translation/quickstart.md` và xác nhận tất cả thoát với mã `0`.

### Implementation for User Story 3

- [X] T039 [US3] Chạy kiểm định toàn tập 112/112 file `src/*.md` bằng `validate_translation.py` đối chiếu với `git show main:src/<file>` và `--glossary translation/glossary.json`, xác nhận mọi trường của `ValidationReport` theo `specs/001-vietnamese-translation/data-model.md` (`ValidationReport.file_path`, `ValidationReport.nfc_valid`, `ValidationReport.fence_match`, `ValidationReport.directives_match`, `ValidationReport.listings_match`, `ValidationReport.anchors_preserved`, `ValidationReport.images_and_ignores_match`, `ValidationReport.refs_valid`, `ValidationReport.notes_count_match`, `ValidationReport.calques_found` rỗng và `ValidationReport.passed == true`)
- [X] T040 [P] [US3] Chạy `bash ci/validate.sh` kiểm tra `link2print` trên toàn bộ 112 file trong `src/*.md`
- [X] T041 [P] [US3] Chạy unit/integration test của các Rust package bằng `cargo test` (tại root cho `packages/tools/`) và `(cd packages/mdbook-trpl && cargo test)`
- [X] T042 [US3] Build toàn bộ sách HTML bằng `mdbook build` (sinh `book/index.html`) và kiểm tra liên kết tệp cục bộ bằng `cargo run --bin lfp src`
- [X] T043 [US3] Biên dịch crate `packages/trpl` (`cargo build`) và chạy toàn bộ Rust book doctest bằng `mdbook test --library-path packages/trpl/target/debug/deps`

**Checkpoint**: Toàn bộ cổng CI (ngoại trừ `ci/spellcheck.sh` vốn dành riêng cho tiếng Anh) đều PASS trên bản dịch tiếng Việt.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Kiểm tra chéo ranh giới phạm vi, rà soát chất lượng văn phong tiếng Việt đầu-cuối và chốt trạng thái `reviewed`.

- [X] T044 [P] Kiểm tra tính bất biến ngoài phạm vi bằng `git diff --stat main -- listings/ 2018-edition/ first-edition/ second-edition/ nostarch/` (đầu ra bắt buộc rỗng)
- [X] T045 [P] Rà soát trực quan bản build tại `book/index.html` (thanh điều hướng `SUMMARY.md`, `<section class="note">`, `<figure class="listing">`, anchor chéo chương, hiển thị dấu NFC tiếng Việt) và cập nhật các mục đã duyệt từ `validated` sang `reviewed` theo state machine của `ChapterTranslationUnit.status` trong `translation/manifest.json`
- [X] T046 Thực thi đầy đủ kịch bản kiểm chứng đầu-cuối trong `specs/001-vietnamese-translation/quickstart.md` và xác nhận `translation/glossary.json`, `translation/manifest.json` hợp lệ

---

## Phụ thuộc & Thứ tự Thực thi

### Phụ thuộc giữa các Phase

- **Setup (Phase 1)**: Không có phụ thuộc — bắt đầu ngay được.
- **Foundational (Phase 2)**: Phụ thuộc hoàn tất Setup (`T001`–`T003`) — **CHẶN** toàn bộ các User Story (`US1`, `US2`, `US3`).
- **User Story 1 (Phase 3 - P1 MVP)**: Phụ thuộc Phase 2 (`T004`–`T006`).
- **User Story 2 (Phase 4 - P2)**: Phụ thuộc Wave 0 đã hiệu chỉnh glossary (`T009` trong US1) để toàn bộ Wave 2–7 dùng chung bộ thuật ngữ ổn định; bên trong US2, các wave có thể chạy tuần tự từng wave (`Wave 2 → Wave 3 → ... → Wave 7`) hoặc song song nhiều chương trong cùng wave.
- **User Story 3 (Phase 5 - P3)**: Phụ thuộc toàn bộ 112 file đã chuyển ngữ và kiểm định đơn lẻ từ US1 + US2 (`T014`, `T038`).
- **Polish (Phase 6)**: Phụ thuộc Phase 5 hoàn tất (`T039`–`T043`).

### Cơ hội Song song (Parallel Opportunities)

- **Phase 1**: `T002` (pre-build `tools`) và `T003` (verify skills) chạy song song với nhau.
- **Phase 3 (US1)**: `T007` và `T008` chạy song song trong Wave 0; sau `T009`, ba nhóm `T010` (Ch 2), `T011` (Ch 3) và `T012` (Ch 4) chạy song song trong Wave 1.
- **Phase 4 (US2)**: Trong mỗi wave, 3 nhóm chương (từng file độc lập) chạy song song hoàn toàn: Wave 2 (`T015`, `T016`, `T017`), Wave 3 (`T019`, `T020`, `T021`), Wave 4 (`T023`, `T024`, `T025`), Wave 5 (`T027`, `T028`, `T029`), Wave 6 (`T031`, `T032`, `T033`), Wave 7 (`T035`, `T036`, `T037`).
- **Phase 5 (US3)**: `T040` (`ci/validate.sh`) và `T041` (`cargo test`) chạy song song sau khi `T039` PASS.
- **Phase 6**: `T044` và `T045` chạy song song.

---

## Ví dụ Thực thi Song song

### Song song trong User Story 1 (Wave 1)
```text
Chạy đồng thời 3 task độc lập:
- T010: src/ch02-00-guessing-game-tutorial.md
- T011: src/ch03-00..ch03-05 (6 file)
- T012: src/ch04-00..ch04-03 (4 file)
→ Sau đó hội tụ về T013 (book.toml + SUMMARY.md) và T014 (MVP gate).
```

### Song song trong User Story 2 (Wave 2)
```text
Chạy đồng thời 3 nhóm chương:
- T015: Chương 5 (4 file)
- T016: Chương 6 (4 file)
- T017: Chương 7 (6 file)
→ Sau đó hội tụ về T018 (validate Wave 2 & cập nhật translation/manifest.json).
```

---

## Chiến lược Triển khai

### MVP First (Chỉ User Story 1 — 18 file mở đầu & Ownership)
1. Hoàn tất Phase 1 (Setup) + Phase 2 (Foundational).
2. Hoàn tất Phase 3 (User Story 1: Wave 0 + Wave 1 + `book.toml` + `SUMMARY.md`).
3. **DỪNG & KIỂM ĐỊNH**: Chạy `T014` (`validate_translation.py`, `link2print`, `mdbook build`) để kiểm tra chất lượng dịch và thuật ngữ trên thực tế trước khi mở rộng sang 94 file còn lại.

### Incremental Delivery (Mở rộng từng Wave)
1. Setup + Foundational → Nền tảng sẵn sàng.
2. User Story 1 → MVP (Chương 0–4) chạy & build được.
3. User Story 2 → Bổ sung dần Wave 2 → Wave 3 → Wave 4 → Wave 5 → Wave 6 → Wave 7, mỗi wave đều kiểm định tự động trước khi qua wave mới.
4. User Story 3 + Polish → Cổng kiểm định toàn cục (`ci/validate.sh`, `lfp`, `mdbook test`) PASS 100%.
