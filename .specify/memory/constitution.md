# Hiến chương Dự án: *The Rust Programming Language* (Ấn bản Tiếng Việt)

## Nguyên tắc Cốt lõi

### I. Trung thực về Kỹ thuật & Khái niệm (KHÔNG THƯƠNG LƯỢNG)
Mỗi đoạn văn, tiêu đề, bảng biểu và chú thích được chuyển ngữ PHẢI bảo toàn 100% ý nghĩa kỹ thuật, ngữ nghĩa của Rust 2024 Edition, các giải thích về hành vi của compiler và mục đích sư phạm từ bản gốc tiếng Anh. Không bao giờ đơn giản hoá, lược bỏ hay làm sai lệch các edge case kỹ thuật, mô tả lỗi hoặc đảm bảo an toàn bộ nhớ.

### II. Bảo toàn Thuật ngữ Tiếng Anh
Toàn bộ thuật ngữ kỹ thuật PHẢI tuân thủ Chính sách Thuật ngữ 3 tầng trong `tech-doc-translate-vi` và chuẩn viết tài liệu kỹ thuật tiếng Việt trong `vietnamese-tech-writing`:
- **Tier 1 (Giữ nguyên tiếng Anh)**: Từ khoá Rust, kiểu dữ liệu/trait trong standard library, công cụ CLI và các khái niệm Rust/hệ thống cốt lõi vốn được kỹ sư Việt Nam dùng trực tiếp bằng tiếng Anh (`ownership`, `borrowing`, `lifetime`, `trait`, `struct`, `enum`, `slice`, `crate`, `module`, `closure`, `iterator`, `smart pointer`, `thread`, `async`/`await`, `future`, `stream`, `macro`, `stack`, `heap`, `pointer`, `reference`, `compiler`, `runtime`, `panic`, `scope`, `generic`, `method`).
- **Tier 2 (Giải thích ở lần xuất hiện đầu tiên, sau đó giữ nhất quán)**: Các thuật ngữ chuyên ngành có từ tương đương tiếng Việt chuẩn mực được kèm chú thích tiếng Anh ở lần giới thiệu chính đầu tiên (`khái niệm tiếng Việt (*English term*)`) và dùng nhất quán xuyên suốt 21 chương và 7 phụ lục thông qua một nguồn sự thật duy nhất tại `translation/glossary.json`.
- **Tier 3 (Tiếng Việt tự nhiên)**: Văn xuôi giải thích, ví dụ ẩn dụ, tiêu đề, chú thích và hướng dẫn người đọc. Nghiêm cấm các lỗi dịch máy theo nghĩa đen (calque như `cam kết` cho `commit`, `đặc điểm` cho `trait`, `chỉ lát` cho `slice`, `con bọ` cho `bug`, v.v.).

### III. Toàn vẹn Cấu trúc Code & Markup (KHÔNG THƯƠNG LƯỢNG)
Toàn bộ fenced code block (` ``` ` / ` ```` `), info string (`rust,ignore`, `rust,should_panic`, `console`, v.v.), inline code span (`` `...` ``), file mã nguồn Rust trong `listings/`, chỉ thị `{{#rustdoc_include ...}}`, thuộc tính `number="..."` và `file-name="..."` của `<Listing>`, tiền tố semantic callout `> Note: ` (trừ khi hỗ trợ trong preprocessor được bật tường minh), HTML anchor (`<a id="...">`, `<span id="...">`), chú thích `<!-- ignore -->` và các URL nội bộ/bên ngoài PHẢI được giữ nguyên vẹn về cấu trúc. Mọi tiêu đề đã dịch PHẢI bảo toàn anchor slug tiếng Anh gốc để các liên kết chéo chương không bị lỗi 404.

### IV. Văn phong Kỹ thuật Tiếng Việt Tự nhiên
Bản dịch phải tự nhiên, rõ ràng, chuẩn xác về mặt kỹ thuật (`vi-VN`), lưu ở dạng **Unicode NFC** dựng sẵn, dùng nhất quán cách đặt dấu thanh **kiểu mới** (`hoà`, `thuỷ`, `toàn`), và duy trì đúng ngôi xưng hướng dẫn (`bạn`/`chúng ta`) phù hợp cho sách giáo trình lập trình.

### V. Cổng Kiểm định Tự động
Không có chương nào được đánh dấu hoàn thành (`validated` / `reviewed`) nếu chưa vượt qua các cổng sau:
1. Kiểm tra cấu trúc & calque bằng `validate_translation.py` đối chiếu với baseline tiếng Anh trên `main` (`git show main:src/<file>`).
2. Kiểm tra reference link bằng `bash ci/validate.sh` (`link2print`).
3. Build toàn bộ sách và kiểm tra đường dẫn cục bộ (`mdbook build`, `cargo run --bin lfp src`).
4. Chạy toàn bộ Rust doctest (`mdbook test --library-path packages/trpl/target/debug/deps`).

## Giới hạn Phạm vi & Ranh giới

- **Các file trong phạm vi**: `src/*.md` (112 file Markdown, bao gồm `SUMMARY.md`), `book.toml` (tiêu đề tiếng Việt và `language = "vi"`), `translation/glossary.json`, `translation/manifest.json`, và (chỉ khi chủ động chọn hỗ trợ callout tiếng Việt) một bổ sung tối giản kèm unit test trong `packages/mdbook-trpl/src/note/mod.rs`.
- **Các file ngoài phạm vi / bất biến**: `2018-edition/`, `first-edition/`, `second-edition/`, `nostarch/`, các file Rust trong `listings/`, `packages/tools/`, và script trong `ci/` (trừ khi bổ sung helper kiểm tra không gây xung đột cho bản tiếng Việt).

## Quy trình Chất lượng & Các Wave

Quá trình chuyển ngữ được thực hiện theo từng wave, bắt đầu từ các chương nền tảng (`title-page`, `foreword`, pilot `ch00`–`ch01`) đến các chương về ownership, kiểu dữ liệu, generics, concurrency, async và tính năng nâng cao (`ch02`–`ch21` + các phụ lục). Các subagent dịch song song PHẢI dùng chung `translation/glossary.json` đã khoá và cập nhật `translation/manifest.json` sau khi vượt qua kiểm định tự động trên từng file.

## Quản trị Thay đổi

Hiến chương này có hiệu lực cao hơn mọi lựa chọn chuyển ngữ tuỳ hứng. Bất kỳ ngoại lệ nào đối với thuật ngữ Tier 1/Tier 2 hoặc quy tắc cấu trúc đều PHẢI được ghi nhận vào `translation/glossary.json` và tài liệu hoá trong `research.md` hoặc `contracts/` trước khi áp dụng cho các chương khác.

**Version**: 1.0.0 | **Ratified**: 2026-12-16 | **Last Amended**: 2026-12-16
