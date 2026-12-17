<a id="refutability-whether-a-pattern-might-fail-to-match"></a>

## Refutability: Liệu một Pattern có thể không khớp

Pattern có hai dạng: refutable và irrefutable. Những pattern sẽ khớp với mọi giá trị có thể được truyền vào là _irrefutable_ (*luôn khớp / bất khả bác bỏ*). Một ví dụ là `x` trong câu lệnh `let x = 5;` vì `x` khớp với bất cứ thứ gì và do đó không thể không khớp. Những pattern có thể không khớp với một số giá trị nào đó là _refutable_ (*có thể không khớp / có thể bác bỏ*). Một ví dụ là `Some(x)` trong biểu thức `if let Some(x) = a_value` vì nếu giá trị trong biến `a_value` là `None` thay vì `Some`, pattern `Some(x)` sẽ không khớp.

Tham số hàm, câu lệnh `let`, và vòng lặp `for` chỉ có thể chấp nhận các pattern irrefutable bởi vì chương trình không thể làm gì có nghĩa khi giá trị không khớp. Các biểu thức `if let` và `while let` cùng câu lệnh `let...else` chấp nhận cả pattern refutable lẫn irrefutable, nhưng compiler sẽ cảnh báo đối với pattern irrefutable vì về bản chất, chúng được thiết kế để xử lý khả năng thất bại: công dụng của một cấu trúc điều kiện nằm ở khả năng thực hiện các hành động khác nhau tuỳ thuộc vào việc khớp thành công hay thất bại.

Nói chung, bạn không cần phải bận tâm quá nhiều về sự phân biệt giữa pattern refutable và irrefutable; tuy nhiên, bạn cần nắm được khái niệm refutability để có thể xử lý khi gặp nó trong thông báo lỗi. Trong những trường hợp đó, bạn sẽ cần thay đổi pattern hoặc cấu trúc đang dùng với pattern đó, tuỳ thuộc vào hành vi mong muốn của đoạn code.

Hãy xem một ví dụ về chuyện gì xảy ra khi ta cố dùng một pattern refutable ở nơi Rust đòi hỏi một pattern irrefutable và ngược lại. Listing 19-8 trình bày một câu lệnh `let`, nhưng ở vị trí pattern, chúng ta lại chỉ định `Some(x)`—một pattern refutable. Như bạn có thể đoán, đoạn code này sẽ không biên dịch được.

<Listing number="19-8" caption="Thử dùng một pattern refutable với `let`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-08/src/main.rs:here}}
```

</Listing>

Nếu `some_option_value` mang giá trị `None`, nó sẽ không khớp với pattern `Some(x)`, nghĩa là pattern này là refutable. Tuy nhiên, câu lệnh `let` chỉ có thể nhận một pattern irrefutable vì không có hành động hợp lệ nào mà code có thể làm với giá trị `None`. Tại thời điểm biên dịch, Rust sẽ phàn nàn rằng chúng ta đã cố dùng một pattern refutable ở nơi yêu cầu pattern irrefutable:

```console
{{#include ../listings/ch19-patterns-and-matching/listing-19-08/output.txt}}
```

Vì chúng ta đã không bao phủ (và không thể bao phủ!) mọi giá trị hợp lệ bằng pattern `Some(x)`, Rust hoàn toàn có lý khi báo lỗi compiler.

Nếu chúng ta có một pattern refutable ở nơi cần một pattern irrefutable, ta có thể sửa bằng cách thay đổi cấu trúc code dùng pattern đó: thay vì dùng `let`, ta có thể dùng `let...else`. Khi đó, nếu pattern không khớp, đoạn code trong cặp ngoặc nhọn sẽ xử lý giá trị. Listing 19-9 chỉ ra cách sửa đoạn code trong Listing 19-8.

<Listing number="19-9" caption="Sử dụng `let...else` và một khối code với các pattern refutable thay cho `let`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-09/src/main.rs:here}}
```

</Listing>

Chúng ta đã mở ra một lối thoát cho đoạn code! Đoạn code này hoàn toàn hợp lệ, mặc dù điều đó đồng nghĩa ta không thể dùng một pattern irrefutable mà không nhận cảnh báo. Nếu ta đưa cho `let...else` một pattern luôn khớp, chẳng hạn `x`, như minh hoạ trong Listing 19-10, compiler sẽ đưa ra một cảnh báo.

<Listing number="19-10" caption="Thử dùng một pattern irrefutable với `let...else`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-10/src/main.rs:here}}
```

</Listing>

Rust phàn nàn rằng việc dùng `let...else` với một pattern irrefutable là vô nghĩa bởi vì nhánh `else` sẽ không bao giờ chạy tới:

```console
{{#include ../listings/ch19-patterns-and-matching/listing-19-10/output.txt}}
```

Vì lý do này, các nhánh `match` phải sử dụng pattern refutable, ngoại trừ nhánh cuối cùng, vốn nên khớp với mọi giá trị còn lại bằng một pattern irrefutable. Rust cho phép chúng ta dùng một pattern irrefutable trong một `match` chỉ có một nhánh, nhưng cú pháp này không mấy hữu ích và có thể được thay thế bằng một câu lệnh `let` đơn giản hơn.

Giờ khi bạn đã biết nơi sử dụng pattern và sự khác biệt giữa pattern refutable và irrefutable, hãy cùng điểm qua toàn bộ cú pháp mà chúng ta có thể dùng để tạo pattern.
