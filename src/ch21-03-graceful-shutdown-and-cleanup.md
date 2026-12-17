<a id="graceful-shutdown-and-cleanup"></a>

## Tắt an toàn (Graceful Shutdown) và Dọn dẹp

Đoạn code trong Listing 21-20 đang phản hồi các request một cách bất đồng bộ
thông qua thread pool đúng như ta mong muốn. Chúng ta nhận được một vài cảnh
báo về các trường `workers`, `id` và `thread` vì chưa dùng trực tiếp đến chúng,
như một lời nhắc rằng ta vẫn chưa thực hiện việc dọn dẹp tài nguyên nào cả. Khi
dùng cách kém thanh lịch là nhấn <kbd>ctrl</kbd>-<kbd>C</kbd> để dừng main
thread, tất cả các thread khác cũng bị ngắt ngay lập tức, kể cả khi chúng đang
dở dang việc phục vụ một request.

Tiếp theo, chúng ta sẽ triển khai trait `Drop` để gọi `join` trên từng thread
trong pool sao cho chúng có thể hoàn thành các request đang xử lý trước khi
đóng. Sau đó, ta sẽ triển khai cách báo cho các thread biết rằng chúng nên
ngừng nhận request mới và tắt đi. Để quan sát đoạn code này hoạt động trong
thực tế, ta sẽ sửa server để nó chỉ nhận đúng hai request trước khi tắt thread
pool một cách an toàn (*graceful shutdown*).

Có một điều đáng lưu ý trong lúc ta thực hiện: không có thay đổi nào ở đây
ảnh hưởng đến phần code đảm nhiệm việc thực thi closure, nên mọi thứ ở đây đều
sẽ giống hệt nếu bạn đang dùng một thread pool cho một async runtime.

<a id="implementing-the-drop-trait-on-threadpool"></a>

### Triển khai Trait `Drop` trên `ThreadPool`

Hãy bắt đầu bằng việc triển khai `Drop` cho thread pool. Khi pool bị drop, tất
cả các thread của chúng ta cần phải join để đảm bảo chúng hoàn thành công việc
của mình. Listing 21-22 cho thấy nỗ lực đầu tiên để triển khai `Drop`; đoạn
code này chưa thể biên dịch được ngay.

<Listing number="21-22" file-name="src/lib.rs" caption="Join từng thread khi thread pool ra khỏi scope">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch21-web-server/listing-21-22/src/lib.rs:here}}
```

</Listing>

Đầu tiên, chúng ta duyệt qua từng phần tử trong `workers` của thread pool. Ta
dùng `&mut` cho việc này vì `self` là một mutable reference, và ta cũng cần có
quyền thay đổi `worker`. Với mỗi `worker`, ta in ra một thông báo cho biết thực
thể `Worker` cụ thể này đang tắt, rồi gọi `join` trên thread của thực thể
`Worker` đó. Nếu lời gọi `join` thất bại, ta dùng `unwrap` để khiến Rust panic
và rơi vào trạng thái tắt đột ngột (*ungraceful shutdown*).

Dưới đây là lỗi chúng ta nhận được khi biên dịch đoạn code này:

```console
{{#include ../listings/ch21-web-server/listing-21-22/output.txt}}
```

Thông báo lỗi cho biết chúng ta không thể gọi `join` vì ta chỉ đang mượn
mutable tới từng `worker`, trong khi `join` đòi hỏi lấy ownership của đối số
truyền vào. Để giải quyết vấn đề này, ta cần chuyển thread ra khỏi thực thể
`Worker` đang sở hữu `thread` để `join` có thể tiêu thụ (consume) thread đó.
Một cách để làm điều này là áp dụng hướng tiếp cận tương tự như ở Listing
18-15. Nếu `Worker` giữ một `Option<thread::JoinHandle<()>>`, ta có thể gọi
method `take` trên `Option` để di chuyển giá trị ra khỏi variant `Some` và để
lại một variant `None` tại chỗ đó. Nói cách khác, một `Worker` đang chạy sẽ có
variant `Some` trong trường `thread`, và khi muốn dọn dẹp một `Worker`, ta sẽ
thay `Some` bằng `None` để `Worker` không còn thread nào chạy nữa.

Tuy nhiên, thời điểm _duy nhất_ cần đến chuyện đó chỉ là khi drop `Worker`. Đổi
lại, ta sẽ phải xử lý kiểu `Option<thread::JoinHandle<()>>` ở mọi nơi truy cập
`worker.thread`. Rust theo chuẩn mực (*idiomatic Rust*) dùng `Option` khá
nhiều, nhưng khi bạn thấy mình phải bọc một thứ vốn luôn tồn tại vào trong
`Option` chỉ để lách luật như vậy, thì tốt hơn hết là nên tìm hướng tiếp cận
thay thế để code sạch sẽ và ít phát sinh lỗi hơn.

Trong trường hợp này, có một lựa chọn tốt hơn: method `Vec::drain`. Nó nhận
vào một tham số range để chỉ định những phần tử nào cần xoá khỏi vector và trả
về một iterator gồm các phần tử đó. Việc truyền cú pháp range `..` sẽ xoá
*toàn bộ* giá trị khỏi vector.

Vì vậy, chúng ta cần cập nhật phần triển khai `drop` của `ThreadPool` như sau:

<Listing file-name="src/lib.rs">

```rust
{{#rustdoc_include ../listings/ch21-web-server/no-listing-04-update-drop-definition/src/lib.rs:here}}
```

</Listing>

Cách này giải quyết triệt để lỗi biên dịch mà không đòi hỏi sửa bất kỳ chỗ nào
khác trong code của chúng ta. Lưu ý rằng vì `drop` có thể được gọi trong lúc
chương trình đang panic, lời gọi `unwrap` cũng có thể gây panic và dẫn tới
double panic, khiến chương trình sập ngay lập tức và chấm dứt mọi quá trình dọn
dẹp đang diễn ra. Điều này chấp nhận được đối với một chương trình ví dụ, nhưng
không được khuyến nghị cho code production.

<a id="signaling-to-the-threads-to-stop-listening-for-jobs"></a>

### Báo hiệu cho các Thread ngừng lắng nghe Job

Với tất cả những thay đổi vừa thực hiện, code của chúng ta biên dịch không còn
bất kỳ cảnh báo nào. Tuy nhiên, tin xấu là đoạn code này vẫn chưa hoạt động
theo đúng cách ta muốn. Mấu chốt nằm ở logic bên trong closure được chạy bởi
các thread của các thực thể `Worker`: hiện tại ta gọi `join`, nhưng điều đó sẽ
không làm các thread dừng lại, bởi vì chúng `loop` vô tận để tìm job. Nếu thử
drop `ThreadPool` với triển khai `drop` hiện tại, main thread sẽ bị chặn
(block) mãi mãi khi chờ thread đầu tiên kết thúc.

Để khắc phục vấn đề này, chúng ta cần một thay đổi trong triển khai `drop` của
`ThreadPool` và sau đó là một thay đổi trong vòng lặp của `Worker`.

Trước tiên, ta sẽ sửa triển khai `drop` của `ThreadPool` để drop tường minh
`sender` trước khi chờ các thread kết thúc. Listing 21-23 cho thấy các thay
đổi đối với `ThreadPool` để drop tường minh `sender`. Khác với `thread`, ở đây
ta _thực sự_ cần dùng `Option` để có thể chuyển `sender` ra khỏi `ThreadPool`
bằng `Option::take`.

<Listing number="21-23" file-name="src/lib.rs" caption="Drop tường minh `sender` trước khi join các thread `Worker`">

```rust,noplayground,not_desired_behavior
{{#rustdoc_include ../listings/ch21-web-server/listing-21-23/src/lib.rs:here}}
```

</Listing>

Việc drop `sender` sẽ đóng channel lại, báo hiệu rằng sẽ không còn thông điệp
nào được gửi thêm nữa. Khi điều đó xảy ra, tất cả các lời gọi `recv` mà các
thực thể `Worker` thực hiện trong vòng lặp vô hạn sẽ trả về lỗi. Ở Listing
21-24, ta sửa vòng lặp của `Worker` để thoát khỏi vòng lặp một cách an toàn
trong trường hợp đó, nghĩa là các thread sẽ kết thúc khi triển khai `drop` của
`ThreadPool` gọi `join` trên chúng.

<Listing number="21-24" file-name="src/lib.rs" caption="Thoát tường minh khỏi vòng lặp khi `recv` trả về lỗi">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-24/src/lib.rs:here}}
```

</Listing>

Để chứng kiến đoạn code này hoạt động, hãy sửa `main` sao cho chỉ nhận hai
request rồi tắt server một cách an toàn, như minh hoạ ở Listing 21-25.

<Listing number="21-25" file-name="src/main.rs" caption="Tắt server sau khi phục vụ hai request bằng cách thoát khỏi vòng lặp">

```rust,ignore
{{#rustdoc_include ../listings/ch21-web-server/listing-21-25/src/main.rs:here}}
```

</Listing>

Trong thực tế, bạn sẽ không muốn một web server tắt ngay sau khi mới phục vụ
hai request. Đoạn code này chỉ nhằm chứng minh rằng cơ chế tắt an toàn
(graceful shutdown) và dọn dẹp tài nguyên đang hoạt động đúng.

Method `take` được định nghĩa trong trait `Iterator` và giới hạn số lần lặp tối
đa ở hai phần tử đầu tiên. `ThreadPool` sẽ ra khỏi scope ở cuối hàm `main`, và
triển khai `drop` sẽ chạy.

Hãy khởi chạy server bằng `cargo run` và gửi ba request. Request thứ ba sẽ báo
lỗi, và trong terminal bạn sẽ thấy output tương tự như sau:

<!-- manual-regeneration
cd listings/ch21-web-server/listing-21-25
cargo run
curl http://127.0.0.1:7878
curl http://127.0.0.1:7878
curl http://127.0.0.1:7878
third request will error because server will have shut down
copy output below
Can't automate because the output depends on making requests
-->

```console
$ cargo run
   Compiling hello v0.1.0 (file:///projects/hello)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.41s
     Running `target/debug/hello`
Worker 0 got a job; executing.
Shutting down.
Shutting down worker 0
Worker 3 got a job; executing.
Worker 1 disconnected; shutting down.
Worker 2 disconnected; shutting down.
Worker 3 disconnected; shutting down.
Worker 0 disconnected; shutting down.
Shutting down worker 1
Shutting down worker 2
Shutting down worker 3
```

Bạn có thể thấy thứ tự các ID của `Worker` và các thông báo được in ra hơi khác
một chút. Qua các thông báo trên, chúng ta có thể thấy đoạn code này vận hành
như thế nào: hai thực thể `Worker` 0 và 3 nhận hai request đầu tiên. Server
ngừng nhận kết nối sau kết nối thứ hai, và triển khai `Drop` trên `ThreadPool`
bắt đầu chạy trước cả khi `Worker 3` bắt đầu thực thi job của nó. Việc drop
`sender` ngắt kết nối tất cả các thực thể `Worker` và bảo chúng tắt đi. Mỗi
thực thể `Worker` in ra một thông báo khi ngắt kết nối, rồi thread pool gọi
`join` để chờ từng thread `Worker` hoàn tất.

Hãy chú ý một khía cạnh thú vị trong lần chạy cụ thể này: `ThreadPool` đã drop
`sender`, và trước khi bất kỳ `Worker` nào kịp nhận được lỗi, ta đã thử join
`Worker 0`. `Worker 0` lúc đó chưa nhận được lỗi từ `recv`, nên main thread bị
block lại để chờ `Worker 0` chạy xong. Trong lúc đó, `Worker 3` nhận một job và
sau đó toàn bộ các thread đều nhận được lỗi. Khi `Worker 0` hoàn thành, main
thread tiếp tục chờ các thực thể `Worker` còn lại kết thúc. Đến thời điểm đó,
tất cả chúng đều đã thoát khỏi vòng lặp và dừng hẳn.

Chúc mừng bạn! Chúng ta đã hoàn thành dự án của mình; ta đã có một web server
cơ bản sử dụng thread pool để phản hồi bất đồng bộ. Chúng ta có thể thực hiện
tắt server một cách an toàn, dọn dẹp sạch sẽ toàn bộ các thread trong pool.

Dưới đây là toàn bộ mã nguồn hoàn chỉnh để bạn tham khảo:

<Listing file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch21-web-server/no-listing-07-final-code/src/main.rs}}
```

</Listing>

<Listing file-name="src/lib.rs">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/no-listing-07-final-code/src/lib.rs}}
```

</Listing>

Chúng ta vẫn có thể làm thêm nhiều thứ ở đây! Nếu bạn muốn tiếp tục nâng cấp dự
án này, dưới đây là một vài gợi ý:

- Bổ sung thêm tài liệu cho `ThreadPool` và các public method của nó.
- Viết thêm các bài test cho chức năng của library.
- Thay các lời gọi `unwrap` bằng cơ chế error handling chặt chẽ hơn.
- Dùng `ThreadPool` để thực hiện một tác vụ khác ngoài việc phục vụ web
  request.
- Tìm một crate thread pool trên [crates.io](https://crates.io/) và xây dựng
  một web server tương tự bằng crate đó thay thế. Sau đó, so sánh API và độ
  vững chắc của nó với thread pool mà chúng ta tự triển khai.

<a id="summary"></a>

## Tổng kết

Làm tốt lắm! Bạn đã đi tới trang cuối cùng của cuốn sách! Chúng tôi xin cảm ơn
bạn đã đồng hành cùng chúng tôi trong chuyến khám phá ngôn ngữ Rust này. Giờ
đây bạn đã sẵn sàng tự tay triển khai các dự án Rust của riêng mình và đóng góp
vào dự án của những người khác. Hãy nhớ rằng luôn có một cộng đồng các
Rustacean thân thiện sẵn sàng hỗ trợ bạn vượt qua mọi thử thách trên hành
trình cùng Rust.
