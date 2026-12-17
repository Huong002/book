<a id="concise-control-flow-with-if-let-and-letelse"></a>

## Luồng điều khiển gọn gàng với `if let` và `let...else`

Cú pháp `if let` cho phép bạn kết hợp `if` và `let` thành một cách viết gọn gàng hơn để xử lý các giá trị khớp với một pattern trong khi bỏ qua phần còn lại. Hãy xem chương trình trong Listing 6-6 sử dụng `match` trên giá trị `Option<u8>` trong biến `config_max` nhưng chỉ muốn thực thi code khi giá trị thuộc variant `Some`.

<Listing number="6-6" caption="Một biểu thức `match` chỉ quan tâm đến việc thực thi code khi giá trị là `Some`">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-06/src/main.rs:here}}
```

</Listing>

Nếu giá trị là `Some`, ta in ra giá trị nằm trong variant `Some` bằng cách gắn kết giá trị đó vào biến `max` trong pattern. Ta không muốn làm gì với giá trị `None`. Để thoả mãn biểu thức `match`, ta phải thêm `_ => ()` sau khi chỉ xử lý đúng một variant—đây là đoạn code rập khuôn khá phiền phức phải viết thêm.

Thay vào đó, chúng ta có thể viết ngắn gọn hơn bằng `if let`. Đoạn code sau hoạt động giống hệt biểu thức `match` trong Listing 6-6:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-12-if-let/src/main.rs:here}}
```

Cú pháp `if let` nhận vào một pattern và một biểu thức, ngăn cách nhau bởi dấu bằng. Nó hoạt động giống như `match`, trong đó biểu thức được đưa cho `match` còn pattern chính là nhánh đầu tiên của `match`. Trong trường hợp này, pattern là `Some(max)`, và `max` gắn kết với giá trị bên trong `Some`. Sau đó chúng ta có thể dùng `max` trong phần thân khối `if let` hệt như cách ta đã dùng `max` trong nhánh `match` tương ứng. Code trong khối `if let` chỉ chạy nếu giá trị khớp với pattern.

Dùng `if let` đồng nghĩa với việc gõ ít hơn, thụt lề ít hơn và bớt code rập khuôn hơn. Tuy nhiên, bạn sẽ mất đi cơ chế kiểm tra vét cạn mà `match` bắt buộc để đảm bảo bạn không quên xử lý bất kỳ trường hợp nào. Việc chọn giữa `match` và `if let` tuỳ thuộc vào bài toán cụ thể của bạn và việc đánh đổi sự ngắn gọn lấy việc bỏ qua kiểm tra vét cạn có phù hợp hay không.

Nói cách khác, bạn có thể coi `if let` là cú pháp rút gọn (*syntax sugar*) cho một `match` chỉ chạy code khi giá trị khớp với một pattern và bỏ qua mọi giá trị khác.

Chúng ta có thể đi kèm một `else` với `if let`. Khối code đi với `else` cũng tương đương với khối code đi với trường hợp `_` trong biểu thức `match` tương ứng với `if let` và `else`. Hãy nhớ lại định nghĩa enum `Coin` trong Listing 6-4, nơi variant `Quarter` còn lưu thêm giá trị `UsState`. Nếu muốn đếm tất cả những đồng xu không phải quarter mà ta gặp, đồng thời đọc tên bang của các đồng quarter, chúng ta có thể làm điều đó bằng biểu thức `match` như sau:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-13-count-and-announce-match/src/main.rs:here}}
```

Hoặc chúng ta có thể dùng biểu thức `if let` và `else`, như sau:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-14-count-and-announce-if-let-else/src/main.rs:here}}
```

<a id="staying-on-the-happy-path-with-letelse"></a>

## Bám sát “Happy Path” với `let...else`

Một mô thức quen thuộc là thực hiện một phép tính khi có giá trị, còn ngược lại thì trả về một giá trị mặc định. Tiếp tục ví dụ về những đồng xu có giá trị `UsState`, nếu muốn nói một câu vui tuỳ theo bang in trên đồng quarter lâu đời đến mức nào, ta có thể thêm một method trên `UsState` để kiểm tra tuổi của bang đó, như sau:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-07/src/main.rs:state}}
```

Sau đó, ta có thể dùng `if let` để khớp theo loại xu, tạo biến `state` bên trong phần thân của điều kiện, như trong Listing 6-7.

<Listing number="6-7" caption="Kiểm tra xem một bang có tồn tại vào năm 1900 hay không bằng câu lệnh điều kiện lồng trong `if let`">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-07/src/main.rs:describe}}
```

</Listing>

Cách này giải quyết được bài toán, nhưng nó lại đẩy phần xử lý vào sâu bên trong thân câu lệnh `if let`, và nếu phần xử lý phức tạp hơn, sẽ khó theo dõi chính xác mối liên hệ giữa các nhánh ở cấp ngoài cùng. Chúng ta cũng có thể tận dụng việc các biểu thức đều trả về giá trị để lấy `state` từ `if let` hoặc trả về sớm (*return early*), như trong Listing 6-8. (Bạn cũng có thể làm tương tự với `match`.)

<Listing number="6-8" caption="Sử dụng `if let` để tạo ra giá trị hoặc trả về sớm">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-08/src/main.rs:describe}}
```

</Listing>

Tuy nhiên, cách viết này lại hơi khó theo dõi theo một kiểu khác! Một nhánh của `if let` tạo ra một giá trị, còn nhánh kia lại return khỏi hẳn hàm.

Để diễn đạt mô thức phổ biến này gọn đẹp hơn, Rust có cú pháp `let...else`. Cú pháp `let...else` nhận một pattern ở vế trái và một biểu thức ở vế phải, rất giống `if let`, nhưng không có nhánh `if` mà chỉ có nhánh `else`. Nếu pattern khớp, nó sẽ gắn kết giá trị từ pattern đó vào scope bên ngoài. Nếu pattern _không_ khớp, chương trình sẽ đi vào nhánh `else`, và nhánh này bắt buộc phải return khỏi hàm.

Trong Listing 6-9, bạn có thể thấy Listing 6-8 trông như thế nào khi dùng `let...else` thay cho `if let`.

<Listing number="6-9" caption="Sử dụng `let...else` để làm rõ luồng chạy xuyên suốt hàm">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-09/src/main.rs:describe}}
```

</Listing>

Hãy để ý rằng theo cách này, phần thân chính của hàm vẫn đi thẳng trên “happy path” (*luồng xử lý thuận lợi*), mà không có luồng điều khiển rẽ sang hai hướng quá khác biệt như cách `if let` đã làm.

Nếu gặp tình huống mà logic chương trình của bạn quá dài dòng khi diễn đạt bằng `match`, hãy nhớ rằng `if let` và `let...else` cũng luôn nằm sẵn trong bộ công cụ Rust của bạn.

<a id="summary"></a>

## Tổng kết

Chúng ta vừa tìm hiểu cách dùng enum để tạo các kiểu tuỳ chỉnh có thể mang một trong tập hợp các giá trị được kể ra. Chúng ta cũng đã thấy kiểu `Option<T>` của thư viện chuẩn giúp bạn tận dụng hệ thống kiểu để ngăn ngừa lỗi như thế nào. Khi các giá trị enum chứa dữ liệu bên trong, bạn có thể dùng `match` hoặc `if let` để trích xuất và sử dụng dữ liệu đó, tuỳ theo số lượng trường hợp bạn cần xử lý.

Các chương trình Rust của bạn giờ đã có thể biểu diễn các khái niệm trong bài toán của mình bằng struct và enum. Việc tạo các kiểu tuỳ chỉnh để dùng trong API giúp đảm bảo an toàn kiểu (*type safety*): compiler sẽ chắc chắn rằng các hàm của bạn chỉ nhận đúng giá trị thuộc kiểu mà mỗi hàm mong đợi.

Để cung cấp cho người dùng một API được tổ chức gọn gàng, dễ sử dụng và chỉ lộ ra đúng những gì họ cần, bây giờ hãy cùng chuyển sang tìm hiểu về module trong Rust.
