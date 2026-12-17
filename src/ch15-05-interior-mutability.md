<a id="refcellt-and-the-interior-mutability-pattern"></a>

## `RefCell<T>` và mẫu thiết kế Interior Mutability

*Tính khả biến nội tại* (*interior mutability*) là một mẫu thiết kế trong Rust
cho phép bạn thay đổi giá trị dữ liệu ngay cả khi đang có các reference
immutable tới dữ liệu đó; thông thường, hành động này bị cấm bởi các quy tắc
borrowing. Để thay đổi dữ liệu, mẫu thiết kế này sử dụng code `unsafe` bên
trong một cấu trúc dữ liệu để nới lỏng các quy tắc thông thường của Rust về
thay đổi giá trị và borrowing. Code `unsafe` báo cho compiler biết rằng chúng
ta đang tự kiểm tra các quy tắc một cách thủ công thay vì dựa vào compiler kiểm
tra hộ; chúng ta sẽ thảo luận kỹ hơn về code `unsafe` ở Chương 20.

Chúng ta chỉ có thể sử dụng các kiểu áp dụng mẫu thiết kế interior mutability
khi có thể đảm bảo rằng các quy tắc borrowing sẽ được tuân thủ tại runtime, dù
compiler không thể đảm bảo điều đó. Phần code `unsafe` liên quan sau đó được bọc
trong một API an toàn, và kiểu bên ngoài vẫn là immutable.

Hãy cùng tìm hiểu khái niệm này bằng cách xem xét kiểu `RefCell<T>`, kiểu dữ
liệu tuân theo mẫu thiết kế interior mutability.

<!-- Old headings. Do not remove or links may break. -->

<a id="enforcing-borrowing-rules-at-runtime-with-refcellt"></a>
<a id="enforcing-borrowing-rules-at-runtime"></a>

### Thực thi các quy tắc Borrowing tại Runtime

Khác với `Rc<T>`, kiểu `RefCell<T>` biểu thị quyền sở hữu đơn (single ownership)
đối với dữ liệu mà nó nắm giữ. Vậy điều gì khiến `RefCell<T>` khác với một kiểu
như `Box<T>`? Hãy nhớ lại các quy tắc borrowing bạn đã học ở Chương 4:

- Tại bất kỳ thời điểm nào, bạn có thể có _hoặc_ một reference mutable _hoặc_
  bao nhiêu reference immutable tuỳ ý (nhưng không thể có cả hai cùng lúc).
- Các reference phải luôn hợp lệ.

Với reference thông thường và `Box<T>`, các bất biến (invariant) của quy tắc
borrowing được thực thi tại thời điểm biên dịch. Với `RefCell<T>`, các bất biến
này được thực thi _tại runtime_. Với reference, nếu vi phạm các quy tắc này,
bạn sẽ nhận được lỗi biên dịch. Với `RefCell<T>`, nếu vi phạm các quy tắc này,
chương trình của bạn sẽ panic và thoát.

Ưu điểm của việc kiểm tra quy tắc borrowing tại thời điểm biên dịch là lỗi sẽ
được phát hiện sớm hơn trong quá trình phát triển, và không ảnh hưởng tới hiệu
năng runtime vì toàn bộ quá trình phân tích đã hoàn tất từ trước. Vì những lý do
đó, kiểm tra quy tắc borrowing tại thời điểm biên dịch là lựa chọn tốt nhất
trong phần lớn trường hợp, đó là lý do đây là hành vi mặc định của Rust.

Ngược lại, ưu điểm của việc kiểm tra quy tắc borrowing tại runtime là cho phép
một số kịch bản an toàn bộ nhớ mà đáng lẽ đã bị từ chối bởi bước kiểm tra lúc
biên dịch. Phân tích tĩnh — như cách compiler Rust thực hiện — vốn mang tính
thận trọng (conservative). Một số tính chất của code là bất khả thi để phát hiện
chỉ bằng cách phân tích mã nguồn: ví dụ nổi tiếng nhất là Bài toán Dừng
(Halting Problem), vốn nằm ngoài phạm vi cuốn sách này nhưng là một chủ đề thú
vị để tìm hiểu thêm.

Bởi vì một số phép phân tích là bất khả thi, nếu compiler Rust không thể chắc
chắn rằng code tuân thủ các quy tắc ownership, nó có thể từ chối một chương
trình hoàn toàn đúng; theo cách đó, nó hoạt động một cách thận trọng. Nếu Rust
chấp nhận một chương trình sai, người dùng sẽ không thể tin tưởng vào các bảo
đảm an toàn mà Rust đưa ra. Ngược lại, nếu Rust từ chối một chương trình đúng,
lập trình viên sẽ gặp chút bất tiện, nhưng không có thảm hoạ nào xảy ra được.
Kiểu `RefCell<T>` hữu ích khi bạn chắc chắn code của mình tuân thủ các quy tắc
borrowing nhưng compiler không thể hiểu và đảm bảo được điều đó.

Tương tự `Rc<T>`, `RefCell<T>` chỉ dùng trong các kịch bản đơn luồng (một
thread) và sẽ báo lỗi biên dịch nếu bạn cố dùng nó trong ngữ cảnh đa thread.
Chúng ta sẽ bàn về cách có được chức năng tương tự `RefCell<T>` trong chương
trình đa thread ở Chương 16.

Dưới đây là tóm tắt lý do lựa chọn `Box<T>`, `Rc<T>`, hay `RefCell<T>`:

- `Rc<T>` cho phép nhiều owner cùng sở hữu một dữ liệu; `Box<T>` và `RefCell<T>`
  chỉ có một owner.
- `Box<T>` cho phép mượn immutable hoặc mutable được kiểm tra tại thời điểm
  biên dịch; `Rc<T>` chỉ cho phép mượn immutable được kiểm tra tại thời điểm
  biên dịch; `RefCell<T>` cho phép mượn immutable hoặc mutable được kiểm tra
  tại runtime.
- Vì `RefCell<T>` cho phép mượn mutable được kiểm tra tại runtime, bạn có thể
  thay đổi giá trị bên trong `RefCell<T>` ngay cả khi bản thân `RefCell<T>` là
  immutable.

Thay đổi giá trị bên trong một giá trị immutable chính là mẫu thiết kế interior
mutability. Hãy cùng xem một tình huống mà interior mutability phát huy tác
dụng và tìm hiểu cách thức hoạt động của nó.

<!-- Old headings. Do not remove or links may break. -->

<a id="interior-mutability-a-mutable-borrow-to-an-immutable-value"></a>
<a id="using-interior-mutability"></a>

### Sử dụng Interior Mutability

Một hệ quả của các quy tắc borrowing là khi bạn có một giá trị immutable, bạn
không thể mượn nó dưới dạng mutable. Chẳng hạn, đoạn code sau sẽ không biên
dịch được:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/no-listing-01-cant-borrow-immutable-as-mutable/src/main.rs}}
```

Nếu thử biên dịch đoạn code này, bạn sẽ nhận được lỗi sau:

```console
{{#include ../listings/ch15-smart-pointers/no-listing-01-cant-borrow-immutable-as-mutable/output.txt}}
```

Tuy nhiên, có những tình huống rất hữu ích nếu một giá trị có thể tự thay đổi
chính mình bên trong các method của nó nhưng vẫn xuất hiện như một giá trị
immutable đối với code bên ngoài. Code bên ngoài các method của giá trị đó sẽ
không thể thay đổi được giá trị. Sử dụng `RefCell<T>` là một cách để có được
khả năng interior mutability, nhưng `RefCell<T>` không hoàn toàn né tránh được
các quy tắc borrowing: bộ kiểm tra borrow checker trong compiler cho phép
interior mutability này, và thay vào đó các quy tắc borrowing sẽ được kiểm tra
tại runtime. Nếu vi phạm quy tắc, bạn sẽ gặp một `panic!` thay vì lỗi biên dịch.

Hãy cùng làm một ví dụ thực tế nơi chúng ta có thể dùng `RefCell<T>` để thay
đổi một giá trị immutable và xem vì sao điều đó lại hữu ích.

<!-- Old headings. Do not remove or links may break. -->

<a id="a-use-case-for-interior-mutability-mock-objects"></a>
<a id="testing-with-mock-objects"></a>

#### Kiểm thử với Mock Object

Đôi khi trong quá trình kiểm thử, lập trình viên sẽ dùng một kiểu thay thế cho
một kiểu khác nhằm quan sát một hành vi cụ thể và khẳng định nó được triển
khai đúng. Kiểu thay thế tạm thời này được gọi là _test double_. Hãy nghĩ tới
diễn viên đóng thế (stunt double) trong điện ảnh, người bước vào thay cho diễn
viên chính ở một cảnh quay đặc biệt khó. Test double đóng vai thế chỗ cho các
kiểu khác khi chúng ta chạy test. _Mock object_ là một loại test double cụ thể
dùng để ghi lại những gì diễn ra trong quá trình test nhằm giúp bạn kiểm chứng
rằng các hành động đúng đắn đã được thực thi.

Rust không có khái niệm đối tượng theo cùng nghĩa như các ngôn ngữ khác, và Rust
cũng không tích hợp sẵn chức năng mock object trong thư viện chuẩn như một số
ngôn ngữ khác. Tuy nhiên, bạn hoàn toàn có thể tạo một struct phục vụ đúng mục
đích của một mock object.

Đây là kịch bản chúng ta sẽ kiểm thử: chúng ta sẽ tạo một thư viện theo dõi một
giá trị so với giá trị tối đa và gửi thông báo dựa trên mức độ tiệm cận giá trị
tối đa của giá trị hiện tại. Ví dụ, thư viện này có thể dùng để theo dõi hạn
mức (quota) số lượng lời gọi API mà người dùng được phép thực hiện.

Thư viện của chúng ta sẽ chỉ cung cấp chức năng theo dõi xem một giá trị gần
mức tối đa tới đâu và thông báo cần gửi là gì ở từng mốc. Các ứng dụng sử dụng
thư viện sẽ tự cung cấp cơ chế gửi thông báo: ứng dụng có thể hiển thị thông
báo trực tiếp cho người dùng, gửi email, gửi tin nhắn SMS, hoặc làm việc khác.
Thư viện không cần biết chi tiết đó. Tất cả những gì nó cần là một thứ gì đó
implement một trait mà chúng ta cung cấp, gọi là `Messenger`. Listing 15-20
trình bày mã nguồn của thư viện.

<Listing number="15-20" file-name="src/lib.rs" caption="Thư viện theo dõi mức độ tiệm cận của một giá trị tới giá trị tối đa và cảnh báo khi giá trị đạt đến các ngưỡng nhất định">

```rust,noplayground
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-20/src/lib.rs}}
```

</Listing>

Một điểm quan trọng trong đoạn code này là trait `Messenger` có một method gọi
là `send` nhận vào một reference immutable tới `self` và nội dung của thông báo.
Trait này là giao diện (interface) mà mock object của chúng ta cần implement để
mock có thể được sử dụng hệt như một đối tượng thật. Điểm quan trọng thứ hai là
chúng ta muốn kiểm thử hành vi của method `set_value` trên `LimitTracker`. Ta
có thể thay đổi giá trị truyền vào cho tham số `value`, nhưng `set_value` không
trả về bất cứ thứ gì để chúng ta kiểm tra bằng assertion. Chúng ta muốn khẳng
định rằng nếu tạo một `LimitTracker` với một đối tượng implement trait
`Messenger` và một giá trị `max` cụ thể, thì messenger sẽ được yêu cầu gửi các
thông báo phù hợp khi ta truyền vào các con số khác nhau cho `value`.

Chúng ta cần một mock object mà thay vì gửi email hay tin nhắn khi gọi `send`,
chỉ đơn giản lưu lại các thông báo mà nó được yêu cầu gửi. Chúng ta có thể tạo
một instance mới của mock object, tạo một `LimitTracker` dùng mock object đó,
gọi method `set_value` trên `LimitTracker`, rồi kiểm tra xem mock object có
chứa các thông báo như kỳ vọng hay không. Listing 15-21 minh hoạ một nỗ lực
implement mock object để làm điều đó, nhưng borrow checker không cho phép.

<Listing number="15-21" file-name="src/lib.rs" caption="Nỗ lực implement `MockMessenger` không được borrow checker chấp nhận">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-21/src/lib.rs:here}}
```

</Listing>

Đoạn code test này định nghĩa struct `MockMessenger` có trường `sent_messages`
thuộc kiểu `Vec<String>` để theo dõi các thông báo mà nó được yêu cầu gửi. Ta
cũng định nghĩa hàm liên kết `new` để thuận tiện tạo các giá trị
`MockMessenger` mới bắt đầu với một danh sách thông báo rỗng. Sau đó, ta
implement trait `Messenger` cho `MockMessenger` để có thể đưa `MockMessenger`
vào `LimitTracker`. Trong phần định nghĩa method `send`, ta nhận thông báo
được truyền vào qua tham số và lưu nó vào danh sách `sent_messages` của
`MockMessenger`.

Trong bài test, chúng ta kiểm tra điều gì xảy ra khi `LimitTracker` được yêu
cầu đặt `value` thành một giá trị lớn hơn 75% của `max`. Đầu tiên, ta tạo một
`MockMessenger` mới với danh sách thông báo rỗng. Tiếp theo, ta tạo một
`LimitTracker` mới và truyền vào một reference tới `MockMessenger` vừa tạo cùng
giá trị `max` là `100`. Ta gọi method `set_value` trên `LimitTracker` với giá
trị `80`, lớn hơn 75% của 100. Sau đó, ta dùng assertion kiểm tra xem danh sách
thông báo mà `MockMessenger` đang theo dõi lúc này phải có một thông báo.

Tuy nhiên, có một vấn đề với bài test này, như hiển thị dưới đây:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-21/output.txt}}
```

Chúng ta không thể chỉnh sửa `MockMessenger` để lưu lại các thông báo, bởi vì
method `send` nhận vào một reference immutable tới `self`. Chúng ta cũng không
thể làm theo gợi ý trong thông báo lỗi là dùng `&mut self` ở cả method `impl`
lẫn phần định nghĩa trait. Chúng ta không muốn thay đổi trait `Messenger` chỉ
vì mục đích kiểm thử. Thay vào đó, ta cần tìm cách giúp code test hoạt động đúng
với thiết kế hiện tại.

Đây chính là tình huống mà interior mutability có thể trợ giúp! Chúng ta sẽ lưu
`sent_messages` bên trong một `RefCell<T>`, nhờ vậy method `send` sẽ có thể
chỉnh sửa `sent_messages` để lưu các thông báo đã nhận. Listing 15-22 cho thấy
cách làm đó trông như thế nào.

<Listing number="15-22" file-name="src/lib.rs" caption="Sử dụng `RefCell<T>` để thay đổi một giá trị bên trong trong khi giá trị bên ngoài được coi là immutable">

```rust,noplayground
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-22/src/lib.rs:here}}
```

</Listing>

Trường `sent_messages` giờ đây mang kiểu `RefCell<Vec<String>>` thay vì
`Vec<String>`. Trong hàm `new`, chúng ta tạo một instance `RefCell<Vec<String>>`
mới bọc quanh vector rỗng.

Đối với phần implement method `send`, tham số đầu tiên vẫn là một lượt mượn
immutable của `self`, khớp với định nghĩa trait. Ta gọi `borrow_mut` trên
`RefCell<Vec<String>>` trong `self.sent_messages` để lấy một reference mutable
tới giá trị bên trong `RefCell<Vec<String>>`, tức là vector đó. Sau đó, ta có
thể gọi `push` trên reference mutable tới vector để ghi lại các thông báo đã
gửi trong quá trình test.

Thay đổi cuối cùng cần thực hiện nằm ở câu lệnh assertion: để xem có bao nhiêu
phần tử trong vector bên trong, ta gọi `borrow` trên `RefCell<Vec<String>>`
nhằm lấy một reference immutable tới vector.

Bây giờ bạn đã thấy cách dùng `RefCell<T>`, hãy đi sâu hơn vào cách hoạt động
của nó!

<!-- Old headings. Do not remove or links may break. -->

<a id="keeping-track-of-borrows-at-runtime-with-refcellt"></a>
<a id="tracking-borrows-at-runtime"></a>

#### Theo dõi các lượt Borrow tại Runtime

Khi tạo các reference immutable và mutable thông thường, chúng ta dùng cú pháp
`&` và `&mut` tương ứng. Với `RefCell<T>`, chúng ta dùng các method `borrow` và
`borrow_mut`, vốn là một phần trong API an toàn của `RefCell<T>`. Method
`borrow` trả về kiểu smart pointer `Ref<T>`, còn `borrow_mut` trả về kiểu smart
pointer `RefMut<T>`. Cả hai kiểu đều implement `Deref`, nên chúng ta có thể đối
xử với chúng như các reference thông thường.

`RefCell<T>` theo dõi có bao nhiêu smart pointer `Ref<T>` và `RefMut<T>` hiện
đang hoạt động. Mỗi lần chúng ta gọi `borrow`, `RefCell<T>` tăng bộ đếm số
lượt mượn immutable đang hoạt động lên. Khi một giá trị `Ref<T>` ra khỏi
scope, bộ đếm lượt mượn immutable giảm đi 1. Giống hệt quy tắc borrowing tại
thời điểm biên dịch, `RefCell<T>` cho phép chúng ta có nhiều lượt mượn
immutable hoặc một lượt mượn mutable tại bất kỳ thời điểm nào.

Nếu cố tình vi phạm các quy tắc này, thay vì nhận lỗi biên dịch như với
reference thông thường, phần implement của `RefCell<T>` sẽ panic tại runtime.
Listing 15-23 trình bày một chỉnh sửa cho phần implement `send` ở Listing
15-22. Chúng ta cố ý tạo hai lượt mượn mutable cùng hoạt động trong một scope
để minh hoạ rằng `RefCell<T>` sẽ ngăn cản chúng ta làm điều này tại runtime.

<Listing number="15-23" file-name="src/lib.rs" caption="Tạo hai reference mutable trong cùng một scope để thấy `RefCell<T>` sẽ panic">

```rust,ignore,panics
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-23/src/lib.rs:here}}
```

</Listing>

Chúng ta tạo biến `one_borrow` giữ smart pointer `RefMut<T>` trả về từ
`borrow_mut`. Sau đó, ta tạo thêm một lượt mượn mutable nữa theo cách tương tự
vào biến `two_borrow`. Điều này tạo ra hai reference mutable trong cùng một
scope, vốn không được phép. Khi chạy test cho thư viện của chúng ta, đoạn code
ở Listing 15-23 sẽ biên dịch không báo lỗi nào, nhưng bài test sẽ thất bại:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-23/output.txt}}
```

Hãy chú ý rằng đoạn code đã panic với thông báo `already borrowed:
BorrowMutError`. Đây chính là cách `RefCell<T>` xử lý các vi phạm quy tắc
borrowing tại runtime.

Việc chọn phát hiện lỗi borrowing tại runtime thay vì tại thời điểm biên dịch
như chúng ta vừa làm đồng nghĩa với việc bạn có thể sẽ phát hiện sai sót trong
code muộn hơn trong quy trình phát triển: thậm chí có thể mãi tới khi code đã
được deploy lên môi trường production. Ngoài ra, code của bạn sẽ chịu một chút
chi phí hiệu năng runtime do phải theo dõi các lượt mượn lúc chạy thay vì lúc
biên dịch. Tuy nhiên, việc sử dụng `RefCell<T>` giúp ta có thể viết một mock
object biết tự chỉnh sửa chính mình để ghi lại các thông báo đã nhận trong khi
đang được dùng ở một ngữ cảnh chỉ cho phép giá trị immutable. Bạn có thể chấp
nhận những đánh đổi của `RefCell<T>` để có thêm chức năng vượt trội hơn so với
những gì reference thông thường cung cấp.

<!-- Old headings. Do not remove or links may break. -->

<a id="having-multiple-owners-of-mutable-data-by-combining-rc-t-and-ref-cell-t"></a>
<a id="allowing-multiple-owners-of-mutable-data-with-rct-and-refcellt"></a>
<a id="allowing-multiple-owners-of-mutable-data"></a>

### Cho phép nhiều Owner của dữ liệu Mutable

Một cách phổ biến để sử dụng `RefCell<T>` là kết hợp với `Rc<T>`. Hãy nhớ rằng
`Rc<T>` cho phép bạn có nhiều owner cho cùng một dữ liệu, nhưng nó chỉ cấp quyền
truy cập immutable vào dữ liệu đó. Nếu bạn có một `Rc<T>` chứa một
`RefCell<T>`, bạn có thể có được một giá trị vừa có thể có nhiều owner _lẫn_
có thể thay đổi giá trị bên trong!

Chẳng hạn, hãy nhớ lại ví dụ cons list ở Listing 15-18 nơi chúng ta dùng
`Rc<T>` để cho phép nhiều danh sách chia sẻ ownership của một danh sách khác.
Vì `Rc<T>` chỉ giữ các giá trị immutable, chúng ta không thể thay đổi bất kỳ
giá trị nào trong danh sách sau khi đã tạo chúng. Hãy đưa `RefCell<T>` vào để
có khả năng thay đổi giá trị trong các danh sách. Listing 15-24 cho thấy bằng
cách dùng `RefCell<T>` trong định nghĩa `Cons`, chúng ta có thể chỉnh sửa giá
trị được lưu trong tất cả các danh sách.

<Listing number="15-24" file-name="src/main.rs" caption="Sử dụng `Rc<RefCell<i32>>` để tạo một `List` có thể thay đổi giá trị">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-24/src/main.rs}}
```

</Listing>

Chúng ta tạo một giá trị là instance của `Rc<RefCell<i32>>` và lưu vào biến
`value` để lát nữa có thể truy cập trực tiếp. Sau đó, ta tạo một `List` trong
`a` với variant `Cons` giữ `value`. Chúng ta cần clone `value` để cả `a` và
`value` đều có ownership của giá trị `5` bên trong, thay vì chuyển giao
ownership từ `value` sang `a` hay để `a` mượn từ `value`.

Chúng ta bọc danh sách `a` trong một `Rc<T>` để khi tạo danh sách `b` và `c`,
cả hai đều có thể tham chiếu tới `a`, tương tự như những gì ta đã làm ở Listing
15-18.

Sau khi đã tạo các danh sách `a`, `b`, và `c`, chúng ta muốn cộng thêm 10 vào
giá trị trong `value`. Ta làm điều này bằng cách gọi `borrow_mut` trên `value`,
tận dụng tính năng dereference tự động đã thảo luận ở mục [“Toán tử `->` ở
đâu?”][wheres-the---operator]<!-- ignore --> trong Chương 5 để dereference
`Rc<T>` thành giá trị `RefCell<T>` bên trong. Method `borrow_mut` trả về một
smart pointer `RefMut<T>`, và chúng ta dùng toán tử dereference trên nó rồi
thay đổi giá trị bên trong.

Khi in ra `a`, `b`, và `c`, ta có thể thấy tất cả chúng đều mang giá trị đã được
chỉnh sửa là `15` thay vì `5`:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-24/output.txt}}
```

Kỹ thuật này thật gọn gàng! Nhờ dùng `RefCell<T>`, chúng ta có một giá trị
`List` bên ngoài là immutable. Nhưng ta vẫn có thể dùng các method trên
`RefCell<T>` vốn mở đường vào interior mutability của nó để chỉnh sửa dữ liệu
khi cần. Cơ chế kiểm tra quy tắc borrowing tại runtime bảo vệ chúng ta khỏi
data race, và đôi khi việc đánh đổi một chút tốc độ để lấy sự linh hoạt này
trong các cấu trúc dữ liệu là hoàn toàn xứng đáng. Lưu ý rằng `RefCell<T>` không
hoạt động cho code đa thread! `Mutex<T>` mới là phiên bản an toàn đa thread
(thread-safe) của `RefCell<T>`, và chúng ta sẽ thảo luận về `Mutex<T>` trong
Chương 16.

[wheres-the---operator]: ch05-03-method-syntax.html#wheres-the---operator
