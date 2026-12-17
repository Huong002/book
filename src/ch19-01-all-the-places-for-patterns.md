<a id="all-the-places-patterns-can-be-used"></a>

## Mọi nơi có thể sử dụng Pattern

Pattern xuất hiện ở rất nhiều nơi trong Rust, và bạn đã dùng chúng rất nhiều lần mà có khi không nhận ra! Mục này sẽ trình bày tất cả những nơi mà pattern được phép sử dụng.

<a id="match-arms"></a>

### Các nhánh `match`

Như đã thảo luận ở Chương 6, chúng ta sử dụng pattern trong các nhánh của biểu thức `match`. Về mặt hình thức, biểu thức `match` được định nghĩa gồm từ khoá `match`, một giá trị cần so khớp, và một hoặc nhiều nhánh `match` (mỗi nhánh gồm một pattern và một biểu thức để chạy nếu giá trị khớp với pattern của nhánh đó), như sau:

<!--
  Manually formatted rather than using Markdown intentionally: Markdown does not
  support italicizing code in the body of a block like this!
-->

<pre><code>match <em>VALUE</em> {
    <em>PATTERN</em> => <em>EXPRESSION</em>,
    <em>PATTERN</em> => <em>EXPRESSION</em>,
    <em>PATTERN</em> => <em>EXPRESSION</em>,
}</code></pre>

Ví dụ, đây là biểu thức `match` từ Listing 6-5 dùng để so khớp trên một giá trị `Option<i32>` trong biến `x`:

```rust,ignore
match x {
    None => None,
    Some(i) => Some(i + 1),
}
```

Các pattern trong biểu thức `match` này là `None` và `Some(i)` nằm bên trái mỗi dấu mũi tên.

Một yêu cầu đối với biểu thức `match` là chúng phải mang tính vét cạn (*exhaustive*), nghĩa là mọi khả năng có thể có của giá trị đưa vào biểu thức `match` đều phải được xử lý. Một cách để đảm bảo bạn đã bao phủ mọi khả năng là đặt một pattern hứng mọi trường hợp còn lại (*catch-all*) ở nhánh cuối cùng: chẳng hạn, một tên biến khớp với bất kỳ giá trị nào sẽ không bao giờ trượt, và do đó bao phủ mọi trường hợp còn lại.

Pattern đặc biệt `_` sẽ khớp với bất kỳ thứ gì, nhưng nó không bao giờ gắn kết (*bind*) vào một biến nào cả, nên nó thường được dùng ở nhánh `match` cuối cùng. Pattern `_` rất hữu ích chẳng hạn khi bạn muốn bỏ qua mọi giá trị không được chỉ định cụ thể. Chúng ta sẽ tìm hiểu chi tiết hơn về pattern `_` trong mục [“Bỏ qua giá trị trong Pattern”][ignoring-values-in-a-pattern]<!-- ignore --> ở phần sau của chương này.

<a id="let-statements"></a>

### Câu lệnh `let`

Trước chương này, chúng ta mới chỉ đề cập trực tiếp đến việc dùng pattern với `match` và `if let`, nhưng thực tế chúng ta đã dùng pattern ở cả những nơi khác nữa, bao gồm trong câu lệnh `let`. Chẳng hạn, hãy xem phép gán biến đơn giản với `let` dưới đây:

```rust
let x = 5;
```

Mỗi lần bạn viết một câu lệnh `let` như thế này là bạn đang dùng pattern, dù có thể bạn chưa để ý! Về mặt hình thức hơn, một câu lệnh `let` có dạng như sau:

<!--
  Manually formatted rather than using Markdown intentionally: Markdown does not
  support italicizing code in the body of a block like this!
-->

<pre>
<code>let <em>PATTERN</em> = <em>EXPRESSION</em>;</code>
</pre>

Trong các câu lệnh như `let x = 5;` với một tên biến nằm ở vị trí PATTERN, tên biến đó chỉ là một dạng pattern đặc biệt đơn giản. Rust so sánh biểu thức với pattern và gán bất kỳ tên biến nào nó tìm thấy. Vì vậy, trong ví dụ `let x = 5;`, `x` là một pattern có nghĩa là “gắn kết thứ khớp ở đây vào biến `x`”. Vì tên `x` là toàn bộ pattern, pattern này thực chất có nghĩa là “gắn kết mọi thứ vào biến `x`, bất kể giá trị là gì”.

Để thấy rõ hơn khía cạnh pattern matching của `let`, hãy xem Listing 19-1, trong đó dùng một pattern với `let` để phân rã một tuple.


<Listing number="19-1" caption="Sử dụng pattern để phân rã một tuple và tạo ba biến cùng lúc">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-01/src/main.rs:here}}
```

</Listing>

Ở đây, chúng ta so khớp một tuple với một pattern. Rust so sánh giá trị `(1, 2, 3)` với pattern `(x, y, z)` và nhận thấy giá trị khớp với pattern—tức là số lượng phần tử ở cả hai bên bằng nhau—nên Rust gắn kết `1` vào `x`, `2` vào `y`, và `3` vào `z`. Bạn có thể hình dung tuple pattern này như đang lồng ba pattern biến riêng lẻ ở bên trong nó.

Nếu số lượng phần tử trong pattern không khớp với số lượng phần tử trong tuple, kiểu tổng thể sẽ không khớp và chúng ta sẽ nhận được lỗi compiler. Ví dụ, Listing 19-2 minh hoạ một nỗ lực phân rã một tuple gồm ba phần tử thành hai biến, và đoạn code này sẽ không hoạt động.

<Listing number="19-2" caption="Tạo sai một pattern có số biến không khớp với số phần tử trong tuple">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-02/src/main.rs:here}}
```

</Listing>

Khi thử biên dịch đoạn code này, ta nhận được lỗi kiểu dữ liệu sau:

```console
{{#include ../listings/ch19-patterns-and-matching/listing-19-02/output.txt}}
```

Để sửa lỗi, chúng ta có thể bỏ qua một hoặc nhiều giá trị trong tuple bằng `_` hoặc `..`, như bạn sẽ thấy trong mục [“Bỏ qua giá trị trong Pattern”][ignoring-values-in-a-pattern]<!-- ignore -->. Nếu vấn đề là chúng ta có quá nhiều biến trong pattern, giải pháp là làm cho các kiểu khớp nhau bằng cách bớt biến đi sao cho số lượng biến bằng với số lượng phần tử trong tuple.

<a id="conditional-if-let-expressions"></a>

### Biểu thức điều kiện `if let`

Ở Chương 6, chúng ta đã bàn về cách dùng biểu thức `if let` chủ yếu như một cách viết ngắn gọn hơn cho `match` khi chỉ cần khớp một trường hợp duy nhất. Tuỳ chọn, `if let` có thể đi kèm một nhánh `else` chứa đoạn code sẽ chạy nếu pattern trong `if let` không khớp.

Listing 19-3 cho thấy ta cũng có thể kết hợp linh hoạt `if let`, `else if`, và `else if let`. Làm vậy giúp chúng ta linh hoạt hơn so với biểu thức `match`, nơi ta chỉ có thể đưa ra một giá trị duy nhất để so sánh với các pattern. Ngoài ra, Rust cũng không bắt buộc các điều kiện trong một chuỗi nhánh `if let`, `else if`, và `else if let` phải liên quan đến nhau.

Đoạn code trong Listing 19-3 xác định màu nền dựa trên một chuỗi kiểm tra nhiều điều kiện. Trong ví dụ này, chúng ta tạo các biến với giá trị cố định sẵn mà một chương trình thực tế có thể nhận từ đầu vào của người dùng.

<Listing number="19-3" file-name="src/main.rs" caption="Kết hợp `if let`, `else if`, `else if let`, và `else`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-03/src/main.rs}}
```

</Listing>

Nếu người dùng chỉ định màu yêu thích, màu đó sẽ được dùng làm màu nền. Nếu không có màu yêu thích và hôm nay là thứ Ba, màu nền sẽ là màu xanh lá cây. Nếu không, nếu người dùng nhập tuổi dưới dạng chuỗi và ta phân tích nó thành số thành công, màu nền sẽ là tím hoặc cam tuỳ theo giá trị của con số đó. Nếu không có điều kiện nào thoả mãn, màu nền sẽ là xanh dương.

Cấu trúc điều kiện này cho phép chúng ta hỗ trợ các yêu cầu phức tạp. Với những giá trị cố định sẵn ở đây, ví dụ này sẽ in ra `Using purple as the background color`.

Bạn có thể thấy `if let` cũng có thể tạo ra các biến mới che khuất (*shadow*) các biến sẵn có giống như cách các nhánh `match` làm: dòng `if let Ok(age) = age` tạo ra một biến `age` mới chứa giá trị bên trong variant `Ok`, thực hiện shadowing biến `age` hiện có. Điều này có nghĩa là chúng ta cần đặt điều kiện `if age > 30` ở bên trong khối đó: ta không thể gộp hai điều kiện này thành `if let Ok(age) = age && age > 30`. Biến `age` mới mà ta muốn so sánh với 30 chỉ bắt đầu có hiệu lực khi scope mới được mở bằng dấu ngoặc nhọn.

Nhược điểm của biểu thức `if let` là compiler không kiểm tra tính vét cạn, trong khi với biểu thức `match` thì có. Nếu chúng ta bỏ sót khối `else` cuối cùng và do đó quên xử lý một số trường hợp, compiler sẽ không cảnh báo cho chúng ta về bug logic tiềm ẩn này.

<a id="while-let-conditional-loops"></a>

### Vòng lặp điều kiện `while let`

Tương tự về cấu trúc với `if let`, vòng lặp điều kiện `while let` cho phép một vòng lặp `while` tiếp tục chạy miễn là pattern vẫn còn khớp. Trong Listing 19-4, chúng ta trình bày một vòng lặp `while let` chờ các thông điệp gửi giữa các thread, nhưng trong trường hợp này là kiểm tra một `Result` thay vì `Option`.

<Listing number="19-4" caption="Dùng vòng lặp `while let` để in giá trị chừng nào `rx.recv()` còn trả về `Ok`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-04/src/main.rs:here}}
```

</Listing>

Ví dụ này in ra `1`, `2`, rồi `3`. Method `recv` lấy thông điệp đầu tiên ra khỏi đầu nhận của channel và trả về một `Ok(value)`. Khi chúng ta lần đầu gặp `recv` ở Chương 16, ta đã unwrap lỗi trực tiếp, hoặc tương tác với nó như một iterator bằng vòng lặp `for`. Tuy nhiên, như Listing 19-4 minh hoạ, chúng ta cũng có thể dùng `while let`, vì method `recv` trả về `Ok` mỗi khi có thông điệp đến miễn là bên gửi còn tồn tại, và sau đó tạo ra `Err` một khi bên gửi ngắt kết nối.

<a id="for-loops"></a>

### Vòng lặp `for`

Trong một vòng lặp `for`, giá trị đứng ngay sau từ khoá `for` là một pattern. Ví dụ, trong `for x in y`, `x` chính là pattern. Listing 19-5 minh hoạ cách dùng pattern trong vòng lặp `for` để phân rã, hay tách nhỏ, một tuple như một phần của vòng lặp `for`.


<Listing number="19-5" caption="Dùng pattern trong vòng lặp `for` để phân rã một tuple">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-05/src/main.rs:here}}
```

</Listing>

Đoạn code trong Listing 19-5 sẽ in ra kết quả sau:


```console
{{#include ../listings/ch19-patterns-and-matching/listing-19-05/output.txt}}
```

Chúng ta điều chỉnh một iterator bằng method `enumerate` để nó sinh ra giá trị cùng chỉ số của giá trị đó, đặt vào trong một tuple. Giá trị đầu tiên được tạo ra là tuple `(0, 'a')`. Khi giá trị này được so khớp với pattern `(index, value)`, `index` sẽ là `0` và `value` sẽ là `'a'`, in ra dòng đầu tiên của kết quả.


<a id="function-parameters"></a>

### Tham số hàm

Tham số hàm cũng có thể là pattern. Đoạn code trong Listing 19-6, khai báo một hàm tên là `foo` nhận một tham số tên là `x` có kiểu `i32`, hẳn giờ đã rất quen thuộc với bạn.

<Listing number="19-6" caption="Chữ ký hàm sử dụng pattern ở phần tham số">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-06/src/main.rs:here}}
```

</Listing>

Phần `x` là một pattern! Cũng như với `let`, chúng ta có thể so khớp một tuple trong đối số của hàm với pattern. Listing 19-7 tách các giá trị trong một tuple khi chúng ta truyền nó vào một hàm.

<Listing number="19-7" file-name="src/main.rs" caption="Một hàm có tham số phân rã một tuple">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-07/src/main.rs}}
```

</Listing>

Đoạn code này in ra `Current location: (3, 5)`. Các giá trị `&(3, 5)` khớp với pattern `&(x, y)`, nên `x` có giá trị `3` và `y` có giá trị `5`.

Chúng ta cũng có thể dùng pattern trong danh sách tham số của closure theo cách tương tự như trong danh sách tham số của hàm vì closure rất giống với hàm, như đã thảo luận ở Chương 13.

Đến đây, bạn đã thấy nhiều cách sử dụng pattern, nhưng pattern không hoạt động giống hệt nhau ở mọi nơi ta có thể dùng chúng. Ở một số nơi, pattern bắt buộc phải là irrefutable; trong những hoàn cảnh khác, chúng có thể là refutable. Chúng ta sẽ tìm hiểu hai khái niệm này ngay sau đây.

[ignoring-values-in-a-pattern]: ch19-03-pattern-syntax.html#ignoring-values-in-a-pattern
