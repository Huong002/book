<a id="advanced-functions-and-closures"></a>

## Hàm và Closure nâng cao

Mục này khám phá một số tính năng nâng cao liên quan đến hàm và closure, bao gồm function pointer và cách trả về closure.

<a id="function-pointers"></a>

### Function Pointer

Chúng ta đã nói về cách truyền closure vào hàm; bạn cũng có thể truyền các hàm thông thường vào hàm khác! Kỹ thuật này hữu ích khi bạn muốn truyền một hàm đã định nghĩa sẵn thay vì tạo một closure mới. Các hàm tự động ép kiểu ngầm (*coerce*) sang kiểu `fn` (với chữ _f_ viết thường), đừng nhầm với closure trait `Fn`. Kiểu `fn` được gọi là _function pointer_ (*con trỏ hàm*). Truyền hàm bằng function pointer cho phép bạn dùng hàm như đối số truyền vào các hàm khác.

Cú pháp để chỉ định một tham số là function pointer tương tự như cú pháp của closure, như minh hoạ ở Listing 20-28, nơi ta định nghĩa hàm `add_one` cộng thêm 1 vào tham số của nó. Hàm `do_twice` nhận hai tham số: một function pointer trỏ tới bất kỳ hàm nào nhận một tham số `i32` và trả về một `i32`, cùng với một giá trị `i32`. Hàm `do_twice` gọi hàm `f` hai lần, truyền vào giá trị `arg`, rồi cộng kết quả của hai lần gọi hàm lại với nhau. Hàm `main` gọi `do_twice` với các đối số là `add_one` và `5`.

<Listing number="20-28" file-name="src/main.rs" caption="Sử dụng kiểu `fn` để nhận một function pointer làm đối số">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-28/src/main.rs}}
```

</Listing>

Đoạn code này in ra `The answer is: 12`. Ta chỉ định tham số `f` trong `do_twice` là một `fn` nhận một tham số kiểu `i32` và trả về `i32`. Khi đó ta có thể gọi `f` trong phần thân của `do_twice`. Trong `main`, ta có thể truyền tên hàm `add_one` làm đối số đầu tiên cho `do_twice`.

Khác với closure, `fn` là một kiểu chứ không phải một trait, vì vậy ta chỉ định `fn` trực tiếp làm kiểu tham số thay vì khai báo một tham số kiểu generic với một trong các trait `Fn` làm trait bound.

Function pointer triển khai cả ba closure trait (`Fn`, `FnMut`, và `FnOnce`), nghĩa là bạn luôn có thể truyền một function pointer làm đối số cho một hàm đang mong đợi closure. Tốt nhất là hãy viết hàm bằng một kiểu generic và một trong các closure trait để hàm của bạn có thể nhận cả hàm thông thường lẫn closure.

Tuy nhiên, một ví dụ cho trường hợp bạn chỉ muốn nhận `fn` chứ không nhận closure là khi giao tiếp với code bên ngoài vốn không có khái niệm closure: các hàm C có thể nhận hàm làm đối số, nhưng C không có closure.

Để xem một ví dụ nơi bạn có thể dùng một closure viết nội tuyến hoặc một hàm có tên, hãy xét cách dùng method `map` của trait `Iterator` trong thư viện chuẩn. Để dùng method `map` biến một vector các số thành một vector các chuỗi, ta có thể dùng closure như ở Listing 20-29.

<Listing number="20-29" caption="Sử dụng closure với method `map` để chuyển đổi các số thành chuỗi">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-29/src/main.rs:here}}
```

</Listing>

Hoặc ta có thể chỉ định tên một hàm làm đối số cho `map` thay cho closure. Listing 20-30 cho thấy cách viết đó trông như thế nào.

<Listing number="20-30" caption="Sử dụng hàm `String::to_string` với method `map` để chuyển đổi các số thành chuỗi">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-30/src/main.rs:here}}
```

</Listing>

Lưu ý rằng ta phải dùng cú pháp đầy đủ đã nói ở mục [“Trait nâng cao”][advanced-traits]<!-- ignore --> vì có nhiều hàm cùng tên `to_string`.

Ở đây, ta đang dùng hàm `to_string` định nghĩa trong trait `ToString`, trait mà thư viện chuẩn đã triển khai sẵn cho mọi kiểu có triển khai `Display`.

Nhớ lại từ mục [“Giá trị của Enum”][enum-values]<!-- ignore --> ở Chương 6 rằng tên của mỗi enum variant mà ta định nghĩa cũng đồng thời trở thành một hàm khởi tạo (*initializer function*). Ta có thể dùng các hàm khởi tạo này như những function pointer có triển khai các closure trait, nghĩa là ta có thể truyền các hàm khởi tạo làm đối số cho những method nhận closure, như thấy ở Listing 20-31.

<Listing number="20-31" caption="Sử dụng hàm khởi tạo của enum với method `map` để tạo các instance `Status` từ các số">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-31/src/main.rs:here}}
```

</Listing>

Ở đây, ta tạo các instance `Status::Value` từ từng giá trị `u32` trong dải mà `map` đang duyệt qua bằng cách dùng hàm khởi tạo của `Status::Value`. Có người thích phong cách này, có người lại thích dùng closure. Cả hai đều biên dịch ra cùng một mã máy, nên hãy chọn cách nào bạn thấy rõ ràng hơn.

<a id="returning-closures"></a>

### Trả về Closure

Closure được biểu diễn bằng các trait, điều đó có nghĩa là bạn không thể trả về closure một cách trực tiếp. Trong hầu hết các trường hợp muốn trả về một trait, bạn có thể thay thế bằng việc dùng kiểu cụ thể có triển khai trait đó làm giá trị trả về của hàm. Tuy nhiên, bạn thường không làm vậy được với closure bởi chúng không có kiểu cụ thể nào có thể viết ra để trả về; chẳng hạn, bạn không được phép dùng function pointer `fn` làm kiểu trả về nếu closure đó capture bất kỳ giá trị nào từ scope của nó.

Thay vào đó, thông thường bạn sẽ dùng cú pháp `impl Trait` mà chúng ta đã học ở Chương 10. Bạn có thể trả về bất kỳ kiểu hàm nào bằng cách dùng `Fn`, `FnOnce`, và `FnMut`. Chẳng hạn, đoạn code trong Listing 20-32 sẽ biên dịch hoàn toàn suôn sẻ.

<Listing number="20-32" caption="Trả về một closure từ hàm bằng cú pháp `impl Trait`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-32/src/lib.rs}}
```

</Listing>

Tuy nhiên, như đã lưu ý ở mục [“Suy luận và chú thích kiểu của Closure”][closure-types]<!-- ignore --> trong Chương 13, mỗi closure đều mang một kiểu riêng biệt của chính nó. Nếu bạn cần làm việc với nhiều hàm có cùng chữ ký nhưng khác phần triển khai, bạn sẽ cần dùng trait object cho chúng. Hãy xem chuyện gì xảy ra nếu bạn viết code như trong Listing 20-33.

<Listing file-name="src/main.rs" number="20-33" caption="Tạo một `Vec<T>` chứa các closure được định nghĩa bởi những hàm trả về kiểu `impl Fn`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-33/src/main.rs}}
```

</Listing>

Ở đây ta có hai hàm, `returns_closure` và `returns_initialized_closure`, cả hai đều trả về `impl Fn(i32) -> i32`. Lưu ý rằng các closure mà chúng trả về là khác nhau, dù cùng triển khai một kiểu trait. Nếu thử biên dịch đoạn code này, Rust sẽ báo rằng nó không hoạt động:

```text
{{#include ../listings/ch20-advanced-features/listing-20-33/output.txt}}
```

Thông báo lỗi cho ta biết rằng mỗi khi trả về một `impl Trait`, Rust tạo ra một _kiểu mờ_ (*opaque type*) duy nhất—một kiểu mà ta không thể nhìn sâu vào chi tiết cấu tạo Rust dựng lên cho nó, cũng không thể đoán trước kiểu Rust sẽ sinh ra để tự viết ra được. Vì thế, ngay cả khi các hàm này trả về những closure triển khai cùng một trait `Fn(i32) -> i32`, các opaque type mà Rust sinh ra cho từng hàm vẫn khác nhau. (Điều này tương tự cách Rust tạo ra các kiểu cụ thể khác nhau cho những khối `async` khác nhau ngay cả khi chúng có cùng kiểu đầu ra, như ta đã thấy ở mục [“Kiểu `Pin` và Trait `Unpin`”][future-types]<!-- ignore --> trong Chương 17.) Chúng ta đã gặp giải pháp cho vấn đề này vài lần rồi: ta có thể dùng trait object, như trong Listing 20-34.

<Listing number="20-34" caption="Tạo một `Vec<T>` chứa các closure từ những hàm trả về `Box<dyn Fn>` để chúng có cùng một kiểu">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-34/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ biên dịch hoàn toàn bình thường. Để tìm hiểu thêm về trait object, hãy tham khảo mục [“Sử dụng Trait Object để trừu tượng hoá hành vi dùng chung”][trait-objects]<!-- ignore --> ở Chương 18.

Tiếp theo, hãy cùng tìm hiểu về macro!

[advanced-traits]: ch20-02-advanced-traits.html#advanced-traits
[enum-values]: ch06-01-defining-an-enum.html#enum-values
[closure-types]: ch13-01-closures.html#closure-type-inference-and-annotation
[future-types]: ch17-03-more-futures.html
[trait-objects]: ch18-02-trait-objects.html
