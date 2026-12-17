<a id="macros"></a>

## Macro

Chúng ta đã sử dụng các macro như `println!` xuyên suốt cuốn sách, nhưng vẫn chưa tìm hiểu trọn vẹn macro là gì và cách chúng hoạt động ra sao. Thuật ngữ _macro_ dùng để chỉ một nhóm tính năng trong Rust—gồm declarative macro với `macro_rules!` và ba loại procedural macro:

- Macro `#[derive]` tuỳ chỉnh để chỉ định code được thêm vào thông qua attribute `derive` dùng trên struct và enum
- Macro dạng attribute (*attribute-like macro*) để định nghĩa các attribute tuỳ chỉnh có thể dùng trên bất kỳ item nào
- Macro dạng hàm (*function-like macro*) trông giống lời gọi hàm nhưng thao tác trên các token truyền vào làm đối số

Ta sẽ lần lượt tìm hiểu từng loại, nhưng trước tiên, hãy xem vì sao chúng ta lại cần tới macro khi đã có hàm rồi.

<a id="the-difference-between-macros-and-functions"></a>

### Sự khác biệt giữa Macro và Hàm

Về cơ bản, macro là một cách viết code để sinh ra code khác, kỹ thuật này được gọi là _siêu lập trình_ (*metaprogramming*). Trong Phụ lục C, chúng ta thảo luận về attribute `derive`, thứ tự động sinh ra phần triển khai cho nhiều trait khác nhau giúp bạn. Ta cũng đã dùng các macro `println!` và `vec!` xuyên suốt cuốn sách. Tất cả những macro này đều _mở rộng_ (*expand*) để tạo ra nhiều code hơn lượng code bạn tự viết thủ công.

Metaprogramming rất hữu ích trong việc giảm bớt lượng code bạn phải viết và bảo trì, vốn cũng là một trong những vai trò của hàm. Tuy nhiên, macro sở hữu một số khả năng đặc biệt mà hàm không có.

Chữ ký của một hàm bắt buộc phải khai báo rõ số lượng và kiểu của các tham số mà hàm nhận. Ngược lại, macro có thể nhận số lượng tham số biến thiên: ta có thể gọi `println!("hello")` với một đối số hoặc `println!("hello {}", name)` với hai đối số. Hơn nữa, macro được mở rộng trước khi compiler diễn giải ý nghĩa của đoạn code, nên một macro có thể, chẳng hạn, triển khai một trait cho một kiểu dữ liệu nào đó. Một hàm thì không làm được việc này, vì hàm được gọi tại runtime còn trait cần được triển khai tại thời điểm biên dịch.

Nhược điểm của việc viết macro thay cho hàm là định nghĩa macro phức tạp hơn định nghĩa hàm, bởi vì bạn đang viết code Rust để sinh ra code Rust. Do lớp gián tiếp này, định nghĩa macro nhìn chung khó đọc, khó hiểu và khó bảo trì hơn định nghĩa hàm.

Một khác biệt quan trọng nữa giữa macro và hàm là bạn phải định nghĩa macro hoặc đưa chúng vào scope _trước khi_ gọi chúng trong một file, trái ngược với hàm vốn có thể định nghĩa ở bất cứ đâu và gọi ở bất cứ đâu.

<!-- Old headings. Do not remove or links may break. -->

<a id="declarative-macros-with-macro_rules-for-general-metaprogramming"></a>

<a id="declarative-macros-for-general-metaprogramming"></a>

### Declarative Macro cho Metaprogramming tổng quát

Dạng macro được sử dụng rộng rãi nhất trong Rust là _declarative macro_ (*macro khai báo*). Chúng đôi khi còn được gọi là “macro theo ví dụ” (*macros by example*), “macro `macro_rules!`”, hay gọi gọn là “macro”. Về cốt lõi, declarative macro cho phép bạn viết thứ gì đó gần giống với biểu thức `match` của Rust. Như đã thảo luận ở Chương 6, biểu thức `match` là cấu trúc điều khiển nhận vào một biểu thức, so sánh giá trị kết quả của biểu thức đó với các pattern, rồi chạy đoạn code gắn với pattern khớp được. Macro cũng so sánh một giá trị với các pattern gắn với những đoạn code cụ thể: trong tình huống này, giá trị đó chính là mã nguồn Rust nguyên văn truyền vào macro; các pattern được đối chiếu với cấu trúc của mã nguồn đó; và đoạn code gắn với từng pattern, khi khớp, sẽ thay thế đoạn code đã truyền vào macro. Toàn bộ quá trình này diễn ra ngay trong lúc biên dịch.

Để định nghĩa một macro, bạn dùng cấu trúc `macro_rules!`. Hãy khám phá cách sử dụng `macro_rules!` bằng cách xem macro `vec!` được định nghĩa ra sao. Chương 8 đã trình bày cách ta dùng macro `vec!` để tạo một vector mới với các giá trị cho trước. Ví dụ, macro sau tạo một vector mới chứa ba số nguyên:

```rust
let v: Vec<u32> = vec![1, 2, 3];
```

Ta cũng có thể dùng macro `vec!` để tạo một vector gồm hai số nguyên hoặc một vector gồm năm string slice. Ta sẽ không thể dùng một hàm để làm điều tương tự vì không biết trước được số lượng hay kiểu của các giá trị.

Listing 20-35 trình bày một định nghĩa đã được đơn giản hoá đôi chút của macro `vec!`.

<Listing number="20-35" file-name="src/lib.rs" caption="Phiên bản đơn giản hoá của định nghĩa macro `vec!`">

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-35/src/lib.rs}}
```

</Listing>

> Note: Định nghĩa thực tế của macro `vec!` trong thư viện chuẩn có thêm phần code để cấp phát trước đúng lượng bộ nhớ ngay từ đầu. Đoạn code đó là một bước tối ưu hoá mà chúng ta lược bỏ ở đây để ví dụ đơn giản hơn.

Chú thích `#[macro_export]` cho biết macro này cần được xuất ra sẵn sàng bất cứ khi nào crate chứa định nghĩa macro được đưa vào scope. Nếu thiếu chú thích này, macro không thể được đưa vào scope.

Sau đó ta bắt đầu định nghĩa macro bằng `macro_rules!` và tên của macro cần định nghĩa _không có_ dấu chấm than. Theo sau cái tên—trong trường hợp này là `vec`—là cặp dấu ngoặc nhọn bao bọc phần thân của định nghĩa macro.

Cấu trúc bên trong thân `vec!` khá giống cấu trúc của một biểu thức `match`. Ở đây ta có một nhánh với pattern `( $( $x:expr ),* )`, theo sau là `=>` và khối code gắn với pattern này. Nếu pattern khớp, khối code tương ứng sẽ được phát sinh. Vì đây là pattern duy nhất trong macro này nên chỉ có một cách khớp hợp lệ; mọi pattern khác đều sẽ gây lỗi. Những macro phức tạp hơn sẽ có nhiều hơn một nhánh.

Cú pháp pattern hợp lệ trong định nghĩa macro khác với cú pháp pattern đã học ở Chương 19, bởi vì pattern của macro được đối chiếu với cấu trúc mã nguồn Rust chứ không phải giá trị. Hãy cùng đi qua ý nghĩa của từng mảnh pattern trong Listing 20-29; để xem đầy đủ cú pháp pattern của macro, hãy tham khảo [Rust Reference][ref].

Đầu tiên, ta dùng một cặp dấu ngoặc đơn bao trọn toàn bộ pattern. Ta dùng dấu đô la (`$`) để khai báo một biến trong hệ thống macro dùng để chứa đoạn code Rust khớp với pattern. Dấu đô la giúp phân biệt rõ đây là biến macro chứ không phải biến Rust thông thường. Kế tiếp là một cặp dấu ngoặc đơn giúp gom lấy các giá trị khớp với pattern bên trong để sử dụng lại ở phần code thay thế. Bên trong `$()` là `$x:expr`, có tác dụng khớp với bất kỳ biểu thức Rust nào và đặt tên cho biểu thức đó là `$x`.

Dấu phẩy đứng ngay sau `$()` chỉ ra rằng một ký tự dấu phẩy phân tách phải xuất hiện giữa mỗi phần tử code khớp với phần bên trong `$()`. Dấu `*` quy định rằng pattern sẽ khớp không hoặc nhiều lần phần đứng ngay trước dấu `*`.

Khi ta gọi macro này bằng `vec![1, 2, 3];`, pattern `$x` khớp ba lần với ba biểu thức `1`, `2`, và `3`.

Bây giờ hãy xem phần pattern trong thân code gắn với nhánh này: `temp_vec.push()` nằm bên trong `$()*` sẽ được sinh ra cho mỗi phần khớp với `$()` trong pattern, lặp lại không hoặc nhiều lần tuỳ vào số lần pattern khớp. Biến `$x` được thay thế bằng từng biểu thức đã khớp. Khi ta gọi macro này bằng `vec![1, 2, 3];`, đoạn code được sinh ra để thay thế cho lời gọi macro sẽ như sau:

```rust,ignore
{
    let mut temp_vec = Vec::new();
    temp_vec.push(1);
    temp_vec.push(2);
    temp_vec.push(3);
    temp_vec
}
```

Ta vừa định nghĩa xong một macro có thể nhận số lượng đối số tuỳ ý thuộc bất kỳ kiểu nào và sinh ra code tạo một vector chứa các phần tử đã chỉ định.

Để tìm hiểu sâu hơn về cách viết macro, hãy tham khảo tài liệu trực tuyến hoặc các nguồn khác như [“The Little Book of Rust Macros”][tlborm] do Daniel Keep khởi xướng và Lukas Wirth tiếp tục phát triển.

<a id="procedural-macros-for-generating-code-from-attributes"></a>

### Procedural Macro để sinh code từ Attribute

Dạng macro thứ hai là procedural macro (*macro thủ tục*), hoạt động giống một hàm hơn (và là một dạng thủ tục xử lý). _Procedural macro_ nhận vào một đoạn code làm đầu vào, thao tác trên đoạn code đó, rồi xuất ra một đoạn code mới làm đầu ra thay vì đối chiếu pattern rồi thay thế code như declarative macro. Ba loại procedural macro gồm custom `derive`, dạng attribute (*attribute-like*), và dạng hàm (*function-like*), và tất cả đều vận hành theo cách tương tự nhau.

Khi tạo procedural macro, phần định nghĩa bắt buộc phải nằm trong một crate riêng có kiểu crate đặc biệt. Điều này xuất phát từ những lý do kỹ thuật phức tạp mà trong tương lai Rust hy vọng có thể gỡ bỏ. Trong Listing 20-36, ta minh hoạ cách định nghĩa một procedural macro, trong đó `some_attribute` là chỗ giữ chỗ đại diện cho loại macro cụ thể đang dùng.

<Listing number="20-36" file-name="src/lib.rs" caption="Một ví dụ định nghĩa procedural macro">

```rust,ignore
use proc_macro::TokenStream;

#[some_attribute]
pub fn some_name(input: TokenStream) -> TokenStream {
}
```

</Listing>

Hàm định nghĩa một procedural macro nhận vào một `TokenStream` và trả về một `TokenStream`. Kiểu `TokenStream` do crate `proc_macro` đi kèm sẵn với Rust định nghĩa và biểu diễn một chuỗi các token. Đây chính là hạt nhân của macro: mã nguồn mà macro xử lý tạo thành `TokenStream` đầu vào, còn đoạn code mà macro sinh ra là `TokenStream` đầu ra. Hàm đó cũng được gắn một attribute để chỉ định chúng ta đang tạo loại procedural macro nào. Ta có thể đặt nhiều loại procedural macro khác nhau trong cùng một crate.

Hãy cùng xem xét các loại procedural macro khác nhau. Ta sẽ bắt đầu với macro `derive` tuỳ chỉnh, rồi giải thích những điểm khác biệt nhỏ tạo nên hai dạng còn lại.

<!-- Old headings. Do not remove or links may break. -->

<a id="how-to-write-a-custom-derive-macro"></a>

<a id="custom-derive-macros"></a>

### Macro `derive` tuỳ chỉnh

Hãy tạo một crate tên là `hello_macro` định nghĩa một trait tên `HelloMacro` có một associated function tên `hello_macro`. Thay vì bắt người dùng phải tự triển khai trait `HelloMacro` cho từng kiểu dữ liệu của họ, ta sẽ cung cấp một procedural macro để người dùng chỉ cần gắn `#[derive(HelloMacro)]` lên kiểu của mình là có ngay phần triển khai mặc định cho hàm `hello_macro`. Phần triển khai mặc định này sẽ in ra `Hello, Macro! My name is TypeName!` với `TypeName` là tên của kiểu được gắn trait. Nói cách khác, ta sẽ viết một crate cho phép lập trình viên khác viết được đoạn code như Listing 20-37 khi sử dụng crate của ta.

<Listing number="20-37" file-name="src/main.rs" caption="Đoạn code mà người dùng crate của ta có thể viết khi sử dụng procedural macro">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-37/src/main.rs}}
```

</Listing>

Đoạn code này sẽ in ra `Hello, Macro! My name is Pancakes!` khi chúng ta hoàn thành. Bước đầu tiên là tạo một library crate mới như sau:

```console
$ cargo new hello_macro --lib
```

Tiếp theo, trong Listing 20-38, ta sẽ định nghĩa trait `HelloMacro` và associated function của nó.

<Listing file-name="src/lib.rs" number="20-38" caption="Một trait đơn giản mà ta sẽ dùng cùng với macro `derive`">

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-38/hello_macro/src/lib.rs}}
```

</Listing>

Ta đã có một trait và hàm của nó. Tại thời điểm này, người dùng crate của ta có thể tự triển khai trait để đạt được chức năng mong muốn, như ở Listing 20-39.

<Listing number="20-39" file-name="src/main.rs" caption="Cách code trông như thế nào nếu người dùng tự viết phần triển khai thủ công cho trait `HelloMacro`">

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-39/pancakes/src/main.rs}}
```

</Listing>

Tuy nhiên, họ sẽ phải viết khối triển khai cho từng kiểu muốn dùng với `hello_macro`; ta muốn giải phóng họ khỏi công việc lặp lại đó.

Thêm nữa, ta chưa thể cung cấp cho hàm `hello_macro` một phần triển khai mặc định để tự in ra tên của kiểu đang triển khai trait: Rust không có cơ chế reflection (*phản xạ tại runtime*), nên nó không thể tra cứu tên kiểu khi chương trình đang chạy. Ta cần một macro để sinh code tại thời điểm biên dịch.

Bước tiếp theo là định nghĩa procedural macro. Tại thời điểm viết cuốn sách này, procedural macro bắt buộc phải nằm trong một crate riêng của chính nó. Về sau, hạn chế này có thể được dỡ bỏ. Quy ước tổ chức crate và crate macro như sau: với một crate tên `foo`, crate chứa procedural macro `derive` tuỳ chỉnh sẽ tên là `foo_derive`. Hãy khởi tạo một crate mới tên `hello_macro_derive` bên trong dự án `hello_macro` của chúng ta:

```console
$ cargo new hello_macro_derive --lib
```

Hai crate của ta gắn kết chặt chẽ với nhau, nên ta tạo crate procedural macro ngay bên trong thư mục của crate `hello_macro`. Nếu thay đổi định nghĩa trait trong `hello_macro`, ta cũng sẽ phải cập nhật phần triển khai procedural macro trong `hello_macro_derive`. Hai crate này sẽ cần được publish riêng lẻ, và lập trình viên dùng các crate này sẽ cần thêm cả hai vào làm dependency và đưa cả hai vào scope. Thay vào đó, ta cũng có thể cho crate `hello_macro` khai báo `hello_macro_derive` làm dependency và tái xuất (*re-export*) code procedural macro. Tuy nhiên, cách tổ chức dự án như trên cho phép lập trình viên sử dụng `hello_macro` ngay cả khi họ không cần tới tính năng `derive`.

Ta cần khai báo crate `hello_macro_derive` là một procedural macro crate. Ta cũng sẽ cần chức năng từ hai crate `syn` và `quote` như bạn sắp thấy ngay sau đây, nên ta cần thêm chúng làm dependency. Hãy thêm phần sau vào file _Cargo.toml_ của `hello_macro_derive`:

<Listing file-name="hello_macro_derive/Cargo.toml">

```toml
{{#include ../listings/ch20-advanced-features/listing-20-40/hello_macro/hello_macro_derive/Cargo.toml:6:12}}
```

</Listing>

Để bắt đầu định nghĩa procedural macro, hãy đặt đoạn code ở Listing 20-40 vào file _src/lib.rs_ của crate `hello_macro_derive`. Lưu ý rằng code này chưa biên dịch được cho tới khi ta bổ sung định nghĩa cho hàm `impl_hello_macro`.

<Listing number="20-40" file-name="hello_macro_derive/src/lib.rs" caption="Đoạn code khung mà hầu hết các procedural macro crate đều cần để xử lý code Rust">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-40/hello_macro/hello_macro_derive/src/lib.rs}}
```

</Listing>

Hãy để ý rằng ta đã tách code thành hàm `hello_macro_derive` chịu trách nhiệm phân tích `TokenStream`, và hàm `impl_hello_macro` chịu trách nhiệm biến đổi cây cú pháp (*syntax tree*): cách tách này giúp việc viết procedural macro thuận tiện hơn. Đoạn code ở hàm bên ngoài (`hello_macro_derive` trong trường hợp này) sẽ gần như giống hệt nhau ở hầu hết mọi procedural macro crate bạn gặp hoặc tự viết. Đoạn code bạn viết trong thân hàm bên trong (`impl_hello_macro` trong trường hợp này) sẽ thay đổi tuỳ theo mục đích của procedural macro.

Ta vừa đưa vào ba crate mới: `proc_macro`, [`syn`][syn]<!-- ignore -->, và [`quote`][quote]<!-- ignore -->. Crate `proc_macro` đi kèm sẵn với Rust, nên ta không cần thêm nó vào danh sách dependency trong _Cargo.toml_. Crate `proc_macro` là API của compiler cho phép ta đọc và thao tác với code Rust ngay từ code của mình.

Crate `syn` phân tích cú pháp (*parse*) code Rust từ dạng chuỗi token thành một cấu trúc dữ liệu mà ta có thể thao tác lên đó. Crate `quote` chuyển ngược các cấu trúc dữ liệu của `syn` trở lại thành code Rust. Những crate này giúp việc xử lý bất kỳ đoạn code Rust nào đơn giản hơn nhiều: tự viết một bộ parser hoàn chỉnh cho ngôn ngữ Rust không hề là chuyện dễ dàng.

Hàm `hello_macro_derive` sẽ được gọi khi người dùng thư viện gắn `#[derive(HelloMacro)]` lên một kiểu. Điều này hoạt động được nhờ ta đã gắn cho hàm `hello_macro_derive` attribute `proc_macro_derive` cùng tên `HelloMacro`, trùng khớp với tên trait của ta; đây là quy ước mà đa số procedural macro tuân theo.

Trước hết, hàm `hello_macro_derive` chuyển `input` từ một `TokenStream` sang một cấu trúc dữ liệu mà ta có thể diễn giải và thao tác. Đây là lúc `syn` phát huy tác dụng. Hàm `parse` trong `syn` nhận vào một `TokenStream` và trả về một struct `DeriveInput` đại diện cho đoạn code Rust đã được phân tích cú pháp. Listing 20-41 cho thấy những phần liên quan của struct `DeriveInput` thu được khi phân tích chuỗi `struct Pancakes;`.

<Listing number="20-41" caption="Instance `DeriveInput` thu được khi phân tích đoạn code có gắn attribute của macro trong Listing 20-37">

```rust,ignore
DeriveInput {
    // --snip--

    ident: Ident {
        ident: "Pancakes",
        span: #0 bytes(95..103)
    },
    data: Struct(
        DataStruct {
            struct_token: Struct,
            fields: Unit,
            semi_token: Some(
                Semi
            )
        }
    )
}
```

</Listing>

Các trường của struct này cho thấy đoạn code Rust ta vừa phân tích là một unit struct có `ident` (_identifier_, nghĩa là tên định danh) là `Pancakes`. Struct này còn có nhiều trường khác để mô tả đủ mọi loại cấu trúc code Rust; hãy xem [tài liệu `syn` cho `DeriveInput`][syn-docs] để biết thêm thông tin.

Ngay sau đây ta sẽ định nghĩa hàm `impl_hello_macro`, nơi ta xây dựng đoạn code Rust mới cần chèn vào. Nhưng trước đó, lưu ý rằng đầu ra của macro `derive` cũng là một `TokenStream`. `TokenStream` trả về sẽ được nối thêm vào đoạn code mà người dùng crate viết, nên khi họ biên dịch crate của mình, họ sẽ nhận được phần chức năng bổ sung mà ta cung cấp trong `TokenStream` đã chỉnh sửa đó.

Có thể bạn đã để ý rằng ta đang gọi `unwrap` để làm hàm `hello_macro_derive` panic nếu lời gọi hàm `syn::parse` ở đây thất bại. Procedural macro bắt buộc phải panic khi gặp lỗi vì các hàm `proc_macro_derive` phải trả về `TokenStream` chứ không phải `Result` để tuân thủ API của procedural macro. Ta đơn giản hoá ví dụ này bằng `unwrap`; trong code thực tế (*production*), bạn nên đưa ra thông báo lỗi cụ thể hơn về chuyện gì đã xảy ra bằng `panic!` hoặc `expect`.

Giờ ta đã có code chuyển đổi đoạn code Rust được gắn attribute từ `TokenStream` sang instance `DeriveInput`, hãy sinh ra đoạn code triển khai trait `HelloMacro` cho kiểu được gắn attribute đó, như ở Listing 20-42.

<Listing number="20-42" file-name="hello_macro_derive/src/lib.rs" caption="Triển khai trait `HelloMacro` sử dụng đoạn code Rust đã phân tích">

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-42/hello_macro/hello_macro_derive/src/lib.rs:here}}
```

</Listing>

Ta lấy được một instance struct `Ident` chứa tên (định danh) của kiểu được gắn attribute thông qua `ast.ident`. Struct ở Listing 20-41 cho thấy khi chạy hàm `impl_hello_macro` trên đoạn code của Listing 20-37, `ident` nhận được sẽ có trường `ident` mang giá trị `"Pancakes"`. Do đó, biến `name` trong Listing 20-42 sẽ chứa một instance struct `Ident` mà khi in ra sẽ là chuỗi `"Pancakes"`, đúng với tên struct ở Listing 20-37.

Macro `quote!` cho phép ta định nghĩa đoạn code Rust mà ta muốn trả về. Compiler mong đợi một kiểu khác với kết quả trực tiếp trả ra từ `quote!`, nên ta cần chuyển đổi nó thành `TokenStream`. Ta làm điều này bằng cách gọi method `into`, method sẽ tiêu thụ biểu diễn trung gian đó và trả về một giá trị thuộc kiểu `TokenStream` đúng yêu cầu.

Macro `quote!` còn cung cấp cơ chế tạo mẫu (*templating*) rất tiện lợi: ta có thể viết `#name`, và `quote!` sẽ thay thế nó bằng giá trị trong biến `name`. Bạn thậm chí có thể thực hiện lặp tương tự như cách hoạt động của macro thông thường. Hãy xem thêm [tài liệu của crate `quote`][quote-docs] để có phần giới thiệu đầy đủ.

Ta muốn procedural macro của mình sinh ra phần triển khai trait `HelloMacro` cho kiểu mà người dùng đã gắn attribute, thứ ta lấy được bằng `#name`. Phần triển khai trait có một hàm `hello_macro` duy nhất, trong thân hàm chứa chức năng ta muốn cung cấp: in ra `Hello, Macro! My name is` rồi đến tên của kiểu được gắn attribute.

Macro `stringify!` dùng ở đây được tích hợp sẵn trong Rust. Nó nhận vào một biểu thức Rust, chẳng hạn `1 + 2`, và ngay tại thời điểm biên dịch sẽ biến biểu thức đó thành một string literal, chẳng hạn `"1 + 2"`. Điều này khác với `format!` hay `println!`, vốn là những macro đánh giá biểu thức rồi mới chuyển kết quả thành `String`. Có khả năng đầu vào `#name` là một biểu thức cần in nguyên văn, nên ta dùng `stringify!`. Dùng `stringify!` còn tiết kiệm được một lần cấp phát bộ nhớ nhờ chuyển `#name` thành string literal ngay lúc biên dịch.

Tại thời điểm này, `cargo build` sẽ biên dịch thành công trong cả `hello_macro` lẫn `hello_macro_derive`. Hãy kết nối hai crate này vào đoạn code ở Listing 20-37 để xem procedural macro hoạt động thực tế ra sao! Tạo một dự án binary mới trong thư mục _projects_ của bạn bằng lệnh `cargo new pancakes`. Ta cần thêm `hello_macro` và `hello_macro_derive` làm dependency trong file _Cargo.toml_ của crate `pancakes`. Nếu bạn publish các phiên bản `hello_macro` và `hello_macro_derive` của mình lên [crates.io](https://crates.io/)<!-- ignore -->, chúng sẽ là các dependency thông thường; nếu không, bạn có thể chỉ định chúng dưới dạng `path` dependency như sau:

```toml
{{#include ../listings/ch20-advanced-features/no-listing-21-pancakes/pancakes/Cargo.toml:6:8}}
```

Đặt đoạn code ở Listing 20-37 vào _src/main.rs_, rồi chạy `cargo run`: chương trình sẽ in ra `Hello, Macro! My name is Pancakes!`. Phần triển khai trait `HelloMacro` từ procedural macro đã được chèn vào mà crate `pancakes` không cần tự viết tay; chính `#[derive(HelloMacro)]` đã thêm phần triển khai trait đó.

Tiếp theo, hãy khám phá xem hai loại procedural macro còn lại khác với macro `derive` tuỳ chỉnh ở điểm nào.

<a id="attribute-like-macros"></a>

### Macro dạng Attribute

Macro dạng attribute (*attribute-like macro*) khá giống với macro `derive` tuỳ chỉnh, nhưng thay vì sinh code cho attribute `derive`, chúng cho phép bạn tạo ra các attribute hoàn toàn mới. Chúng cũng linh hoạt hơn: `derive` chỉ dùng được cho struct và enum; còn attribute có thể áp dụng cho cả những item khác nữa, chẳng hạn như hàm. Đây là một ví dụ về cách dùng macro dạng attribute. Giả sử bạn có một attribute tên là `route` để gắn lên các hàm khi sử dụng một web application framework:

```rust,ignore
#[route(GET, "/")]
fn index() {
```

Attribute `#[route]` này sẽ được framework định nghĩa dưới dạng một procedural macro. Chữ ký của hàm định nghĩa macro sẽ trông như sau:

```rust,ignore
#[proc_macro_attribute]
pub fn route(attr: TokenStream, item: TokenStream) -> TokenStream {
```

Ở đây, ta có hai tham số kiểu `TokenStream`. Tham số đầu tiên chứa nội dung của chính attribute: phần `GET, "/"`. Tham số thứ hai chứa phần thân của item mà attribute được gắn lên: trong trường hợp này là `fn index() {}` cùng toàn bộ phần thân của hàm.

Ngoài điểm đó ra, macro dạng attribute hoạt động y hệt macro `derive` tuỳ chỉnh: bạn tạo một crate có kiểu crate là `proc-macro` và viết một hàm sinh ra đoạn code mình muốn!

<a id="function-like-macros"></a>

### Macro dạng hàm

Macro dạng hàm (*function-like macro*) định nghĩa những macro trông giống lời gọi hàm. Tương tự macro `macro_rules!`, chúng linh hoạt hơn hàm thông thường; ví dụ, chúng có thể nhận số lượng đối số không xác định trước. Tuy nhiên, macro `macro_rules!` chỉ có thể được định nghĩa bằng cú pháp kiểu `match` như ta đã bàn ở mục [“Declarative Macro cho Metaprogramming tổng quát”][decl]<!-- ignore --> phía trên. Macro dạng hàm nhận một tham số `TokenStream`, và phần định nghĩa của nó thao tác trên `TokenStream` đó bằng code Rust giống như hai loại procedural macro còn lại. Một ví dụ về macro dạng hàm là macro `sql!` có thể được gọi như sau:

```rust,ignore
let sql = sql!(SELECT * FROM posts WHERE id=1);
```

Macro này sẽ phân tích câu lệnh SQL bên trong và kiểm tra xem cú pháp của nó có hợp lệ hay không—một xử lý phức tạp hơn nhiều so với khả năng của macro `macro_rules!`. Macro `sql!` sẽ được định nghĩa như sau:

```rust,ignore
#[proc_macro]
pub fn sql(input: TokenStream) -> TokenStream {
```

Định nghĩa này giống với chữ ký của macro `derive` tuỳ chỉnh: ta nhận vào các token nằm trong cặp dấu ngoặc đơn và trả về đoạn code mà ta muốn sinh ra.

<a id="summary"></a>

## Tổng kết

Phù! Giờ bạn đã có thêm trong hộp đồ nghề một loạt tính năng của Rust mà tuy không phải lúc nào cũng dùng tới, nhưng sẽ biết chúng luôn sẵn sàng cho những hoàn cảnh rất đặc thù. Chúng ta đã giới thiệu nhiều chủ đề phức tạp để khi bạn bắt gặp chúng trong gợi ý của thông báo lỗi hoặc trong code của người khác, bạn có thể nhận diện được ngay các khái niệm và cú pháp này. Hãy dùng chương này như tài liệu tra cứu dẫn lối tới các giải pháp khi cần.

Tiếp theo, chúng ta sẽ đưa tất cả những gì đã thảo luận xuyên suốt cuốn sách vào thực tế và thực hiện thêm một dự án nữa!

[ref]: ../reference/macros-by-example.html
[tlborm]: https://veykril.github.io/tlborm/
[syn]: https://crates.io/crates/syn
[quote]: https://crates.io/crates/quote
[syn-docs]: https://docs.rs/syn/2.0/syn/struct.DeriveInput.html
[quote-docs]: https://docs.rs/quote
[decl]: #declarative-macros-with-macro_rules-for-general-metaprogramming
