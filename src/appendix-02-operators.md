<a id="appendix-b-operators-and-symbols"></a>

## Phụ lục B: Toán tử và Ký hiệu

Phụ lục này chứa bảng tổng hợp cú pháp của Rust, bao gồm các toán tử và những
ký hiệu khác xuất hiện độc lập hoặc trong ngữ cảnh của đường dẫn, generic,
trait bound, macro, attribute, chú thích, tuple, và dấu ngoặc.

<a id="operators"></a>

### Toán tử

Bảng B-1 liệt kê các toán tử trong Rust, ví dụ về cách toán tử xuất hiện trong
ngữ cảnh, giải thích ngắn gọn, và cho biết toán tử đó có thể nạp chồng được hay
không. Nếu một toán tử có thể nạp chồng, trait tương ứng dùng để nạp chồng toán
tử đó cũng được liệt kê.

<span class="caption">Bảng B-1: Toán tử</span>

| Toán tử                   | Ví dụ                                                   | Giải thích                                                                     | Có thể nạp chồng? |
| ------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------- |
| `!`                       | `ident!(...)`, `ident!{...}`, `ident![...]`             | Mở rộng macro                                                                  |                   |
| `!`                       | `!expr`                                                 | Phép phủ định bit hoặc logic                                                   | `Not`             |
| `!=`                      | `expr != expr`                                          | So sánh khác nhau                                                              | `PartialEq`       |
| `%`                       | `expr % expr`                                           | Phép chia lấy dư                                                               | `Rem`             |
| `%=`                      | `var %= expr`                                           | Chia lấy dư và gán                                                             | `RemAssign`       |
| `&`                       | `&expr`, `&mut expr`                                    | Borrow (mượn reference)                                                        |                   |
| `&`                       | `&type`, `&mut type`, `&'a type`, `&'a mut type`        | Kiểu pointer được borrow                                                       |                   |
| `&`                       | `expr & expr`                                           | Phép AND theo bit                                                              | `BitAnd`          |
| `&=`                      | `var &= expr`                                           | AND theo bit và gán                                                            | `BitAndAssign`    |
| `&&`                      | `expr && expr`                                          | Phép AND logic đoản mạch (short-circuit)                                       |                   |
| `*`                       | `expr * expr`                                           | Phép nhân số học                                                               | `Mul`             |
| `*=`                      | `var *= expr`                                           | Nhân số học và gán                                                             | `MulAssign`       |
| `*`                       | `*expr`                                                 | Giải tham chiếu (*dereference*)                                                | `Deref`           |
| `*`                       | `*const type`, `*mut type`                              | Raw pointer                                                                    |                   |
| `+`                       | `trait + trait`, `'a + trait`                           | Ràng buộc kiểu kết hợp                                                         |                   |
| `+`                       | `expr + expr`                                           | Phép cộng số học                                                               | `Add`             |
| `+=`                      | `var += expr`                                           | Cộng số học và gán                                                             | `AddAssign`       |
| `,`                       | `expr, expr`                                            | Dấu phân tách đối số và phần tử                                                |                   |
| `-`                       | `- expr`                                                | Đổi dấu số học                                                                 | `Neg`             |
| `-`                       | `expr - expr`                                           | Phép trừ số học                                                                | `Sub`             |
| `-=`                      | `var -= expr`                                           | Trừ số học và gán                                                              | `SubAssign`       |
| `->`                      | `fn(...) -> type`, <code>&vert;...&vert; -> type</code> | Kiểu trả về của hàm và closure                                                 |                   |
| `.`                       | `expr.ident`                                            | Truy cập trường                                                                |                   |
| `.`                       | `expr.ident(expr, ...)`                                 | Gọi method                                                                     |                   |
| `.`                       | `expr.0`, `expr.1`, and so on                           | Truy cập chỉ mục tuple                                                         |                   |
| `..`                      | `..`, `expr..`, `..expr`, `expr..expr`                  | Range literal không bao gồm cận phải                                           | `PartialOrd`      |
| `..=`                     | `..=expr`, `expr..=expr`                                | Range literal bao gồm cận phải                                                 | `PartialOrd`      |
| `..`                      | `..expr`                                                | Cú pháp cập nhật struct literal                                                |                   |
| `..`                      | `variant(x, ..)`, `struct_type { x, .. }`               | Ràng buộc pattern “và phần còn lại”                                            |                   |
| `...`                     | `expr...expr`                                           | (Đã lỗi thời, hãy dùng `..=` thay thế) Trong pattern: range pattern bao gồm cận |                   |
| `/`                       | `expr / expr`                                           | Phép chia số học                                                               | `Div`             |
| `/=`                      | `var /= expr`                                           | Chia số học và gán                                                             | `DivAssign`       |
| `:`                       | `pat: type`, `ident: type`                              | Ràng buộc kiểu                                                                 |                   |
| `:`                       | `ident: expr`                                           | Khởi tạo trường của struct                                                     |                   |
| `:`                       | `'a: loop {...}`                                        | Nhãn vòng lặp                                                                  |                   |
| `;`                       | `expr;`                                                 | Dấu kết thúc câu lệnh và item                                                  |                   |
| `;`                       | `[...; len]`                                            | Một phần của cú pháp mảng kích thước cố định                                   |                   |
| `<<`                      | `expr << expr`                                          | Dịch bit sang trái                                                             | `Shl`             |
| `<<=`                     | `var <<= expr`                                          | Dịch bit sang trái và gán                                                      | `ShlAssign`       |
| `<`                       | `expr < expr`                                           | So sánh nhỏ hơn                                                                | `PartialOrd`      |
| `<=`                      | `expr <= expr`                                          | So sánh nhỏ hơn hoặc bằng                                                      | `PartialOrd`      |
| `=`                       | `var = expr`, `ident = type`                            | Phép gán / tương đương                                                         |                   |
| `==`                      | `expr == expr`                                          | So sánh bằng                                                                   | `PartialEq`       |
| `=>`                      | `pat => expr`                                           | Một phần của cú pháp nhánh `match`                                             |                   |
| `>`                       | `expr > expr`                                           | So sánh lớn hơn                                                                | `PartialOrd`      |
| `>=`                      | `expr >= expr`                                          | So sánh lớn hơn hoặc bằng                                                      | `PartialOrd`      |
| `>>`                      | `expr >> expr`                                          | Dịch bit sang phải                                                             | `Shr`             |
| `>>=`                     | `var >>= expr`                                          | Dịch bit sang phải và gán                                                      | `ShrAssign`       |
| `@`                       | `ident @ pat`                                           | Ràng buộc pattern                                                              |                   |
| `^`                       | `expr ^ expr`                                           | Phép XOR theo bit                                                              | `BitXor`          |
| `^=`                      | `var ^= expr`                                           | XOR theo bit và gán                                                            | `BitXorAssign`    |
| <code>&vert;</code>       | <code>pat &vert; pat</code>                             | Các phương án thay thế trong pattern                                           |                   |
| <code>&vert;</code>       | <code>expr &vert; expr</code>                           | Phép OR theo bit                                                               | `BitOr`           |
| <code>&vert;=</code>      | <code>var &vert;= expr</code>                           | OR theo bit và gán                                                             | `BitOrAssign`     |
| <code>&vert;&vert;</code> | <code>expr &vert;&vert; expr</code>                     | Phép OR logic đoản mạch (short-circuit)                                        |                   |
| `?`                       | `expr?`                                                 | Lan truyền lỗi                                                                 |                   |

<a id="non-operator-symbols"></a>

### Các ký hiệu không phải toán tử

Các bảng sau đây liệt kê tất cả những ký hiệu không đóng vai trò toán tử; tức
là chúng không hoạt động giống như một lời gọi hàm hay method.

Bảng B-2 trình bày các ký hiệu xuất hiện độc lập và hợp lệ ở nhiều vị trí khác
nhau.

<span class="caption">Bảng B-2: Cú pháp đứng độc lập</span>

| Ký hiệu                                                                | Giải thích                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `'ident`                                                               | Lifetime có tên hoặc nhãn vòng lặp                                                          |
| Các chữ số theo sau ngay bởi `u8`, `i32`, `f64`, `usize`, v.v.         | Giá trị literal số thuộc kiểu cụ thể                                                        |
| `"..."`                                                                | String literal                                                                              |
| `r"..."`, `r#"..."#`, `r##"..."##`, v.v.                                | Raw string literal; không xử lý ký tự escape                                                |
| `b"..."`                                                               | Byte string literal; tạo ra một mảng các byte thay vì chuỗi ký tự                           |
| `br"..."`, `br#"..."#`, `br##"..."##`, v.v.                             | Raw byte string literal; kết hợp giữa raw string literal và byte string literal             |
| `'...'`                                                                | Character literal (ký tự)                                                                   |
| `b'...'`                                                               | ASCII byte literal                                                                          |
| <code>&vert;...&vert; expr</code>                                      | Closure                                                                                     |
| `!`                                                                    | Bottom type luôn rỗng dùng cho các hàm phân kỳ (diverging function)                         |
| `_`                                                                    | Ràng buộc pattern “bị bỏ qua”; cũng dùng để làm các integer literal dễ đọc hơn              |

Bảng B-3 trình bày các ký hiệu xuất hiện trong ngữ cảnh đường dẫn (path) đi qua
hệ thống phân cấp module tới một item.

<span class="caption">Bảng B-3: Cú pháp liên quan đến đường dẫn (Path)</span>

| Ký hiệu                                 | Giải thích                                                                                                        |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ident::ident`                          | Đường dẫn namespace                                                                                               |
| `::path`                                | Đường dẫn tương đối so với crate root (tức là đường dẫn tuyệt đối tường minh)                                     |
| `self::path`                            | Đường dẫn tương đối so với module hiện tại (tức là đường dẫn tương đối tường minh)                                |
| `super::path`                           | Đường dẫn tương đối so với module cha của module hiện tại                                                         |
| `type::ident`, `<type as trait>::ident` | Hằng số, hàm, và kiểu liên kết (associated)                                                                       |
| `<type>::...`                           | Associated item của một kiểu không thể gọi tên trực tiếp (ví dụ: `<&T>::...`, `<[T]>::...`, v.v.)                |
| `trait::method(...)`                    | Phân giải nhập nhằng lời gọi method bằng cách nêu tên trait định nghĩa method đó                                  |
| `type::method(...)`                     | Phân giải nhập nhằng lời gọi method bằng cách nêu tên kiểu mà method được định nghĩa cho                          |
| `<type as trait>::method(...)`          | Phân giải nhập nhằng lời gọi method bằng cách nêu cả trait lẫn kiểu                                               |

Bảng B-4 trình bày các ký hiệu xuất hiện trong ngữ cảnh sử dụng tham số kiểu
generic.

<span class="caption">Bảng B-4: Generic</span>

| Ký hiệu                        | Giải thích                                                                                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path<...>`                    | Chỉ định các tham số cho một kiểu generic trong một kiểu (ví dụ: `Vec<u8>`)                                                                              |
| `path::<...>`, `method::<...>` | Chỉ định các tham số cho kiểu, hàm, hoặc method generic trong một biểu thức; thường gọi là _turbofish_ (ví dụ: `"42".parse::<i32>()`)                     |
| `fn ident<...> ...`            | Định nghĩa hàm generic                                                                                                                                   |
| `struct ident<...> ...`        | Định nghĩa generic struct                                                                                                                                |
| `enum ident<...> ...`          | Định nghĩa generic enum                                                                                                                                  |
| `impl<...> ...`                | Định nghĩa khối `impl` generic                                                                                                                           |
| `for<...> type`                | Các ràng buộc lifetime bậc cao                                                                                                                           |
| `type<ident=type>`             | Một kiểu generic trong đó một hoặc nhiều associated type được gán kiểu cụ thể (ví dụ: `Iterator<Item=T>`)                                                |

Bảng B-5 trình bày các ký hiệu xuất hiện trong ngữ cảnh ràng buộc các tham số
kiểu generic bằng trait bound.

<span class="caption">Bảng B-5: Ràng buộc Trait Bound</span>

| Ký hiệu                       | Giải thích                                                                                                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `T: U`                        | Tham số generic `T` bị ràng buộc vào các kiểu có triển khai `U`                                                                                            |
| `T: 'a`                       | Kiểu generic `T` phải tồn tại lâu hơn hoặc bằng lifetime `'a` (nghĩa là kiểu đó không thể chứa bắc cầu bất kỳ reference nào có lifetime ngắn hơn `'a`)     |
| `T: 'static`                  | Kiểu generic `T` không chứa bất kỳ reference được borrow nào ngoài các reference `'static`                                                                 |
| `'b: 'a`                      | Lifetime generic `'b` phải tồn tại lâu hơn hoặc bằng lifetime `'a`                                                                                         |
| `T: ?Sized`                   | Cho phép tham số kiểu generic là kiểu có kích thước xác định động (dynamically sized type)                                                                 |
| `'a + trait`, `trait + trait` | Ràng buộc kiểu kết hợp                                                                                                                                     |

Bảng B-6 trình bày các ký hiệu xuất hiện trong ngữ cảnh gọi hoặc định nghĩa
macro và gắn attribute cho một item.

<span class="caption">Bảng B-6: Macro và Attribute</span>

| Ký hiệu                                     | Giải thích              |
| ------------------------------------------- | ----------------------- |
| `#[meta]`                                   | Outer attribute         |
| `#![meta]`                                  | Inner attribute         |
| `$ident`                                    | Thay thế trong macro    |
| `$ident:kind`                               | Siêu biến (metavariable) của macro |
| `$(...)...`                                 | Lặp trong macro         |
| `ident!(...)`, `ident!{...}`, `ident![...]` | Lời gọi macro           |

Bảng B-7 trình bày các ký hiệu dùng để viết chú thích (comment).

<span class="caption">Bảng B-7: Chú thích</span>

| Ký hiệu    | Giải thích                      |
| ---------- | ------------------------------- |
| `//`       | Chú thích trên một dòng         |
| `//!`      | Doc comment nội bộ theo dòng    |
| `///`      | Doc comment bên ngoài theo dòng |
| `/*...*/`  | Chú thích dạng khối             |
| `/*!...*/` | Doc comment nội bộ dạng khối    |
| `/**...*/` | Doc comment bên ngoài dạng khối |

Bảng B-8 trình bày các ngữ cảnh sử dụng dấu ngoặc tròn.

<span class="caption">Bảng B-8: Dấu ngoặc tròn</span>

| Ký hiệu                  | Giải thích                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `()`                     | Tuple rỗng (còn gọi là unit), dùng cho cả giá trị literal và kiểu dữ liệu                   |
| `(expr)`                 | Biểu thức trong dấu ngoặc tròn                                                              |
| `(expr,)`                | Biểu thức tuple một phần tử                                                                 |
| `(type,)`                | Kiểu tuple một phần tử                                                                      |
| `(expr, ...)`            | Biểu thức tuple                                                                             |
| `(type, ...)`            | Kiểu tuple                                                                                  |
| `expr(expr, ...)`        | Biểu thức gọi hàm; cũng được dùng để khởi tạo tuple `struct` và tuple `enum` variant        |

Bảng B-9 trình bày các ngữ cảnh sử dụng dấu ngoặc nhọn.

<span class="caption">Bảng B-9: Dấu ngoặc nhọn</span>

| Ngữ cảnh     | Giải thích         |
| ------------ | ------------------ |
| `{...}`      | Biểu thức khối     |
| `Type {...}` | Struct literal     |

Bảng B-10 trình bày các ngữ cảnh sử dụng dấu ngoặc vuông.

<span class="caption">Bảng B-10: Dấu ngoặc vuông</span>

| Ngữ cảnh                                           | Giải thích                                                                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `[...]`                                            | Array literal                                                                                                                  |
| `[expr; len]`                                      | Array literal chứa `len` bản sao của `expr`                                                                                    |
| `[type; len]`                                      | Kiểu mảng chứa `len` thực thể của kiểu `type`                                                                                  |
| `expr[expr]`                                       | Truy cập phần tử collection theo chỉ mục; có thể nạp chồng (`Index`, `IndexMut`)                                               |
| `expr[..]`, `expr[a..]`, `expr[..b]`, `expr[a..b]` | Truy cập chỉ mục collection tạo thành thao tác slice, dùng `Range`, `RangeFrom`, `RangeTo`, hoặc `RangeFull` làm “chỉ mục”     |
