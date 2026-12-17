<a id="methods"></a>

## Method

_Method_ (*phương thức*) tương tự như hàm: chúng ta khai báo chúng bằng từ
khoá `fn` và một cái tên, chúng có thể có tham số và giá trị trả về, và chúng
chứa một đoạn code sẽ được thực thi khi method được gọi từ nơi khác. Khác với
hàm, method được định nghĩa bên trong ngữ cảnh của một struct (hoặc một enum
hay một trait object, mà chúng ta sẽ tìm hiểu lần lượt ở [Chương
6][enums]<!-- ignore --> và [Chương 18][trait-objects]<!-- ignore -->), và
tham số đầu tiên của chúng luôn là `self`, đại diện cho instance của struct mà
method đang được gọi trên đó.

<!-- Old headings. Do not remove or links may break. -->

<a id="defining-methods"></a>
<a id="method-syntax"></a>

### Cú pháp Method

Hãy chuyển hàm `area` đang nhận một instance `Rectangle` làm tham số thành một
method `area` được định nghĩa trực tiếp trên struct `Rectangle`, như trong
Listing 5-13.

<Listing number="5-13" file-name="src/main.rs" caption="Định nghĩa method `area` trên struct `Rectangle`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-13/src/main.rs}}
```

</Listing>

Để định nghĩa hàm trong ngữ cảnh của `Rectangle`, ta bắt đầu một khối `impl`
(*implementation* — triển khai) cho `Rectangle`. Mọi thứ bên trong khối
`impl` này sẽ được gắn với kiểu `Rectangle`. Sau đó, ta chuyển hàm `area` vào
trong cặp dấu ngoặc nhọn của `impl` và đổi tham số đầu tiên (và trong trường
hợp này là tham số duy nhất) thành `self` ở chữ ký hàm cũng như mọi chỗ trong
thân hàm. Ở hàm `main`, thay vì gọi hàm `area` và truyền `rect1` làm đối số,
ta có thể dùng _cú pháp method_ (*method syntax*) để gọi method `area` trên
instance `Rectangle` của mình. Cú pháp method đặt sau một instance: ta thêm
dấu chấm, theo sau là tên method, cặp dấu ngoặc tròn và các đối số nếu có.

Trong chữ ký của `area`, ta dùng `&self` thay cho `rectangle: &Rectangle`.
Thực chất `&self` là cách viết ngắn gọn của `self: &Self`. Bên trong một khối
`impl`, kiểu `Self` là bí danh (*alias*) cho kiểu mà khối `impl` đó đang định
nghĩa cho. Method bắt buộc phải có tham số đầu tiên tên là `self` mang kiểu
`Self`, nên Rust cho phép bạn viết tắt chỉ bằng tên `self` ở vị trí tham số
đầu tiên. Lưu ý rằng ta vẫn cần đặt `&` trước chữ `self` viết tắt để biểu thị
rằng method này mượn instance `Self`, giống như ta đã làm với `rectangle:
&Rectangle`. Method có thể lấy ownership của `self`, mượn `self` ở dạng
immutable như ta đã làm ở đây, hoặc mượn `self` ở dạng mutable, hệt như bất
kỳ tham số nào khác.

Ở đây chúng ta chọn `&self` vì cùng lý do ta đã dùng `&Rectangle` ở phiên bản
hàm: ta không muốn lấy ownership, và ta chỉ muốn đọc dữ liệu trong struct chứ
không ghi đè vào đó. Nếu muốn thay đổi chính instance đang được gọi method
trong quá trình thực thi, ta sẽ dùng `&mut self` làm tham số đầu tiên. Trường
hợp một method lấy ownership của instance bằng cách chỉ dùng `self` làm tham
số đầu tiên khá hiếm gặp; kỹ thuật này thường được dùng khi method biến đổi
`self` thành một thứ khác và bạn muốn ngăn nơi gọi sử dụng lại instance ban
đầu sau khi biến đổi.

Lý do chính để dùng method thay vì hàm — ngoài việc có được cú pháp method và
không phải lặp lại kiểu của `self` trong chữ ký của từng method — là để tổ
chức code. Chúng ta đã gom toàn bộ những gì có thể làm với một instance của
một kiểu vào chung một khối `impl`, thay vì khiến những người dùng code của ta
sau này phải đi tìm các khả năng của `Rectangle` ở rải rác nhiều nơi trong thư
viện.

Lưu ý rằng chúng ta có thể chọn đặt tên một method trùng với tên của một trong
các field của struct. Chẳng hạn, ta có thể định nghĩa một method trên
`Rectangle` cũng có tên là `width`:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/no-listing-06-method-field-interaction/src/main.rs:here}}
```

</Listing>

Ở đây, ta cho method `width` trả về `true` nếu giá trị trong field `width` của
instance lớn hơn `0`, và `false` nếu giá trị bằng `0`: ta có thể dùng một
field bên trong method trùng tên vì bất kỳ mục đích gì. Trong `main`, khi ta
viết cặp dấu ngoặc tròn sau `rect1.width`, Rust hiểu rằng ta muốn gọi method
`width`. Khi không có cặp dấu ngoặc tròn, Rust hiểu rằng ta muốn truy cập field
`width`.

Thông thường (dù không phải luôn luôn), khi đặt tên method trùng với tên một
field, ta chỉ muốn nó trả về giá trị của field đó mà không làm gì thêm. Những
method như vậy được gọi là _getter_, và Rust không tự động tạo chúng cho các
field của struct như một số ngôn ngữ khác. Getter rất hữu ích vì bạn có thể
để field ở trạng thái private nhưng công khai method ở trạng thái public, qua
đó cho phép truy cập chỉ-đọc tới field đó như một phần của public API của
kiểu. Chúng ta sẽ thảo luận về khái niệm public và private cũng như cách chỉ
định một field hay method là public hoặc private ở [Chương
7][public]<!-- ignore -->.

<a id="wheres-the---operator"></a>

> ### Toán tử `->` đâu rồi?
>
> Trong C và C++, người ta dùng hai toán tử khác nhau để gọi method: bạn dùng
> `.` nếu gọi method trực tiếp trên đối tượng và dùng `->` nếu gọi method
> thông qua một pointer trỏ tới đối tượng và cần dereference pointer đó trước.
> Nói cách khác, nếu `object` là một pointer, `object->something()` tương tự
> như `(*object).something()`.
>
> Rust không có toán tử tương đương với `->`; thay vào đó, Rust có một tính năng
> gọi là _tự động tham chiếu và giải tham chiếu_ (_automatic referencing and
> dereferencing_). Gọi method là một trong số ít nơi trong Rust có hành vi này.
>
> Cơ chế hoạt động như sau: khi bạn gọi một method bằng `object.something()`,
> Rust sẽ tự động thêm `&`, `&mut`, hoặc `*` sao cho `object` khớp với chữ ký
> của method. Nói cách khác, hai dòng sau là tương đương:
>
> <!-- CAN'T EXTRACT SEE BUG https://github.com/rust-lang/mdBook/issues/1127 -->
>
> ```rust
> # #[derive(Debug,Copy,Clone)]
> # struct Point {
> #     x: f64,
> #     y: f64,
> # }
> #
> # impl Point {
> #    fn distance(&self, other: &Point) -> f64 {
> #        let x_squared = f64::powi(other.x - self.x, 2);
> #        let y_squared = f64::powi(other.y - self.y, 2);
> #
> #        f64::sqrt(x_squared + y_squared)
> #    }
> # }
> # let p1 = Point { x: 0.0, y: 0.0 };
> # let p2 = Point { x: 5.0, y: 6.5 };
> p1.distance(&p2);
> (&p1).distance(&p2);
> ```
>
> Cách viết đầu tiên trông gọn gàng hơn nhiều. Hành vi tự động tham chiếu này
> hoạt động được là nhờ các method luôn có một đối tượng tiếp nhận
> (*receiver*) rõ ràng — chính là kiểu của `self`. Khi biết receiver và tên
> method, Rust có thể xác định dứt khoát xem method đó đang đọc (`&self`), sửa
> đổi (`&mut self`), hay tiêu thụ (`self`). Việc Rust thực hiện borrowing ngầm
> định cho receiver của method là một phần quan trọng giúp ownership dễ dùng
> trong thực tế.

<a id="methods-with-more-parameters"></a>

### Method với nhiều tham số hơn

Hãy thực hành sử dụng method bằng cách cài đặt một method thứ hai trên struct
`Rectangle`. Lần này, ta muốn một instance của `Rectangle` nhận vào một
instance `Rectangle` khác và trả về `true` nếu `Rectangle` thứ hai có thể nằm
lọt hoàn toàn bên trong `self` (`Rectangle` thứ nhất); ngược lại, nó phải trả
về `false`. Nghĩa là, sau khi định nghĩa xong method `can_hold`, ta muốn viết
được chương trình như ở Listing 5-14.

<Listing number="5-14" file-name="src/main.rs" caption="Sử dụng method `can_hold` chưa được viết">

```rust,ignore
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-14/src/main.rs}}
```

</Listing>

Đầu ra kỳ vọng sẽ trông như sau, vì cả hai kích thước của `rect2` đều nhỏ hơn
kích thước của `rect1`, nhưng `rect3` lại rộng hơn `rect1`:

```text
Can rect1 hold rect2? true
Can rect1 hold rect3? false
```

Chúng ta biết mình muốn định nghĩa một method, nên nó sẽ nằm trong khối `impl
Rectangle`. Tên method sẽ là `can_hold`, và nó nhận một immutable borrow của
một `Rectangle` khác làm tham số. Ta có thể suy ra kiểu của tham số này bằng
cách nhìn vào đoạn code gọi method: `rect1.can_hold(&rect2)` truyền vào
`&rect2`, tức là một immutable borrow tới `rect2`, một instance của
`Rectangle`. Điều này hợp lý vì ta chỉ cần đọc `rect2` (chứ không cần ghi, nếu
ghi thì sẽ cần mutable borrow), và ta muốn `main` giữ lại ownership của
`rect2` để có thể dùng lại sau khi gọi method `can_hold`. Giá trị trả về của
`can_hold` sẽ là một Boolean, và phần cài đặt sẽ kiểm tra xem chiều rộng và
chiều cao của `self` có lần lượt lớn hơn chiều rộng và chiều cao của
`Rectangle` kia hay không. Hãy thêm method `can_hold` mới vào khối `impl` từ
Listing 5-13, như trong Listing 5-15.

<Listing number="5-15" file-name="src/main.rs" caption="Cài đặt method `can_hold` trên `Rectangle` nhận vào một instance `Rectangle` khác làm tham số">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-15/src/main.rs:here}}
```

</Listing>

Khi chạy đoạn code này với hàm `main` ở Listing 5-14, ta sẽ nhận được kết quả
như mong đợi. Method có thể nhận nhiều tham số được thêm vào chữ ký sau tham
số `self`, và những tham số đó hoạt động hoàn toàn giống như tham số trong hàm
thông thường.

<a id="associated-functions"></a>

### Associated Function

Mọi hàm được định nghĩa bên trong một khối `impl` đều được gọi là _associated
function_ (*hàm liên kết*) vì chúng gắn liền với kiểu được nêu tên sau từ khoá
`impl`. Ta có thể định nghĩa những associated function không có `self` làm tham
số đầu tiên (và do đó không phải là method) vì chúng không cần một instance của
kiểu đó để làm việc. Chúng ta đã từng dùng một hàm như thế rồi: hàm
`String::from` được định nghĩa trên kiểu `String`.

Các associated function không phải method thường được dùng làm hàm khởi tạo
(*constructor*) trả về một instance mới của struct. Những hàm này hay được đặt
tên là `new`, nhưng `new` không phải là một cái tên đặc biệt và cũng không
được tích hợp sẵn vào ngôn ngữ. Ví dụ, ta có thể cung cấp một associated
function tên là `square` nhận vào một tham số kích thước và dùng giá trị đó
làm cả chiều rộng lẫn chiều cao, giúp tạo một `Rectangle` hình vuông dễ dàng
hơn thay vì phải truyền cùng một giá trị hai lần:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/no-listing-03-associated-functions/src/main.rs:here}}
```

Từ khoá `Self` ở kiểu trả về và trong thân hàm là bí danh cho kiểu xuất hiện
sau từ khoá `impl`, trong trường hợp này là `Rectangle`.

Để gọi associated function này, ta dùng cú pháp `::` cùng với tên struct; ví
dụ `let sq = Rectangle::square(3);`. Hàm này nằm trong namespace của struct:
cú pháp `::` được dùng cho cả associated function lẫn các namespace do module
tạo ra. Chúng ta sẽ bàn về module ở [Chương 7][modules]<!-- ignore -->.

<a id="multiple-impl-blocks"></a>

### Nhiều khối `impl`

Mỗi struct được phép có nhiều khối `impl`. Chẳng hạn, Listing 5-15 tương đương
với đoạn code ở Listing 5-16, trong đó mỗi method nằm trong một khối `impl`
riêng.

<Listing number="5-16" caption="Viết lại Listing 5-15 bằng nhiều khối `impl`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-16/src/main.rs:here}}
```

</Listing>

Ở đây không có lý do gì phải tách các method này ra nhiều khối `impl`, nhưng
đây là cú pháp hoàn toàn hợp lệ. Chúng ta sẽ thấy một trường hợp mà việc dùng
nhiều khối `impl` thực sự hữu ích ở Chương 10, khi bàn về generic type và
trait.

<a id="summary"></a>

## Tổng kết

Struct cho phép bạn tạo ra các kiểu dữ liệu tuỳ chỉnh mang ý nghĩa phù hợp với
miền bài toán của mình. Bằng cách dùng struct, bạn có thể giữ các phần dữ liệu
liên quan gắn kết với nhau và đặt tên cho từng phần để code trở nên rõ ràng.
Trong các khối `impl`, bạn có thể định nghĩa những hàm liên kết với kiểu của
mình, và method là một dạng associated function cho phép bạn chỉ định hành vi
mà các instance của struct sở hữu.

Nhưng struct không phải là cách duy nhất để tạo các kiểu tuỳ chỉnh: hãy cùng
chuyển sang tính năng enum của Rust để bổ sung thêm một công cụ nữa vào hộp đồ
nghề của bạn.

[enums]: ch06-00-enums.html
[trait-objects]: ch18-02-trait-objects.md
[public]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html#exposing-paths-with-the-pub-keyword
[modules]: ch07-02-defining-modules-to-control-scope-and-privacy.html
