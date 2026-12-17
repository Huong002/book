<a id="an-example-program-using-structs"></a>

## Một chương trình ví dụ sử dụng Struct

Để hiểu khi nào chúng ta nên dùng struct, hãy cùng viết một chương trình tính
diện tích hình chữ nhật. Ta sẽ bắt đầu bằng các biến đơn lẻ, rồi từng bước
refactor chương trình cho đến khi sử dụng struct.

Hãy tạo một binary project mới bằng Cargo tên là _rectangles_ để nhận vào chiều
rộng và chiều cao của hình chữ nhật (tính theo pixel) và tính diện tích của
nó. Listing 5-8 trình bày một chương trình ngắn thực hiện đúng việc đó trong
_src/main.rs_.

<Listing number="5-8" file-name="src/main.rs" caption="Tính diện tích hình chữ nhật được chỉ định bởi hai biến width và height riêng biệt">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-08/src/main.rs:all}}
```

</Listing>

Bây giờ, hãy chạy chương trình bằng lệnh `cargo run`:

```console
{{#include ../listings/ch05-using-structs-to-structure-related-data/listing-05-08/output.txt}}
```

Đoạn code này tính đúng diện tích hình chữ nhật bằng cách gọi hàm `area` với
từng kích thước, nhưng chúng ta có thể cải thiện để code rõ ràng và dễ đọc hơn.

Vấn đề của đoạn code này thể hiện rõ ở chữ ký hàm `area`:

```rust,ignore
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-08/src/main.rs:here}}
```

Hàm `area` dùng để tính diện tích của một hình chữ nhật, nhưng hàm ta viết lại
có hai tham số, và không có chỗ nào trong chương trình thể hiện rõ rằng hai
tham số đó có liên quan với nhau. Sẽ dễ đọc và dễ quản lý hơn nếu ta gom chiều
rộng và chiều cao lại với nhau. Chúng ta đã từng thấy một cách để làm điều đó
trong mục [“Kiểu Tuple”][the-tuple-type]<!-- ignore --> ở Chương 3: dùng
tuple.

<a id="refactoring-with-tuples"></a>

### Refactor với Tuple

Listing 5-9 trình bày một phiên bản khác của chương trình sử dụng tuple.

<Listing number="5-9" file-name="src/main.rs" caption="Chỉ định chiều rộng và chiều cao của hình chữ nhật bằng một tuple">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-09/src/main.rs}}
```

</Listing>

Ở một khía cạnh, chương trình này tốt hơn. Tuple giúp ta thêm chút cấu trúc, và
giờ ta chỉ cần truyền một đối số duy nhất. Nhưng ở khía cạnh khác, phiên bản
này lại kém rõ ràng hơn: tuple không đặt tên cho các phần tử của nó, nên ta
phải truy cập các phần của tuple qua chỉ số, làm cho phép tính trở nên kém
tường minh.

Việc nhầm lẫn giữa chiều rộng và chiều cao sẽ không ảnh hưởng tới phép tính
diện tích, nhưng nếu ta muốn vẽ hình chữ nhật đó lên màn hình thì lại rất quan
trọng! Ta sẽ phải nhớ rằng `width` là phần tử ở chỉ số `0` của tuple, còn
`height` là phần tử ở chỉ số `1`. Điều này còn khó đoán và khó nhớ hơn nhiều
đối với người khác khi sử dụng code của chúng ta. Vì chưa truyền tải được ý
nghĩa của dữ liệu trong code, ta rất dễ vô tình tạo ra lỗi.

<!-- Old headings. Do not remove or links may break. -->

<a id="refactoring-with-structs-adding-more-meaning"></a>
<a id="refactoring-with-structs"></a>

### Refactor với Struct

Chúng ta dùng struct để bổ sung ý nghĩa bằng cách gắn nhãn cho dữ liệu. Ta có
thể biến tuple đang dùng thành một struct có tên cho toàn bộ nhóm dữ liệu cũng
như tên cho từng thành phần, như trong Listing 5-10.

<Listing number="5-10" file-name="src/main.rs" caption="Định nghĩa struct `Rectangle`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-10/src/main.rs}}
```

</Listing>

Ở đây, ta đã định nghĩa một struct tên là `Rectangle`. Bên trong cặp dấu ngoặc
nhọn, ta định nghĩa hai field là `width` và `height`, đều có kiểu `u32`. Sau
đó, trong `main`, ta tạo một instance cụ thể của `Rectangle` có chiều rộng
`30` và chiều cao `50`.

Hàm `area` lúc này được định nghĩa với một tham số tên là `rectangle`, có kiểu
là immutable borrow (*mượn immutable*) của một instance struct `Rectangle`.
Như đã đề cập ở Chương 4, ta muốn mượn struct thay vì lấy ownership của nó.
Bằng cách này, `main` vẫn giữ ownership và có thể tiếp tục dùng `rect1`, đó là
lý do ta dùng `&` ở chữ ký hàm và tại nơi gọi hàm.

Hàm `area` truy cập các field `width` và `height` của instance `Rectangle` (lưu
ý rằng việc truy cập các field của một instance struct đang được mượn không làm
move giá trị của các field đó, đây là lý do bạn thường thấy người ta mượn
struct). Chữ ký hàm `area` lúc này diễn đạt chính xác điều ta muốn: tính diện
tích của `Rectangle` bằng các field `width` và `height` của nó. Cách viết này
thể hiện rõ rằng chiều rộng và chiều cao gắn liền với nhau, đồng thời gán tên
mô tả rõ ràng cho các giá trị thay vì dùng các chỉ số tuple `0` và `1`. Đây là
một bước tiến lớn về độ rõ ràng.

<!-- Old headings. Do not remove or links may break. -->

<a id="adding-useful-functionality-with-derived-traits"></a>
<a id="adding-functionality-with-derived-traits"></a>

### Thêm chức năng với các Derived Trait

Sẽ rất tiện nếu ta có thể in ra một instance `Rectangle` trong lúc debug
chương trình để xem giá trị của tất cả các field. Listing 5-11 thử sử dụng
[macro `println!`][println]<!-- ignore --> như chúng ta đã dùng ở các chương
trước. Tuy nhiên, cách này sẽ không chạy được.

<Listing number="5-11" file-name="src/main.rs" caption="Thử in ra một instance `Rectangle`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-11/src/main.rs}}
```

</Listing>

Khi biên dịch đoạn code này, ta nhận được lỗi với thông điệp chính như sau:

```text
{{#include ../listings/ch05-using-structs-to-structure-related-data/listing-05-11/output.txt:3}}
```

Macro `println!` hỗ trợ nhiều kiểu định dạng khác nhau, và theo mặc định, cặp
dấu ngoặc nhọn báo cho `println!` dùng định dạng gọi là `Display`: đầu ra
hướng trực tiếp tới người dùng cuối. Các kiểu nguyên thuỷ mà ta đã gặp từ đầu
đến giờ đều implement sẵn `Display` vì chỉ có một cách hiển thị duy nhất một
số `1` hay các kiểu nguyên thuỷ khác cho người dùng. Nhưng với struct, cách
`println!` nên định dạng đầu ra lại không rõ ràng như vậy vì có nhiều lựa chọn
hiển thị: bạn có muốn dấu phẩy hay không? Có muốn in cặp ngoặc nhọn không? Có
hiển thị tất cả các field không? Do sự mơ hồ này, Rust không tự đoán ý chúng
ta, và struct không có sẵn một cài đặt `Display` mặc định để dùng với
`println!` và placeholder `{}`.

Nếu đọc tiếp phần thông báo lỗi, ta sẽ thấy gợi ý hữu ích sau:

```text
{{#include ../listings/ch05-using-structs-to-structure-related-data/listing-05-11/output.txt:9:10}}
```

Hãy thử xem! Lời gọi macro `println!` bây giờ sẽ là `println!("rect1 is
{rect1:?}");`. Đặt ký hiệu định dạng `:?` vào bên trong cặp dấu ngoặc nhọn báo
cho `println!` biết chúng ta muốn dùng một định dạng đầu ra gọi là `Debug`.
Trait `Debug` cho phép ta in struct theo cách hữu ích cho lập trình viên để
xem giá trị của nó trong quá trình debug code.

Hãy biên dịch lại với thay đổi này. Ôi không! Ta vẫn gặp lỗi:

```text
{{#include ../listings/ch05-using-structs-to-structure-related-data/output-only-01-debug/output.txt:3}}
```

Nhưng một lần nữa, compiler lại đưa ra cho ta một gợi ý hữu ích:

```text
{{#include ../listings/ch05-using-structs-to-structure-related-data/output-only-01-debug/output.txt:9:10}}
```

Rust _có_ sẵn chức năng để in ra thông tin debug, nhưng chúng ta phải chủ động
bật chức năng đó cho struct của mình. Để làm vậy, ta thêm outer attribute (*thuộc
tính ngoài*) `#[derive(Debug)]` ngay phía trước định nghĩa struct, như trong
Listing 5-12.

<Listing number="5-12" file-name="src/main.rs" caption="Thêm attribute để derive trait `Debug` và in ra instance `Rectangle` bằng định dạng debug">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-12/src/main.rs}}
```

</Listing>

Bây giờ khi chạy chương trình, ta sẽ không gặp lỗi nào nữa và nhận được kết quả
như sau:

```console
{{#include ../listings/ch05-using-structs-to-structure-related-data/listing-05-12/output.txt}}
```

Tuyệt! Đầu ra tuy chưa thật sự đẹp mắt nhưng đã hiển thị giá trị của mọi field
trong instance này, rất hữu ích khi debug. Với những struct lớn hơn, sẽ tiện
hơn nếu đầu ra dễ đọc hơn một chút; trong trường hợp đó, ta có thể dùng `{:#?}`
thay vì `{:?}` trong chuỗi của `println!`. Ở ví dụ này, dùng kiểu `{:#?}` sẽ
in ra kết quả sau:

```console
{{#include ../listings/ch05-using-structs-to-structure-related-data/output-only-02-pretty-debug/output.txt}}
```

Một cách khác để in ra giá trị theo định dạng `Debug` là dùng [macro
`dbg!`][dbg]<!-- ignore -->. Macro này nhận ownership của một biểu thức (khác
với `println!`, vốn chỉ nhận một reference), in ra tên file và số dòng nơi lời
gọi macro `dbg!` xuất hiện trong code kèm giá trị kết quả của biểu thức đó, rồi
trả lại ownership của giá trị.

> Note: Việc gọi macro `dbg!` sẽ in ra luồng lỗi chuẩn của console
> (`stderr`), khác với `println!` là in ra luồng xuất chuẩn (`stdout`). Chúng
> ta sẽ tìm hiểu kỹ hơn về `stderr` và `stdout` trong [mục “Chuyển hướng lỗi
> sang Standard Error” ở Chương 12][err]<!-- ignore -->.

Dưới đây là ví dụ trong đó ta quan tâm đến giá trị được gán cho field `width`,
cũng như giá trị của toàn bộ struct trong `rect1`:

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/no-listing-05-dbg-macro/src/main.rs}}
```

Ta có thể bọc `dbg!` quanh biểu thức `30 * scale`, và vì `dbg!` trả lại
ownership của giá trị biểu thức nên field `width` vẫn nhận được đúng giá trị
như khi không có lời gọi `dbg!`. Ta không muốn `dbg!` lấy ownership của
`rect1`, nên ở lời gọi tiếp theo ta truyền vào một reference tới `rect1`. Đầu
ra của ví dụ này trông như sau:

```console
{{#include ../listings/ch05-using-structs-to-structure-related-data/no-listing-05-dbg-macro/output.txt}}
```

Ta có thể thấy phần đầu ra thứ nhất đến từ _src/main.rs_ dòng 10, nơi chúng ta
debug biểu thức `30 * scale`, với giá trị kết quả là `60` (định dạng `Debug`
được implement cho số nguyên chỉ in ra đúng giá trị của chúng). Lời gọi `dbg!`
ở dòng 14 của _src/main.rs_ in ra giá trị của `&rect1`, chính là struct
`Rectangle`. Đầu ra này sử dụng định dạng `Debug` đẹp mắt của kiểu
`Rectangle`. Macro `dbg!` cực kỳ hữu ích khi bạn muốn theo dõi xem code của
mình đang làm gì!

Bên cạnh trait `Debug`, Rust còn cung cấp một loạt trait khác để ta dùng với
attribute `derive` nhằm bổ sung các hành vi hữu ích cho kiểu tuỳ chỉnh của
mình. Các trait đó cùng hành vi của chúng được liệt kê ở [Phụ lục C][app-c]<!--
ignore -->. Chúng ta sẽ tìm hiểu cách tự implement những trait
này với hành vi tuỳ biến cũng như cách tự tạo trait riêng ở Chương 10. Ngoài
`derive` còn có nhiều attribute khác nữa; để biết thêm chi tiết, hãy xem [mục
“Attributes” trong tài liệu Rust Reference][attributes].

Hàm `area` của chúng ta rất chuyên biệt: nó chỉ tính diện tích của hình chữ
nhật. Sẽ hợp lý hơn nếu gắn hành vi này chặt chẽ hơn vào struct `Rectangle` vì
nó không dùng được cho kiểu nào khác. Hãy xem cách chúng ta tiếp tục refactor
đoạn code này bằng cách biến hàm `area` thành một method `area` được định nghĩa
trên kiểu `Rectangle`.

[the-tuple-type]: ch03-02-data-types.html#the-tuple-type
[app-c]: appendix-03-derivable-traits.md
[println]: ../std/macro.println.html
[dbg]: ../std/macro.dbg.html
[err]: ch12-06-writing-to-stderr-instead-of-stdout.html
[attributes]: ../reference/attributes.html
