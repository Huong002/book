<a id="data-types"></a>

## Kiểu dữ liệu

Mọi giá trị trong Rust đều thuộc về một _kiểu dữ liệu_ (_data type_) nhất định; kiểu này cho Rust biết loại dữ liệu nào đang được chỉ định để ngôn ngữ biết cách làm việc với dữ liệu đó. Chúng ta sẽ xem xét hai nhóm kiểu dữ liệu: vô hướng (*scalar*) và phức hợp (*compound*).

Hãy nhớ rằng Rust là một ngôn ngữ _định kiểu tĩnh_ (_statically typed_), nghĩa là trình biên dịch phải biết kiểu của tất cả các biến ngay tại thời điểm biên dịch. Compiler thường có thể tự suy luận (*infer*) kiểu dữ liệu bạn muốn dùng dựa trên giá trị và cách bạn sử dụng nó. Trong những trường hợp có nhiều kiểu cùng khả thi, chẳng hạn như khi chúng ta chuyển đổi một `String` sang kiểu số bằng `parse` ở mục [“So sánh số đoán với số bí mật”][comparing-the-guess-to-the-secret-number]<!-- ignore --> trong Chương 2, chúng ta bắt buộc phải thêm chú thích kiểu (*type annotation*), như sau:

```rust
let guess: u32 = "42".parse().expect("Not a number!");
```

Nếu không thêm chú thích kiểu `: u32` như trong đoạn mã trên, Rust sẽ hiển thị thông báo lỗi sau, cho biết compiler cần thêm thông tin từ chúng ta để biết ta muốn sử dụng kiểu nào:

```console
{{#include ../listings/ch03-common-programming-concepts/output-only-01-no-type-annotations/output.txt}}
```

Bạn sẽ gặp nhiều dạng chú thích kiểu khác nhau cho các kiểu dữ liệu khác.

<a id="scalar-types"></a>

### Các kiểu vô hướng (Scalar)

Kiểu _vô hướng_ (_scalar_) đại diện cho một giá trị đơn lẻ. Rust có bốn kiểu scalar cơ bản: số nguyên (*integer*), số dấu phẩy động (*floating-point*), Boolean và ký tự (*character*). Có lẽ bạn đã quen thuộc với các kiểu này từ những ngôn ngữ lập trình khác. Hãy cùng đi sâu vào cách chúng hoạt động trong Rust.

<a id="integer-types"></a>

#### Kiểu số nguyên

_Số nguyên_ (_integer_) là số không có phần thập phân. Chúng ta đã dùng một kiểu số nguyên trong Chương 2, đó là kiểu `u32`. Khai báo kiểu này cho biết giá trị gắn với nó phải là một số nguyên không dấu (*unsigned integer*, còn các kiểu số nguyên có dấu bắt đầu bằng `i` thay vì `u`) chiếm 32 bit không gian lưu trữ. Bảng 3-1 liệt kê các kiểu số nguyên dựng sẵn trong Rust. Chúng ta có thể dùng bất kỳ kiểu nào trong số các biến thể kiểu này để khai báo kiểu cho một giá trị số nguyên.

<span class="caption">Bảng 3-1: Các kiểu số nguyên trong Rust</span>

| Độ dài | Có dấu (Signed) | Không dấu (Unsigned) |
| ------- | ------- | -------- |
| 8-bit   | `i8`    | `u8`     |
| 16-bit  | `i16`   | `u16`    |
| 32-bit  | `i32`   | `u32`    |
| 64-bit  | `i64`   | `u64`    |
| 128-bit | `i128`  | `u128`   |
| Phụ thuộc kiến trúc | `isize` | `usize`  |

Mỗi kiểu có thể là có dấu hoặc không dấu và có kích thước tường minh. _Có dấu_ (_signed_) và _không dấu_ (_unsigned_) đề cập đến việc con số đó có thể mang giá trị âm hay không—nói cách khác, liệu số đó có cần mang dấu đi kèm hay không (có dấu) hay nó chỉ luôn là số không âm và do đó có thể biểu diễn mà không cần dấu (không dấu). Điều này giống như khi viết số trên giấy: khi dấu quan trọng, một số được viết kèm dấu cộng hoặc dấu trừ; tuy nhiên, khi chắc chắn rằng số đó không âm, ta viết nó mà không cần dấu. Các số có dấu được lưu trữ bằng cách biểu diễn [bù hai (*two’s complement*)][twos-complement]<!-- ignore
-->.

Mỗi kiểu có dấu có thể lưu trữ các số từ −(2<sup>n − 1</sup>) đến 2<sup>n − 1</sup> − 1 (bao gồm cả hai đầu mút), trong đó _n_ là số bit mà kiểu đó sử dụng. Vì vậy, `i8` có thể lưu trữ các số từ −(2<sup>7</sup>) đến 2<sup>7</sup> − 1, tức là từ −128 đến 127. Các kiểu không dấu có thể lưu trữ các số từ 0 đến 2<sup>n</sup> − 1, nên `u8` có thể lưu trữ các số từ 0 đến 2<sup>8</sup> − 1, tức là từ 0 đến 255.

Ngoài ra, các kiểu `isize` và `usize` phụ thuộc vào kiến trúc máy tính nơi chương trình của bạn chạy: 64 bit nếu bạn đang ở trên kiến trúc 64-bit và 32 bit nếu trên kiến trúc 32-bit.

Bạn có thể viết các literal số nguyên theo bất kỳ dạng nào được trình bày trong Bảng 3-2. Lưu ý rằng các literal số có thể thuộc nhiều kiểu số học đều cho phép thêm hậu tố chỉ định kiểu, chẳng hạn như `57u8`. Các literal số cũng có thể dùng dấu `_` làm dấu phân cách trực quan để dễ đọc hơn, ví dụ `1_000`, giá trị của nó hoàn toàn giống như khi bạn viết `1000`.

<span class="caption">Bảng 3-2: Các dạng literal số nguyên trong Rust</span>

| Dạng literal số | Ví dụ |
| ---------------- | ------------- |
| Hệ thập phân (Decimal) | `98_222` |
| Hệ thập lục phân (Hex) | `0xff` |
| Hệ bát phân (Octal) | `0o77` |
| Hệ nhị phân (Binary) | `0b1111_0000` |
| Byte (chỉ `u8`) | `b'A'` |

Vậy làm thế nào để biết nên dùng kiểu số nguyên nào? Nếu bạn không chắc chắn, giá trị mặc định của Rust nhìn chung là điểm khởi đầu tốt: các kiểu số nguyên mặc định là `i32`. Tình huống chính mà bạn nên dùng `isize` hoặc `usize` là khi đánh chỉ mục (*indexing*) cho một cấu trúc tập hợp (*collection*) nào đó.

<a id="integer-overflow"></a>

> ##### Tràn số nguyên (*Integer Overflow*)
>
> Giả sử bạn có một biến kiểu `u8` có thể chứa các giá trị từ 0 đến 255. Nếu bạn cố thay đổi biến đó sang một giá trị nằm ngoài khoảng này, chẳng hạn như 256, hiện tượng _tràn số nguyên_ (_integer overflow_) sẽ xảy ra, và có thể dẫn đến một trong hai hành vi sau. Khi bạn biên dịch ở chế độ debug, Rust sẽ chèn các bước kiểm tra tràn số nguyên khiến chương trình của bạn bị _panic_ tại runtime nếu hành vi này xảy ra. Rust dùng thuật ngữ _panicking_ khi một chương trình thoát đột ngột kèm theo lỗi; chúng ta sẽ thảo luận sâu hơn về panic trong mục [“Lỗi không thể phục hồi với `panic!`”][unrecoverable-errors-with-panic]<!-- ignore --> ở Chương 9.
>
> Khi bạn biên dịch ở chế độ release với cờ `--release`, Rust _không_ chèn các bước kiểm tra tràn số nguyên gây panic. Thay vào đó, nếu tràn số xảy ra, Rust thực hiện _cuộn vòng bù hai_ (_two’s complement wrapping_). Nói ngắn gọn, các giá trị lớn hơn giá trị tối đa mà kiểu dữ liệu có thể chứa sẽ “quay vòng” về giá trị tối thiểu mà kiểu đó chứa được. Trong trường hợp của `u8`, giá trị 256 trở thành 0, giá trị 257 trở thành 1, cứ thế tiếp tục. Chương trình sẽ không panic, nhưng biến sẽ mang một giá trị có lẽ không phải là giá trị bạn mong đợi. Việc dựa dẫm vào hành vi cuộn vòng khi tràn số nguyên bị coi là một lỗi lập trình.
>
> Để xử lý tường minh khả năng tràn số, bạn có thể dùng các nhóm method sau do thư viện chuẩn cung cấp cho các kiểu số nguyên thuỷ (*primitive numeric types*):
>
> - Cuộn vòng ở mọi chế độ biên dịch với các method `wrapping_*`, chẳng hạn như
>   `wrapping_add`.
> - Trả về giá trị `None` nếu xảy ra tràn số với các method `checked_*`.
> - Trả về cả giá trị lẫn một giá trị Boolean cho biết có tràn số hay không với
>   các method `overflowing_*`.
> - Bão hoà ở giá trị tối thiểu hoặc tối đa của kiểu dữ liệu với các method
>   `saturating_*`.

<a id="floating-point-types"></a>

#### Kiểu số dấu phẩy động

Rust cũng có hai kiểu dữ liệu nguyên thuỷ cho _số dấu phẩy động_ (_floating-point numbers_), tức là các số có phần thập phân. Hai kiểu dấu phẩy động của Rust là `f32` và `f64`, có kích thước lần lượt là 32 bit và 64 bit. Kiểu mặc định là `f64` vì trên các CPU hiện đại, tốc độ xử lý của nó xấp xỉ `f32` nhưng lại cho độ chính xác cao hơn. Mọi kiểu dấu phẩy động đều có dấu.

Dưới đây là một ví dụ minh hoạ số dấu phẩy động trong thực tế:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-06-floating-point/src/main.rs}}
```

Số dấu phẩy động được biểu diễn theo chuẩn IEEE-754.

<a id="numeric-operations"></a>

#### Các phép toán số học

Rust hỗ trợ các phép toán cơ bản mà bạn vẫn kỳ vọng cho mọi kiểu số: cộng, trừ, nhân, chia và chia lấy dư. Phép chia số nguyên cắt bỏ phần thập phân hướng về 0 để ra số nguyên gần nhất. Đoạn mã sau cho thấy cách bạn sử dụng từng phép toán số học trong một câu lệnh `let`:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-07-numeric-operations/src/main.rs}}
```

Mỗi biểu thức trong các câu lệnh này sử dụng một toán tử toán học và ước lượng ra một giá trị duy nhất, sau đó giá trị này được gắn vào một biến. [Phụ lục B][appendix_b]<!-- ignore --> liệt kê đầy đủ tất cả các toán tử mà Rust cung cấp.

<a id="the-boolean-type"></a>

#### Kiểu Boolean

Giống như trong hầu hết các ngôn ngữ lập trình khác, kiểu Boolean trong Rust có hai giá trị khả dĩ: `true` và `false`. Giá trị Boolean có kích thước 1 byte. Kiểu Boolean trong Rust được chỉ định bằng `bool`. Ví dụ:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-08-boolean/src/main.rs}}
```

Cách sử dụng chính của các giá trị Boolean là thông qua câu điều kiện, chẳng hạn như biểu thức `if`. Chúng ta sẽ tìm hiểu cách biểu thức `if` hoạt động trong Rust ở mục [“Luồng điều khiển”][control-flow]<!-- ignore -->.

<a id="the-character-type"></a>

#### Kiểu ký tự

Kiểu `char` của Rust là kiểu chữ cái nguyên thuỷ nhất của ngôn ngữ. Dưới đây là một vài ví dụ khai báo các giá trị `char`:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-09-char/src/main.rs}}
```

Lưu ý rằng chúng ta viết literal `char` bằng dấu nháy đơn, ngược lại với literal chuỗi vốn sử dụng dấu nháy kép. Kiểu `char` của Rust có kích thước 4 byte và biểu diễn một giá trị vô hướng Unicode (*Unicode scalar value*), nghĩa là nó có thể biểu diễn được nhiều hơn rất nhiều so với chỉ bảng mã ASCII. Các chữ cái có dấu; ký tự tiếng Trung, tiếng Nhật và tiếng Hàn; emoji; và khoảng trắng không độ rộng (*zero-width space*) đều là những giá trị `char` hợp lệ trong Rust. Giá trị vô hướng Unicode nằm trong khoảng từ `U+0000` đến `U+D7FF` và từ `U+E000` đến `U+10FFFF` (bao gồm cả hai đầu mút). Tuy nhiên, “ký tự” (*character*) không thực sự là một khái niệm trong Unicode, nên trực giác thông thường của bạn về khái niệm “ký tự” có thể không hoàn toàn trùng khớp với `char` trong Rust. Chúng ta sẽ bàn chi tiết về chủ đề này ở mục [“Lưu trữ văn bản mã hoá UTF-8 bằng String”][strings]<!-- ignore --> trong Chương 8.

<a id="compound-types"></a>

### Các kiểu phức hợp (Compound)

_Các kiểu phức hợp_ (_compound types_) có thể nhóm nhiều giá trị vào cùng một kiểu dữ liệu. Rust có hai kiểu phức hợp nguyên thuỷ: tuple và array.

<a id="the-tuple-type"></a>

#### Kiểu Tuple

_Tuple_ là một cách tổng quát để gom một số lượng giá trị thuộc các kiểu khác nhau vào thành một kiểu phức hợp duy nhất. Tuple có độ dài cố định: một khi đã khai báo, kích thước của chúng không thể tăng thêm hay thu hẹp lại.

Chúng ta tạo một tuple bằng cách viết một danh sách các giá trị phân cách bởi dấu phẩy bên trong cặp dấu ngoặc tròn. Mỗi vị trí trong tuple có một kiểu dữ liệu riêng, và kiểu của các giá trị khác nhau trong tuple không nhất thiết phải giống nhau. Trong ví dụ này, chúng ta đã thêm các chú thích kiểu tuỳ chọn:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-10-tuples/src/main.rs}}
```

Biến `tup` gắn với toàn bộ tuple vì một tuple được xem là một phần tử phức hợp duy nhất. Để lấy từng giá trị riêng lẻ ra khỏi tuple, ta có thể dùng pattern matching (*so khớp mẫu*) để phân rã (*destructure*) giá trị tuple như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-11-destructuring-tuples/src/main.rs}}
```

Chương trình này đầu tiên tạo một tuple và gắn nó vào biến `tup`. Sau đó, nó dùng một pattern với `let` để tách `tup` thành ba biến riêng biệt là `x`, `y` và `z`. Thao tác này được gọi là _destructuring_ (phân rã) vì nó tách một tuple đơn lẻ thành ba phần. Cuối cùng, chương trình in ra giá trị của `y`, tức là `6.4`.

Chúng ta cũng có thể truy cập trực tiếp một phần tử của tuple bằng cách dùng dấu chấm (`.`) theo sau bởi chỉ số (*index*) của giá trị muốn truy cập. Ví dụ:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-12-tuple-indexing/src/main.rs}}
```

Chương trình này tạo tuple `x` và sau đó truy cập từng phần tử của tuple bằng chỉ số tương ứng của chúng. Giống như hầu hết các ngôn ngữ lập trình khác, chỉ số đầu tiên trong một tuple là 0.

Tuple không chứa bất kỳ giá trị nào có một tên gọi đặc biệt là _unit_. Giá trị này và kiểu tương ứng của nó đều được viết là `()` và biểu thị một giá trị rỗng hoặc kiểu trả về rỗng. Các biểu thức ngầm định trả về giá trị unit nếu chúng không trả về bất kỳ giá trị nào khác.

<a id="the-array-type"></a>

#### Kiểu Array

Một cách khác để có một tập hợp gồm nhiều giá trị là dùng _array_ (mảng). Khác với tuple, mọi phần tử của một array đều phải có cùng kiểu dữ liệu. Khác với array trong một số ngôn ngữ khác, array trong Rust có độ dài cố định.

Chúng ta viết các giá trị trong một array dưới dạng danh sách phân cách bởi dấu phẩy bên trong cặp dấu ngoặc vuông:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-13-arrays/src/main.rs}}
```

Array hữu ích khi bạn muốn dữ liệu của mình được cấp phát trên stack (*ngăn xếp*), tương tự như các kiểu khác mà ta đã thấy từ đầu đến giờ, thay vì trên heap (chúng ta sẽ thảo luận thêm về stack và heap ở [Chương 4][stack-and-heap]<!-- ignore -->), hoặc khi bạn muốn đảm bảo rằng mình luôn có một số lượng phần tử cố định. Tuy nhiên, array không linh hoạt bằng kiểu vector. Vector là một kiểu tập hợp tương tự do thư viện chuẩn cung cấp, _cho phép_ tăng hoặc giảm kích thước vì nội dung của nó nằm trên heap. Nếu bạn phân vân không biết nên dùng array hay vector, nhiều khả năng bạn nên dùng vector. [Chương 8][vectors]<!-- ignore --> sẽ trình bày chi tiết hơn về vector.

Dẫu vậy, array lại hữu ích hơn khi bạn biết chắc số lượng phần tử sẽ không cần thay đổi. Ví dụ, nếu bạn lưu tên các tháng trong năm trong một chương trình, có lẽ bạn sẽ dùng array thay vì vector vì bạn biết chắc nó sẽ luôn chứa 12 phần tử:

```rust
let months = ["January", "February", "March", "April", "May", "June", "July",
              "August", "September", "October", "November", "December"];
```

Bạn viết kiểu của một array bằng cặp dấu ngoặc vuông, bên trong là kiểu của từng phần tử, một dấu chấm phẩy, rồi đến số lượng phần tử trong array, như sau:

```rust
let a: [i32; 5] = [1, 2, 3, 4, 5];
```

Ở đây, `i32` là kiểu của mỗi phần tử. Sau dấu chấm phẩy, con số `5` cho biết array chứa năm phần tử.

Bạn cũng có thể khởi tạo một array mà mọi phần tử đều mang cùng một giá trị bằng cách chỉ định giá trị ban đầu, theo sau bởi dấu chấm phẩy và độ dài của array trong cặp dấu ngoặc vuông, như dưới đây:

```rust
let a = [3; 5];
```

Array có tên `a` sẽ chứa `5` phần tử và tất cả đều được gán giá trị ban đầu là `3`. Cách viết này tương đương với `let a = [3, 3, 3, 3, 3];` nhưng ngắn gọn hơn.

<!-- Old headings. Do not remove or links may break. -->
<a id="accessing-array-elements"></a>
<a id="array-element-access"></a>

#### Truy cập phần tử của array

Một array là một vùng nhớ liên tục đơn lẻ có kích thước cố định đã biết trước và có thể được cấp phát trên stack. Bạn có thể truy cập các phần tử của array bằng cách đánh chỉ mục, như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-14-array-indexing/src/main.rs}}
```

Trong ví dụ này, biến có tên `first` sẽ nhận giá trị `1` vì đó là giá trị tại chỉ số `[0]` trong array. Biến `second` sẽ nhận giá trị `2` từ chỉ số `[1]` trong array.

<a id="invalid-array-element-access"></a>

#### Truy cập phần tử array không hợp lệ

Hãy xem điều gì xảy ra nếu bạn cố truy cập một phần tử của array nằm vượt quá phần cuối của array. Giả sử bạn chạy đoạn mã sau, tương tự như trò chơi đoán số ở Chương 2, để nhận một chỉ số của array từ người dùng:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,panics
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-15-invalid-array-access/src/main.rs}}
```

Đoạn mã này biên dịch thành công. Nếu bạn chạy nó bằng `cargo run` và nhập `0`, `1`, `2`, `3`, hoặc `4`, chương trình sẽ in ra giá trị tương ứng tại chỉ số đó trong array. Ngược lại, nếu bạn nhập một số vượt quá phần cuối của array, chẳng hạn như `10`, bạn sẽ thấy kết quả đầu ra như sau:

<!-- manual-regeneration
cd listings/ch03-common-programming-concepts/no-listing-15-invalid-array-access
cargo run
10
-->

```console
thread 'main' panicked at src/main.rs:19:19:
index out of bounds: the len is 5 but the index is 10
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Chương trình đã gặp lỗi tại runtime ngay tại điểm sử dụng một giá trị không hợp lệ trong phép toán truy cập chỉ mục. Chương trình thoát ra kèm thông báo lỗi và không thực thi câu lệnh `println!` cuối cùng. Khi bạn cố truy cập một phần tử bằng chỉ mục, Rust sẽ kiểm tra xem chỉ số bạn chỉ định có nhỏ hơn độ dài của array hay không. Nếu chỉ số lớn hơn hoặc bằng độ dài array, Rust sẽ panic. Việc kiểm tra này bắt buộc phải diễn ra tại runtime, đặc biệt là trong trường hợp này, vì compiler không thể nào biết trước được người dùng sẽ nhập giá trị gì khi chạy mã sau đó.

Đây là một ví dụ thực tế về các nguyên tắc an toàn bộ nhớ của Rust. Ở nhiều ngôn ngữ bậc thấp, loại kiểm tra này không được thực hiện, và khi bạn truyền vào một chỉ số sai, vùng nhớ không hợp lệ có thể bị truy cập. Rust bảo vệ bạn khỏi loại lỗi này bằng cách lập tức thoát chương trình thay vì cho phép truy cập bộ nhớ và tiếp tục chạy. Chương 9 sẽ bàn sâu hơn về error handling (*xử lý lỗi*) trong Rust và cách bạn có thể viết mã nguồn dễ đọc, an toàn mà không bị panic hay cho phép truy cập vùng nhớ không hợp lệ.

[comparing-the-guess-to-the-secret-number]: ch02-00-guessing-game-tutorial.html#comparing-the-guess-to-the-secret-number
[twos-complement]: https://en.wikipedia.org/wiki/Two%27s_complement
[control-flow]: ch03-05-control-flow.html#control-flow
[strings]: ch08-02-strings.html#storing-utf-8-encoded-text-with-strings
[stack-and-heap]: ch04-01-what-is-ownership.html#the-stack-and-the-heap
[vectors]: ch08-01-vectors.html
[unrecoverable-errors-with-panic]: ch09-01-unrecoverable-errors-with-panic.html
[appendix_b]: appendix-02-operators.md
