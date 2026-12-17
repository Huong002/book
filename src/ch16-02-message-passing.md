<!-- Old headings. Do not remove or links may break. -->

<a id="using-message-passing-to-transfer-data-between-threads"></a>
<a id="transfer-data-between-threads-with-message-passing"></a>

## Truyền dữ liệu giữa các Thread bằng Message Passing

Một cách tiếp cận ngày càng phổ biến để đảm bảo concurrency an toàn là _truyền
thông điệp_ (_message passing_), trong đó các thread hoặc actor giao tiếp bằng
cách gửi cho nhau các thông điệp chứa dữ liệu. Ý tưởng này được gói gọn trong
một câu khẩu hiệu từ [tài liệu ngôn ngữ Go](https://golang.org/doc/effective_go.html#concurrency):
“Đừng giao tiếp bằng cách chia sẻ bộ nhớ; thay vào đó, hãy chia sẻ bộ nhớ bằng
cách giao tiếp.”

Để hiện thực hoá concurrency theo hướng gửi thông điệp, thư viện chuẩn của Rust
cung cấp sẵn cài đặt của các channel. _Channel_ (*kênh truyền thông điệp*) là
một khái niệm lập trình tổng quát giúp gửi dữ liệu từ thread này sang thread
khác.

Bạn có thể hình dung một channel trong lập trình giống như một dòng nước chảy
theo một hướng, chẳng hạn như một con suối hoặc một con sông. Nếu bạn thả một
vật gì đó như chú vịt cao su xuống sông, nó sẽ trôi xuôi dòng đến cuối tuyến
đường thuỷ đó.

Một channel có hai nửa: đầu gửi (*transmitter*) và đầu nhận (*receiver*). Đầu
gửi là vị trí thượng nguồn nơi bạn thả chú vịt cao su xuống sông, còn đầu nhận
là nơi chú vịt cao su trôi tới ở hạ nguồn. Một phần code của bạn sẽ gọi các
method trên đầu gửi cùng với dữ liệu muốn gửi, và một phần code khác sẽ kiểm
tra đầu nhận để đón các thông điệp gửi tới. Một channel được xem là _đã đóng_
(_closed_) nếu một trong hai nửa transmitter hoặc receiver bị drop.

Ở đây, chúng ta sẽ từng bước xây dựng một chương trình gồm một thread sinh ra
các giá trị và gửi chúng qua channel, và một thread khác nhận các giá trị đó rồi
in ra màn hình. Chúng ta sẽ gửi những giá trị đơn giản giữa các thread qua
channel để minh hoạ tính năng này. Một khi đã quen với kỹ thuật này, bạn có thể
dùng channel cho bất kỳ thread nào cần giao tiếp với nhau, chẳng hạn như hệ
thống chat hoặc hệ thống nơi nhiều thread tính toán từng phần rồi gửi về một
thread tổng hợp kết quả.

Đầu tiên, trong Listing 16-6, chúng ta sẽ tạo một channel nhưng chưa làm gì với
nó. Lưu ý rằng đoạn code này chưa biên dịch được vì Rust chưa thể biết kiểu dữ
liệu mà ta muốn gửi qua channel.

<Listing number="16-6" file-name="src/main.rs" caption="Tạo một channel và gán hai đầu cho `tx` và `rx`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-06/src/main.rs}}
```

</Listing>

Chúng ta tạo một channel mới bằng hàm `mpsc::channel`; `mpsc` là viết tắt của
_multiple producer, single consumer_ (*nhiều bên sản xuất, một bên tiêu thụ*).
Nói ngắn gọn, cách thư viện chuẩn Rust triển khai channel cho phép một channel
có nhiều đầu _gửi_ tạo ra giá trị, nhưng chỉ có một đầu _nhận_ tiêu thụ các
giá trị đó. Hãy tưởng tượng nhiều nhánh suối nhỏ cùng chảy vào một con sông lớn:
mọi thứ được thả xuống bất kỳ nhánh nào cuối cùng đều chảy về cùng một con sông.
Ta sẽ bắt đầu với một producer (*bên sản xuất*) trước, rồi sẽ thêm nhiều
producer sau khi ví dụ này chạy được.

Hàm `mpsc::channel` trả về một tuple, trong đó phần tử đầu tiên là đầu gửi
(transmitter) và phần tử thứ hai là đầu nhận (receiver). Các tên viết tắt `tx`
và `rx` theo truyền thống được dùng trong nhiều lĩnh vực để chỉ _transmitter_
và _receiver_ tương ứng, nên chúng ta đặt tên biến như vậy để biểu thị từng
đầu. Ở đây ta đang dùng một câu lệnh `let` với pattern dùng để tách cấu trúc
(*destructure*) tuple; chúng ta sẽ bàn về cách dùng pattern trong câu lệnh
`let` và destructuring ở Chương 19. Hiện tại, bạn chỉ cần biết rằng dùng câu
lệnh `let` theo cách này là một cách tiện lợi để trích xuất các phần tử của
tuple trả về từ `mpsc::channel`.

Hãy chuyển đầu gửi vào một spawned thread và cho nó gửi một chuỗi để spawned
thread giao tiếp với main thread, như minh hoạ trong Listing 16-7. Việc này
giống như thả chú vịt cao su ở thượng nguồn hoặc gửi một tin nhắn chat từ
thread này sang thread khác.

<Listing number="16-7" file-name="src/main.rs" caption='Move `tx` sang một spawned thread và gửi `"hi"`'>

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-07/src/main.rs}}
```

</Listing>

Một lần nữa, chúng ta dùng `thread::spawn` để tạo một thread mới rồi dùng `move`
để chuyển `tx` vào trong closure sao cho spawned thread nắm ownership của `tx`.
Spawned thread cần sở hữu transmitter để có thể gửi thông điệp qua channel.

Transmitter có method `send` nhận vào giá trị mà ta muốn gửi. Method `send` trả
về một kiểu `Result<T, E>`, vì thế nếu receiver đã bị drop và không còn nơi nào
để gửi giá trị tới, thao tác gửi sẽ trả về lỗi. Trong ví dụ này, chúng ta gọi
`unwrap` để panic trong trường hợp có lỗi. Nhưng trong một ứng dụng thực tế, ta
cần xử lý nó đúng cách: hãy xem lại Chương 9 để ôn các chiến lược error
handling phù hợp.

Trong Listing 16-8, chúng ta sẽ lấy giá trị từ receiver ở main thread. Việc này
giống như vớt chú vịt cao su lên ở cuối sông hoặc nhận một tin nhắn chat.

<Listing number="16-8" file-name="src/main.rs" caption='Nhận giá trị `"hi"` ở main thread và in ra'>

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-08/src/main.rs}}
```

</Listing>

Receiver có hai method hữu ích: `recv` và `try_recv`. Chúng ta đang dùng `recv`,
viết tắt của _receive_ (*nhận*), method này sẽ chặn (*block*) quá trình thực thi
của main thread và chờ cho đến khi có một giá trị được gửi qua channel. Khi có
giá trị được gửi tới, `recv` sẽ trả nó về bên trong một `Result<T, E>`. Khi
transmitter đóng lại, `recv` sẽ trả về lỗi để báo hiệu rằng sẽ không còn giá trị
nào được gửi tới nữa.

Method `try_recv` không chặn thread, mà trả về ngay một `Result<T, E>`: giá trị
`Ok` chứa thông điệp nếu đã có sẵn thông điệp, và giá trị `Err` nếu lúc này
chưa có thông điệp nào. Việc dùng `try_recv` rất hữu ích nếu thread hiện tại có
việc khác cần làm trong lúc chờ thông điệp: ta có thể viết một vòng lặp gọi
`try_recv` định kỳ, xử lý thông điệp nếu có, còn không thì làm việc khác một
lát trước khi kiểm tra lại.

Trong ví dụ này, chúng ta dùng `recv` cho đơn giản; main thread không có việc gì
khác để làm ngoài việc chờ thông điệp, nên việc chặn main thread là hợp lý.

Khi chạy code trong Listing 16-8, chúng ta sẽ thấy giá trị được in ra từ main
thread:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
Got: hi
```

Hoàn hảo!

<!-- Old headings. Do not remove or links may break. -->

<a id="channels-and-ownership-transference"></a>
<a id="transferring-ownership-through-channels"></a>

### Chuyển Ownership qua Channel

Các quy tắc ownership đóng vai trò sống còn trong việc truyền thông điệp vì
chúng giúp bạn viết code concurrency an toàn. Ngăn ngừa lỗi trong lập trình
đồng thời chính là lợi ích của việc luôn nghĩ đến ownership trong suốt quá
trình viết chương trình Rust. Hãy làm một thử nghiệm để thấy cách channel và
ownership phối hợp cùng nhau ngăn chặn vấn đề: chúng ta sẽ thử dùng giá trị
`val` trong spawned thread _sau khi_ đã gửi nó qua channel. Hãy thử biên dịch
đoạn code trong Listing 16-9 để xem tại sao code này không được phép.

<Listing number="16-9" file-name="src/main.rs" caption="Thử dùng `val` sau khi đã gửi nó qua channel">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-09/src/main.rs}}
```

</Listing>

Ở đây, chúng ta thử in `val` sau khi đã gửi nó qua channel bằng `tx.send`. Cho
phép điều này sẽ là một ý tưởng tồi: một khi giá trị đã được gửi sang thread
khác, thread kia có thể sửa đổi hoặc drop nó trước khi chúng ta kịp dùng lại
giá trị đó. Nguy cơ là các chỉnh sửa từ thread kia có thể gây ra lỗi hoặc kết
quả ngoài ý muốn do dữ liệu không nhất quán hoặc không còn tồn tại. Tuy nhiên,
Rust báo lỗi ngay nếu ta thử biên dịch đoạn code trong Listing 16-9:

```console
{{#include ../listings/ch16-fearless-concurrency/listing-16-09/output.txt}}
```

Sai lầm về concurrency của chúng ta đã tạo ra một lỗi ngay tại thời điểm biên
dịch. Hàm `send` lấy ownership của tham số truyền vào, và khi giá trị được move
đi, receiver sẽ nắm ownership của nó. Điều này ngăn chúng ta vô tình sử dụng lại
giá trị sau khi đã gửi; hệ thống ownership kiểm tra và đảm bảo mọi thứ đều ổn.

<!-- Old headings. Do not remove or links may break. -->

<a id="sending-multiple-values-and-seeing-the-receiver-waiting"></a>
<a id="sending-multiple-values"></a>

### Gửi nhiều giá trị

Đoạn code trong Listing 16-8 biên dịch và chạy được, nhưng nó chưa thể hiện rõ
ràng rằng hai thread riêng biệt đang trao đổi với nhau qua channel.

Trong Listing 16-10, chúng ta đã chỉnh sửa đôi chút để chứng minh đoạn code ở
Listing 16-8 thực sự đang chạy đồng thời: spawned thread giờ sẽ gửi nhiều thông
điệp và tạm dừng một giây giữa mỗi thông điệp.

<Listing number="16-10" file-name="src/main.rs" caption="Gửi nhiều thông điệp và tạm dừng giữa mỗi lần gửi">

```rust,noplayground
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-10/src/main.rs}}
```

</Listing>

Lần này, spawned thread có một vector chứa các chuỗi mà ta muốn gửi về main
thread. Chúng ta lặp qua chúng, gửi từng chuỗi một, và tạm dừng giữa mỗi lần
gửi bằng cách gọi hàm `thread::sleep` với giá trị `Duration` là một giây.

Ở main thread, chúng ta không còn gọi hàm `recv` một cách tường minh nữa: thay
vào đó, ta xem `rx` như một iterator. Với mỗi giá trị nhận được, ta in nó ra.
Khi channel đóng lại, vòng lặp sẽ kết thúc.

Khi chạy đoạn code trong Listing 16-10, bạn sẽ thấy kết quả sau, với khoảng
nghỉ một giây giữa từng dòng:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
Got: hi
Got: from
Got: the
Got: thread
```

Vì trong vòng lặp `for` ở main thread không có đoạn code nào tạm dừng hay trì
hoãn, chúng ta có thể thấy rõ rằng main thread đang chờ để nhận các giá trị từ
spawned thread.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-multiple-producers-by-cloning-the-transmitter"></a>
<a id="creating-multiple-producers"></a>

### Tạo nhiều Producer

Trước đó chúng ta đã nhắc rằng `mpsc` là viết tắt của _multiple producer, single
consumer_. Hãy tận dụng khả năng này của `mpsc` và mở rộng đoạn code ở Listing
16-10 để tạo nhiều thread cùng gửi giá trị về một receiver duy nhất. Chúng ta có
thể làm điều đó bằng cách clone transmitter, như minh hoạ trong Listing 16-11.

<Listing number="16-11" file-name="src/main.rs" caption="Gửi nhiều thông điệp từ nhiều producer">

```rust,noplayground
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-11/src/main.rs:here}}
```

</Listing>

Lần này, trước khi tạo spawned thread đầu tiên, chúng ta gọi `clone` trên
transmitter. Việc này cho ta một transmitter mới để truyền vào spawned thread
đầu tiên. Còn transmitter ban đầu thì được truyền vào spawned thread thứ hai.
Nhờ vậy ta có hai thread, mỗi thread gửi các thông điệp khác nhau về cùng một
receiver.

Khi chạy code, output của bạn sẽ trông tương tự như thế này:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
Got: hi
Got: more
Got: from
Got: messages
Got: for
Got: the
Got: thread
Got: you
```

Bạn có thể thấy các giá trị xuất hiện theo một thứ tự khác, tuỳ thuộc vào hệ
thống của bạn. Đây chính là điều làm cho concurrency vừa thú vị lại vừa khó. Nếu
bạn thử nghiệm với `thread::sleep`, truyền cho nó các giá trị khác nhau ở mỗi
thread, mỗi lần chạy sẽ càng mang tính không tất định (*nondeterministic*) hơn và
tạo ra output khác nhau ở mỗi lần thực thi.

Bây giờ chúng ta đã tìm hiểu cách channel hoạt động, hãy xem xét một phương
pháp concurrency khác.
