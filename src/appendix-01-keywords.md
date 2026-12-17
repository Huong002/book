<a id="appendix-a-keywords"></a>

## Phụ lục A: Các từ khoá

Các danh sách dưới đây chứa những từ khoá được ngôn ngữ Rust dành riêng để sử
dụng ở hiện tại hoặc sau này. Do đó, chúng không thể được dùng làm định danh
(ngoại trừ dưới dạng raw identifier, như chúng ta sẽ thảo luận trong phần
[“Raw Identifier”][raw-identifiers]<!-- ignore -->). _Định danh_ (_identifier_)
là tên của hàm, biến, tham số, trường của struct, module, crate, hằng số, macro,
giá trị static, thuộc tính (attribute), kiểu dữ liệu, trait, hoặc lifetime.

[raw-identifiers]: #raw-identifiers

<a id="keywords-currently-in-use"></a>

### Các từ khoá hiện đang được sử dụng

Dưới đây là danh sách các từ khoá hiện đang được sử dụng kèm theo mô tả chức
năng của từng từ khoá.

- **`as`**: Thực hiện ép kiểu nguyên thuỷ (primitive casting), phân giải nhập
  nhằng để chỉ rõ trait chứa một item, hoặc đổi tên item trong câu lệnh `use`.
- **`async`**: Trả về một `Future` thay vì chặn (block) thread hiện tại.
- **`await`**: Tạm dừng thực thi cho đến khi kết quả của một `Future` sẵn sàng.
- **`break`**: Thoát khỏi một vòng lặp ngay lập tức.
- **`const`**: Định nghĩa item hằng số hoặc raw pointer hằng.
- **`continue`**: Chuyển sang lần lặp tiếp theo của vòng lặp.
- **`crate`**: Trong một đường dẫn module, dùng để chỉ crate root.
- **`dyn`**: Điều phối động (dynamic dispatch) tới một trait object.
- **`else`**: Nhánh dự phòng cho các cấu trúc điều khiển luồng `if` và `if let`.
- **`enum`**: Định nghĩa một enum.
- **`extern`**: Liên kết tới một hàm hoặc biến bên ngoài.
- **`false`**: Giá trị literal boolean sai.
- **`fn`**: Định nghĩa một hàm hoặc kiểu con trỏ hàm (function pointer type).
- **`for`**: Lặp qua các phần tử từ một iterator, triển khai một trait, hoặc chỉ
  định một lifetime bậc cao.
- **`if`**: Rẽ nhánh dựa trên kết quả của một biểu thức điều kiện.
- **`impl`**: Triển khai chức năng nội tại (inherent) hoặc chức năng của trait.
- **`in`**: Một phần của cú pháp vòng lặp `for`.
- **`let`**: Ràng buộc một biến với giá trị.
- **`loop`**: Lặp vô điều kiện.
- **`match`**: So khớp một giá trị với các pattern.
- **`mod`**: Định nghĩa một module.
- **`move`**: Khiến một closure nhận ownership của toàn bộ các biến mà nó thu
  giữ (capture).
- **`mut`**: Biểu thị tính mutable trong reference, raw pointer, hoặc ràng buộc
  pattern.
- **`pub`**: Biểu thị phạm vi hiển thị công khai (`public`) ở các trường của
  struct, khối `impl`, hoặc module.
- **`ref`**: Ràng buộc theo reference.
- **`return`**: Trả về từ hàm.
- **`Self`**: Bí danh kiểu (type alias) cho chính kiểu mà ta đang định nghĩa hoặc
  triển khai.
- **`self`**: Chủ thể của method hoặc module hiện tại.
- **`static`**: Biến toàn cục hoặc lifetime kéo dài suốt toàn bộ thời gian chạy
  của chương trình.
- **`struct`**: Định nghĩa một struct.
- **`super`**: Module cha của module hiện tại.
- **`trait`**: Định nghĩa một trait.
- **`true`**: Giá trị literal boolean đúng.
- **`type`**: Định nghĩa một bí danh kiểu (type alias) hoặc kiểu liên kết
  (associated type).
- **`union`**: Định nghĩa một [union][union]<!-- ignore -->; chỉ là từ khoá khi
  được dùng trong khai báo union.
- **`unsafe`**: Biểu thị mã nguồn, hàm, trait, hoặc phần triển khai `unsafe`.
- **`use`**: Đưa các ký hiệu (symbol) vào scope.
- **`where`**: Biểu thị các mệnh đề ràng buộc kiểu.
- **`while`**: Lặp có điều kiện dựa trên kết quả của một biểu thức.

[union]: ../reference/items/unions.html

<a id="keywords-reserved-for-future-use"></a>

### Các từ khoá được dành riêng để sử dụng sau này

Các từ khoá sau đây hiện chưa có chức năng nào nhưng đã được Rust dành riêng để
có thể sử dụng về sau:

- `abstract`
- `become`
- `box`
- `do`
- `final`
- `gen`
- `macro`
- `override`
- `priv`
- `try`
- `typeof`
- `unsized`
- `virtual`
- `yield`

<a id="raw-identifiers"></a>

### Raw Identifier

_Raw identifier_ (*định danh thô*) là cú pháp cho phép bạn dùng các từ khoá ở
những nơi thông thường không được phép. Bạn sử dụng raw identifier bằng cách
thêm tiền tố `r#` vào trước một từ khoá.

Ví dụ, `match` là một từ khoá. Nếu bạn thử biên dịch hàm sau đây có dùng `match`
làm tên hàm:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
fn match(needle: &str, haystack: &str) -> bool {
    haystack.contains(needle)
}
```

bạn sẽ nhận được lỗi sau:

```text
error: expected identifier, found keyword `match`
 --> src/main.rs:4:4
  |
4 | fn match(needle: &str, haystack: &str) -> bool {
  |    ^^^^^ expected identifier, found keyword
```

Thông báo lỗi cho thấy bạn không thể dùng từ khoá `match` làm tên định danh cho
hàm. Để dùng `match` làm tên hàm, bạn cần sử dụng cú pháp raw identifier như
sau:

<span class="filename">Filename: src/main.rs</span>

```rust
fn r#match(needle: &str, haystack: &str) -> bool {
    haystack.contains(needle)
}

fn main() {
    assert!(r#match("foo", "foobar"));
}
```

Đoạn mã này sẽ biên dịch mà không gặp bất kỳ lỗi nào. Lưu ý tiền tố `r#` ở tên
hàm trong phần định nghĩa cũng như tại nơi hàm được gọi trong `main`.

Raw identifier cho phép bạn sử dụng bất kỳ từ nào bạn muốn làm định danh, ngay
cả khi từ đó tình cờ là một từ khoá dành riêng. Điều này mang lại cho chúng ta
nhiều tự do hơn khi đặt tên định danh, đồng thời giúp chúng ta tích hợp với các
chương trình viết bằng ngôn ngữ mà những từ đó không phải từ khoá. Ngoài ra, raw
identifier còn cho phép bạn sử dụng các thư viện được viết theo một Rust edition
khác với edition mà crate của bạn đang dùng. Chẳng hạn, `try` không phải là từ
khoá trong edition 2015 nhưng lại là từ khoá trong các edition 2018, 2021, và
2024. Nếu bạn phụ thuộc vào một thư viện được viết bằng edition 2015 và có một
hàm tên là `try`, bạn sẽ cần dùng cú pháp raw identifier, trong trường hợp này
là `r#try`, để gọi hàm đó từ mã nguồn ở các edition mới hơn của mình. Xem
[Phụ lục E][appendix-e]<!-- ignore --> để biết thêm thông tin về các edition.

[appendix-e]: appendix-05-editions.html
