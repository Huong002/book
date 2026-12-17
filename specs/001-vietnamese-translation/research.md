# Nghiên cứu Phase 0: Chuyển ngữ Tiếng Việt cho *The Rust Programming Language*

**Feature**: `001-vietnamese-translation`  
**Date**: 2026-12-16  
**Scope**: Giải quyết toàn bộ câu hỏi về kỹ thuật, công cụ, thuật ngữ, preprocessor và chiến lược thực thi trước khi sang thiết kế Phase 1.

---

## R1 — Chiến lược Chọn & Dựng Skill Chuyển ngữ

- **Decision (Quyết định)**: Kết hợp skill cộng đồng `trussary/vietnamese-language-skill@vietnamese-tech-writing` (đã cài global tại `~/.agents/skills/vietnamese-tech-writing` và symlink vào `~/.gemini/config/skills/vietnamese-tech-writing`) với một skill chuyên biệt tự dựng là `tech-doc-translate-vi` (tại `~/.agents/skills/tech-doc-translate-vi` kèm script `scripts/validate_translation.py`).
- **Rationale (Lý do)**:
  - `vietnamese-tech-writing` (111 GitHub stars, 304 installs, giấy phép MIT) xử lý rất tốt các quy tắc văn phong kỹ thuật `vi-VN`: danh sách chặn lỗi dịch máy (calque), quy tắc giữ thuật ngữ tiếng Anh (code-switching), chuẩn NFC Unicode, dấu thanh kiểu mới (`hoà`, `thuỷ`) và kiểm soát ngôi xưng. Tuy nhiên, skill này tập trung vào việc *viết mới* tài liệu sản phẩm hơn là dịch sách học thuật lập trình nhiều chương.
  - Trên `skills.sh` hiện chưa có skill nào hỗ trợ trọn vẹn việc dịch repo `mdBook` / `rust-lang/book` kèm bảo vệ `{{#rustdoc_include}}`, `<Listing>`, `> Note: `, `link2print`, anchor tiêu đề và kiểm định cấu trúc tự động. Việc tự dựng `tech-doc-translate-vi` lấp đúng khoảng trống đó và có thể tái sử dụng cho các sách kỹ thuật khác.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - `jimliu/baoyu-skills@baoyu-translate` (28,4K stars, 26,9K installs): Quy trình dịch bài lẻ khá mạnh, nhưng thiên hẳn về EN→ZH và không có bất biến cho `mdBook` hay văn phong Việt.
  - `deusyu/translate-book@translate-book` (2,5K stars, 2,2K installs): Thiết kế cho sách PDF/DOCX/EPUB đơn file tách thành chunk tạm; không tương thích với repo `mdBook` 112 file dùng `{{#rustdoc_include}}` và Rust preprocessor.
  - `longhang2004/vietnamese-humanizer@translationese-cleaner-vi` (97 stars, 173 installs): Hữu ích nếu dùng rà soát câu chữ ở bước hậu kiểm, nhưng không kiểm soát glossary hay cấu trúc code/Markdown.

---

## R2 — Bố cục Repository & Chiến lược Branch

- **Decision (Quyết định)**: Chuyển ngữ **trực tiếp (in-place)** `src/*.md` và `book.toml` trên feature branch `001-vietnamese-translation` (tách từ `main`), giữ nhánh `main` nguyên bản tiếng Anh để đối chiếu diff và chạy `validate_translation.py` qua `git show main:src/<file>`. Toàn bộ glossary và manifest lưu trong thư mục `translation/` (`translation/glossary.json`, `translation/manifest.json`).
- **Rationale (Lý do)**:
  - `mdbook build`, `mdbook test`, `ci/validate.sh`, `cargo run --bin lfp src` và `packages/mdbook-trpl` đều mặc định làm việc với `src/` nằm cạnh `book.toml` và đường dẫn tương đối `../listings/...` trong `{{#rustdoc_include}}`. Dịch trực tiếp trong `src/` giúp toàn bộ toolchain của Cargo và mdBook chạy ngay không cần nhân bản `listings/`.
  - Giữ `main` sạch sẽ giúp so sánh 1:1 với bản gốc tiếng Anh khi kiểm định và đồng bộ cập nhật về sau.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Tạo thư mục `src-vi/` riêng**: Phải nhân bản `book.toml`, `ferris.css`, `ferris.js`, `theme/`, `src/img/` và sửa hàng trăm đường dẫn `../listings/`.
  - **Workflow `.po` của `mdbook-i18n-helpers`**: Tốt cho đồng bộ liên tục với upstream, nhưng ép căn chỉnh từng đoạn gây cứng câu tiếng Việt và phát sinh thêm phụ thuộc gettext.

---

## R3 — Tương thích với Preprocessor `mdbook-trpl`

- **Decision (Quyết định)**:
  1. **`mdbook-trpl-note` (`packages/mdbook-trpl/src/note/mod.rs`)**: Mặc định giữ nguyên tiền tố `> Note: ` trong các chương đã dịch (chỉ dịch phần nội dung đứng sau `Note: `) để không cần sửa mã nguồn Rust preprocessor trong Phase 1 MVP. Có thể cân nhắc patch 1 dòng (`content.starts_with("Note: ") || content.starts_with("Lưu ý: ")`) kèm unit test ở `packages/mdbook-trpl/src/note/tests.rs` ở giai đoạn sau nếu muốn hiển thị nhãn tiếng Việt. Các blockquote dạng heading (`> ### ...`) khớp theo `Start(Tag::Heading)` nên dịch bình thường.
  2. **`mdbook-trpl-listing` (`packages/mdbook-trpl/src/listing/mod.rs`)**: Giữ nguyên thẻ `<Listing number="..." file-name="..." caption="...">` và `</Listing>`; giữ nguyên `number` và `file-name`; **chỉ dịch** thuộc tính `caption="..."`.
  3. **`mdbook-trpl-figure` & `mdbook-trpl-heading`**: Bảo toàn cấu trúc HTML và thuộc tính; chỉ dịch phần mô tả hiển thị.
- **Rationale (Lý do)**: Đọc mã nguồn `packages/mdbook-trpl/src/note/mod.rs:63` xác nhận điều kiện kiểm tra chính xác `if content.starts_with("Note: ")`. Giữ `> Note: ` đảm bảo không phát sinh lỗi build và giữ nguyên kết quả `cargo test` của `packages/mdbook-trpl`.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Dịch thẳng `> Note: ` sang `> Ghi chú: ` mà không sửa preprocessor**: Bị loại vì làm mất thẻ `<section class="note">` khi render HTML.

---

## R4 — Anchor Tiêu đề & Liên kết Tham chiếu (`link2print`)

- **Decision (Quyết định)**:
  1. Bất kỳ tiêu đề Markdown (`#`, `##`, `###`, `####`) nào được dịch sang tiếng Việt mà chưa có thẻ `<a id="..."></a>` ngay phía trên đều phải chèn `<a id="original-english-slug"></a>` ngay trên dòng tiêu đề đó (tương đồng với quy ước `<!-- Old headings. Do not remove or links may break. -->` sẵn có của repo).
  2. Giữ nguyên toàn bộ định nghĩa `[key]: url` ở cuối file mà không đổi tên `[key]`, đồng thời chuyển các shortcut reference link (`[translations]`) thành dạng tường minh (`[các bản dịch][translations]`). Giữ nguyên các chú thích `<!-- ignore -->` phía sau liên kết nội bộ.
- **Rationale (Lý do)**:
  - `mdBook` tự sinh fragment ID từ chữ trong tiêu đề; dịch tiêu đề sẽ làm đổi slug và gây gãy các liên kết trỏ từ chương khác (như `ch04-01-what-is-ownership.html#the-string-type`).
  - Công cụ `packages/tools/src/bin/link2print.rs` (chạy trong `ci/validate.sh`) phân giải `[name][key]` và `[key]` theo `[key]: url` và sẽ panic nếu trùng key. Chuyển sang `[nhãn tiếng Việt][key]` giúp văn phong tự nhiên mà `link2print` vẫn PASS 100%.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Dịch cả `[key]` lẫn `[key]: url`**: Dễ sai sót và gây lệch tham chiếu chéo.
  - **Dùng cú pháp `{#slug}`**: `<a id="..."></a>` đã là chuẩn đang dùng khắp `src/` (ví dụ `ch01-02-hello-world.md`), tương thích chắc chắn với cả `mdBook` và `link2print`.

---

## R5 — Chính sách Thuật ngữ 3 tầng & Bảng Thuật ngữ Khởi tạo

- **Decision (Quyết định)**: Áp dụng Chính sách Thuật ngữ 3 tầng quản lý tại `translation/glossary.json` (schema tại `contracts/glossary-schema.json`, bảng 50 thuật ngữ nền tảng tại `contracts/translation-contract.md`):
  - **Tier 1 (`keep_english`)**: Giữ nguyên tiếng Anh (từ khoá, standard type, công cụ CLI, khái niệm Rust/CS cốt lõi như `ownership`, `borrowing`, `lifetime`, `trait`, `struct`, `enum`, `slice`, `crate`, `module`, `closure`, `iterator`, `smart pointer`, `async`/`await`, `future`, `stream`, `macro`, `panic`, `stack`, `heap`, `pointer`, `reference`, `compiler`, `runtime`, `scope`, `generic`).
  - **Tier 2 (`gloss_first`)**: Thuật ngữ tiếng Việt chuẩn kèm chú thích `(*English*)` ở lần xuất hiện chính đầu tiên (*tính bất biến* (*immutability*), *tính khả biến nội tại* (*interior mutability*), *đồng thời* (*concurrency*), *bất đồng bộ* (*asynchronous*), *tính bất khả bác bỏ* (*refutability*), *biểu thức* (*expression*), *câu lệnh* (*statement*)).
  - **Tier 3 (`translate`)**: Tiếng Việt tự nhiên cho văn xuôi, tiêu đề, chú thích và ẩn dụ, dùng ngôi `bạn`/`chúng ta`, NFC Unicode và dấu thanh *kiểu mới*.
- **Rationale (Lý do)**: Tránh cả hai thái cực: dịch máy cứng nhắc (`đặc điểm` cho `trait`, `cam kết` cho `commit`) hoặc trôi thuật ngữ không nhất quán giữa 21 chương.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Việt hoá toàn bộ thuật ngữ CS**: Bị loại vì gây khó hiểu cho lập trình viên Việt Nam và tách rời khỏi thông báo lỗi của `rustc` cũng như tài liệu chuẩn.
  - **Để từng chương tự chọn thuật ngữ**: Bị loại vì không đảm bảo tính đồng nhất khi chạy song song nhiều wave.

---

## R6 — Thực thi Theo Wave & Song song hoá cho 112 File

- **Decision (Quyết định)**: Chia 112 file Markdown (~25.966 dòng) trong `src/` thành **8 Wave (Wave 0–Wave 7)**, mỗi wave có cổng kiểm chứng độc lập:
  - **Wave 0 (Hạ tầng & Pilot — 7 file)**: Khoá `translation/glossary.json` + `translation/manifest.json`; dịch thử `title-page.md`, `foreword.md`, `ch00-00-introduction.md`, `ch01-00-getting-started.md`, `ch01-01-installation.md`, `ch01-02-hello-world.md`, `ch01-03-hello-cargo.md` để tinh chỉnh quy trình.
  - **Wave 1 (Nền tảng Cốt lõi — Chương 2–4, 11 file)**: `ch02-00` đến `ch04-03` (Guessing Game, Common Concepts, Ownership).
  - **Wave 2 (Kiểu Phức hợp & Module — Chương 5–7, 14 file)**: `ch05-00` đến `ch07-05` (Structs, Enums, Packages/Crates/Modules).
  - **Wave 3 (Collections, Lỗi & Generics/Traits/Lifetimes — Chương 8–10, 12 file)**: `ch08-00` đến `ch10-03`.
  - **Wave 4 (Testing, Dự án I/O & Functional Features — Chương 11–13, 16 file)**: `ch11-00` đến `ch13-04`.
  - **Wave 5 (Cargo, Smart Pointers & Concurrency — Chương 14–16, 18 file)**: `ch14-00` đến `ch16-04`.
  - **Wave 6 (Async/Await, OOP & Patterns — Chương 17–19, 15 file)**: `ch17-00` đến `ch19-03`.
  - **Wave 7 (Tính năng Nâng cao, Web Server, Phụ lục, `SUMMARY.md`, `book.toml` — 19 file + cấu hình)**: `ch20-00` đến `ch21-03`, `appendix-00` đến `appendix-07`, `src/SUMMARY.md`, `book.toml`.
- **Rationale (Lý do)**: Nhóm 7–19 file/wave cho phép subagent xử lý song song các chương trong cùng wave với một glossary thống nhất, sau đó kiểm tra tự động bằng `validate_translation.py` + `ci/validate.sh` + `mdbook build`/`test`.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Dịch tuần tự từng file một trong một luồng**: Quá chậm và dễ tràn context.
  - **Chạy ồ ạt 112 file ngay từ đầu không qua pilot**: Dễ lệch văn phong/thuật ngữ trước khi kịp hiệu chỉnh qua Wave 0.

---

## R7 — Sơ đồ (`src/img/`) & Mã nguồn Ví dụ (`listings/`)

- **Decision (Quyết định)**:
  - Giữ nguyên toàn bộ mã nguồn Rust trong `listings/` bằng tiếng Anh.
  - Theo dõi các file ảnh trong `src/img/` (SVG & PNG, gồm `ferris/` và `trpl*.svg`/`*.png`) trong `translation/manifest.json` với trạng thái `asset_deferred`. Dịch phần `alt` text và `<figcaption>` ngay trong Waves 0–7; việc chỉnh chữ bên trong file ảnh SVG/PNG tách sang một wave tuỳ chọn hậu MVP.
- **Rationale (Lý do)**: `listings/` được biên dịch và test trực tiếp bởi `mdbook test` và `{{#rustdoc_include}}`; giữ nguyên đảm bảo không gãy doctest. Tách phần sửa nhãn đồ hoạ giúp văn bản sách không bị chậm tiến độ vì khâu xử lý ảnh.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Dịch comment bên trong `listings/`**: Tạm hoãn/loại khỏi Phase 1 vì `tools/update-rustc.sh` và các thẻ `{{#rustdoc_include ...:anchor}}` phụ thuộc cấu trúc dòng chính xác.

---

## R8 — Toolchain Build & Kiểm chứng Cục bộ

- **Decision (Quyết định)**: Ghi nhận cách cài `mdbook` v0.5.1 (khớp `MDBOOK_VERSION: 0.5.1` trong `.github/workflows/main.yml` và `rust-toolchain` `1.99`) qua bản binary dựng sẵn từ GitHub release hoặc `cargo install mdbook --locked --version 0.5.1` trong `quickstart.md`. Dùng `validate_translation.py`, `bash ci/validate.sh`, `cargo test`, `cargo run --bin lfp src`, `mdbook build` và `mdbook test --library-path packages/trpl/target/debug/deps` làm bộ cổng kiểm định; bỏ qua `ci/spellcheck.sh` (`aspell` tiếng Anh) đối với văn bản tiếng Việt.
- **Rationale (Lý do)**: Máy cục bộ ban đầu chưa cài `mdbook`, trong khi `cargo`, `rustc`, `python3` và `git` đã sẵn có; tải binary dựng sẵn tái lập chính xác môi trường CI.
- **Alternatives considered (Phương án khác đã cân nhắc)**:
  - **Chạy `ci/spellcheck.sh` trên bản tiếng Việt**: Bị loại vì `aspell` dùng `ci/dictionary.txt` tiếng Anh sẽ báo sai toàn bộ từ tiếng Việt.
