# Đặc tả Tính năng: Chuyển ngữ Tiếng Việt cho *The Rust Programming Language* (Giữ nguyên Thuật ngữ Tiếng Anh)

**Feature Branch**: `001-vietnamese-translation`  
**Created**: 2026-12-16  
**Status**: Draft  
**Input**: Yêu cầu người dùng: "/speckit-plan can len de chuyen ngu tai lieu nay sang tieng viet nhung van giu thuat ngu tieng anh , tim xem tren mang co skill nao chuyen ngu tai lieu hoc thuat code nhu nay ko. neu co thi install ve ko thi tu dung cho ti"

## Kịch bản Người dùng & Kiểm thử *(bắt buộc)*

### User Story 1 - Độc giả Việt Nam học Rust với Thuật ngữ Chính xác & Ví dụ Chạy được (Ưu tiên: P1)

Lập trình viên hoặc sinh viên Việt Nam đọc sách *The Rust Programming Language* (Rust 2024 Edition) được render qua `mdBook`. Toàn bộ văn bản giải thích, tiêu đề chương, thanh điều hướng (`SUMMARY.md`) và `<Listing>` caption đều được viết bằng tiếng Việt rõ ràng, tự nhiên; trong khi các từ khoá Rust, standard type, lệnh CLI và khái niệm cốt lõi (`ownership`, `borrowing`, `lifetime`, `trait`, `slice`, `crate`, `closure`, `async`/`await`, v.v.) giữ nguyên tiếng Anh để người đọc hình thành vốn từ vựng Rust chuẩn xác và đọc hiểu ngay được thông báo lỗi của compiler cũng như tài liệu gốc.

**Lý do ưu tiên**: Mang lại các chương sách tiếng Việt dễ đọc, chính xác về mặt kỹ thuật với toàn bộ ví dụ code chạy/test bình thường là mục tiêu cốt lõi của việc chuyển ngữ cuốn sách.

**Kiểm thử độc lập**: Build sách bằng `mdbook build`, mở các trang `title-page.md`, `ch00`, `ch01` và `ch04-01` ở đầu ra HTML, kiểm tra `<Listing>` caption, hộp `> Note:`, liên kết chéo chương và chạy `mdbook test` cho toàn bộ listing Rust.

**Kịch bản nghiệm thu**:

1. **Cho trước** các file `src/*.md` đã dịch và `book.toml`, **Khi** người đọc build và xem sách HTML, **Thì** nhãn điều hướng (`SUMMARY.md`), tiêu đề, nội dung và `<Listing>` caption hiển thị bằng tiếng Việt NFC tự nhiên, còn toàn bộ code block Rust và inline code token vẫn giữ nguyên vẹn.
2. **Cho trước** một liên kết chéo chương như `[the String type][ch4]` hoặc `ch04-01-what-is-ownership.html#the-string-type`, **Khi** người đọc nhấn vào hoặc `linkcheck.sh` quét `book/`, **Thì** anchor đích `<a id="the-string-type"></a>` phân giải chính xác, không bị gãy link.
3. **Cho trước** một semantic callout `> Note: ` hoặc khối `<Listing number="..." file-name="..." caption="...">`, **Khi** `mdbook-trpl-note` và `mdbook-trpl-listing` xử lý chương, **Thì** HTML đầu ra giữ đúng cấu trúc style `<section class="note">` và `<figure class="listing">`.

---

### User Story 2 - Người bảo trì Chuyển ngữ 112 File Từng phần & Song song Không lệch Thuật ngữ (Ưu tiên: P2)

Người bảo trì (hoặc nhóm các subagent chạy song song) chuyển ngữ 112 file Markdown (~25.966 dòng) trong `src/` theo từng wave, sử dụng một `translation/glossary.json` đã khoá và theo dõi tiến độ trong `translation/manifest.json`. Mỗi file có thể được kiểm định độc lập với baseline tiếng Anh trên `main` (`git show main:src/<file>`) trước khi sang wave tiếp theo.

**Lý do ưu tiên**: Dịch ~26 nghìn dòng qua 21 chương và 7 phụ lục trong một lần dễ gây trôi thuật ngữ và mất ngữ cảnh; quản lý theo wave cùng glossary dùng chung đảm bảo tính nhất quán và khả năng chạy tiếp khi gián đoạn.

**Kiểm thử độc lập**: Chạy `validate_translation.py` cho bất kỳ chương nào đã dịch, đối chiếu với `git show main:src/<chapter>.md` kèm `--glossary translation/glossary.json` và xác nhận báo cáo PASS/FAIL nhất quán.

**Kịch bản nghiệm thu**:

1. **Cho trước** `translation/glossary.json` và `translation/manifest.json`, **Khi** một wave gồm các chương độc lập được giao cho các worker dịch song song, **Thì** mỗi worker dịch nhất quán theo thuật ngữ Tier 1/Tier 2 và cập nhật trạng thái trong manifest từ `pending` → `translated` → `validated`.
2. **Cho trước** một lỗi sửa nhầm (ví dụ: chỉnh sửa code block, thiếu `<!-- ignore -->`, mất `<a id="...">`, chữ Unicode NFD hoặc dùng calque bị cấm), **Khi** chạy `validate_translation.py`, **Thì** script trả về exit code khác 0 kèm thông báo chi tiết tới file/dòng.

---

### User Story 3 - CI Tự động & Kiểm chứng Build Đảm bảo Không Regression (Ưu tiên: P3)

Trước khi hoàn tất mỗi milestone hoặc wave, các bước kiểm tra tự động xác thực phân giải reference link bằng `link2print` (`bash ci/validate.sh`), kiểm tra local file path (`cargo run --bin lfp src`), `mdbook build`, unit test của `packages/tools` và `packages/mdbook-trpl`, cùng `mdbook test` trên toàn bộ ví dụ code Rust.

**Lý do ưu tiên**: Đảm bảo việc chuyển ngữ không bao giờ âm thầm làm hỏng quá trình biên dịch code, preprocessor hay điều hướng nội bộ.

**Kiểm thử độc lập**: Chạy `bash ci/validate.sh`, `cargo test`, `mdbook build` và `mdbook test --library-path packages/trpl/target/debug/deps` sau mỗi wave.

**Kịch bản nghiệm thu**:

1. **Cho trước** các chương đã dịch trong `src/`, **Khi** chạy `bash ci/validate.sh`, **Thì** `link2print` thoát với mã `0` cho toàn bộ 112 file trong `src/*.md`.
2. **Cho trước** thư mục `listings/` và các Rust code block không bị chỉnh sửa, **Khi** chạy `mdbook test --library-path packages/trpl/target/debug/deps`, **Thì** toàn bộ doctest của sách đều PASS giống hệt nhánh `main`.

---

### Trường hợp Biên (Edge Cases)

- **Shortcut reference link**: Bản gốc tiếng Anh dùng `[translations]` khớp với `[translations]: appendix-06-translation.html`. Nếu dịch `[translations]` thành `[bản dịch]` mà bỏ `[translations]` sẽ làm gãy liên kết. Bắt buộc đổi sang dạng tường minh `[bản dịch][translations]`.
- **Trùng lặp & gãy anchor tiêu đề**: Dịch `### The `String` Type` làm thay đổi slug tự động của mdBook. Cần chèn `<a id="the-string-type"></a>` ngay phía trên tiêu đề đã dịch.
- **Callout `> Note: ` và heading trong blockquote**: `mdbook-trpl-note` yêu cầu đúng tiền tố `"Note: "` cho note dạng đoạn văn, trong khi note dạng heading (`> ### The Stack and the Heap`) kích hoạt dựa trên `Start(Tag::Heading)`.
- **Code fence lồng nhau / 4 dấu backtick**: Các file chứa ```` ````markdown ```` hoặc `{{#rustdoc_include ...}}` phải giữ nguyên số lượng dấu backtick và đường dẫn include.
- **Unicode & nhất quán dấu thanh**: Ký tự NFD từ macOS/clipboard hoặc trộn lẫn kiểu dấu `hòa`/`hoà` phải bị từ chối hoặc chuẩn hoá về NFC + kiểu mới.
- **Sơ đồ SVG/PNG tạm hoãn (`asset_deferred`)**: 25+ file ảnh trong `src/img/` chứa nhãn tiếng Anh nhúng sẵn; việc chỉnh sửa text bên trong ảnh được ghi nhận riêng trong manifest ở trạng thái `asset_deferred` để không làm nghẽn Phase 1 (phần `alt` text và `<figcaption>` vẫn được dịch trong Phase 1).

## Yêu cầu *(bắt buộc)*

### Yêu cầu Chức năng (Functional Requirements)

- **FR-001**: Hệ thống PHẢI chuyển ngữ toàn bộ 112 file Markdown trong `src/` (gồm `title-page.md`, `foreword.md`, `ch00`–`ch21`, `appendix-00`–`07`, và `SUMMARY.md`) từ tiếng Anh sang tiếng Việt tự nhiên (`vi-VN`).
- **FR-002**: Bản dịch PHẢI tuân thủ Chính sách Thuật ngữ 3 tầng trong `translation/glossary.json` (Tier 1: giữ nguyên tiếng Anh; Tier 2: giải thích lần đầu + nhất quán; Tier 3: tiếng Việt tự nhiên).
- **FR-003**: Bản dịch PHẢI bảo toàn 100% fenced code block, info string, inline code span, chỉ thị `{{#rustdoc_include ...}}` và mã nguồn Rust trong `listings/`.
- **FR-004**: Bản dịch PHẢI giữ nguyên mọi thẻ `<Listing number="..." file-name="..." caption="...">`, giữ nguyên `number` và `file-name`, chỉ dịch `caption`.
- **FR-005**: Bản dịch PHẢI giữ nguyên mọi tiền tố blockquote `> Note: ` (trừ khi `mdbook-trpl-note` được mở rộng tường minh để hỗ trợ `Lưu ý: ` kèm unit test tương ứng).
- **FR-006**: Bản dịch PHẢI giữ nguyên mọi `<a id="...">`, `<span id="...">`, `<!-- Old headings... -->`, `<!-- ignore -->` hiện có, và chèn `<a id="original-english-slug"></a>` phía trên mọi tiêu đề đã dịch chưa có anchor tường minh.
- **FR-007**: Bản dịch PHẢI giữ nguyên toàn bộ định nghĩa `[key]: url` và chuyển các shortcut link `[key]` thành dạng tường minh `[nhãn tiếng Việt][key]`.
- **FR-008**: `book.toml` PHẢI đặt `language = "vi"` trong `[book]` và cung cấp tiêu đề tiếng Việt (hoặc song ngữ), đồng thời giữ nguyên `[output.html.redirect]`, `[preprocessor.*]` và `[rust] edition = "2024"`.
- **FR-009**: Mọi file đã dịch PHẢI được lưu ở dạng NFC Unicode và dùng cách bỏ dấu *kiểu mới* (`hoà`, `thuỷ`, `toàn`).
- **FR-010**: Mọi file đã dịch PHẢI vượt qua `validate_translation.py` đối chiếu với `git show main:src/<file>` và `bash ci/validate.sh` (`link2print`).
- **FR-011**: Dự án PHẢI theo dõi tiến độ từng file và từng wave trong `translation/manifest.json` để hỗ trợ tạm dừng, chạy tiếp và xử lý song song.
- **FR-012**: Các thư mục phiên bản cũ (`2018-edition/`, `first-edition/`, `second-edition/`, `nostarch/`) và code Rust trong `listings/` PHẢI được giữ nguyên vẹn.

### Thực thể Chính (Key Entities)

- **GlossaryTerm**: Định nghĩa quy tắc cho một thuật ngữ tiếng Anh gồm tầng (`keep_english`, `gloss_first`, `translate`), cách hiển thị tiếng Việt ưu tiên, định dạng giải thích lần đầu và các calque bị cấm.
- **ChapterTranslationUnit**: Đại diện cho một trong 112 file `src/*.md` với số thứ tự wave, mã băm SHA-256 bản gốc, vòng đời trạng thái và kết quả kiểm định.
- **TranslationManifest**: File theo dõi tổng (`translation/manifest.json`) quản lý toàn bộ các chapter unit và danh sách ảnh tạm hoãn.
- **ValidationReport**: Kết quả chạy `validate_translation.py` + `link2print` + `mdbook build`/`test` xác nhận tuân thủ cấu trúc và thuật ngữ.
- **AssetLocalizationItem**: Theo dõi các file ảnh trong `src/img/` (`ferris/` và sơ đồ `trpl*.svg`/`*.png`) cho việc dịch alt-text (Wave 0–7) và bản địa hoá nhãn ảnh (tuỳ chọn hậu MVP).

## Tiêu chí Thành công *(bắt buộc)*

### Chỉ số Đo lường (Measurable Outcomes)

- **SC-001**: 100% file `src/*.md` (112/112) đạt trạng thái `validated` trong `translation/manifest.json` với 0 lỗi từ `validate_translation.py`.
- **SC-002**: `bash ci/validate.sh` (`link2print`) đạt exit code `0` trên 112/112 file trong `src/*.md`.
- **SC-003**: `mdbook build` hoàn tất với exit code `0`, `cargo run --bin lfp src` PASS và `mdbook test --library-path packages/trpl/target/debug/deps` PASS 100% doctest.
- **SC-004**: Không có calque dịch máy bị cấm nào trong `translation/glossary.json` xuất hiện ở phần văn xuôi ngoài code block, và 100% file dùng NFC Unicode.

## Giả định (Assumptions)

- Nhánh `main` tiếp tục là nguồn gốc tiếng Anh sạch trong suốt quá trình dịch, giúp so sánh diff và cấu trúc chính xác qua `git show main:src/<file>`.
- `mdbook` v0.5.1 (khớp với `.github/workflows/main.yml`) được cài đặt cục bộ hoặc chạy trên CI để kiểm tra HTML build và doctest.
- `ci/spellcheck.sh` (dùng từ điển tiếng Anh `aspell`) chỉ phục vụ văn bản tiếng Anh và không áp dụng cho tiếng Việt; `validate_translation.py` + `ci/validate.sh` + `lfp` + `mdbook test` là bộ cổng kiểm định thay thế cho ấn bản tiếng Việt.
- Việc vẽ lại/sửa chữ bên trong file ảnh `src/img/*.svg` và `*.png` được tách khỏi Phase 1 MVP (chỉ dịch `alt` text và `<figcaption>` trong Phase 1).
