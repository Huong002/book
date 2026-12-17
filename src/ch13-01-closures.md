<!-- Old headings. Do not remove or links may break. -->

<a id="closures-anonymous-functions-that-can-capture-their-environment"></a>
<a id="closures-anonymous-functions-that-capture-their-environment"></a>
<a id="closures"></a>

## Closure

Closure trong Rust là các hàm ẩn danh (*anonymous function*) mà bạn có thể lưu
vào một biến hoặc truyền làm đối số cho các hàm khác. Bạn có thể tạo closure ở
một nơi rồi gọi nó ở nơi khác để thực thi trong một ngữ cảnh khác. Khác với
hàm thông thường, closure có thể capture (*bắt giữ*) các giá trị từ scope nơi
chúng được định nghĩa. Chúng ta sẽ minh hoạ cách các tính năng này của closure
cho phép tái sử dụng code và tuỳ chỉnh hành vi.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-an-abstraction-of-behavior-with-closures"></a>
<a id="refactoring-using-functions"></a>
<a id="refactoring-with-closures-to-store-code"></a>
<a id="capturing-the-environment-with-closures"></a>
<a id="capturing-the-environment"></a>

### Capture môi trường

Trước tiên, hãy xem cách chúng ta có thể dùng closure để capture các giá trị từ
môi trường nơi chúng được định nghĩa nhằm sử dụng về sau. Hãy xét kịch bản sau:
Thỉnh thoảng, công ty áo thun của chúng ta tặng một chiếc áo phiên bản giới hạn
độc quyền cho một người trong danh sách gửi thư để quảng bá. Mọi người trong
danh sách gửi thư có thể tuỳ chọn thêm màu yêu thích vào hồ sơ của mình. Nếu
người được chọn nhận áo miễn phí đã đặt màu yêu thích, họ sẽ nhận được chiếc áo
màu đó. Nếu người đó chưa chỉ định màu yêu thích, họ sẽ nhận được màu áo mà
công ty hiện còn nhiều nhất trong kho.

Có nhiều cách để triển khai kịch bản này. Trong ví dụ này, chúng ta sẽ dùng một
enum tên là `ShirtColor` có hai variant `Red` và `Blue` (giới hạn số lượng màu
để đơn giản). Chúng ta biểu diễn kho hàng của công ty bằng struct `Inventory`
với một trường tên là `shirts` chứa `Vec<ShirtColor>` đại diện cho các màu áo
hiện có trong kho. Method `giveaway` được định nghĩa trên `Inventory` nhận tuỳ
chọn màu áo yêu thích của người trúng áo miễn phí, và trả về màu áo mà người đó
sẽ nhận được. Thiết lập này được trình bày trong Listing 13-1.

<Listing number="13-1" file-name="src/main.rs" caption="Tình huống tặng áo miễn phí của công ty áo thun">

```rust,noplayground
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-01/src/main.rs}}
```

</Listing>

Biến `store` được định nghĩa trong `main` còn hai áo màu xanh dương và một áo
màu đỏ để phân phát cho chương trình khuyến mãi phiên bản giới hạn này. Chúng
ta gọi method `giveaway` cho một người dùng thích áo màu đỏ và một người dùng
không có sở thích màu nào.

Một lần nữa, đoạn code này có thể được triển khai theo nhiều cách, và ở đây, để
tập trung vào closure, chúng ta chỉ dùng lại các khái niệm bạn đã học, ngoại
trừ phần thân của method `giveaway` có sử dụng closure. Trong method `giveaway`,
chúng ta nhận sở thích của người dùng dưới dạng tham số kiểu
`Option<ShirtColor>` và gọi method `unwrap_or_else` trên `user_preference`.
[Method `unwrap_or_else` trên `Option<T>`][unwrap-or-else]<!-- ignore --> được
định nghĩa bởi thư viện chuẩn. Nó nhận một đối số: một closure không có tham số
nào và trả về một giá trị `T` (cùng kiểu được lưu trong variant `Some` của
`Option<T>`, trong trường hợp này là `ShirtColor`). Nếu `Option<T>` là variant
`Some`, `unwrap_or_else` trả về giá trị bên trong `Some`. Nếu `Option<T>` là
variant `None`, `unwrap_or_else` gọi closure đó và trả về giá trị mà closure
trả về.

Chúng ta truyền biểu thức closure `|| self.most_stocked()` làm đối số cho
`unwrap_or_else`. Đây là một closure tự nó không nhận tham số nào (nếu closure
có tham số, chúng sẽ nằm giữa hai dấu gạch đứng). Phần thân của closure gọi
`self.most_stocked()`. Ở đây chúng ta đang định nghĩa closure, và phần triển
khai của `unwrap_or_else` sẽ thực thi closure này sau nếu cần đến kết quả.

Khi chạy đoạn code này, kết quả in ra là:

```console
{{#include ../listings/ch13-functional-features/listing-13-01/output.txt}}
```

Một điểm thú vị ở đây là chúng ta đã truyền vào một closure gọi
`self.most_stocked()` trên thể hiện `Inventory` hiện tại. Thư viện chuẩn không
cần biết bất cứ điều gì về các kiểu `Inventory` hay `ShirtColor` mà chúng ta tự
định nghĩa, hay logic mà chúng ta muốn dùng trong kịch bản này. Closure capture
một immutable reference tới thể hiện `self` `Inventory` và truyền nó cùng với
đoạn code chúng ta chỉ định vào method `unwrap_or_else`. Ngược lại, hàm thông
thường không thể capture môi trường của chúng theo cách này.

<!-- Old headings. Do not remove or links may break. -->

<a id="closure-type-inference-and-annotation"></a>
<a id="inferring-and-annotating-closure-types"></a>

### Suy luận và chú thích kiểu của Closure

Còn nhiều điểm khác biệt nữa giữa hàm và closure. Closure thường không yêu cầu
bạn phải chú thích kiểu cho tham số hoặc giá trị trả về như các hàm `fn`. Chú
thích kiểu là bắt buộc đối với hàm vì các kiểu đó là một phần của giao diện
công khai (*explicit interface*) dành cho người dùng. Việc định nghĩa chặt chẽ
giao diện này rất quan trọng để đảm bảo mọi người đều thống nhất về kiểu dữ
liệu mà hàm sử dụng và trả về. Ngược lại, closure không được dùng trong một
giao diện công khai như vậy: chúng được lưu vào biến, và được dùng mà không cần
đặt tên hay công khai cho người dùng thư viện của chúng ta.

Closure thường ngắn và chỉ có ý nghĩa trong một ngữ cảnh hẹp thay vì trong mọi
kịch bản bất kỳ. Trong các ngữ cảnh giới hạn này, compiler có thể suy luận kiểu
của các tham số và kiểu trả về, tương tự như cách nó suy luận kiểu của hầu hết
các biến (cũng có những trường hợp hiếm hoi mà compiler cần chú thích kiểu cho
closure).

Giống như với biến, chúng ta có thể thêm chú thích kiểu nếu muốn tăng tính rõ
ràng và tường minh, đánh đổi bằng việc viết dài dòng hơn mức thực sự cần thiết.
Việc chú thích kiểu cho một closure sẽ trông giống như định nghĩa trong Listing
13-2. Trong ví dụ này, chúng ta định nghĩa một closure và lưu vào biến thay vì
định nghĩa closure ngay tại chỗ truyền làm đối số như ở Listing 13-1.

<Listing number="13-2" file-name="src/main.rs" caption="Thêm chú thích kiểu tuỳ chọn cho tham số và giá trị trả về trong closure">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-02/src/main.rs:here}}
```

</Listing>

Khi thêm chú thích kiểu, cú pháp của closure trông giống với cú pháp của hàm
hơn. Dưới đây, chúng ta định nghĩa một hàm cộng 1 vào tham số của nó và một
closure có hành vi tương tự để so sánh. Chúng ta đã thêm vài khoảng trắng để
căn thẳng hàng các phần tương ứng. Điều này minh hoạ cách cú pháp closure giống
cú pháp hàm ngoại trừ việc dùng dấu gạch đứng và lượng cú pháp không bắt buộc:

```rust,ignore
fn  add_one_v1   (x: u32) -> u32 { x + 1 }
let add_one_v2 = |x: u32| -> u32 { x + 1 };
let add_one_v3 = |x|             { x + 1 };
let add_one_v4 = |x|               x + 1  ;
```

Dòng đầu tiên là định nghĩa một hàm và dòng thứ hai là định nghĩa một closure có
đầy đủ chú thích kiểu. Ở dòng thứ ba, chúng ta bỏ chú thích kiểu khỏi định
nghĩa closure. Ở dòng thứ tư, chúng ta bỏ luôn cặp dấu ngoặc nhọn, vốn không
bắt buộc vì phần thân closure chỉ có một biểu thức. Tất cả đều là những định
nghĩa hợp lệ và cho ra cùng hành vi khi được gọi. Hai dòng `add_one_v3` và
`add_one_v4` yêu cầu closure phải được gọi đến thì mới biên dịch được, vì kiểu
của chúng sẽ được suy luận từ cách sử dụng. Điều này tương tự như `let v =
Vec::new();` cần có chú thích kiểu hoặc giá trị thuộc một kiểu nào đó được thêm
vào `Vec` để Rust có thể suy luận kiểu.

Đối với các định nghĩa closure, compiler sẽ suy luận một kiểu cụ thể duy nhất
cho mỗi tham số và cho giá trị trả về của nó. Chẳng hạn, Listing 13-3 trình
bày định nghĩa của một closure ngắn chỉ trả về giá trị mà nó nhận vào qua tham
số. Closure này không hữu ích lắm ngoài mục đích minh hoạ ví dụ này. Lưu ý rằng
chúng ta chưa thêm bất kỳ chú thích kiểu nào vào định nghĩa. Vì không có chú
thích kiểu, ta có thể gọi closure này với bất kỳ kiểu nào, như ở đây ta đã gọi
lần đầu với `String`. Nếu sau đó ta thử gọi `example_closure` với một số
nguyên, ta sẽ gặp lỗi.

<Listing number="13-3" file-name="src/main.rs" caption="Thử gọi một closure đã được suy luận kiểu với hai kiểu khác nhau">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-03/src/main.rs:here}}
```

</Listing>

Compiler báo cho chúng ta lỗi sau:

```console
{{#include ../listings/ch13-functional-features/listing-13-03/output.txt}}
```

Lần đầu tiên chúng ta gọi `example_closure` với giá trị `String`, compiler suy
luận kiểu của `x` và kiểu trả về của closure là `String`. Những kiểu đó sau đó
được khoá chặt vào closure trong `example_closure`, và ta nhận được lỗi kiểu
khi tiếp tục thử dùng một kiểu khác với chính closure đó.

<a id="capturing-references-or-moving-ownership"></a>

### Capture Reference hoặc chuyển Ownership

Closure có thể capture giá trị từ môi trường theo ba cách, tương ứng trực tiếp
với ba cách một hàm có thể nhận tham số: mượn immutable (*borrowing
immutably*), mượn mutable (*borrowing mutably*), và lấy ownership. Closure sẽ
tự quyết định dùng cách nào dựa trên việc phần thân của nó làm gì với các giá
trị được capture.

Trong Listing 13-4, chúng ta định nghĩa một closure capture một immutable
reference tới vector tên là `list` vì nó chỉ cần một immutable reference để in
giá trị đó ra.

<Listing number="13-4" file-name="src/main.rs" caption="Định nghĩa và gọi một closure capture một immutable reference">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-04/src/main.rs}}
```

</Listing>

Ví dụ này cũng minh hoạ rằng một biến có thể gắn với một định nghĩa closure,
và sau đó chúng ta có thể gọi closure bằng cách dùng tên biến kèm cặp dấu ngoặc
đơn y như thể tên biến đó là tên một hàm.

Vì chúng ta có thể có nhiều immutable reference tới `list` cùng một lúc, `list`
vẫn truy cập được từ đoạn code trước định nghĩa closure, sau định nghĩa closure
nhưng trước khi gọi closure, và sau khi gọi closure. Đoạn code này biên dịch,
chạy và in ra:

```console
{{#include ../listings/ch13-functional-features/listing-13-04/output.txt}}
```

Tiếp theo, trong Listing 13-5, chúng ta thay đổi phần thân closure sao cho nó
thêm một phần tử vào vector `list`. Lúc này closure sẽ capture một mutable
reference.

<Listing number="13-5" file-name="src/main.rs" caption="Định nghĩa và gọi một closure capture một mutable reference">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-05/src/main.rs}}
```

</Listing>

Đoạn code này biên dịch, chạy và in ra:

```console
{{#include ../listings/ch13-functional-features/listing-13-05/output.txt}}
```

Lưu ý rằng không còn lời gọi `println!` nào nằm giữa phần định nghĩa và lời gọi
closure `borrows_mutably`: khi `borrows_mutably` được định nghĩa, nó capture một
mutable reference tới `list`. Chúng ta không dùng lại closure sau khi nó được
gọi, nên lượt mượn mutable kết thúc tại đó. Giữa phần định nghĩa closure và
lời gọi closure, một lượt mượn immutable để in ra sẽ không được phép, vì không
có lượt mượn nào khác được phép tồn tại khi đang có một lượt mượn mutable. Hãy
thử thêm một `println!` vào vị trí đó để xem thông báo lỗi bạn nhận được nhé!

Nếu bạn muốn ép closure lấy ownership của các giá trị mà nó sử dụng trong môi
trường ngay cả khi phần thân closure không thực sự cần ownership, bạn có thể
dùng từ khoá `move` trước danh sách tham số.

Kỹ thuật này hữu ích nhất khi truyền một closure cho một thread (*luồng*) mới
để di chuyển dữ liệu sao cho dữ liệu đó thuộc quyền sở hữu của thread mới. Chúng
ta sẽ bàn chi tiết về thread và lý do bạn muốn dùng chúng ở Chương 16 khi thảo
luận về *tính đồng thời* (*concurrency*), nhưng hiện tại, hãy thử tạo nhanh một
thread mới bằng closure cần từ khoá `move`. Listing 13-6 chỉnh sửa lại Listing
13-4 để in vector trong một thread mới thay vì trong thread chính.

<Listing number="13-6" file-name="src/main.rs" caption="Dùng `move` để buộc closure của thread lấy ownership của `list`">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-06/src/main.rs}}
```

</Listing>

Chúng ta tạo một thread mới và truyền cho nó một closure để thực thi làm đối số.
Phần thân closure in ra danh sách. Ở Listing 13-4, closure chỉ capture `list`
bằng một immutable reference vì đó là mức truy cập tối thiểu cần thiết để in
`list`. Trong ví dụ này, dù phần thân closure vẫn chỉ cần một immutable
reference, ta cần chỉ rõ rằng `list` phải được chuyển vào trong closure bằng
cách đặt từ khoá `move` ở đầu định nghĩa closure. Nếu thread chính thực hiện
thêm các thao tác khác trước khi gọi `join` trên thread mới, thread mới có thể
kết thúc trước phần còn lại của thread chính, hoặc thread chính có thể kết thúc
trước. Nếu thread chính giữ ownership của `list` nhưng lại kết thúc trước
thread mới và giải phóng (`drop`) `list`, immutable reference bên trong thread
mới sẽ trở nên không hợp lệ. Do đó, compiler yêu cầu `list` phải được chuyển
vào trong closure trao cho thread mới để reference luôn hợp lệ. Hãy thử bỏ từ
khoá `move` hoặc thử dùng `list` trong thread chính sau khi đã định nghĩa
closure để xem compiler báo lỗi gì!

<!-- Old headings. Do not remove or links may break. -->

<a id="storing-closures-using-generic-parameters-and-the-fn-traits"></a>
<a id="limitations-of-the-cacher-implementation"></a>
<a id="moving-captured-values-out-of-the-closure-and-the-fn-traits"></a>
<a id="moving-captured-values-out-of-closures-and-the-fn-traits"></a>
<a id="moving-captured-values-out-of-closures"></a>

### Di chuyển các giá trị đã capture ra khỏi Closure

Một khi closure đã capture một reference hoặc capture ownership của một giá trị
từ môi trường nơi closure được định nghĩa (qua đó quyết định cái gì — nếu có —
được chuyển _vào_ closure), phần code trong thân closure sẽ quyết định điều gì
xảy ra với các reference hoặc giá trị đó khi closure được thực thi sau này (qua
đó quyết định cái gì — nếu có — được chuyển _ra khỏi_ closure).

Phần thân closure có thể làm bất kỳ việc nào sau đây: di chuyển một giá trị đã
capture ra khỏi closure, thay đổi giá trị đã capture, không di chuyển cũng
không thay đổi giá trị đó, hoặc ngay từ đầu không capture gì từ môi trường cả.

Cách mà closure capture và xử lý các giá trị từ môi trường sẽ quyết định
closure đó triển khai những trait nào, và trait chính là cách để hàm và struct
chỉ định loại closure nào chúng có thể sử dụng. Closure sẽ tự động triển khai
một, hai, hoặc cả ba trait `Fn` sau đây theo kiểu cộng dồn, tuỳ thuộc vào cách
phần thân closure xử lý các giá trị:

* `FnOnce` áp dụng cho các closure có thể được gọi một lần. Mọi closure đều
  triển khai ít nhất trait này vì mọi closure đều có thể được gọi. Một closure
  di chuyển các giá trị đã capture ra khỏi phần thân của nó sẽ chỉ triển khai
  `FnOnce` mà không triển khai các trait `Fn` khác, vì nó chỉ có thể được gọi
  một lần.
* `FnMut` áp dụng cho các closure không di chuyển các giá trị đã capture ra khỏi
  thân của chúng nhưng có thể thay đổi giá trị của các giá trị đã capture. Những
  closure này có thể được gọi nhiều hơn một lần.
* `Fn` áp dụng cho các closure không di chuyển giá trị đã capture ra khỏi thân
  và cũng không thay đổi các giá trị đã capture, cũng như các closure không
  capture gì từ môi trường. Những closure này có thể được gọi nhiều hơn một lần
  mà không làm thay đổi môi trường của chúng, điều này rất quan trọng trong các
  trường hợp như gọi một closure nhiều lần đồng thời.

Hãy xem định nghĩa của method `unwrap_or_else` trên `Option<T>` mà chúng ta đã
dùng ở Listing 13-1:

```rust,ignore
impl<T> Option<T> {
    pub fn unwrap_or_else<F>(self, f: F) -> T
    where
        F: FnOnce() -> T
    {
        match self {
            Some(x) => x,
            None => f(),
        }
    }
}
```

Nhớ lại rằng `T` là kiểu generic đại diện cho kiểu của giá trị bên trong
variant `Some` của một `Option`. Kiểu `T` đó cũng là kiểu trả về của hàm
`unwrap_or_else`: chẳng hạn, code gọi `unwrap_or_else` trên một
`Option<String>` sẽ nhận về một `String`.

Tiếp theo, để ý rằng hàm `unwrap_or_else` có thêm một tham số kiểu generic
`F`. Kiểu `F` là kiểu của tham số tên `f`, tức là closure mà chúng ta truyền
vào khi gọi `unwrap_or_else`.

Trait bound được chỉ định trên kiểu generic `F` là `FnOnce() -> T`, nghĩa là
`F` phải có thể được gọi một lần, không nhận đối số nào và trả về một `T`.
Việc dùng `FnOnce` trong trait bound thể hiện ràng buộc rằng `unwrap_or_else`
sẽ không gọi `f` nhiều hơn một lần. Trong thân của `unwrap_or_else`, ta thấy
rằng nếu `Option` là `Some`, `f` sẽ không được gọi. Nếu `Option` là `None`,
`f` sẽ được gọi đúng một lần. Vì mọi closure đều triển khai `FnOnce`,
`unwrap_or_else` chấp nhận cả ba loại closure và đạt độ linh hoạt tối đa có
thể.

> Note: Nếu việc chúng ta muốn làm không đòi hỏi phải capture giá trị từ môi
> trường, ta có thể dùng tên của một hàm thay cho closure ở những nơi cần một
> thứ triển khai một trong các trait `Fn`. Ví dụ, trên một giá trị
> `Option<Vec<T>>`, ta có thể gọi `unwrap_or_else(Vec::new)` để nhận về một
> vector rỗng mới nếu giá trị là `None`. Compiler tự động triển khai bất kỳ
> trait `Fn` nào phù hợp cho một định nghĩa hàm.

Giờ hãy xem method `sort_by_key` của thư viện chuẩn, được định nghĩa trên các
slice, để thấy nó khác với `unwrap_or_else` như thế nào và vì sao `sort_by_key`
dùng `FnMut` thay vì `FnOnce` làm trait bound. Closure nhận vào một đối số dưới
dạng một reference tới phần tử hiện tại trong slice đang xét, và trả về một giá
trị kiểu `K` có thể sắp xếp thứ tự được. Hàm này hữu ích khi bạn muốn sắp xếp
một slice theo một thuộc tính cụ thể của từng phần tử. Trong Listing 13-7, chúng
ta có một danh sách các thể hiện `Rectangle`, và ta dùng `sort_by_key` để sắp
xếp chúng theo thuộc tính `width` từ thấp đến cao.

<Listing number="13-7" file-name="src/main.rs" caption="Dùng `sort_by_key` để sắp xếp các hình chữ nhật theo chiều rộng">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-07/src/main.rs}}
```

</Listing>

Đoạn code này in ra:

```console
{{#include ../listings/ch13-functional-features/listing-13-07/output.txt}}
```

Lý do `sort_by_key` được định nghĩa để nhận một closure `FnMut` là vì nó gọi
closure nhiều lần: một lần cho mỗi phần tử trong slice. Closure `|r| r.width`
không capture, không thay đổi và cũng không di chuyển gì ra khỏi môi trường của
nó, nên nó đáp ứng các yêu cầu của trait bound.

Ngược lại, Listing 13-8 minh hoạ một ví dụ về closure chỉ triển khai mỗi trait
`FnOnce`, vì nó di chuyển một giá trị ra khỏi môi trường. Compiler sẽ không cho
phép chúng ta dùng closure này với `sort_by_key`.

<Listing number="13-8" file-name="src/main.rs" caption="Thử dùng một closure `FnOnce` với `sort_by_key`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-08/src/main.rs}}
```

</Listing>

Đây là một cách gượng gạo và rắc rối (và không hoạt động) để thử đếm số lần
`sort_by_key` gọi closure khi sắp xếp `list`. Đoạn code này cố thực hiện việc
đếm bằng cách đẩy `value` — một `String` từ môi trường của closure — vào vector
`sort_operations`. Closure capture `value` rồi di chuyển `value` ra khỏi
closure bằng cách chuyển giao ownership của `value` cho vector
`sort_operations`. Closure này chỉ có thể được gọi một lần; cố gọi nó lần thứ
hai sẽ không được, vì `value` không còn nằm trong môi trường để đẩy vào
`sort_operations` một lần nữa! Do đó, closure này chỉ triển khai `FnOnce`. Khi
thử biên dịch đoạn code này, chúng ta nhận được lỗi báo rằng `value` không thể
bị di chuyển ra khỏi closure vì closure phải triển khai `FnMut`:

```console
{{#include ../listings/ch13-functional-features/listing-13-08/output.txt}}
```

Lỗi chỉ vào dòng trong thân closure đang di chuyển `value` ra khỏi môi trường.
Để sửa lỗi này, ta cần thay đổi phần thân closure sao cho nó không di chuyển
giá trị ra khỏi môi trường. Giữ một bộ đếm trong môi trường và tăng giá trị của
nó trong thân closure là một cách trực diện hơn để đếm số lần closure được gọi.
Closure trong Listing 13-9 hoạt động được với `sort_by_key` vì nó chỉ capture
một mutable reference tới bộ đếm `num_sort_operations` và do đó có thể được gọi
nhiều hơn một lần.

<Listing number="13-9" file-name="src/main.rs" caption="Dùng một closure `FnMut` với `sort_by_key` là hợp lệ.">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-09/src/main.rs}}
```

</Listing>

Các trait `Fn` rất quan trọng khi định nghĩa hoặc sử dụng các hàm hay kiểu có
dùng đến closure. Trong mục tiếp theo, chúng ta sẽ thảo luận về iterator. Nhiều
method của iterator nhận đối số là closure, vì vậy hãy ghi nhớ các chi tiết về
closure này khi chúng ta đi tiếp!

[unwrap-or-else]: ../std/option/enum.Option.html#method.unwrap_or_else
