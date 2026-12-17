<a id="using-boxt-to-point-to-data-on-the-heap"></a>

## Sử dụng `Box<T>` để trỏ tới dữ liệu trên Heap

Loại smart pointer đơn giản nhất là box, với kiểu được viết là `Box<T>`. _Box_
cho phép bạn lưu trữ dữ liệu trên heap thay vì trên stack. Phần còn lại trên
stack chỉ là pointer trỏ tới dữ liệu trên heap. Hãy xem lại Chương 4 để ôn lại
sự khác biệt giữa stack và heap.

Box không có chi phí hiệu năng phụ trội nào ngoài việc lưu dữ liệu trên heap
thay vì trên stack. Tuy nhiên, chúng cũng không có nhiều khả năng bổ sung. Bạn
sẽ dùng box thường xuyên nhất trong các tình huống sau:

- Khi bạn có một kiểu dữ liệu mà kích thước không thể biết trước tại thời điểm
  biên dịch, và bạn muốn dùng một giá trị thuộc kiểu đó trong ngữ cảnh đòi hỏi
  kích thước chính xác
- Khi bạn có lượng dữ liệu lớn và muốn chuyển giao ownership nhưng đảm bảo dữ
  liệu sẽ không bị sao chép khi chuyển giao
- Khi bạn muốn sở hữu một giá trị và chỉ quan tâm rằng kiểu của nó có implement
  một trait cụ thể, thay vì quan tâm đến kiểu cụ thể đó là gì

Chúng ta sẽ minh hoạ tình huống thứ nhất ở mục [“Cho phép kiểu đệ quy với
Box”](#enabling-recursive-types-with-boxes)<!-- ignore -->. Ở trường hợp thứ
hai, việc chuyển giao ownership của một lượng dữ liệu lớn có thể mất nhiều thời
gian vì dữ liệu bị sao chép qua lại trên stack. Để cải thiện hiệu năng trong
tình huống này, chúng ta có thể lưu lượng dữ liệu lớn đó trên heap trong một
box. Khi đó, chỉ một lượng nhỏ dữ liệu pointer được sao chép trên stack, còn dữ
liệu mà nó tham chiếu tới vẫn nằm yên tại một chỗ trên heap. Trường hợp thứ ba
được gọi là _trait object_, và mục [“Sử dụng Trait Object để trừu tượng hoá
hành vi dùng chung”][trait-objects]<!-- ignore --> ở Chương 18 sẽ đi sâu vào
chủ đề này. Vì vậy, những gì bạn học ở đây sẽ được áp dụng lại trong phần đó!

<!-- Old headings. Do not remove or links may break. -->

<a id="using-boxt-to-store-data-on-the-heap"></a>
<a id="storing-data-on-the-heap"></a>

### Lưu trữ dữ liệu trên Heap

Trước khi bàn về trường hợp dùng `Box<T>` để lưu trữ trên heap, chúng ta sẽ tìm
hiểu cú pháp và cách tương tác với các giá trị được lưu bên trong `Box<T>`.

Listing 15-1 minh hoạ cách dùng box để lưu một giá trị `i32` trên heap.

<Listing number="15-1" file-name="src/main.rs" caption="Lưu một giá trị `i32` trên heap bằng box">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-01/src/main.rs}}
```

</Listing>

Chúng ta định nghĩa biến `b` mang giá trị là một `Box` trỏ tới giá trị `5` được
cấp phát trên heap. Chương trình này sẽ in ra `b = 5`; trong trường hợp này,
chúng ta có thể truy cập dữ liệu trong box tương tự như cách làm nếu dữ liệu đó
nằm trên stack. Giống như mọi giá trị được sở hữu khác, khi một box ra khỏi
scope — như biến `b` ở cuối hàm `main` — nó sẽ được giải phóng bộ nhớ. Việc
giải phóng diễn ra cho cả bản thân box (lưu trên stack) lẫn dữ liệu mà nó trỏ
tới (lưu trên heap).

Việc đặt một giá trị đơn lẻ trên heap không thực sự hữu ích, nên bạn sẽ không
thường xuyên dùng riêng box theo cách này. Trong đa số tình huống, để các giá
trị như một `i32` đơn lẻ nằm trên stack — nơi chúng được lưu mặc định — sẽ phù
hợp hơn. Hãy cùng xem một trường hợp mà box cho phép chúng ta định nghĩa những
kiểu dữ liệu mà nếu không có box thì không thể định nghĩa được.

<a id="enabling-recursive-types-with-boxes"></a>

### Cho phép kiểu đệ quy với Box

Một giá trị thuộc _kiểu đệ quy_ (_recursive type_) có thể chứa một giá trị khác
cùng kiểu với chính nó như một phần của bản thân. Kiểu đệ quy gây ra vấn đề vì
Rust cần biết tại thời điểm biên dịch xem một kiểu chiếm bao nhiêu dung lượng.
Tuy nhiên, về mặt lý thuyết, việc lồng nhau của các giá trị kiểu đệ quy có thể
tiếp diễn vô hạn, nên Rust không thể biết giá trị đó cần bao nhiêu không gian.
Vì box có kích thước xác định, chúng ta có thể dùng kiểu đệ quy bằng cách chèn
một box vào phần định nghĩa kiểu đệ quy.

Làm ví dụ cho kiểu đệ quy, hãy cùng tìm hiểu cons list. Đây là một kiểu dữ liệu
thường gặp trong các ngôn ngữ lập trình hàm. Kiểu cons list mà chúng ta sắp định
nghĩa khá đơn giản ngoại trừ tính đệ quy; do đó, các khái niệm trong ví dụ này
sẽ hữu ích bất cứ khi nào bạn gặp những tình huống phức tạp hơn liên quan đến
kiểu đệ quy.

<!-- Old headings. Do not remove or links may break. -->

<a id="more-information-about-the-cons-list"></a>
<a id="understanding-the-cons-list"></a>

#### Hiểu về Cons List

_Cons list_ là một cấu trúc dữ liệu bắt nguồn từ ngôn ngữ lập trình Lisp và các
phương ngữ của nó, được tạo thành từ các cặp lồng nhau và là phiên bản danh
sách liên kết của Lisp. Tên gọi của nó xuất phát từ hàm `cons` (viết tắt của
_construct function_) trong Lisp, vốn tạo ra một cặp mới từ hai đối số của nó.
Bằng cách gọi `cons` trên một cặp gồm một giá trị và một cặp khác, chúng ta có
thể xây dựng các cons list cấu thành từ những cặp đệ quy.

Ví dụ, đây là biểu diễn mã giả của một cons list chứa danh sách `1, 2, 3` với
mỗi cặp nằm trong dấu ngoặc đơn:

```text
(1, (2, (3, Nil)))
```

Mỗi phần tử trong cons list chứa hai thành phần: giá trị của phần tử hiện tại
và phần tử tiếp theo. Phần tử cuối cùng trong danh sách chỉ chứa một giá trị gọi
là `Nil` mà không có phần tử tiếp theo. Một cons list được tạo ra bằng cách gọi
đệ quy hàm `cons`. Tên gọi chuẩn mực để biểu thị trường hợp cơ sở của phép đệ
quy là `Nil`. Lưu ý rằng đây không phải là khái niệm “null” hay “nil” đã đề
cập ở Chương 6, vốn là giá trị không hợp lệ hoặc bị khuyết.

Cons list không phải là cấu trúc dữ liệu thường dùng trong Rust. Phần lớn thời
gian khi bạn có một danh sách các phần tử trong Rust, `Vec<T>` là lựa chọn tốt
hơn. Các kiểu dữ liệu đệ quy khác phức tạp hơn _thực sự_ hữu ích trong nhiều
tình huống, nhưng việc bắt đầu với cons list trong chương này giúp chúng ta khám
phá cách box cho phép định nghĩa một kiểu dữ liệu đệ quy mà không bị phân tâm
quá nhiều.

Listing 15-2 chứa phần định nghĩa enum cho một cons list. Lưu ý rằng đoạn code
này chưa thể biên dịch được vì kiểu `List` chưa có kích thước xác định, điều mà
chúng ta sẽ minh hoạ ngay sau đây.

<Listing number="15-2" file-name="src/main.rs" caption="Nỗ lực đầu tiên nhằm định nghĩa một enum biểu diễn cấu trúc dữ liệu cons list chứa các giá trị `i32`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-02/src/main.rs:here}}
```

</Listing>

> Note: Trong ví dụ này, chúng ta triển khai một cons list chỉ chứa các giá trị
> `i32`. Chúng ta hoàn toàn có thể triển khai nó bằng generic, như đã thảo luận
> ở Chương 10, để định nghĩa một kiểu cons list có thể lưu trữ giá trị thuộc bất
> kỳ kiểu nào.

Sử dụng kiểu `List` để lưu danh sách `1, 2, 3` sẽ trông giống đoạn code trong
Listing 15-3.

<Listing number="15-3" file-name="src/main.rs" caption="Sử dụng enum `List` để lưu danh sách `1, 2, 3`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-03/src/main.rs:here}}
```

</Listing>

Giá trị `Cons` đầu tiên giữ `1` và một giá trị `List` khác. Giá trị `List` này
lại là một giá trị `Cons` khác giữ `2` và một giá trị `List` nữa. Giá trị `List`
này lại thêm một giá trị `Cons` giữ `3` và một giá trị `List`, cuối cùng là
`Nil`, variant không đệ quy báo hiệu kết thúc danh sách.

Nếu thử biên dịch đoạn code ở Listing 15-3, chúng ta sẽ nhận được lỗi như
trong Listing 15-4.

<Listing number="15-4" caption="Lỗi gặp phải khi cố định nghĩa một enum đệ quy">

```console
{{#include ../listings/ch15-smart-pointers/listing-15-03/output.txt}}
```

</Listing>

Thông báo lỗi cho biết kiểu này “has infinite size” (có kích thước vô hạn). Lý
do là chúng ta đã định nghĩa `List` với một variant đệ quy: nó chứa trực tiếp
một giá trị khác của chính nó. Kết quả là Rust không thể tính được cần bao
nhiêu không gian để lưu một giá trị `List`. Hãy cùng phân tích vì sao chúng ta
gặp lỗi này. Trước tiên, hãy xem cách Rust quyết định lượng không gian cần thiết
để lưu một giá trị thuộc kiểu không đệ quy.

<a id="computing-the-size-of-a-non-recursive-type"></a>

#### Tính kích thước của kiểu không đệ quy

Hãy nhớ lại enum `Message` mà chúng ta đã định nghĩa ở Listing 6-2 khi thảo
luận về định nghĩa enum trong Chương 6:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-02/src/main.rs:here}}
```

Để xác định cần cấp phát bao nhiêu không gian cho một giá trị `Message`, Rust
duyệt qua từng variant để xem variant nào cần nhiều không gian nhất. Rust thấy
rằng `Message::Quit` không cần không gian nào, `Message::Move` cần đủ không
gian để lưu hai giá trị `i32`, v.v. Vì chỉ có một variant được sử dụng tại một
thời điểm, không gian tối đa mà một giá trị `Message` cần sẽ bằng không gian để
lưu variant lớn nhất trong số các variant của nó.

Hãy đối chiếu điều đó với những gì xảy ra khi Rust cố gắng xác định lượng không
gian mà một kiểu đệ quy như enum `List` trong Listing 15-2 cần. Trình biên dịch
bắt đầu bằng cách xem xét variant `Cons`, vốn giữ một giá trị kiểu `i32` và một
giá trị kiểu `List`. Do đó, `Cons` cần lượng không gian bằng kích thước của một
`i32` cộng với kích thước của một `List`. Để tính xem kiểu `List` cần bao nhiêu
bộ nhớ, compiler xem xét các variant, bắt đầu từ variant `Cons`. Variant `Cons`
giữ một giá trị kiểu `i32` và một giá trị kiểu `List`, và quá trình này tiếp
diễn vô tận, như minh hoạ ở Hình 15-1.

<img alt="Một cons list vô hạn: hình chữ nhật có nhãn 'Cons' được chia thành hai hình chữ nhật nhỏ hơn. Hình chữ nhật nhỏ đầu tiên mang nhãn 'i32', còn hình chữ nhật nhỏ thứ hai mang nhãn 'Cons' cùng một phiên bản thu nhỏ hơn của hình chữ nhật 'Cons' bên ngoài. Các hình chữ nhật 'Cons' tiếp tục chứa các phiên bản ngày càng nhỏ hơn của chính chúng cho đến khi hình chữ nhật nhỏ nhất còn nhìn rõ chứa ký hiệu vô cực, biểu thị sự lặp lại kéo dài mãi mãi." src="img/trpl15-01.svg" class="center" style="width: 50%;" />

<span class="caption">Hình 15-1: Một `List` vô hạn bao gồm vô số variant
`Cons`</span>

<!-- Old headings. Do not remove or links may break. -->

<a id="using-boxt-to-get-a-recursive-type-with-a-known-size"></a>
<a id="getting-a-recursive-type-with-a-known-size"></a>

#### Tạo kiểu đệ quy có kích thước xác định

Vì Rust không thể tính ra cần cấp phát bao nhiêu không gian cho các kiểu định
nghĩa đệ quy, compiler đưa ra thông báo lỗi kèm gợi ý hữu ích sau:

<!-- manual-regeneration
after doing automatic regeneration, look at listings/ch15-smart-pointers/listing-15-03/output.txt and copy the relevant line
-->

```text
help: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle
  |
2 |     Cons(i32, Box<List>),
  |               ++++    +
```

Trong gợi ý này, _trỏ gián tiếp_ (_indirection_) có nghĩa là thay vì lưu trữ
trực tiếp một giá trị, chúng ta nên thay đổi cấu trúc dữ liệu để lưu giá trị
đó một cách gián tiếp bằng cách lưu một pointer trỏ tới giá trị đó.

Vì `Box<T>` là một pointer, Rust luôn biết chính xác `Box<T>` cần bao nhiêu
không gian: kích thước của một pointer không thay đổi dựa trên lượng dữ liệu mà
nó trỏ tới. Điều này có nghĩa là chúng ta có thể đặt một `Box<T>` vào bên trong
variant `Cons` thay vì đặt trực tiếp một giá trị `List` khác. `Box<T>` sẽ trỏ
tới giá trị `List` tiếp theo nằm trên heap thay vì nằm bên trong variant
`Cons`. Về mặt ý niệm, chúng ta vẫn có một danh sách được tạo từ các danh sách
chứa danh sách khác, nhưng cách triển khai này giờ đây giống như đặt các phần
tử cạnh nhau hơn là lồng vào bên trong nhau.

Chúng ta có thể sửa phần định nghĩa enum `List` ở Listing 15-2 và cách sử dụng
`List` ở Listing 15-3 thành đoạn code trong Listing 15-5, và đoạn code mới này
sẽ biên dịch thành công.

<Listing number="15-5" file-name="src/main.rs" caption="Định nghĩa `List` sử dụng `Box<T>` để có kích thước xác định">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-05/src/main.rs}}
```

</Listing>

Variant `Cons` cần kích thước của một `i32` cộng với không gian để lưu dữ liệu
pointer của box. Variant `Nil` không lưu giá trị nào, nên nó cần ít không gian
trên stack hơn variant `Cons`. Giờ đây chúng ta biết rằng bất kỳ giá trị `List`
nào cũng sẽ chiếm kích thước của một `i32` cộng với kích thước dữ liệu pointer
của box. Nhờ sử dụng box, chúng ta đã phá vỡ chuỗi đệ quy vô hạn, nên compiler
có thể tính được lượng không gian cần thiết để lưu một giá trị `List`. Hình 15-2
cho thấy hình dạng của variant `Cons` lúc này.

<img alt="Hình chữ nhật có nhãn 'Cons' được chia thành hai hình chữ nhật nhỏ hơn. Hình chữ nhật nhỏ đầu tiên mang nhãn 'i32', và hình chữ nhật nhỏ thứ hai mang nhãn 'Box' với một hình chữ nhật bên trong mang nhãn 'usize', biểu thị kích thước hữu hạn của pointer thuộc box." src="img/trpl15-02.svg" class="center" />

<span class="caption">Hình 15-2: Một `List` không có kích thước vô hạn, vì
`Cons` giữ một `Box`</span>

Box chỉ cung cấp tính năng trỏ gián tiếp và cấp phát trên heap; chúng không có
khả năng đặc biệt nào khác như các loại smart pointer chúng ta sẽ gặp tiếp
theo. Chúng cũng không gánh chịu chi phí hiệu năng phát sinh từ những khả năng
đặc biệt đó, nên box rất hữu ích trong các trường hợp như cons list khi trỏ
gián tiếp là tính năng duy nhất chúng ta cần. Chúng ta sẽ xem xét thêm nhiều
trường hợp sử dụng box nữa ở Chương 18.

Kiểu `Box<T>` là một smart pointer vì nó implement trait `Deref`, cho phép các
giá trị `Box<T>` được đối xử như các reference. Khi một giá trị `Box<T>` ra khỏi
scope, dữ liệu trên heap mà box trỏ tới cũng được dọn dẹp nhờ phần implement
của trait `Drop`. Hai trait này sẽ còn quan trọng hơn nữa đối với chức năng mà
các kiểu smart pointer khác mang lại trong phần còn lại của chương này. Hãy
cùng khám phá chi tiết hơn về hai trait này.

[trait-objects]: ch18-02-trait-objects.html#using-trait-objects-to-abstract-over-shared-behavior
