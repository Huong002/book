# Hướng dẫn Kiểm định Nhanh (Quickstart): Chuyển ngữ Tiếng Việt (`001-vietnamese-translation`)

Sử dụng hướng dẫn này để kiểm định toàn diện từng chương đã dịch, từng wave hoặc bản build toàn bộ sách.

## 1. Điều kiện Tiên quyết (Prerequisites)

Đảm bảo các công cụ sau đã sẵn sàng trên máy:
- `python3` (3.10+, chỉ dùng stdlib — chạy `validate_translation.py`)
- `cargo` & `rustc` (`1.99` theo `rust-toolchain`)
- `git` (giữ nhánh `main` làm baseline tiếng Anh gốc)
- `mdbook` **v0.5.1** (dùng cho build HTML & chạy doctest; khớp với `.github/workflows/main.yml`)

### Cài đặt `mdbook` v0.5.1 (nếu chưa có)

Cách nhanh nhất (tải binary dựng sẵn giống CI):
```bash
mkdir -p ~/.local/bin
curl -sSL https://github.com/rust-lang/mdBook/releases/download/v0.5.1/mdbook-v0.5.1-x86_64-unknown-linux-gnu.tar.gz \
  | tar -xz --directory ~/.local/bin
mdbook --version
```
Kết quả mong đợi: `mdbook v0.5.1`.

---

## 2. Kiểm định Cấu trúc & Thuật ngữ Trên Từng Chương

Mỗi khi dịch xong một chương (ví dụ `src/ch04-01-what-is-ownership.md`) trên nhánh `001-vietnamese-translation`, đối chiếu với baseline tiếng Anh trên `main`:

```bash
git show main:src/ch04-01-what-is-ownership.md > /tmp/en_baseline.md
python3 /home/tranhuong/.agents/skills/tech-doc-translate-vi/scripts/validate_translation.py \
  /tmp/en_baseline.md \
  src/ch04-01-what-is-ownership.md \
  --glossary translation/glossary.json
rm -f /tmp/en_baseline.md
```

**Kết quả mong đợi**:
- Exit code `0` và thông báo: `OK: src/ch04-01-what-is-ownership.md passed all translation invariants.`

Kiểm tra thêm `link2print` trên file đó:
```bash
cargo run --quiet --bin link2print < src/ch04-01-what-is-ownership.md > /dev/null
```
**Kết quả mong đợi**: Exit code `0`, không panic.

---

## 3. Kiểm chứng Theo Wave & Toàn bộ Sách

Sau khi hoàn thành một wave (hoặc toàn bộ 112 file):

1. **Kiểm tra toàn bộ reference link trong `src/*.md`**:
   ```bash
   bash ci/validate.sh
   ```
   Mong đợi: In `Checking references in src/...` cho đủ 112 file, exit code `0`.

2. **Chạy unit test của các Rust package (`tools` và `mdbook-trpl`)**:
   ```bash
   cargo test
   (cd packages/mdbook-trpl && cargo test)
   ```
   Mong đợi: Toàn bộ unit/integration test đều PASS.

3. **Build sách HTML và kiểm tra local file path**:
   ```bash
   mdbook build
   cargo run --bin lfp src
   ```
   Mong đợi: Sinh ra `book/index.html` với exit code `0`; `lfp` không báo đường dẫn nội bộ nào bị lỗi/thiếu.

4. **Chạy toàn bộ Rust doctest trong sách**:
   ```bash
   (cd packages/trpl && cargo build)
   mdbook test --library-path packages/trpl/target/debug/deps
   ```
   Mong đợi: Exit code `0`, toàn bộ listing/doctest Rust đều PASS.

5. **Kiểm tra trực quan bản HTML tiếng Việt**:
   Mở `book/index.html` trên trình duyệt và kiểm tra nhanh:
   - Mục lục sidebar từ `src/SUMMARY.md`
   - Định dạng `<section class="note">` cho các hộp `> Note: `
   - Định dạng `<figure class="listing">`, caption và tô sáng cú pháp code
   - Các anchor link chéo chương (`#the-string-type`, v.v.)
   - Dấu tiếng Việt NFC hiển thị sắc nét, không lỗi font.

---

## 4. Kiểm tra Schema cho Metadata trong `translation/`

Kiểm tra cú pháp JSON của `translation/glossary.json` và `translation/manifest.json` (và đối chiếu với `contracts/*.schema.json` nếu có cài `jsonschema`):

```bash
python3 -m json.tool translation/glossary.json > /dev/null
python3 -m json.tool translation/manifest.json > /dev/null
```

Xem chi tiết đặc tả các trường và state machine của từng chương tại [contracts/translation-contract.md](contracts/translation-contract.md) và [data-model.md](data-model.md).
