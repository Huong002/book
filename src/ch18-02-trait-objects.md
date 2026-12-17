<!-- Old headings. Do not remove or links may break. -->

<a id="using-trait-objects-that-allow-for-values-of-different-types"></a>
<a id="using-trait-objects-to-abstract-over-shared-behavior"></a>

## Sử dụng Trait Object để trừu tượng hoá hành vi dùng chung

Ở Chương 8, chúng ta đã đề cập rằng một hạn chế của vector là chúng chỉ có thể
lưu trữ các phần tử thuộc cùng một kiểu. Trong Listing 8-9, ta đã tạo một giải
pháp thay thế bằng cách định nghĩa enum `SpreadsheetCell` với các variant để
chứa số nguyên, số thực và văn bản. Nhờ đó, ta có thể lưu nhiều kiểu dữ liệu
khác nhau trong mỗi ô mà vẫn có một vector biểu diễn cả một hàng các ô. Đây là
một giải pháp hoàn toàn ổn khi tập hợp các kiểu có thể thay thế cho nhau là cố
định và đã được biết trước tại thời điểm biên dịch.

Tuy nhiên, đôi khi chúng ta muốn người dùng thư viện của mình có thể mở rộng
tập các kiểu hợp lệ trong một tình huống cụ thể. Để minh hoạ cách đạt được điều
này, ta sẽ tạo một ví dụ về công cụ giao diện người dùng đồ hoạ (GUI) duyệt qua
một danh sách các thành phần và gọi method `draw` trên từng thành phần để vẽ nó
lên màn hình — một kỹ thuật phổ biến của các công cụ GUI. Chúng ta sẽ tạo một
library crate tên là `gui` chứa cấu trúc của một thư viện GUI. Crate này có thể
bao gồm sẵn một số kiểu cho mọi người sử dụng, chẳng hạn như `Button` hoặc
`TextField`. Ngoài ra, người dùng `gui` sẽ muốn tạo thêm các kiểu riêng của họ
có thể vẽ được: ví dụ, một lập trình viên có thể thêm `Image`, và một người khác
có thể thêm `SelectBox`.

Tại thời điểm viết thư viện, chúng ta không thể biết và định nghĩa sẵn tất cả
các kiểu mà lập trình viên khác có thể muốn tạo. Nhưng ta biết chắc rằng `gui`
cần theo dõi nhiều giá trị thuộc các kiểu khác nhau, và cần gọi một method
`draw` trên mỗi giá trị thuộc các kiểu khác nhau đó. Nó không cần biết chính xác
điều gì sẽ xảy ra khi ta gọi method `draw`, chỉ cần biết giá trị đó có sẵn
method ấy để gọi là đủ.

Để làm điều này trong một ngôn ngữ có tính kế thừa, chúng ta có thể định nghĩa
một class tên là `Component` có một method tên là `draw`. Các class khác như
`Button`, `Image` và `SelectBox` sẽ kế thừa từ `Component` và qua đó kế thừa
method `draw`. Mỗi class có thể ghi đè method `draw` để định nghĩa hành vi tuỳ
chỉnh của riêng nó, nhưng framework có thể xử lý tất cả các kiểu đó như thể
chúng là các instance của `Component` và gọi `draw` trên chúng. Nhưng vì Rust
không có tính kế thừa, chúng ta cần một cách khác để tổ chức thư viện `gui` sao
cho người dùng có thể tạo các kiểu mới tương thích với thư viện.

<a id="defining-a-trait-for-common-behavior"></a>

### Định nghĩa một Trait cho hành vi chung

Để triển khai hành vi mà chúng ta muốn `gui` có, ta sẽ định nghĩa một trait tên
là `Draw` với một method tên là `draw`. Sau đó, ta có thể định nghĩa một vector
nhận một trait object. Một _trait object_ trỏ tới cả một instance của kiểu
implement trait mà ta chỉ định lẫn một bảng dùng để tra cứu các method của trait
trên kiểu đó tại runtime. Chúng ta tạo một trait object bằng cách chỉ định một
loại pointer nào đó, chẳng hạn như reference hoặc smart pointer `Box<T>`, rồi
đến từ khoá `dyn`, và sau đó là trait tương ứng. (Chúng ta sẽ giải thích lý do
trait object phải dùng pointer ở mục [“Các kiểu có kích thước động và Trait
`Sized`”][dynamically-sized]<!-- ignore --> trong Chương 20.) Ta có thể dùng
trait object thay cho kiểu generic hoặc kiểu cụ thể. Bất cứ nơi nào ta dùng
trait object, hệ thống kiểu của Rust sẽ đảm bảo tại thời điểm biên dịch rằng mọi
giá trị dùng trong ngữ cảnh đó đều implement trait của trait object. Nhờ vậy,
ta không cần phải biết trước mọi kiểu có thể có tại thời điểm biên dịch.

Chúng ta đã từng đề cập rằng trong Rust, ta tránh gọi struct và enum là “đối
tượng” (*object*) để phân biệt với đối tượng trong các ngôn ngữ khác. Trong một
struct hoặc enum, dữ liệu ở các trường của struct và hành vi trong các khối
`impl` được tách riêng, trong khi ở các ngôn ngữ khác, dữ liệu và hành vi gộp
chung vào một khái niệm thường được gọi là đối tượng. Trait object khác với đối
tượng trong các ngôn ngữ khác ở chỗ ta không thể thêm dữ liệu vào một trait
object. Trait object không đa dụng theo kiểu đối tượng ở các ngôn ngữ khác: mục
đích cụ thể của chúng là cho phép trừu tượng hoá trên hành vi dùng chung.

Listing 18-3 trình bày cách định nghĩa một trait tên là `Draw` với một method
tên là `draw`.

<Listing number="18-3" file-name="src/lib.rs" caption="Định nghĩa của trait `Draw`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-03/src/lib.rs}}
```

</Listing>

Cú pháp này hẳn đã quen thuộc với bạn từ những phần thảo luận về cách định
nghĩa trait ở Chương 10. Tiếp theo là một cú pháp mới: Listing 18-4 định nghĩa
một struct tên là `Screen` chứa một vector tên là `components`. Vector này có
kiểu `Box<dyn Draw>`, chính là một trait object; nó là đại diện giữ chỗ cho bất
kỳ kiểu nào nằm bên trong `Box` mà implement trait `Draw`.

<Listing number="18-4" file-name="src/lib.rs" caption="Định nghĩa của struct `Screen` với trường `components` chứa một vector các trait object implement trait `Draw`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-04/src/lib.rs:here}}
```

</Listing>

Trên struct `Screen`, chúng ta sẽ định nghĩa một method tên là `run` để gọi
method `draw` trên từng phần tử trong `components`, như minh hoạ ở Listing 18-5.

<Listing number="18-5" file-name="src/lib.rs" caption="Method `run` trên `Screen` gọi method `draw` trên từng component">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-05/src/lib.rs:here}}
```

</Listing>

Cách này hoạt động khác với việc định nghĩa một struct sử dụng tham số kiểu
generic kèm trait bound. Một tham số kiểu generic tại một thời điểm chỉ có thể
được thay thế bằng duy nhất một kiểu cụ thể, trong khi trait object cho phép
nhiều kiểu cụ thể cùng đảm nhận vị trí của trait object tại runtime. Chẳng hạn,
ta có thể đã định nghĩa struct `Screen` bằng kiểu generic và trait bound như
trong Listing 18-6.

<Listing number="18-6" file-name="src/lib.rs" caption="Một cách triển khai khác của struct `Screen` và method `run` sử dụng generic và trait bound">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-06/src/lib.rs:here}}
```

</Listing>

Cách này giới hạn chúng ta chỉ có thể tạo một instance `Screen` có danh sách
component toàn là kiểu `Button` hoặc toàn là kiểu `TextField`. Nếu bạn chỉ bao
giờ cần các collection đồng nhất (*homogeneous*), việc dùng generic và trait
bound sẽ được ưu tiên hơn vì các định nghĩa sẽ được đơn hình hoá
(*monomorphized*) tại thời điểm biên dịch để sử dụng các kiểu cụ thể.

Ngược lại, với cách dùng trait object, một instance `Screen` có thể giữ một
`Vec<T>` chứa cả `Box<Button>` lẫn `Box<TextField>`. Hãy cùng xem cách này hoạt
động ra sao, rồi sau đó ta sẽ bàn về ảnh hưởng tới hiệu năng tại runtime.

<a id="implementing-the-trait"></a>

### Triển khai Trait

Bây giờ chúng ta sẽ thêm một số kiểu implement trait `Draw`. Ta sẽ cung cấp sẵn
kiểu `Button`. Một lần nữa, việc thực sự xây dựng một thư viện GUI nằm ngoài
phạm vi cuốn sách này, nên method `draw` sẽ không có phần triển khai hữu ích
nào trong thân hàm. Để hình dung phần triển khai có thể trông như thế nào,
struct `Button` có thể có các trường `width`, `height` và `label`, như trình
bày ở Listing 18-7.

<Listing number="18-7" file-name="src/lib.rs" caption="Struct `Button` implement trait `Draw`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-07/src/lib.rs:here}}
```

</Listing>

Các trường `width`, `height` và `label` trên `Button` sẽ khác với các trường
trên những component khác; chẳng hạn, kiểu `TextField` có thể có các trường
tương tự cộng thêm trường `placeholder`. Mỗi kiểu chúng ta muốn vẽ lên màn hình
đều sẽ implement trait `Draw` nhưng dùng phần code khác nhau trong method `draw`
để định nghĩa cách vẽ riêng cho kiểu đó, như `Button` ở đây (không bao gồm phần
code GUI thực tế, như đã đề cập). Chẳng hạn, kiểu `Button` có thể có thêm một
khối `impl` khác chứa các method liên quan đến những gì xảy ra khi người dùng
nhấn nút. Những method như vậy sẽ không áp dụng cho các kiểu như `TextField`.

Nếu ai đó sử dụng thư viện của chúng ta quyết định implement một struct
`SelectBox` có các trường `width`, `height` và `options`, họ cũng sẽ implement
trait `Draw` trên kiểu `SelectBox`, như minh hoạ ở Listing 18-8.

<Listing number="18-8" file-name="src/main.rs" caption="Một crate khác sử dụng `gui` và implement trait `Draw` trên struct `SelectBox`">

```rust,ignore
{{#rustdoc_include ../listings/ch18-oop/listing-18-08/src/main.rs:here}}
```

</Listing>

Người dùng thư viện của chúng ta giờ đây có thể viết hàm `main` để tạo một
instance `Screen`. Vào instance `Screen` đó, họ có thể thêm một `SelectBox` và
một `Button` bằng cách đặt mỗi giá trị vào trong một `Box<T>` để trở thành một
trait object. Sau đó họ có thể gọi method `run` trên instance `Screen`, và nó sẽ
gọi `draw` trên từng component. Listing 18-9 minh hoạ phần triển khai này.

<Listing number="18-9" file-name="src/main.rs" caption="Sử dụng trait object để lưu các giá trị thuộc những kiểu khác nhau cùng implement một trait">

```rust,ignore
{{#rustdoc_include ../listings/ch18-oop/listing-18-09/src/main.rs:here}}
```

</Listing>

Khi viết thư viện, chúng ta không hề biết trước rằng sẽ có người thêm kiểu
`SelectBox`, nhưng phần triển khai `Screen` của ta vẫn có thể thao tác trên kiểu
mới đó và vẽ nó ra bởi vì `SelectBox` implement trait `Draw`, nghĩa là nó có
implement method `draw`.

Ý tưởng này — chỉ quan tâm tới những thông điệp mà một giá trị phản hồi thay vì
kiểu cụ thể của giá trị đó — tương đồng với khái niệm _duck typing_ trong các
ngôn ngữ định kiểu động: nếu nó đi như vịt và kêu như vịt, thì hẳn nó là một
con vịt! Trong phần triển khai `run` trên `Screen` ở Listing 18-5, `run` không
cần biết kiểu cụ thể của từng component là gì. Nó không kiểm tra xem một
component là instance của `Button` hay `SelectBox`, mà chỉ gọi method `draw`
trên component đó. Bằng cách chỉ định `Box<dyn Draw>` làm kiểu của các giá trị
trong vector `components`, chúng ta đã định nghĩa `Screen` chỉ chấp nhận những
giá trị có thể gọi method `draw` lên được.

Ưu điểm của việc dùng trait object và hệ thống kiểu của Rust để viết code tương
tự như code dùng duck typing là chúng ta không bao giờ phải kiểm tra tại
runtime xem một giá trị có implement một method cụ thể hay không, hay lo gặp
lỗi nếu gọi một method mà giá trị đó không implement. Rust sẽ không biên dịch
code của chúng ta nếu các giá trị không implement những trait mà trait object
yêu cầu.

Ví dụ, Listing 18-10 cho thấy điều gì xảy ra nếu chúng ta thử tạo một `Screen`
với một `String` làm component.

<Listing number="18-10" file-name="src/main.rs" caption="Thử sử dụng một kiểu không implement trait của trait object">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch18-oop/listing-18-10/src/main.rs}}
```

</Listing>

Chúng ta sẽ nhận được lỗi sau vì `String` không implement trait `Draw`:

```console
{{#include ../listings/ch18-oop/listing-18-10/output.txt}}
```

Thông báo lỗi này cho chúng ta biết rằng hoặc là ta đang truyền vào `Screen`
một thứ mà ta không có ý định truyền và cần truyền một kiểu khác, hoặc là ta
nên implement `Draw` cho `String` để `Screen` có thể gọi `draw` trên nó.

<!-- Old headings. Do not remove or links may break. -->

<a id="trait-objects-perform-dynamic-dispatch"></a>
<a id="performing-dynamic-dispatch"></a>

### Thực hiện Dynamic Dispatch

Hãy nhớ lại trong mục [“Hiệu năng của code sử dụng
Generic”][performance-of-code-using-generics]<!-- ignore --> ở Chương 10 khi ta
thảo luận về quá trình đơn hình hoá (*monomorphization*) mà compiler thực hiện
trên generic: compiler sinh ra các bản triển khai không phải generic của hàm và
method cho từng kiểu cụ thể được dùng thay cho tham số kiểu generic. Đoạn code
sinh ra từ quá trình đơn hình hoá thực hiện _static dispatch_ (*điều phối tĩnh*),
tức là compiler biết chính xác method nào đang được gọi ngay tại thời điểm biên
dịch. Ngược lại với điều đó là _dynamic dispatch_ (*điều phối động*), tức là
compiler không thể biết tại thời điểm biên dịch xem method nào đang được gọi.
Trong các trường hợp dynamic dispatch, compiler sinh ra đoạn code để xác định
method cần gọi tại runtime.

Khi sử dụng trait object, Rust bắt buộc phải dùng dynamic dispatch. Compiler
không biết hết mọi kiểu có thể được dùng với đoạn code sử dụng trait object, nên
nó không thể biết phải gọi method được implement trên kiểu nào. Thay vào đó, tại
runtime, Rust sử dụng các pointer bên trong trait object để xác định method cần
gọi. Việc tra cứu này phát sinh một chi phí hiệu năng tại runtime mà static
dispatch không gặp phải. Dynamic dispatch cũng ngăn compiler chọn inline code
của một method, từ đó cản trở một số phép tối ưu hoá, đồng thời Rust có một số
quy tắc về việc bạn có thể và không thể dùng dynamic dispatch ở đâu, gọi là
_tính tương thích với dyn_ (_dyn compatibility_). Những quy tắc đó nằm ngoài
phạm vi phần thảo luận này, nhưng bạn có thể đọc thêm về chúng [trong tài liệu
tham khảo của ngôn ngữ][dyn-compatibility]<!-- ignore -->. Tuy nhiên, đổi lại ta
đã có được sự linh hoạt cao hơn trong đoạn code viết ở Listing 18-5 và hỗ trợ
được cho Listing 18-9, vì vậy đây là một sự đánh đổi đáng cân nhắc.

[performance-of-code-using-generics]: ch10-01-syntax.html#performance-of-code-using-generics
[dynamically-sized]: ch20-03-advanced-types.html#dynamically-sized-types-and-the-sized-trait
[dyn-compatibility]: https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility
