<!-- Old headings. Do not remove or links may break. -->

<a id="concurrency-with-async"></a>
<a id="applying-concurrency-with-async"></a>

## Áp dụng Concurrency với Async

Trong mục này, chúng ta sẽ áp dụng async cho một số bài toán concurrency tương
tự như những gì ta đã xử lý bằng thread ở Chương 16. Vì đã bàn về nhiều ý tưởng
cốt lõi ở đó rồi, nên trong mục này chúng ta sẽ tập trung vào sự khác biệt giữa
thread và future.

Trong nhiều trường hợp, các API làm việc với concurrency bằng async trông rất
giống với các API dùng thread. Ở những trường hợp khác, chúng lại khá khác
biệt. Ngay cả khi các API _có vẻ_ giống nhau giữa thread và async, chúng thường
có hành vi khác nhau — và gần như luôn có đặc tính hiệu năng khác nhau.

<!-- Old headings. Do not remove or links may break. -->

<a id="counting"></a>
<a id="creating-a-new-task-with-spawn_task"></a>

### Tạo một Task mới với `spawn_task`

Thao tác đầu tiên chúng ta thực hiện trong mục [“Tạo một Thread mới với
`spawn`”][thread-spawn]<!-- ignore --> ở Chương 16 là đếm tăng dần trên hai
thread tách biệt. Hãy làm điều tương tự bằng async. Crate `trpl` cung cấp hàm
`spawn_task` trông rất giống API `thread::spawn`, và hàm `sleep` là phiên bản
async của API `thread::sleep`. Chúng ta có thể kết hợp hai hàm này để triển
khai ví dụ đếm số, như minh hoạ trong Listing 17-6.

<Listing number="17-6" caption="Tạo một task mới để in một nội dung trong khi task chính in nội dung khác" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-06/src/main.rs:all}}
```

</Listing>

Làm điểm xuất phát, chúng ta thiết lập hàm `main` với `trpl::block_on` để hàm
cấp cao nhất có thể chạy bất đồng bộ.

> Note: Từ đây trở đi trong chương, mọi ví dụ đều sẽ có phần code bao bọc y hệt
> như thế này với `trpl::block_on` trong `main`, nên chúng ta sẽ thường lược
> bỏ nó giống như cách ta lược bỏ `main`. Hãy nhớ thêm nó vào code của bạn nhé!

Sau đó, chúng ta viết hai vòng lặp bên trong block đó, mỗi vòng lặp chứa một
lời gọi `trpl::sleep` chờ nửa giây (500 mili-giây) trước khi gửi thông điệp
tiếp theo. Ta đặt một vòng lặp trong thân của `trpl::spawn_task` và vòng lặp
còn lại trong một vòng lặp `for` ở cấp cao nhất. Ta cũng thêm `await` sau các
lời gọi `sleep`.

Đoạn code này hoạt động tương tự với bản triển khai dùng thread — bao gồm cả
việc bạn có thể thấy các thông điệp xuất hiện theo thứ tự khác trên terminal
của riêng bạn khi chạy nó:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the second task!
hi number 1 from the first task!
hi number 2 from the first task!
hi number 2 from the second task!
hi number 3 from the first task!
hi number 3 from the second task!
hi number 4 from the first task!
hi number 4 from the second task!
hi number 5 from the first task!
```

Phiên bản này dừng ngay khi vòng lặp `for` trong thân của async block chính kết
thúc, bởi vì task được tạo bởi `spawn_task` sẽ bị tắt khi hàm `main` kết thúc.
Nếu muốn nó chạy tới khi task hoàn thành hẳn, bạn sẽ cần dùng một join handle
để chờ task đầu tiên chạy xong. Với thread, chúng ta từng dùng method `join` để
“chặn” cho tới khi thread chạy xong. Trong Listing 17-7, ta có thể dùng `await`
để làm điều tương tự, vì bản thân task handle cũng là một future. Kiểu `Output`
của nó là một `Result`, nên ta cũng gọi `unwrap` sau khi await nó.

<Listing number="17-7" caption="Dùng `await` với một join handle để chạy task tới khi hoàn tất" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-07/src/main.rs:handle}}
```

</Listing>

Phiên bản cập nhật này chạy cho đến khi _cả hai_ vòng lặp đều hoàn tất:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the second task!
hi number 1 from the first task!
hi number 2 from the first task!
hi number 2 from the second task!
hi number 3 from the first task!
hi number 3 from the second task!
hi number 4 from the first task!
hi number 4 from the second task!
hi number 5 from the first task!
hi number 6 from the first task!
hi number 7 from the first task!
hi number 8 from the first task!
hi number 9 from the first task!
```

Cho đến đây, có vẻ async và thread mang lại kết quả tương tự nhau, chỉ khác về
cú pháp: dùng `await` thay vì gọi `join` trên join handle, và await các lời gọi
`sleep`.

Điểm khác biệt lớn hơn nằm ở chỗ chúng ta không cần tạo thêm một thread của hệ
điều hành để làm việc này. Thực ra, ở đây ta thậm chí còn chẳng cần spawn một
task nào cả. Vì các async block được biên dịch thành các future ẩn danh, ta có
thể đặt mỗi vòng lặp vào một async block và để runtime chạy cả hai đến khi hoàn
tất bằng hàm `trpl::join`.

Trong mục [“Chờ tất cả các Thread hoàn thành”][join-handles]<!-- ignore --> ở
Chương 16, chúng ta đã chỉ ra cách dùng method `join` trên kiểu `JoinHandle`
trả về khi bạn gọi `std::thread::spawn`. Hàm `trpl::join` cũng tương tự, nhưng
dành cho future. Khi bạn truyền cho nó hai future, nó tạo ra một future mới duy
nhất có đầu ra là một tuple chứa đầu ra của từng future bạn đã truyền vào sau
khi _cả hai_ đều hoàn tất. Do đó, trong Listing 17-8, ta dùng `trpl::join` để
chờ cả `fut1` và `fut2` hoàn tất. Ta _không_ await riêng `fut1` và `fut2`, mà
await future mới do `trpl::join` tạo ra. Ta bỏ qua đầu ra vì nó chỉ là một
tuple chứa hai giá trị unit `()`.

<Listing number="17-8" caption="Dùng `trpl::join` để await hai future ẩn danh" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-08/src/main.rs:join}}
```

</Listing>

Khi chạy đoạn code này, chúng ta thấy cả hai future chạy cho đến khi hoàn tất:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the first task!
hi number 1 from the second task!
hi number 2 from the first task!
hi number 2 from the second task!
hi number 3 from the first task!
hi number 3 from the second task!
hi number 4 from the first task!
hi number 4 from the second task!
hi number 5 from the first task!
hi number 6 from the first task!
hi number 7 from the first task!
hi number 8 from the first task!
hi number 9 from the first task!
```

Lúc này, bạn sẽ thấy thứ tự đầu ra giống hệt nhau trong mọi lần chạy, rất khác
với những gì ta thấy khi dùng thread và dùng `trpl::spawn_task` ở Listing 17-7.
Đó là vì hàm `trpl::join` có tính _công bằng_ (_fair_), nghĩa là nó kiểm tra
mỗi future với tần suất ngang nhau, luân phiên giữa chúng, và không bao giờ để
một future chạy vượt lên trước nếu future kia đang sẵn sàng. Với thread, hệ
điều hành quyết định thread nào được kiểm tra và được phép chạy trong bao lâu.
Với async Rust, runtime quyết định task nào được kiểm tra. (Trong thực tế, mọi
thứ trở nên phức tạp hơn vì một async runtime có thể dùng các thread của hệ
điều hành bên dưới như một phần của cách quản lý concurrency, nên việc đảm bảo
tính công bằng có thể tốn nhiều công sức hơn cho runtime — nhưng vẫn làm được!)
Các runtime không bắt buộc phải đảm bảo tính công bằng cho mọi thao tác, và
chúng thường cung cấp những API khác nhau để bạn chọn xem mình có muốn tính công
bằng hay không.

Hãy thử một vài biến thể trong cách await các future và xem chúng hoạt động ra
sao:

- Bỏ async block bao quanh một trong hai hoặc cả hai vòng lặp.
- Await từng async block ngay sau khi định nghĩa nó.
- Chỉ bọc vòng lặp đầu tiên trong một async block, và await future thu được
  sau phần thân của vòng lặp thứ hai.

Nếu muốn thử thách thêm, hãy thử đoán trước kết quả đầu ra trong từng trường
hợp _trước khi_ chạy code!

<!-- Old headings. Do not remove or links may break. -->

<a id="message-passing"></a>
<a id="counting-up-on-two-tasks-using-message-passing"></a>
<a id="sending-data-between-two-tasks-using-message-passing"></a>

### Gửi dữ liệu giữa hai Task bằng Truyền thông điệp

Việc chia sẻ dữ liệu giữa các future cũng sẽ rất quen thuộc: chúng ta sẽ lại
dùng truyền thông điệp (*message passing*), nhưng lần này với các phiên bản
async của những kiểu dữ liệu và hàm tương ứng. Chúng ta sẽ đi một hướng hơi
khác so với mục [“Truyền dữ liệu giữa các Thread bằng Truyền thông
điệp”][message-passing-threads]<!-- ignore --> ở Chương 16 để minh hoạ rõ một
số điểm khác biệt chính giữa concurrency dựa trên thread và concurrency dựa trên
future. Trong Listing 17-9, ta sẽ bắt đầu chỉ với một async block duy nhất —
_không_ tạo một task riêng như cách ta đã tạo một thread riêng.

<Listing number="17-9" caption="Tạo một async channel và gán hai đầu của nó cho `tx` và `rx`" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-09/src/main.rs:channel}}
```

</Listing>

Ở đây, chúng ta dùng `trpl::channel`, một phiên bản async của API channel nhiều
bên gửi - một bên nhận (*multiple-producer, single-consumer*) mà ta đã dùng với
thread ở Chương 16. Phiên bản async của API này chỉ hơi khác một chút so với
phiên bản dùng thread: nó dùng receiver `rx` dạng mutable thay vì immutable, và
method `recv` của nó tạo ra một future mà chúng ta cần await thay vì trả về giá
trị trực tiếp. Bây giờ ta có thể gửi thông điệp từ bên gửi (*sender*) sang bên
nhận (*receiver*). Lưu ý rằng ta không cần spawn một thread riêng hay thậm chí
một task riêng; ta chỉ cần await lời gọi `rx.recv`.

Method đồng bộ `Receiver::recv` trong `std::mpsc::channel` sẽ chặn cho đến khi
nhận được thông điệp. Method `trpl::Receiver::recv` thì không, bởi vì nó là
async. Thay vì chặn, nó trả quyền điều khiển về cho runtime cho đến khi nhận
được một thông điệp hoặc phía gửi của channel đóng lại. Ngược lại, ta không
await lời gọi `send`, vì nó không chặn. Nó không cần chặn, bởi channel mà ta
đang gửi dữ liệu vào là loại không giới hạn dung lượng (*unbounded*).

> Note: Vì toàn bộ đoạn code async này chạy trong một async block bên trong lời
> gọi `trpl::block_on`, mọi thứ bên trong nó đều có thể tránh bị chặn. Tuy
> nhiên, phần code _bên ngoài_ nó sẽ bị chặn chờ hàm `block_on` trả về. Đó chính
> là mục đích của hàm `trpl::block_on`: nó cho phép bạn _chọn_ nơi để chờ
> blocking đối với một tập code async, và qua đó chọn nơi chuyển tiếp giữa code
> đồng bộ và bất đồng bộ.

Hãy chú ý hai điều ở ví dụ này. Thứ nhất, thông điệp sẽ đến ngay lập tức. Thứ
hai, dù chúng ta dùng future ở đây, vẫn chưa có concurrency nào cả. Mọi thứ
trong listing này diễn ra tuần tự, giống hệt như khi không có future nào tham
gia.

Hãy xử lý ý đầu tiên bằng cách gửi một chuỗi các thông điệp và tạm nghỉ giữa
mỗi lần gửi, như minh hoạ trong Listing 17-10.

<!-- We cannot test this one because it never stops! -->

<Listing number="17-10" caption="Gửi và nhận nhiều thông điệp qua async channel và sleep với `await` giữa mỗi thông điệp" file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch17-async-await/listing-17-10/src/main.rs:many-messages}}
```

</Listing>

Ngoài việc gửi các thông điệp, chúng ta cần nhận chúng. Trong trường hợp này,
vì biết trước có bao nhiêu thông điệp sẽ tới, ta có thể làm thủ công bằng cách
gọi `rx.recv().await` bốn lần. Tuy nhiên, trong thực tế, ta thường sẽ chờ một
số lượng thông điệp _chưa biết trước_, nên ta cần tiếp tục chờ cho tới khi xác
định được rằng không còn thông điệp nào nữa.

Trong Listing 16-10, ta đã dùng vòng lặp `for` để xử lý tất cả các mục nhận
được từ một channel đồng bộ. Tuy nhiên, Rust hiện chưa có cách dùng vòng lặp
`for` với một chuỗi phần tử được tạo ra _một cách bất đồng bộ_, vì vậy ta cần
dùng một kiểu vòng lặp mà ta chưa gặp trước đây: vòng lặp có điều kiện `while
let`. Đây là phiên bản vòng lặp của cấu trúc `if let` mà chúng ta đã thấy trong
mục [“Luồng điều khiển gọn hơn với `if let` và `let...else`”][if-let]<!-- ignore -->
ở Chương 6. Vòng lặp sẽ tiếp tục chạy miễn là pattern mà nó chỉ định
vẫn tiếp tục khớp với giá trị.

Lời gọi `rx.recv` tạo ra một future, và ta await nó. Runtime sẽ tạm dừng
future đó cho tới khi nó sẵn sàng. Mỗi khi có thông điệp tới, future sẽ phân
giải thành `Some(message)`, lặp lại bấy nhiêu lần ứng với số thông điệp tới. Khi
channel đóng lại, bất kể có thông điệp nào đã tới hay chưa, future thay vào đó
sẽ phân giải thành `None` để báo hiệu không còn giá trị nào nữa và vì thế ta
nên ngừng polling — tức là ngừng await.

Vòng lặp `while let` kết nối tất cả các mảnh này lại. Nếu kết quả của lời gọi
`rx.recv().await` là `Some(message)`, ta truy cập được thông điệp và có thể sử
dụng nó trong thân vòng lặp, giống hệt như với `if let`. Nếu kết quả là `None`,
vòng lặp kết thúc. Mỗi lần vòng lặp hoàn thành một lượt, nó lại chạm tới điểm
await một lần nữa, nên runtime lại tạm dừng nó cho đến khi có một thông điệp
khác tới.

Đoạn code giờ đây đã gửi và nhận thành công tất cả các thông điệp. Đáng tiếc là
vẫn còn vài vấn đề. Thứ nhất, các thông điệp không tới theo chu kỳ nửa giây một
lần. Chúng tới dồn dập cùng lúc, sau 2 giây (2.000 mili-giây) kể từ khi ta khởi
chạy chương trình. Thứ hai, chương trình này cũng không bao giờ thoát! Thay vào
đó, nó chờ mãi mãi các thông điệp mới. Bạn sẽ phải tắt nó bằng tổ hợp phím
<kbd>ctrl</kbd>-<kbd>C</kbd>.

<a id="code-within-one-async-block-executes-linearly"></a>

#### Code bên trong một Async Block thực thi tuyến tính

Trước tiên, hãy xem xét lý do các thông điệp tới cùng một lúc sau toàn bộ
khoảng trễ, thay vì tới có khoảng nghỉ giữa mỗi thông điệp. Bên trong một async
block bất kỳ, thứ tự mà các từ khoá `await` xuất hiện trong code cũng chính là
thứ tự mà chúng được thực thi khi chương trình chạy.

Chỉ có duy nhất một async block trong Listing 17-10, nên mọi thứ trong đó chạy
tuyến tính. Vẫn chưa có concurrency nào cả. Tất cả các lời gọi `tx.send` diễn
ra xen kẽ với tất cả các lời gọi `trpl::sleep` và các điểm await đi kèm của
chúng. Chỉ sau đó vòng lặp `while let` mới bắt đầu đi qua các điểm `await` của
những lời gọi `recv`.

Để có được hành vi như mong muốn, nơi độ trễ sleep diễn ra giữa mỗi thông
điệp, ta cần đặt các thao tác `tx` và `rx` vào các async block riêng của chúng,
như trong Listing 17-11. Khi đó runtime có thể thực thi từng block tách biệt
bằng `trpl::join`, giống như ở Listing 17-8. Một lần nữa, ta await kết quả của
lời gọi `trpl::join`, chứ không await từng future riêng lẻ. Nếu ta await từng
future riêng lẻ theo trình tự, ta sẽ lại quay về luồng chạy tuần tự — chính xác
là điều ta đang cố _tránh_.

<!-- We cannot test this one because it never stops! -->

<Listing number="17-11" caption="Tách `send` và `recv` vào các block `async` riêng và await future của các block đó" file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch17-async-await/listing-17-11/src/main.rs:futures}}
```

</Listing>

Với đoạn code đã cập nhật trong Listing 17-11, các thông điệp được in ra theo
từng khoảng cách 500 mili-giây, thay vì đổ ra ào ạt sau 2 giây.

<a id="moving-ownership-into-an-async-block"></a>

#### Di chuyển Ownership vào một Async Block

Tuy nhiên, chương trình vẫn không bao giờ thoát, do cách vòng lặp `while let`
tương tác với `trpl::join`:

- Future trả về từ `trpl::join` chỉ hoàn tất khi _cả hai_ future được truyền
  vào nó đều đã hoàn tất.
- Future `tx_fut` hoàn tất ngay khi nó ngủ xong sau khi gửi thông điệp cuối cùng
  trong `vals`.
- Future `rx_fut` sẽ không hoàn tất cho đến khi vòng lặp `while let` kết thúc.
- Vòng lặp `while let` sẽ không kết thúc cho đến khi việc await `rx.recv` trả
  về `None`.
- Việc await `rx.recv` sẽ chỉ trả về `None` một khi đầu bên kia của channel đã
  đóng.
- Channel sẽ chỉ đóng nếu ta gọi `rx.close` hoặc khi phía gửi, `tx`, bị drop.
- Ta không gọi `rx.close` ở đâu cả, và `tx` sẽ không bị drop cho đến khi async
  block ngoài cùng truyền vào `trpl::block_on` kết thúc.
- Block đó không thể kết thúc vì nó đang bị chặn chờ `trpl::join` hoàn tất,
  điều này đưa ta quay ngược lại đầu danh sách này.

Hiện tại, async block nơi ta gửi các thông điệp chỉ _mượn_ `tx` vì việc gửi
thông điệp không đòi hỏi ownership, nhưng nếu ta có thể _di chuyển_ (*move*)
`tx` vào trong async block đó, nó sẽ bị drop ngay khi block đó kết thúc. Trong
mục [“Capture Reference hoặc Chuyển Ownership”][capture-or-move]<!-- ignore -->
ở Chương 13, bạn đã học cách dùng từ khoá `move` với closure, và như đã thảo
luận trong mục [“Dùng `move` Closure với Thread”][move-threads]<!-- ignore --> ở
Chương 16, ta thường cần chuyển dữ liệu vào closure khi làm việc với thread.
Những quy luật cơ bản tương tự cũng áp dụng cho async block, vì thế từ khoá
`move` hoạt động với async block giống hệt như với closure.

Trong Listing 17-12, chúng ta đổi block dùng để gửi thông điệp từ `async` sang
`async move`.

<Listing number="17-12" caption="Bản sửa đổi từ Listing 17-11 giúp chương trình tắt đúng cách khi hoàn tất" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-12/src/main.rs:with-move}}
```

</Listing>

Khi chạy phiên bản code _này_, chương trình kết thúc gọn gàng sau khi thông điệp
cuối cùng được gửi và nhận. Tiếp theo, hãy xem cần thay đổi gì để gửi dữ liệu
từ nhiều hơn một future.

<a id="joining-a-number-of-futures-with-the-join-macro"></a>

#### Kết hợp nhiều Future bằng Macro `join!`

Async channel này cũng là một channel nhiều bên gửi (*multiple-producer*), nên
chúng ta có thể gọi `clone` trên `tx` nếu muốn gửi thông điệp từ nhiều future,
như trong Listing 17-13.

<Listing number="17-13" caption="Dùng nhiều bên gửi (multiple producers) với các async block" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-13/src/main.rs:here}}
```

</Listing>

Đầu tiên, ta clone `tx` để tạo `tx1` bên ngoài async block thứ nhất. Ta di
chuyển `tx1` vào block đó giống như đã làm với `tx` trước đây. Sau đó, ở phía
dưới, ta di chuyển `tx` gốc vào một async block _mới_, nơi ta gửi thêm các
thông điệp với khoảng trễ chậm hơn một chút. Chúng ta tình cờ đặt async block
mới này sau async block dùng để nhận thông điệp, nhưng đặt trước cũng hoàn toàn
như nhau. Điểm mấu chốt là thứ tự mà các future được await, chứ không phải thứ
tự chúng được tạo ra.

Cả hai async block dùng để gửi thông điệp đều phải là block `async move` để cả
`tx` và `tx1` đều bị drop khi các block đó kết thúc. Nếu không, ta sẽ lại rơi
vào đúng vòng lặp vô tận như lúc đầu.

Cuối cùng, ta chuyển từ `trpl::join` sang `trpl::join!` để xử lý future bổ
sung: macro `join!` await một số lượng future tuỳ ý miễn là ta biết số lượng
future tại thời điểm biên dịch. Chúng ta sẽ thảo luận cách await một tập hợp gồm
số lượng future chưa biết trước ở phần sau của chương này.

Bây giờ ta thấy tất cả các thông điệp từ cả hai future gửi, và vì hai future gửi
dùng khoảng trễ hơi khác nhau sau mỗi lần gửi, các thông điệp cũng được nhận
theo các khoảng thời gian khác nhau tương ứng:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
received 'hi'
received 'more'
received 'from'
received 'the'
received 'messages'
received 'future'
received 'for'
received 'you'
```

Chúng ta đã khám phá cách dùng truyền thông điệp để gửi dữ liệu giữa các
future, cách code bên trong một async block chạy tuần tự, cách chuyển ownership
vào một async block và cách kết hợp nhiều future. Tiếp theo, hãy bàn về cách và
lý do báo cho runtime biết rằng nó có thể chuyển sang một task khác.

[thread-spawn]: ch16-01-threads.html#creating-a-new-thread-with-spawn
[join-handles]: ch16-01-threads.html#waiting-for-all-threads-to-finish
[message-passing-threads]: ch16-02-message-passing.html
[if-let]: ch06-03-if-let.html
[capture-or-move]: ch13-01-closures.html#capturing-references-or-moving-ownership
[move-threads]: ch16-01-threads.html#using-move-closures-with-threads
