<!-- Old headings. Do not remove or links may break. -->

<a id="treating-smart-pointers-like-regular-references-with-the-deref-trait"></a>
<a id="treating-smart-pointers-like-regular-references-with-deref"></a>
<a id="treating-smart-pointers-like-regular-references"></a>

## Đối xử với Smart Pointer như Reference thông thường

Việc implement trait `Deref` cho phép bạn tuỳ chỉnh hành vi của _toán tử
dereference_ `*` (đừng nhầm với toán tử nhân hoặc toán tử glob). Bằng cách
implement `Deref` sao cho một smart pointer có thể được đối xử như một
reference thông thường, bạn có thể viết code thao tác trên reference và dùng
chính đoạn code đó với các smart pointer nữa.

Trước tiên, hãy xem toán tử dereference hoạt động ra sao với các reference thông
thường. Sau đó, chúng ta sẽ thử định nghĩa một kiểu tuỳ chỉnh có hành vi giống
`Box<T>` và xem vì sao toán tử dereference lại không hoạt động như trên
reference đối với kiểu mới định nghĩa đó. Chúng ta sẽ khám phá cách implement
trait `Deref` giúp smart pointer hoạt động tương tự reference như thế nào. Tiếp
đó, chúng ta sẽ tìm hiểu tính năng deref coercion của Rust và cách nó cho phép
làm việc với cả reference lẫn smart pointer.

<!-- Old headings. Do not remove or links may break. -->

<a id="following-the-pointer-to-the-value-with-the-dereference-operator"></a>
<a id="following-the-pointer-to-the-value"></a>
<a id="following-the-reference-to-the-value"></a>

### Lần theo Reference tới giá trị

Một reference thông thường là một dạng pointer, và một cách để hình dung
pointer là xem nó như mũi tên trỏ tới một giá trị được lưu ở nơi khác. Trong
Listing 15-6, chúng ta tạo một reference tới một giá trị `i32` rồi dùng toán tử
dereference để lần theo reference tới giá trị đó.

<Listing number="15-6" file-name="src/main.rs" caption="Sử dụng toán tử dereference để lần theo một reference tới giá trị `i32`">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-06/src/main.rs}}
```

</Listing>

Biến `x` giữ một giá trị `i32` là `5`. Chúng ta gán `y` bằng một reference tới
`x`. Chúng ta có thể khẳng định rằng `x` bằng `5`. Tuy nhiên, nếu muốn thực hiện
assertion trên giá trị trong `y`, chúng ta phải dùng `*y` để lần theo reference
tới giá trị mà nó trỏ tới (tức là _dereference_) để compiler có thể so sánh giá
trị thực tế. Một khi đã dereference `y`, chúng ta có quyền truy cập vào giá trị
số nguyên mà `y` đang trỏ tới để so sánh với `5`.

Nếu thử viết `assert_eq!(5, y);` thay vào đó, chúng ta sẽ gặp lỗi biên dịch sau:

```console
{{#include ../listings/ch15-smart-pointers/output-only-01-comparing-to-reference/output.txt}}
```

Việc so sánh một con số với một reference tới một con số là không được phép vì
chúng khác kiểu nhau. Chúng ta bắt buộc phải dùng toán tử dereference để lần theo
reference tới giá trị mà nó trỏ tới.

<a id="using-boxt-like-a-reference"></a>

### Sử dụng `Box<T>` như một Reference

Chúng ta có thể viết lại đoạn code ở Listing 15-6 để dùng `Box<T>` thay cho
reference; toán tử dereference dùng trên `Box<T>` trong Listing 15-7 hoạt động
hệt như toán tử dereference dùng trên reference trong Listing 15-6.

<Listing number="15-7" file-name="src/main.rs" caption="Sử dụng toán tử dereference trên một `Box<i32>`">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-07/src/main.rs}}
```

</Listing>

Điểm khác biệt chính giữa Listing 15-7 và Listing 15-6 là ở đây chúng ta gán
`y` thành một instance của box trỏ tới một giá trị sao chép của `x` thay vì một
reference trỏ tới giá trị của `x`. Ở câu lệnh assertion cuối cùng, chúng ta có
thể dùng toán tử dereference để lần theo pointer của box hệt như khi `y` là một
reference. Tiếp theo, hãy tìm hiểu xem điều gì ở `Box<T>` giúp chúng ta dùng
được toán tử dereference bằng cách tự định nghĩa kiểu box của riêng mình.

<a id="defining-our-own-smart-pointer"></a>

### Tự định nghĩa Smart Pointer của riêng chúng ta

Hãy xây dựng một kiểu bao bọc (wrapper type) tương tự kiểu `Box<T>` do thư viện
chuẩn cung cấp để trải nghiệm xem các kiểu smart pointer mặc định hành xử khác
với reference như thế nào. Sau đó, chúng ta sẽ xem cách bổ sung khả năng sử
dụng toán tử dereference.

> Note: Có một điểm khác biệt lớn giữa kiểu `MyBox<T>` mà chúng ta sắp xây dựng
> và `Box<T>` thật: phiên bản của chúng ta sẽ không lưu dữ liệu trên heap. Chúng
> ta đang tập trung ví dụ này vào `Deref`, nên nơi dữ liệu thực sự được lưu ít
> quan trọng hơn hành vi giống như pointer của nó.

Kiểu `Box<T>` về bản chất được định nghĩa là một tuple struct với một phần tử,
vì vậy Listing 15-8 định nghĩa kiểu `MyBox<T>` theo cách tương tự. Chúng ta cũng
sẽ định nghĩa hàm `new` khớp với hàm `new` được định nghĩa trên `Box<T>`.

<Listing number="15-8" file-name="src/main.rs" caption="Định nghĩa kiểu `MyBox<T>`">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-08/src/main.rs:here}}
```

</Listing>

Chúng ta định nghĩa một struct tên là `MyBox` và khai báo một tham số generic
`T` vì muốn kiểu của mình có thể giữ giá trị thuộc bất kỳ kiểu nào. Kiểu `MyBox`
là một tuple struct có một phần tử kiểu `T`. Hàm `MyBox::new` nhận một tham số
kiểu `T` và trả về một instance `MyBox` chứa giá trị được truyền vào.

Hãy thử thêm hàm `main` ở Listing 15-7 vào Listing 15-8 và sửa lại để dùng kiểu
`MyBox<T>` vừa định nghĩa thay cho `Box<T>`. Đoạn code trong Listing 15-9 sẽ
không biên dịch được, vì Rust chưa biết cách dereference `MyBox`.

<Listing number="15-9" file-name="src/main.rs" caption="Thử sử dụng `MyBox<T>` theo cùng cách chúng ta đã dùng reference và `Box<T>`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-09/src/main.rs:here}}
```

</Listing>

Đây là lỗi biên dịch thu được:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-09/output.txt}}
```

Kiểu `MyBox<T>` của chúng ta không thể được dereference vì chúng ta chưa
implement khả năng đó cho kiểu của mình. Để kích hoạt việc dereference bằng toán
tử `*`, chúng ta cần implement trait `Deref`.

<!-- Old headings. Do not remove or links may break. -->

<a id="treating-a-type-like-a-reference-by-implementing-the-deref-trait"></a>
<a id="implementing-the-deref-trait"></a>

### Implement Trait `Deref`

Như đã thảo luận ở mục [“Implement một Trait trên một Kiểu”][impl-trait]<!--
ignore --> trong Chương 10, để implement một trait chúng ta cần cung cấp phần
implement cho các method bắt buộc của trait đó. Trait `Deref` do thư viện chuẩn
cung cấp yêu cầu chúng ta implement một method tên là `deref` nhận vào bản thân
`self` dưới dạng mượn (borrow) và trả về một reference tới dữ liệu bên trong.
Listing 15-10 chứa phần implement `Deref` để thêm vào định nghĩa của `MyBox<T>`.

<Listing number="15-10" file-name="src/main.rs" caption="Implement `Deref` trên `MyBox<T>`">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-10/src/main.rs:here}}
```

</Listing>

Cú pháp `type Target = T;` định nghĩa một associated type (*kiểu liên kết*) cho
trait `Deref` sử dụng. Associated type là một cách hơi khác để khai báo tham số
generic, nhưng hiện tại bạn chưa cần bận tâm về chúng; chúng ta sẽ tìm hiểu chi
tiết hơn ở Chương 20.

Chúng ta điền vào thân method `deref` biểu thức `&self.0` để `deref` trả về một
reference tới giá trị mà chúng ta muốn truy cập bằng toán tử `*`; hãy nhớ lại
từ mục [“Tạo các kiểu khác nhau với Tuple Struct”][tuple-structs]<!-- ignore --> ở
Chương 5 rằng `.0` dùng để truy cập phần tử đầu tiên trong một tuple struct.
Hàm `main` ở Listing 15-9 khi gọi `*` trên giá trị `MyBox<T>` giờ đây đã biên
dịch thành công và các assertion đều vượt qua!

Nếu không có trait `Deref`, compiler chỉ có thể dereference các reference `&`.
Method `deref` cung cấp cho compiler khả năng lấy một giá trị thuộc bất kỳ kiểu
nào có implement `Deref` và gọi method `deref` để nhận về một reference mà nó
biết cách dereference.

Khi chúng ta viết `*y` ở Listing 15-9, đằng sau hậu trường Rust thực chất đã
chạy đoạn code này:

```rust,ignore
*(y.deref())
```

Rust thay thế toán tử `*` bằng một lời gọi tới method `deref` rồi sau đó là một
phép dereference thông thường, để chúng ta không phải bận tâm xem liệu mình có
cần tự gọi method `deref` hay không. Tính năng này của Rust cho phép chúng ta
viết code hoạt động giống hệt nhau bất kể ta đang có một reference thông thường
hay một kiểu implement `Deref`.

Lý do method `deref` trả về một reference tới giá trị, và phép dereference thông
thường bên ngoài dấu ngoặc đơn trong `*(y.deref())` vẫn cần thiết, có liên quan
đến hệ thống ownership. Nếu method `deref` trả về trực tiếp giá trị thay vì
một reference tới giá trị, giá trị đó sẽ bị di chuyển (move) ra khỏi `self`.
Chúng ta không muốn lấy ownership của giá trị bên trong `MyBox<T>` trong trường
hợp này hay trong phần lớn các trường hợp sử dụng toán tử dereference.

Lưu ý rằng toán tử `*` được thay thế bằng một lời gọi đến method `deref` và sau
đó một lần gọi toán tử `*` duy nhất, cho mỗi lần chúng ta dùng `*` trong code.
Vì phép thay thế toán tử `*` không đệ quy vô hạn, cuối cùng chúng ta thu được dữ
liệu kiểu `i32`, khớp với số `5` trong `assert_eq!` ở Listing 15-9.

<!-- Old headings. Do not remove or links may break. -->

<a id="implicit-deref-coercions-with-functions-and-methods"></a>
<a id="using-deref-coercions-in-functions-and-methods"></a>
<a id="using-deref-coercion-in-functions-and-methods"></a>

### Sử dụng Deref Coercion trong các hàm và Method

_Deref coercion_ (*chuyển đổi deref tự động*) chuyển đổi một reference tới một
kiểu có implement trait `Deref` thành một reference tới một kiểu khác. Chẳng hạn,
deref coercion có thể chuyển đổi `&String` thành `&str` vì `String` implement
trait `Deref` theo cách trả về `&str`. Deref coercion là một tiện ích mà Rust
thực hiện trên các đối số truyền vào hàm và method, và nó chỉ hoạt động trên các
kiểu có implement trait `Deref`. Quá trình này diễn ra tự động khi ta truyền một
reference tới giá trị của một kiểu làm đối số cho một hàm hoặc method không
khớp với kiểu tham số trong phần định nghĩa của hàm hay method đó. Một chuỗi các
lời gọi đến method `deref` sẽ chuyển đổi kiểu chúng ta cung cấp thành kiểu mà
tham số cần.

Deref coercion được thêm vào Rust để lập trình viên khi viết các lời gọi hàm và
method không cần phải thêm quá nhiều reference và dereference tường minh bằng
`&` và `*`. Tính năng deref coercion cũng cho phép chúng ta viết nhiều code hơn
mà vẫn hoạt động được cho cả reference lẫn smart pointer.

Để thấy deref coercion hoạt động ra sao, hãy dùng kiểu `MyBox<T>` đã định nghĩa
ở Listing 15-8 cùng với phần implement `Deref` đã thêm ở Listing 15-10. Listing
15-11 trình bày phần định nghĩa của một hàm có tham số là một string slice.

<Listing number="15-11" file-name="src/main.rs" caption="Hàm `hello` có tham số `name` thuộc kiểu `&str`">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-11/src/main.rs:here}}
```

</Listing>

Chúng ta có thể gọi hàm `hello` với một string slice làm đối số, ví dụ như
`hello("Rust");`. Deref coercion giúp ta có thể gọi `hello` với một reference
tới một giá trị thuộc kiểu `MyBox<String>`, như minh hoạ trong Listing 15-12.

<Listing number="15-12" file-name="src/main.rs" caption="Gọi `hello` với một reference tới giá trị `MyBox<String>`, hoạt động được nhờ deref coercion">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-12/src/main.rs:here}}
```

</Listing>

Ở đây chúng ta gọi hàm `hello` với đối số `&m`, vốn là một reference tới một
giá trị `MyBox<String>`. Vì chúng ta đã implement trait `Deref` trên `MyBox<T>`
ở Listing 15-10, Rust có thể biến `&MyBox<String>` thành `&String` bằng cách gọi
`deref`. Thư viện chuẩn cung cấp sẵn một phần implement `Deref` trên `String`
trả về một string slice, và điều này được ghi trong tài liệu API của `Deref`.
Rust lại gọi `deref` một lần nữa để biến `&String` thành `&str`, khớp với định
nghĩa của hàm `hello`.

Nếu Rust không có deref coercion, chúng ta sẽ phải viết đoạn code ở Listing
15-13 thay cho đoạn code ở Listing 15-12 để gọi `hello` với giá trị thuộc kiểu
`&MyBox<String>`.

<Listing number="15-13" file-name="src/main.rs" caption="Đoạn code ta sẽ phải viết nếu Rust không có deref coercion">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-13/src/main.rs:here}}
```

</Listing>

Biểu thức `(*m)` dereference `MyBox<String>` thành một `String`. Sau đó, `&` và
`[..]` lấy một string slice của `String` có độ dài bằng toàn bộ chuỗi để khớp
với chữ ký của hàm `hello`. Đoạn code không có deref coercion này khó đọc, khó
viết và khó hiểu hơn vì chứa đầy các ký hiệu như vậy. Deref coercion cho phép
Rust tự động xử lý các phép chuyển đổi đó thay cho chúng ta.

Khi trait `Deref` được định nghĩa cho các kiểu liên quan, Rust sẽ phân tích các
kiểu và dùng `Deref::deref` bao nhiêu lần tuỳ cần thiết để nhận được một
reference khớp với kiểu của tham số. Số lần cần chèn `Deref::deref` được phân
giải tại thời điểm biên dịch, nên hoàn toàn không có chi phí runtime nào khi
tận dụng deref coercion!

<!-- Old headings. Do not remove or links may break. -->

<a id="how-deref-coercion-interacts-with-mutability"></a>
<a id="handling-deref-coercion-with-mutable-references"></a>

### Xử lý Deref Coercion với các Reference Mutable

Tương tự như cách bạn dùng trait `Deref` để ghi đè toán tử `*` trên các
reference immutable, bạn có thể dùng trait `DerefMut` để ghi đè toán tử `*` trên
các reference mutable.

Rust thực hiện deref coercion khi tìm thấy các kiểu và phần implement trait
trong ba trường hợp:

1. Từ `&T` sang `&U` khi `T: Deref<Target=U>`
2. Từ `&mut T` sang `&mut U` khi `T: DerefMut<Target=U>`
3. Từ `&mut T` sang `&U` khi `T: Deref<Target=U>`

Hai trường hợp đầu tiên giống nhau ngoại trừ việc trường hợp thứ hai thực hiện
với khả năng thay đổi giá trị (mutability). Trường hợp đầu tiên phát biểu rằng
nếu bạn có một `&T`, và `T` implement `Deref` tới một kiểu `U` nào đó, bạn có
thể nhận được một `&U` một cách trong suốt. Trường hợp thứ hai phát biểu rằng
cơ chế deref coercion tương tự cũng xảy ra đối với các reference mutable.

Trường hợp thứ ba tinh tế hơn: Rust cũng sẽ ép kiểu một reference mutable thành
một reference immutable. Nhưng chiều ngược lại thì _không_ thể: các reference
immutable sẽ không bao giờ chuyển đổi sang reference mutable. Theo các quy tắc
borrowing, nếu bạn có một reference mutable, reference mutable đó phải là
reference duy nhất trỏ tới dữ liệu đó (nếu không, chương trình đã không biên
dịch được). Việc chuyển đổi một reference mutable thành một reference immutable
sẽ không bao giờ phá vỡ các quy tắc borrowing. Còn việc chuyển đổi một reference
immutable thành một reference mutable đòi hỏi reference immutable ban đầu phải
là reference immutable duy nhất tới dữ liệu đó, nhưng các quy tắc borrowing
không đảm bảo điều này. Do đó, Rust không thể giả định rằng việc chuyển đổi một
reference immutable thành một reference mutable là khả thi.

[impl-trait]: ch10-02-traits.html#implementing-a-trait-on-a-type
[tuple-structs]: ch05-01-defining-structs.html#creating-different-types-with-tuple-structs
