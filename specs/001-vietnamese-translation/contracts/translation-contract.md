# Hợp đồng Chuyển ngữ Chương & Bảng Thuật ngữ Khởi tạo (`001-vietnamese-translation`)

## 1. Hợp đồng Chuyển ngữ Từng chương

### Đầu vào (Inputs)
1. **Bản gốc Markdown tiếng Anh**: `git show main:src/<chapter>.md` (baseline chỉ đọc).
2. **Glossary đã khoá**: `translation/glossary.json` (tuân thủ `contracts/glossary-schema.json`).
3. **Skill áp dụng**: `tech-doc-translate-vi` + `vietnamese-tech-writing`.

### Đầu ra (Output)
- File được dịch trực tiếp tại `src/<chapter>.md` trên nhánh `001-vietnamese-translation`.
- Bản ghi chương được cập nhật trong `translation/manifest.json` (`status: "validated"` sau khi vượt qua các cổng kiểm tra).

### Checklist Bất biến Bắt buộc
- [ ] **NFC Unicode**: Toàn bộ file khớp `unicodedata.normalize("NFC", text)`.
- [ ] **Dấu thanh**: Nhất quán theo *kiểu mới* (`hoà`, `thuỷ`, `toàn`).
- [ ] **Code Fences**: Khớp chính xác số lượng, info string (`rust`, `rust,ignore`, `rust,should_panic`, `console`, v.v.) và nội dung nguyên văn.
- [ ] **Chỉ thị (Directives)**: Giữ nguyên vẹn đường dẫn và anchor trong `{{#rustdoc_include ...}}` / `{{#include ...}}`.
- [ ] **Thẻ `<Listing>`**: Thuộc tính `number` và `file-name` không đổi; chỉ dịch `caption`.
- [ ] **Callout `> Note: `**: Giữ nguyên tiền tố `> Note: ` (chỉ dịch phần văn bản sau `Note: `).
- [ ] **Anchor Tiêu đề**: Mọi tiêu đề đã dịch chưa có `<a id="..."></a>` phải được chèn `<a id="original-english-slug"></a>` ngay phía trên.
- [ ] **Reference Links**: Giữ nguyên các định nghĩa `[key]: url`; đổi shortcut link `[key]` thành `[nhãn tiếng Việt][key]`; giữ nguyên `<!-- ignore -->`.
- [ ] **Cổng Kiểm định**: `validate_translation.py` thoát `0` VÀ `cargo run --quiet --bin link2print < src/<chapter>.md > /dev/null` thoát `0`.

---

## 2. Bảng Thuật ngữ Cốt lõi Rust & CS Khởi tạo (50 Thuật ngữ)

Bảng khởi tạo này dùng để tạo `translation/glossary.json` trước khi Wave 0 bắt đầu.

| # | Thuật ngữ Tiếng Anh (`en`) | Tầng (`tier`) | Cách dùng Ưu tiên (`vi_preferred`) | Định dạng Lần đầu (`first_occurrence_format`) | Calque Bị cấm (`forbidden_calques`) | Lĩnh vực (`domain`) |
|---|---|---|---|---|---|---|
| 1 | `ownership` | `keep_english` | `ownership` | `ownership` (có thể giải thích "quyền sở hữu" ở câu định nghĩa đầu tiên) | `quyền làm chủ` | `rust_core` |
| 2 | `borrowing` | `keep_english` | `borrowing` | `borrowing` (mượn tham chiếu) | `sự vay mượn` | `rust_core` |
| 3 | `lifetime` | `keep_english` | `lifetime` | `lifetime` | `vòng đời`, `tuổi thọ` | `rust_core` |
| 4 | `reference` | `keep_english` | `reference` | `reference` (hoặc *tham chiếu* khi đi kèm `(*reference*)`, giữ `reference` nhất quán) | `sự liên hệ` | `rust_core` |
| 5 | `mutable` | `gloss_first` | `mutable` | `mutable` (*có thể thay đổi giá trị*) | `biến đổi được` | `rust_core` |
| 6 | `immutable` | `gloss_first` | `immutable` | `immutable` (*bất biến*) | `không biến hoá` | `rust_core` |
| 7 | `interior mutability` | `gloss_first` | `interior mutability` | *tính khả biến nội tại* (*interior mutability*) | `sự thay đổi bên trong` | `rust_core` |
| 8 | `slice` | `keep_english` | `slice` | `slice` | `lát cắt`, `chỉ lát`, `miếng` | `rust_core` |
| 9 | `struct` | `keep_english` | `struct` | `struct` | `cấu trúc dữ liệu` (khi chỉ từ khoá `struct`) | `rust_core` |
| 10 | `enum` | `keep_english` | `enum` | `enum` | `liệt kê` (khi chỉ từ khoá `enum`) | `rust_core` |
| 11 | `variant` | `keep_english` | `variant` | `variant` | `biến thể` (trừ khi đã gloss rõ; ưu tiên `variant`) | `rust_core` |
| 12 | `pattern` | `keep_english` | `pattern` | `pattern` | `mẫu hình` | `rust_core` |
| 13 | `pattern matching` | `keep_english` | `pattern matching` | `pattern matching` (*so khớp mẫu*) | `đối chiếu mẫu` | `rust_core` |
| 14 | `refutable` | `gloss_first` | `refutable` | `refutable` (*có thể không khớp / có thể bác bỏ*) | `có thể phản bác` | `rust_core` |
| 15 | `irrefutable` | `gloss_first` | `irrefutable` | `irrefutable` (*luôn khớp / bất khả bác bỏ*) | `không thể cãi` | `rust_core` |
| 16 | `crate` | `keep_english` | `crate` | `crate` | `thùng`, `sọt`, `gói thùng` | `tooling` |
| 17 | `package` | `keep_english` | `package` | `package` | `kiện hàng` | `tooling` |
| 18 | `module` | `keep_english` | `module` | `module` | `mô-đun` (dùng `module` nhất quán) | `tooling` |
| 19 | `trait` | `keep_english` | `trait` | `trait` | `đặc điểm`, `tính trạng`, `nét` | `rust_core` |
| 20 | `trait bound` | `keep_english` | `trait bound` | `trait bound` | `giới hạn đặc điểm` | `rust_core` |
| 21 | `trait object` | `keep_english` | `trait object` | `trait object` | `đối tượng đặc điểm` | `rust_core` |
| 22 | `generic` | `keep_english` | `generic` | `generic` | `chung chung`, `tổng quát hoá` (khi chỉ generic type) | `rust_core` |
| 23 | `closure` | `keep_english` | `closure` | `closure` | `bao đóng`, `hàm đóng` | `rust_core` |
| 24 | `iterator` | `keep_english` | `iterator` | `iterator` | `trình lặp`, `bộ lặp` | `rust_core` |
| 25 | `smart pointer` | `keep_english` | `smart pointer` | `smart pointer` (*con trỏ thông minh*) | `con trỏ khôn` | `memory` |
| 26 | `pointer` | `keep_english` | `pointer` | `pointer` (*con trỏ*) | — | `memory` |
| 27 | `raw pointer` | `keep_english` | `raw pointer` | `raw pointer` | `con trỏ thô` | `memory` |
| 28 | `reference counting` | `gloss_first` | `reference counting` | *đếm tham chiếu* (*reference counting*) | — | `memory` |
| 29 | `stack` | `keep_english` | `stack` | `stack` (*ngăn xếp*) | `đống xếp` | `memory` |
| 30 | `heap` | `keep_english` | `heap` | `heap` | `đống` (dễ nhầm nghĩa thông thường) | `memory` |
| 31 | `scope` | `keep_english` | `scope` | `scope` (*phạm vi*) | `tầm ngắm` | `rust_core` |
| 32 | `shadowing` | `keep_english` | `shadowing` | `shadowing` (*che biến cùng tên*) | `đổ bóng` | `rust_core` |
| 33 | `panic` | `keep_english` | `panic` | `panic` | `hoảng loạn` | `rust_core` |
| 34 | `macro` | `keep_english` | `macro` | `macro` | `vĩ mô` | `rust_core` |
| 35 | `thread` | `keep_english` | `thread` | `thread` (*luồng*) | `sợi chỉ` | `concurrency` |
| 36 | `concurrency` | `gloss_first` | `concurrency` | *tính đồng thời* (*concurrency*) | — | `concurrency` |
| 37 | `parallelism` | `gloss_first` | `parallelism` | *tính song song* (*parallelism*) | — | `concurrency` |
| 38 | `channel` | `keep_english` | `channel` | `channel` (*kênh truyền thông điệp*) | — | `concurrency` |
| 39 | `mutex` | `keep_english` | `mutex` | `mutex` | — | `concurrency` |
| 40 | `deadlock` | `keep_english` | `deadlock` | `deadlock` | `khoá chết` | `concurrency` |
| 41 | `async` / `await` | `keep_english` | `async` / `await` | `async` / `await` (*bất đồng bộ*) | — | `async` |
| 42 | `future` | `keep_english` | `future` | `future` | `tương lai` | `async` |
| 43 | `stream` | `keep_english` | `stream` | `stream` | `dòng suối` | `async` |
| 44 | `unsafe` | `keep_english` | `unsafe` | `unsafe` | `không an toàn` (khi nói tới block/keyword `unsafe`) | `rust_core` |
| 45 | `compiler` | `keep_english` | `compiler` | `compiler` (*trình biên dịch*) | — | `tooling` |
| 46 | `workspace` | `keep_english` | `workspace` | `workspace` | `không gian làm việc` | `tooling` |
| 47 | `commit` | `keep_english` | `commit` | `commit` | `cam kết` | `tooling` |
| 48 | `merge` | `keep_english` | `merge` | `merge` | `hợp nhất nhánh` | `tooling` |
| 49 | `bug` | `keep_english` | `bug` | `bug` | `con bọ` | `cs_general` |
| 50 | `expression` / `statement` | `gloss_first` | `expression` / `statement` | *biểu thức* (*expression*) / *câu lệnh* (*statement*) | — | `cs_general` |
