# Mô hình Dữ liệu: Quy trình Chuyển ngữ Tiếng Việt (`001-vietnamese-translation`)

## Tổng quan

Hệ thống chuyển ngữ vận hành dựa trên các file metadata có cấu trúc (`translation/glossary.json` và `translation/manifest.json`) lưu trong repository để điều phối quá trình dịch song song theo từng wave cho toàn bộ 112 file Markdown trong `src/` và theo dõi các file ảnh tạm hoãn trong `src/img/`.

---

## Các Thực thể (Entities)

### 1. `Glossary` & `GlossaryTerm` (`translation/glossary.json`)

Nguồn sự thật duy nhất (single source of truth) cho thuật ngữ EN → VI xuyên suốt các chương và subagent.

| Trường (`Glossary`) | Kiểu | Bắt buộc | Ràng buộc / Mô tả |
|---|---|---|---|
| `version` | `string` | Có | Chuỗi SemVer (ví dụ: `"1.0.0"`) |
| `source_language` | `string` | Có | Cố định `"en"` |
| `target_language` | `string` | Có | Cố định `"vi-VN"` |
| `tone_mark_style` | `string` | Có | Enum: `"kieu_moi"` (mặc định: `hoà`, `thuỷ`) \| `"kieu_cu"` |
| `register` | `string` | Có | Enum: `"tutorial_ban_chung_ta"` (mặc định cho sách) \| `"impersonal"` |
| `terms` | `GlossaryTerm[]` | Có | Mảng không rỗng chứa các quy tắc thuật ngữ |

| Trường (`GlossaryTerm`) | Kiểu | Bắt buộc | Ràng buộc / Mô tả |
|---|---|---|---|
| `en` | `string` | Có | Thuật ngữ tiếng Anh chuẩn (duy nhất) |
| `tier` | `string` | Có | Enum: `"keep_english"` \| `"gloss_first"` \| `"translate"` |
| `vi_preferred` | `string` | Có | Cách thể hiện ưu tiên trong văn xuôi tiếng Việt (bằng `en` nếu là `keep_english`) |
| `first_occurrence_format` | `string` | Không | Mẫu hiển thị ở lần giới thiệu chính đầu tiên (ví dụ: `"tính bất biến (*immutability*)"`) |
| `forbidden_calques` | `string[]` | Không | Các lỗi dịch máy bị cấm, được kiểm tra bởi `validate_translation.py` |
| `domain` | `string` | Có | Ví dụ: `"rust_core"`, `"memory"`, `"concurrency"`, `"async"`, `"tooling"`, `"cs_general"` |
| `notes` | `string` | Không | Hướng dẫn phân biệt ngữ cảnh cho người dịch |

---

### 2. `TranslationManifest` & `ChapterTranslationUnit` (`translation/manifest.json`)

File theo dõi tiến độ tổng bao phủ toàn bộ 112 file `src/*.md`, `book.toml` và các file ảnh trong `src/img/`.

| Trường (`TranslationManifest`) | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|
| `version` | `string` | Có | Chuỗi SemVer (`"1.0.0"`) |
| `source_branch` | `string` | Có | Git ref bản gốc tiếng Anh (mặc định `"main"`) |
| `target_branch` | `string` | Có | Nhánh chuyển ngữ (`"001-vietnamese-translation"`) |
| `chapters` | `ChapterTranslationUnit[]` | Có | Toàn bộ 112 đơn vị `src/*.md` |
| `assets` | `AssetLocalizationItem[]` | Có | Toàn bộ file ảnh SVG/PNG trong `src/img/**` |

| Trường (`ChapterTranslationUnit`) | Kiểu | Bắt buộc | Ràng buộc / Mô tả |
|---|---|---|---|
| `path` | `string` | Có | Đường dẫn tương đối khớp `^src/.*\.md$` (duy nhất) |
| `wave` | `integer` | Có | Thứ tự wave `0..7` |
| `line_count` | `integer` | Có | Số dòng của bản gốc (`>= 1`) |
| `source_sha256` | `string` | Có | Mã băm SHA-256 64 ký tự hex của `git show main:<path>` |
| `status` | `string` | Có | Enum: `"pending"` \| `"in_progress"` \| `"translated"` \| `"validated"` \| `"reviewed"` |
| `translator_agent` | `string \| null` | Không | Định danh worker/subagent hoặc người dịch |
| `validated_at` | `string \| null` | Không | Timestamp ISO-8601 UTC của lần kiểm định PASS gần nhất |
| `validator_passed` | `boolean` | Có | Kết quả chạy `validate_translation.py` |
| `link2print_passed` | `boolean` | Có | Kết quả chạy `link2print < <path>` |
| `notes` | `string` | Không | Ghi chú review hoặc lưu ý edge case |

---

### 3. `ValidationReport` (Đầu ra Cổng Kiểm định Runtime)

Được sinh ra trên từng chương bởi `validate_translation.py` và trên từng wave bởi `ci/validate.sh` + `mdbook`:

| Trường | Kiểu | Mô tả |
|---|---|---|
| `file_path` | `string` | File Markdown đã dịch được kiểm tra |
| `nfc_valid` | `boolean` | Kiểm tra Unicode NFC dựng sẵn |
| `fence_match` | `boolean` | Khớp chính xác số lượng fenced code block, info string và nội dung |
| `directives_match` | `boolean` | Khớp chính xác chuỗi chỉ thị `{{#rustdoc_include ...}}` / `{{#include ...}}` |
| `listings_match` | `boolean` | Thẻ `<Listing>` cân bằng với `number` và `file-name` giống hệt gốc |
| `anchors_preserved` | `boolean` | Toàn bộ `<a id="...">` / `<span id="...">` của bản gốc đều hiện diện |
| `images_and_ignores_match` | `boolean` | Đường dẫn ảnh và số lượng `<!-- ignore -->` giữ nguyên |
| `refs_valid` | `boolean` | Toàn bộ định nghĩa `[key]: url` và liên kết tham chiếu hợp lệ |
| `notes_count_match` | `boolean` | Số lượng callout `> Note: ` khớp với bản gốc |
| `calques_found` | `string[]` | Danh sách calque bị cấm phát hiện ngoài code span |
| `passed` | `boolean` | `true` khi và chỉ khi mọi kiểm tra đều PASS với 0 lỗi |

---

### 4. `AssetLocalizationItem`

Theo dõi các sơ đồ dạng SVG và PNG trong `src/img/`:

| Trường | Kiểu | Bắt buộc | Ràng buộc / Mô tả |
|---|---|---|---|
| `path` | `string` | Có | Đường dẫn tương đối dưới `src/img/` |
| `kind` | `string` | Có | Enum: `"svg"` \| `"png"` |
| `referenced_in` | `string[]` | Có | Danh sách file chương có tham chiếu ảnh này |
| `alt_text_localized` | `boolean` | Có | `true` sau khi `alt` / `<figcaption>` trong Markdown đã được dịch |
| `image_labels_status` | `string` | Có | Enum: `"asset_deferred"` \| `"in_progress"` \| `"localized"` \| `"no_text"` |

---

## Quan hệ & Chuyển đổi Trạng thái

```text
Glossary (1) ──< GlossaryTerm (N)
TranslationManifest (1) ──< ChapterTranslationUnit (112)
TranslationManifest (1) ──< AssetLocalizationItem (N)
ChapterTranslationUnit (1) ──> ValidationReport (lần chạy gần nhất)
```

### State Machine của `ChapterTranslationUnit.status`

```text
pending ──(giao cho wave/worker)──> in_progress
in_progress ──(ghi file đã dịch)──> translated
translated ──(validate_translation.py + link2print == PASS)──> validated
validated ──(review văn phong/thuật ngữ + mdbook build/test toàn wave)──> reviewed
translated / validated ──(cần chỉnh sửa lại)──> in_progress
```

**Điều kiện Chuyển trạng thái (Transition Guard)**: Một chương KHÔNG ĐƯỢC chuyển sang `validated` nếu thiếu `validator_passed == true` VÀ `link2print_passed == true`. Một wave KHÔNG ĐƯỢC đánh dấu hoàn tất cho tới khi mọi chương trong wave đạt `validated` (hoặc `reviewed`) và `mdbook build` thành công.
