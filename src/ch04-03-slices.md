<a id="the-slice-type"></a>

## Kiểu Slice

_Slice_ cho phép bạn tham chiếu tới một chuỗi các phần tử liên tiếp nhau trong
một [collection](ch08-00-common-collections.md)<!-- ignore -->. Slice là một
dạng reference, nên nó không có ownership.

Đây là một bài toán lập trình nhỏ: hãy viết một hàm nhận vào một chuỗi gồm các
từ phân tách nhau bởi dấu cách và trả về từ đầu tiên mà nó tìm thấy trong chuỗi
đó. Nếu hàm không tìm thấy dấu cách nào trong chuỗi, nghĩa là toàn bộ chuỗi chỉ
có một từ, vì vậy cần trả về cả chuỗi đó.

> Note: Để giới thiệu về slice, trong mục này chúng ta tạm giả định chỉ làm
> việc với ký tự ASCII; phần thảo luận kỹ lưỡng hơn về cách xử lý UTF-8 nằm ở
> mục [“Lưu trữ văn bản mã hoá UTF-8 với String”][strings]<!-- ignore --> trong
> Chương 8.

Hãy cùng phân tích cách viết chữ ký (*signature*) của hàm này khi chưa dùng
slice, để hiểu rõ bài toán mà slice sẽ giải quyết:

```rust,ignore
fn first_word(s: &String) -> ?
```

Hàm `first_word` có một tham số kiểu `&String`. Ta không cần ownership, nên
cách này ổn. (Trong Rust chuẩn mực, các hàm không lấy ownership của đối số trừ
khi thực sự cần, và lý do cho điều đó sẽ dần sáng tỏ khi ta đi tiếp.) Nhưng ta
nên trả về giá trị gì? Ta chưa thực sự có cách nào để nói về *một phần* của
chuỗi. Tuy nhiên, ta có thể trả về chỉ số (*index*) kết thúc của từ, được đánh
dấu bằng một dấu cách. Hãy thử cách đó như trong Listing 4-7.

<Listing number="4-7" file-name="src/main.rs" caption="Hàm `first_word` trả về một giá trị chỉ số byte trong tham số `String`">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-07/src/main.rs:here}}
```

</Listing>

Vì cần duyệt qua từng phần tử của `String` và kiểm tra xem giá trị nào là dấu
cách, chúng ta sẽ chuyển `String` sang một mảng byte bằng method `as_bytes`.

```rust,ignore
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-07/src/main.rs:as_bytes}}
```

Tiếp theo, ta tạo một iterator duyệt qua mảng byte bằng method `iter`:

```rust,ignore
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-07/src/main.rs:iter}}
```

Chúng ta sẽ bàn chi tiết hơn về iterator trong [Chương 13][ch13]<!-- ignore -->.
Hiện tại, chỉ cần biết rằng `iter` là một method trả về từng phần tử trong một
collection, còn `enumerate` gói kết quả của `iter` lại và trả về từng phần tử
dưới dạng một tuple. Phần tử đầu tiên của tuple do `enumerate` trả về là chỉ số
(*index*), và phần tử thứ hai là một reference trỏ tới phần tử đó. Cách này
tiện hơn việc ta tự tính chỉ số.

Vì method `enumerate` trả về một tuple, ta có thể dùng pattern để phân rã
(*destructure*) tuple đó. Chúng ta sẽ thảo luận sâu hơn về pattern trong
[Chương 6][ch6]<!-- ignore -->. Trong vòng lặp `for`, ta chỉ định một pattern
có `i` cho chỉ số trong tuple và `&item` cho từng byte đơn lẻ trong tuple. Vì
ta nhận được một reference tới phần tử từ `.iter().enumerate()`, nên ta dùng `&`
trong pattern.

Bên trong vòng lặp `for`, ta tìm byte đại diện cho dấu cách bằng cú pháp byte
literal. Nếu tìm thấy dấu cách, ta trả về vị trí đó. Ngược lại, ta trả về độ
dài của chuỗi bằng `s.len()`.

```rust,ignore
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-07/src/main.rs:inside_for}}
```

Giờ chúng ta đã có cách tìm ra chỉ số kết thúc của từ đầu tiên trong chuỗi,
nhưng lại nảy sinh một vấn đề. Ta đang trả về một giá trị `usize` đứng riêng
lẻ, mà con số này chỉ có ý nghĩa trong ngữ cảnh của `&String`. Nói cách khác,
vì nó là một giá trị tách biệt khỏi `String`, không có gì đảm bảo rằng nó sẽ
còn hợp lệ sau này. Hãy xét chương trình ở Listing 4-8 sử dụng hàm `first_word`
từ Listing 4-7.

<Listing number="4-8" file-name="src/main.rs" caption="Lưu kết quả trả về từ lời gọi hàm `first_word` rồi sau đó thay đổi nội dung của `String`">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-08/src/main.rs:here}}
```

</Listing>

Chương trình này biên dịch không hề báo lỗi và vẫn biên dịch được ngay cả khi
ta dùng `word` sau khi gọi `s.clear()`. Vì `word` hoàn toàn không gắn kết gì
với trạng thái của `s`, `word` vẫn giữ giá trị `5`. Ta có thể dùng giá trị `5`
đó với biến `s` để thử trích xuất từ đầu tiên ra, nhưng đó sẽ là một bug bởi
vì nội dung của `s` đã thay đổi kể từ lúc ta lưu `5` vào `word`.

Việc phải lo lắng chuyện chỉ số trong `word` bị lệch pha với dữ liệu trong `s`
vừa rườm rà vừa dễ gây lỗi! Việc quản lý các chỉ số này còn mong manh hơn nữa
nếu ta viết một hàm `second_word`. Chữ ký của nó sẽ phải trông như sau:

```rust,ignore
fn second_word(s: &String) -> (usize, usize) {
```

Lúc này ta phải theo dõi cả chỉ số bắt đầu _lẫn_ chỉ số kết thúc, và ta lại có
thêm nhiều giá trị được tính toán từ dữ liệu ở một trạng thái cụ thể nhưng hoàn
toàn không gắn liền với trạng thái đó. Ta có ba biến rời rạc trôi nổi cần phải
được giữ đồng bộ với nhau.

May mắn thay, Rust có một giải pháp cho vấn đề này: *string slice*.

<a id="string-slices"></a>

### String Slice

Một _string slice_ là một reference tới một chuỗi các phần tử liên tiếp nhau
của một `String`, và nó trông như thế này:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-17-slice/src/main.rs:here}}
```

Thay vì là một reference tới toàn bộ `String`, `hello` là một reference tới một
phần của `String`, được chỉ định trong phần bổ sung `[0..5]`. Ta tạo slice bằng
cách dùng một khoảng (*range*) đặt trong cặp ngoặc vuông theo dạng
`[starting_index..ending_index]`, trong đó _`starting_index`_ là vị trí đầu
tiên trong slice và _`ending_index`_ lớn hơn vị trí cuối cùng trong slice một
đơn vị. Bên trong, cấu trúc dữ liệu slice lưu trữ vị trí bắt đầu và độ dài của
slice, tương ứng với _`ending_index`_ trừ đi _`starting_index`_. Vì vậy, trong
trường hợp `let world = &s[6..11];`, `world` sẽ là một slice chứa một pointer
trỏ tới byte tại chỉ số 6 của `s` với giá trị độ dài là `5`.

Hình 4-7 minh hoạ điều này dưới dạng sơ đồ.

<img alt="Ba bảng: một bảng biểu diễn dữ liệu trên stack của s, trỏ tới byte ở
chỉ số 0 trong bảng dữ liệu chuỗi &quot;hello world&quot; trên heap. Bảng thứ
ba biểu diễn dữ liệu trên stack của slice world, có giá trị độ dài là 5 và trỏ
tới byte thứ 6 của bảng dữ liệu trên heap." src="img/trpl04-07.svg"
class="center" style="width: 50%;" />

<span class="caption">Hình 4-7: Một string slice tham chiếu tới một phần của
`String`</span>

Với cú pháp khoảng `..` của Rust, nếu muốn bắt đầu từ chỉ số 0, bạn có thể bỏ
qua giá trị đứng trước hai dấu chấm. Nói cách khác, hai cách viết sau tương
đương nhau:

```rust
let s = String::from("hello");

let slice = &s[0..2];
let slice = &s[..2];
```

Tương tự, nếu slice của bạn bao gồm byte cuối cùng của `String`, bạn có thể bỏ
qua số ở phía sau. Nghĩa là hai cách viết sau tương đương nhau:

```rust
let s = String::from("hello");

let len = s.len();

let slice = &s[3..len];
let slice = &s[3..];
```

Bạn cũng có thể bỏ qua cả hai giá trị để lấy slice của toàn bộ chuỗi. Do đó,
hai cách viết sau tương đương nhau:

```rust
let s = String::from("hello");

let len = s.len();

let slice = &s[0..len];
let slice = &s[..];
```

> Note: Các chỉ số khoảng của string slice phải nằm tại ranh giới ký tự UTF-8
> hợp lệ. Nếu bạn cố tạo một string slice nằm giữa một ký tự nhiều byte, chương
> trình của bạn sẽ thoát với một thông báo lỗi.

Với toàn bộ thông tin trên trong đầu, hãy viết lại `first_word` để trả về một
slice. Kiểu biểu thị cho “string slice” được viết là `&str`:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-18-first-word-slice/src/main.rs:here}}
```

</Listing>

Ta lấy chỉ số kết thúc của từ theo cách tương tự như trong Listing 4-7, bằng
cách tìm vị trí xuất hiện đầu tiên của dấu cách. Khi tìm thấy dấu cách, ta trả
về một string slice dùng điểm đầu của chuỗi và chỉ số của dấu cách làm chỉ số
bắt đầu và chỉ số kết thúc.

Bây giờ khi gọi `first_word`, ta nhận lại một giá trị duy nhất gắn chặt với dữ
liệu gốc. Giá trị đó gồm một reference trỏ tới điểm bắt đầu của slice và số
lượng phần tử trong slice.

Việc trả về một slice cũng hoạt động tốt cho hàm `second_word`:

```rust,ignore
fn second_word(s: &String) -> &str {
```

Lúc này ta đã có một API mạch lạc và khó dùng sai hơn nhiều vì compiler sẽ đảm
bảo các reference trỏ vào `String` luôn hợp lệ. Bạn còn nhớ bug trong chương
trình ở Listing 4-8 khi ta lấy được chỉ số cuối từ đầu tiên rồi lại xoá sạch
chuỗi khiến chỉ số đó trở nên vô hiệu không? Đoạn code đó sai về mặt logic
nhưng lại không hiện bất kỳ lỗi nào ngay lập tức. Vấn đề chỉ lộ ra sau đó nếu
ta tiếp tục dùng chỉ số từ đầu tiên với một chuỗi đã bị làm rỗng. Slice khiến
bug này trở thành bất khả thi và báo cho ta biết sớm hơn nhiều rằng code đang
có vấn đề. Sử dụng phiên bản `first_word` trả về slice sẽ gây ra lỗi biên dịch:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-19-slice-error/src/main.rs:here}}
```

</Listing>

Đây là lỗi từ compiler:

```console
{{#include ../listings/ch04-understanding-ownership/no-listing-19-slice-error/output.txt}}
```

Hãy nhớ lại các quy tắc borrowing: nếu ta đang có một immutable reference tới
một thứ gì đó, ta không thể đồng thời lấy thêm một mutable reference tới nó. Vì
`clear` cần cắt ngắn `String`, nó cần phải lấy một mutable reference. Lệnh
`println!` sau lời gọi `clear` lại sử dụng reference trong `word`, nên immutable
reference đó vẫn phải đang hoạt động tại thời điểm ấy. Rust không cho phép
mutable reference trong `clear` và immutable reference trong `word` cùng tồn
tại tại một thời điểm, nên quá trình biên dịch thất bại. Rust không chỉ giúp API
của chúng ta dễ sử dụng hơn, mà còn loại bỏ cả một lớp lỗi ngay từ thời điểm
biên dịch!

<!-- Old headings. Do not remove or links may break. -->

<a id="string-literals-are-slices"></a>
<a id="string-literals-as-slices"></a>

#### String Literal là Slice

Nhắc lại là trước đây chúng ta đã nói về việc string literal được lưu bên trong
file binary. Giờ đã biết về slice, chúng ta có thể hiểu đúng bản chất của
string literal:

```rust
let s = "Hello, world!";
```

Kiểu của `s` ở đây là `&str`: nó là một slice trỏ tới đúng vị trí đó bên trong
file binary. Đây cũng là lý do string literal có tính immutable; `&str` là một
immutable reference.

<a id="string-slices-as-parameters"></a>

#### String Slice làm tham số

Biết được rằng bạn có thể lấy slice của cả literal lẫn giá trị `String` dẫn
chúng ta tới một cải tiến nữa cho `first_word`, đó là chữ ký của nó:

```rust,ignore
fn first_word(s: &String) -> &str {
```

Một Rustacean dày dạn kinh nghiệm hơn sẽ viết chữ ký như trong Listing 4-9 thay
vì như trên, vì nó cho phép ta dùng cùng một hàm cho cả giá trị `&String` lẫn
giá trị `&str`.

<Listing number="4-9" caption="Cải tiến hàm `first_word` bằng cách dùng string slice làm kiểu cho tham số `s`">

```rust,ignore
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-09/src/main.rs:here}}
```

</Listing>

Nếu ta có một string slice, ta có thể truyền thẳng nó vào hàm. Nếu ta có một
`String`, ta có thể truyền một slice của `String` đó hoặc truyền một reference
tới `String` đó. Sự linh hoạt này tận dụng cơ chế *deref coercion* — một tính
năng chúng ta sẽ tìm hiểu ở mục [“Sử dụng Deref Coercion trong Hàm và
Method”][deref-coercions]<!--
ignore --> trong Chương 15.

Định nghĩa hàm nhận một string slice thay vì một reference tới `String` giúp
API của chúng ta tổng quát và hữu ích hơn mà không làm mất đi bất kỳ chức năng
nào:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-09/src/main.rs:usage}}
```

</Listing>

<a id="other-slices"></a>

### Các kiểu Slice khác

Như bạn có thể đoán, string slice chỉ dành riêng cho chuỗi. Nhưng còn có một
kiểu slice tổng quát hơn nữa. Hãy xét mảng (*array*) sau:

```rust
let a = [1, 2, 3, 4, 5];
```

Cũng giống như khi ta muốn tham chiếu tới một phần của chuỗi, ta có thể muốn
tham chiếu tới một phần của mảng. Ta sẽ làm như sau:

```rust
let a = [1, 2, 3, 4, 5];

let slice = &a[1..3];

assert_eq!(slice, &[2, 3]);
```

Slice này có kiểu là `&[i32]`. Nó hoạt động giống hệt cách string slice hoạt
động, bằng cách lưu một reference tới phần tử đầu tiên và một độ dài. Bạn sẽ
dùng kiểu slice này cho đủ loại collection khác nhau. Chúng ta sẽ bàn chi tiết
về những collection đó khi nói tới vector ở Chương 8.

<a id="summary"></a>

## Tổng kết

Các khái niệm ownership, borrowing và slice đảm bảo an toàn bộ nhớ cho các
chương trình Rust ngay tại thời điểm biên dịch. Ngôn ngữ Rust trao cho bạn
quyền kiểm soát việc sử dụng bộ nhớ tương tự như các ngôn ngữ lập trình hệ thống
khác. Nhưng việc chủ sở hữu (*owner*) của dữ liệu tự động dọn dẹp dữ liệu đó
khi owner ra khỏi scope đồng nghĩa với việc bạn không cần phải viết thêm và gỡ
lỗi những đoạn code phụ để có được quyền kiểm soát này.

Ownership ảnh hưởng tới cách hoạt động của rất nhiều phần khác trong Rust, vì
vậy chúng ta sẽ tiếp tục nhắc tới các khái niệm này xuyên suốt phần còn lại
của cuốn sách. Hãy chuyển sang Chương 5 để xem cách nhóm nhiều mẩu dữ liệu lại
với nhau trong một `struct`.

[ch13]: ch13-02-iterators.html
[ch6]: ch06-02-match.html#patterns-that-bind-to-values
[strings]: ch08-02-strings.html#storing-utf-8-encoded-text-with-strings
[deref-coercions]: ch15-02-deref.html#using-deref-coercions-in-functions-and-methods
