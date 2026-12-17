<a id="shared-state-concurrency"></a>

## Lập trình đồng thời với Shared State

Truyền thông điệp (*message passing*) là một cách hay để xử lý concurrency,
nhưng không phải là cách duy nhất. Một phương pháp khác là để nhiều thread cùng
truy cập vào một dữ liệu dùng chung (*shared data*). Hãy nhớ lại một vế trong
câu khẩu hiệu từ tài liệu ngôn ngữ Go vừa rồi: “Đừng giao tiếp bằng cách chia
sẻ bộ nhớ.”

Giao tiếp bằng cách chia sẻ bộ nhớ trông sẽ như thế nào? Ngoài ra, vì sao những
người ủng hộ truyền thông điệp lại cảnh báo không nên dùng cách chia sẻ bộ
nhớ?

Ở một khía cạnh nào đó, channel trong bất kỳ ngôn ngữ lập trình nào cũng giống
với single ownership (*quyền sở hữu đơn*), bởi một khi bạn đã chuyển giá trị
qua channel thì bạn không nên dùng lại giá trị đó nữa. Shared-memory
concurrency (*concurrency dùng bộ nhớ chia sẻ*) lại giống với multiple
ownership (*đa sở hữu*): nhiều thread có thể truy cập cùng một vị trí bộ nhớ
tại cùng một thời điểm. Như bạn đã thấy ở Chương 15, nơi các smart pointer giúp
multiple ownership trở nên khả thi, multiple ownership có thể làm tăng độ phức
tạp vì cần phải quản lý các chủ sở hữu khác nhau này. Hệ thống kiểu dữ liệu và
các quy tắc ownership của Rust hỗ trợ rất đắc lực trong việc quản lý chính xác
điều đó. Để làm ví dụ, hãy cùng tìm hiểu mutex, một trong những cơ chế
concurrency nền tảng (*concurrency primitive*) phổ biến nhất cho bộ nhớ chia
sẻ.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-mutexes-to-allow-access-to-data-from-one-thread-at-a-time"></a>
<a id="controlling-access-with-mutexes"></a>

### Kiểm soát truy cập với Mutex

_Mutex_ là viết tắt của _mutual exclusion_ (*loại trừ lẫn nhau*), nghĩa là một
mutex chỉ cho phép duy nhất một thread truy cập một dữ liệu nào đó tại bất kỳ
thời điểm nào. Để truy cập dữ liệu bên trong mutex, một thread trước hết phải
báo hiệu rằng nó muốn truy cập bằng cách yêu cầu lấy _khoá_ (_lock_) của
mutex. _Khoá_ là một cấu trúc dữ liệu thuộc về mutex dùng để theo dõi xem ai
đang nắm quyền truy cập độc quyền vào dữ liệu. Do đó, mutex thường được mô tả
là đang _bảo vệ_ (_guarding_) dữ liệu mà nó nắm giữ thông qua hệ thống khoá.

Mutex nổi tiếng là khó dùng vì bạn phải luôn ghi nhớ hai quy tắc:

1. Bạn phải tìm cách lấy được khoá trước khi sử dụng dữ liệu.
2. Khi đã dùng xong dữ liệu mà mutex bảo vệ, bạn phải mở khoá dữ liệu để các
   thread khác có thể lấy được khoá.

Để dễ hình dung bằng một ví dụ đời thực cho mutex, hãy tưởng tượng một buổi
toạ đàm tại hội nghị chỉ có duy nhất một chiếc micro. Trước khi một diễn giả
có thể phát biểu, họ phải giơ tay hoặc ra hiệu rằng mình muốn dùng micro. Khi
cầm được micro, họ có thể nói bao lâu tuỳ thích rồi chuyền micro cho diễn giả
tiếp theo yêu cầu phát biểu. Nếu một diễn giả quên chuyền micro đi sau khi nói
xong, sẽ không ai khác có thể nói được nữa. Nếu việc quản lý chiếc micro dùng
chung này gặp trục trặc, buổi toạ đàm sẽ không thể diễn ra như kế hoạch!

Quản lý mutex cực kỳ dễ sai sót, đó là lý do khiến nhiều người hào hứng với
channel đến vậy. Tuy nhiên, nhờ vào hệ thống kiểu và các quy tắc ownership của
Rust, bạn không thể mắc lỗi khi khoá và mở khoá.

<a id="the-api-of-mutext"></a>

#### API của `Mutex<T>`

Để minh hoạ cách sử dụng mutex, hãy bắt đầu bằng việc dùng mutex trong ngữ cảnh
đơn luồng, như trong Listing 16-12.

<Listing number="16-12" file-name="src/main.rs" caption="Tìm hiểu API của `Mutex<T>` trong ngữ cảnh đơn luồng để cho đơn giản">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-12/src/main.rs}}
```

</Listing>

Cũng như nhiều kiểu khác, chúng ta tạo một `Mutex<T>` bằng associated function
`new`. Để truy cập dữ liệu bên trong mutex, ta dùng method `lock` để lấy khoá.
Lời gọi này sẽ chặn thread hiện tại để nó không thể làm gì khác cho đến khi
đến lượt chúng ta nắm giữ khoá.

Lời gọi `lock` sẽ thất bại nếu một thread khác đang giữ khoá bị panic. Trong
trường hợp đó, không ai có thể lấy được khoá nữa, nên ở đây chúng ta chọn gọi
`unwrap` để thread hiện tại cũng panic nếu rơi vào tình huống đó.

Sau khi lấy được khoá, chúng ta có thể coi giá trị trả về — ở đây đặt tên là
`num` — như một mutable reference tới dữ liệu bên trong. Hệ thống kiểu đảm bảo
rằng ta phải lấy khoá trước khi sử dụng giá trị trong `m`. Kiểu của `m` là
`Mutex<i32>`, chứ không phải `i32`, nên ta _bắt buộc_ phải gọi `lock` mới có
thể sử dụng được giá trị `i32`. Ta không thể quên được; hệ thống kiểu sẽ không
cho phép truy cập vào `i32` bên trong bằng bất kỳ cách nào khác.

Lời gọi `lock` trả về một kiểu gọi là `MutexGuard`, được bọc trong một
`LockResult` mà ta đã xử lý bằng lời gọi `unwrap`. Kiểu `MutexGuard` implement
`Deref` để trỏ tới dữ liệu bên trong; kiểu này cũng có một cài đặt `Drop` giúp
tự động nhả khoá khi `MutexGuard` ra khỏi scope, điều xảy ra ở cuối scope bên
trong. Nhờ vậy, ta không có nguy cơ quên nhả khoá làm chặn các thread khác sử
dụng mutex, vì việc giải phóng khoá diễn ra hoàn toàn tự động.

Sau khi drop khoá, chúng ta có thể in ra giá trị của mutex và thấy rằng ta đã
thay đổi được giá trị `i32` bên trong thành `6`.

<!-- Old headings. Do not remove or links may break. -->

<a id="sharing-a-mutext-between-multiple-threads"></a>
<a id="shared-access-to-mutext"></a>

#### Chia sẻ quyền truy cập tới `Mutex<T>`

Bây giờ hãy thử chia sẻ một giá trị giữa nhiều thread bằng `Mutex<T>`. Chúng ta
sẽ khởi tạo 10 thread và cho mỗi thread tăng giá trị của một biến đếm thêm 1,
để biến đếm đi từ 0 lên 10. Ví dụ ở Listing 16-13 sẽ gặp lỗi compiler, và
chúng ta sẽ dùng lỗi đó để hiểu thêm về cách sử dụng `Mutex<T>` cũng như cách
Rust giúp chúng ta dùng nó một cách chính xác.

<Listing number="16-13" file-name="src/main.rs" caption="Mười thread, mỗi thread tăng một biến đếm được bảo vệ bởi `Mutex<T>`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-13/src/main.rs}}
```

</Listing>

Chúng ta tạo biến `counter` để giữ một giá trị `i32` bên trong `Mutex<T>`,
giống như đã làm ở Listing 16-12. Tiếp theo, ta tạo 10 thread bằng cách lặp
qua một khoảng số. Ta dùng `thread::spawn` và truyền cho tất cả các thread cùng
một closure: closure đó move `counter` vào thread, lấy khoá trên `Mutex<T>` bằng
cách gọi method `lock`, rồi cộng thêm 1 vào giá trị trong mutex. Khi một
thread chạy xong closure của nó, `num` sẽ ra khỏi scope và nhả khoá để thread
khác có thể lấy.

Ở main thread, chúng ta thu thập tất cả các join handle. Sau đó, như đã làm ở
Listing 16-2, ta gọi `join` trên từng handle để đảm bảo mọi thread đều hoàn
tất. Đến lúc đó, main thread sẽ lấy khoá và in ra kết quả của chương trình.

Chúng ta đã gợi ý từ trước rằng ví dụ này sẽ không biên dịch được. Bây giờ hãy
xem tại sao nhé!

```console
{{#include ../listings/ch16-fearless-concurrency/listing-16-13/output.txt}}
```

Thông báo lỗi cho biết giá trị `counter` đã bị move ở lần lặp trước đó của
vòng lặp. Rust đang báo cho chúng ta rằng ta không thể move ownership của
khoá `counter` vào nhiều thread. Hãy sửa lỗi biên dịch này bằng phương pháp
multiple-ownership mà chúng ta đã thảo luận ở Chương 15.

<a id="multiple-ownership-with-multiple-threads"></a>

#### Multiple Ownership với nhiều Thread

Ở Chương 15, chúng ta đã trao một giá trị cho nhiều chủ sở hữu bằng cách dùng
smart pointer `Rc<T>` để tạo giá trị có đếm tham chiếu (*reference-counted*).
Hãy làm tương tự ở đây và xem chuyện gì xảy ra. Chúng ta sẽ bọc `Mutex<T>`
trong `Rc<T>` ở Listing 16-14 và clone `Rc<T>` trước khi chuyển ownership sang
thread.

<Listing number="16-14" file-name="src/main.rs" caption="Thử dùng `Rc<T>` để cho phép nhiều thread cùng sở hữu `Mutex<T>`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-14/src/main.rs}}
```

</Listing>

Một lần nữa, chúng ta biên dịch và nhận được... những lỗi khác! Compiler đang
dạy cho chúng ta rất nhiều điều:

```console
{{#include ../listings/ch16-fearless-concurrency/listing-16-14/output.txt}}
```

Chà, thông báo lỗi đó thật dài dòng! Đây là phần quan trọng cần tập trung vào:
`` `Rc<Mutex<i32>>` cannot be sent between threads safely `` (`Rc<Mutex<i32>>`
không thể được gửi giữa các thread một cách an toàn). Trình biên dịch cũng cho
chúng ta biết lý do tại sao: `` the trait `Send` is not implemented for
`Rc<Mutex<i32>>` `` (trait `Send` chưa được implement cho `Rc<Mutex<i32>>`).
Chúng ta sẽ nói về `Send` ở mục tiếp theo: đó là một trong những trait đảm
bảo rằng các kiểu dữ liệu ta dùng với thread thực sự phù hợp cho các tình
huống đồng thời.

Đáng tiếc là `Rc<T>` không an toàn để chia sẻ qua nhiều thread. Khi `Rc<T>`
quản lý bộ đếm tham chiếu, nó cộng thêm vào bộ đếm mỗi khi gọi `clone` và trừ
đi khi mỗi bản clone bị drop. Nhưng nó không dùng bất kỳ cơ chế concurrency nào
để đảm bảo việc thay đổi bộ đếm không bị một thread khác chen ngang. Điều này
có thể dẫn đến sai lệch số đếm — những bug tinh vi có thể gây rò rỉ bộ nhớ
(*memory leak*) hoặc làm một giá trị bị drop trước khi ta dùng xong. Thứ chúng
ta cần là một kiểu hoạt động y hệt `Rc<T>`, nhưng thực hiện việc thay đổi bộ
đếm tham chiếu theo cách an toàn cho thread (*thread-safe*).

<a id="atomic-reference-counting-with-arct"></a>

#### Đếm tham chiếu nguyên tử với `Arc<T>`

May mắn là `Arc<T>` _chính là_ một kiểu giống `Rc<T>` nhưng an toàn để dùng
trong các tình huống đồng thời. Chữ _a_ viết tắt cho _atomic_ (*nguyên tử*),
nghĩa là đây là một kiểu _đếm tham chiếu nguyên tử_ (*atomically
reference-counted*). Atomic là một loại cơ chế concurrency nền tảng bổ sung mà
chúng ta sẽ không đi sâu ở đây: hãy xem tài liệu thư viện chuẩn cho
[`std::sync::atomic`][atomic]<!-- ignore --> để biết thêm chi tiết. Tại thời
điểm này, bạn chỉ cần biết rằng atomic hoạt động giống các kiểu nguyên thuỷ
(*primitive type*) nhưng an toàn để chia sẻ giữa các thread.

Có thể bạn sẽ thắc mắc tại sao mọi kiểu nguyên thuỷ đều không phải là atomic
và tại sao các kiểu trong thư viện chuẩn không được cài đặt để dùng `Arc<T>`
mặc định. Lý do là tính an toàn cho thread luôn đi kèm chi phí về hiệu năng mà
bạn chỉ muốn trả khi thực sự cần đến. Nếu bạn chỉ thực hiện các thao tác trên
giá trị trong phạm vi một thread duy nhất, code của bạn có thể chạy nhanh hơn
nếu không phải thực thi các đảm bảo mà atomic đòi hỏi.

Hãy quay lại ví dụ của chúng ta: `Arc<T>` và `Rc<T>` có cùng API, nên ta sửa
chương trình bằng cách đổi dòng `use`, lời gọi `new` và lời gọi `clone`. Đoạn
code trong Listing 16-15 cuối cùng sẽ biên dịch và chạy được.

<Listing number="16-15" file-name="src/main.rs" caption="Dùng `Arc<T>` để bọc `Mutex<T>` nhằm chia sẻ ownership qua nhiều thread">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-15/src/main.rs}}
```

</Listing>

Đoạn code này sẽ in ra kết quả sau:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
Result: 10
```

Chúng ta đã làm được! Ta đã đếm từ 0 đến 10 — việc này nghe có vẻ không quá ấn
tượng, nhưng nó đã dạy cho ta rất nhiều về `Mutex<T>` và an toàn thread (*thread
safety*). Bạn cũng có thể áp dụng cấu trúc của chương trình này để làm những
tác vụ phức tạp hơn chứ không chỉ tăng một biến đếm. Với chiến lược này, bạn
có thể chia một phép tính thành các phần độc lập, phân bổ các phần đó qua
nhiều thread, rồi dùng một `Mutex<T>` để mỗi thread cập nhật phần của mình vào
kết quả cuối cùng.

Lưu ý rằng nếu bạn đang thực hiện các phép toán số học đơn giản, có những kiểu
đơn giản hơn `Mutex<T>` được cung cấp bởi [module `std::sync::atomic` của thư
viện chuẩn][atomic]<!-- ignore -->. Các kiểu này cung cấp khả năng truy cập
nguyên tử an toàn, đồng thời vào các kiểu nguyên thuỷ. Chúng ta chọn dùng
`Mutex<T>` với một kiểu nguyên thuỷ cho ví dụ này để tập trung vào cách
`Mutex<T>` hoạt động.

<!-- Old headings. Do not remove or links may break. -->

<a id="similarities-between-refcelltrct-and-mutextarct"></a>
<a id="comparing-refcelltrct-and-mutextarct"></a>

### So sánh `RefCell<T>`/`Rc<T>` và `Mutex<T>`/`Arc<T>`

Có lẽ bạn đã nhận ra rằng `counter` là immutable nhưng ta vẫn lấy được một
mutable reference tới giá trị bên trong nó; điều này có nghĩa là `Mutex<T>`
cung cấp interior mutability, giống như họ kiểu `Cell`. Tương tự như cách ta
dùng `RefCell<T>` ở Chương 15 để cho phép thay đổi nội dung bên trong một
`Rc<T>`, ta dùng `Mutex<T>` để thay đổi nội dung bên trong một `Arc<T>`.

Một chi tiết nữa cần lưu ý là Rust không thể bảo vệ bạn khỏi mọi loại lỗi
logic khi bạn dùng `Mutex<T>`. Hãy nhớ lại ở Chương 15 rằng việc dùng `Rc<T>` đi
kèm rủi ro tạo ra vòng lặp tham chiếu (*reference cycle*), nơi hai giá trị
`Rc<T>` tham chiếu lẫn nhau gây rò rỉ bộ nhớ. Tương tự, `Mutex<T>` đi kèm rủi
ro tạo ra _deadlock_. Điều này xảy ra khi một thao tác cần khoá hai tài nguyên
và hai thread mỗi bên đã giữ một trong hai khoá đó, khiến chúng chờ nhau mãi
mãi. Nếu bạn quan tâm đến deadlock, hãy thử tạo một chương trình Rust bị
deadlock; sau đó, nghiên cứu các chiến lược giảm thiểu deadlock cho mutex ở
bất kỳ ngôn ngữ nào và thử triển khai chúng trong Rust. Tài liệu API của thư
viện chuẩn cho `Mutex<T>` và `MutexGuard` cung cấp nhiều thông tin hữu ích.

Chúng ta sẽ khép lại chương này bằng việc bàn về hai trait `Send` và `Sync`
cũng như cách sử dụng chúng với các kiểu dữ liệu tuỳ chỉnh.

[atomic]: ../std/sync/atomic/index.html
