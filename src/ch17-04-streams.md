<!-- Old headings. Do not remove or links may break. -->

<a id="streams"></a>
<a id="streams-futures-in-sequence"></a>

## Streams: Các Future nối tiếp nhau

Hãy nhớ lại cách chúng ta đã dùng receiver của async channel ở phần trước của
chương trong mục [“Truyền thông điệp”][17-02-messages]<!-- ignore -->. Method
async `recv` tạo ra một chuỗi các phần tử theo thời gian. Đây là một ví dụ cụ
thể của một mẫu tổng quát hơn nhiều được gọi là _stream_. Nhiều khái niệm được
biểu diễn một cách tự nhiên dưới dạng stream: các mục lần lượt xuất hiện trong
hàng đợi, từng mảnh dữ liệu được kéo dần từ hệ thống file khi toàn bộ tập dữ
liệu quá lớn so với bộ nhớ máy tính, hoặc dữ liệu gửi tới qua mạng theo thời
gian. Vì stream cũng là future, chúng ta có thể dùng chúng cùng bất kỳ loại
future nào khác và kết hợp chúng theo nhiều cách thú vị. Chẳng hạn, ta có thể
gom nhóm các sự kiện để tránh phát sinh quá nhiều lời gọi mạng, đặt timeout cho
chuỗi tác vụ chạy lâu, hoặc điều tiết (*throttle*) các sự kiện giao diện người
dùng nhằm tránh làm những việc không cần thiết.

Chúng ta đã thấy một chuỗi phần tử ở Chương 13, khi tìm hiểu trait `Iterator`
trong mục [“Trait Iterator và Method `next`”][iterator-trait]<!--
ignore -->, nhưng có hai điểm khác biệt giữa iterator và async channel
receiver. Điểm khác biệt thứ nhất là thời gian: iterator mang tính đồng bộ, trong khi channel
receiver mang tính bất đồng bộ. Điểm khác biệt thứ hai là API. Khi làm việc trực
tiếp với `Iterator`, ta gọi method đồng bộ `next` của nó. Còn với stream
`trpl::Receiver` nói riêng, ta lại gọi method bất đồng bộ `recv`. Ngoài ra, các
API này cho cảm giác rất giống nhau, và sự tương đồng đó không phải ngẫu nhiên.
Một stream giống như một dạng lặp bất đồng bộ (*asynchronous iteration*). Tuy
nhiên, trong khi `trpl::Receiver` chuyên dùng để chờ nhận thông điệp, thì API
stream đa dụng lại rộng mở hơn nhiều: nó cung cấp phần tử kế tiếp theo cách
`Iterator` làm, nhưng một cách bất đồng bộ.

Sự tương đồng giữa iterator và stream trong Rust đồng nghĩa với việc chúng ta
thực sự có thể tạo ra một stream từ bất kỳ iterator nào. Giống như với
iterator, ta có thể làm việc với một stream bằng cách gọi method `next` của nó
rồi await kết quả, như trong Listing 17-21 (đoạn code này chưa biên dịch được).

<Listing number="17-21" caption="Tạo một stream từ một iterator và in ra các giá trị của nó" file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch17-async-await/listing-17-21/src/main.rs:stream}}
```

</Listing>

Chúng ta bắt đầu với một mảng các con số, chuyển nó thành iterator rồi gọi
`map` để nhân đôi toàn bộ giá trị. Tiếp theo, ta chuyển iterator đó thành một
stream bằng hàm `trpl::stream_from_iter`. Sau đó, ta lặp qua các phần tử trong
stream khi chúng tới bằng vòng lặp `while let`.

Đáng tiếc là khi thử chạy đoạn code, nó không biên dịch được mà báo lỗi rằng
không có method `next` nào khả dụng:

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-21
cargo build
copy only the error output
-->

```text
error[E0599]: no method named `next` found for struct `tokio_stream::iter::Iter` in the current scope
  --> src/main.rs:10:40
   |
10 |         while let Some(value) = stream.next().await {
   |                                        ^^^^
   |
   = help: items from traits can only be used if the trait is in scope
help: the following traits which provide `next` are implemented but not in scope; perhaps you want to import one of them
   |
1  + use crate::trpl::StreamExt;
   |
1  + use futures_util::stream::stream::StreamExt;
   |
1  + use std::iter::Iterator;
   |
1  + use std::str::pattern::Searcher;
   |
help: there is a method `try_next` with a similar name
   |
10 |         while let Some(value) = stream.try_next().await {
   |                                        ~~~~~~~~
```

Như thông báo lỗi giải thích, nguyên nhân gây ra lỗi biên dịch là chúng ta cần
đưa đúng trait vào trong scope để có thể dùng method `next`. Dựa trên những gì
đã bàn tới lúc này, có thể bạn sẽ đoán trait đó là `Stream`, nhưng thực ra nó
lại là `StreamExt`. Viết tắt của _extension_ (*mở rộng*), `Ext` là một mẫu phổ
biến trong cộng đồng Rust để mở rộng một trait bằng một trait khác.

Trait `Stream` định nghĩa một giao diện cấp thấp, về cơ bản là sự kết hợp giữa
hai trait `Iterator` và `Future`. `StreamExt` cung cấp một bộ API cấp cao hơn
nằm trên `Stream`, bao gồm method `next` cũng như các method tiện ích khác
tương tự những gì trait `Iterator` cung cấp. `Stream` và `StreamExt` hiện chưa
thuộc thư viện chuẩn của Rust, nhưng hầu hết các crate trong hệ sinh thái đều
dùng các định nghĩa tương tự.

Cách sửa lỗi biên dịch là thêm một câu lệnh `use` cho `trpl::StreamExt`, như
trong Listing 17-22.

<Listing number="17-22" caption="Sử dụng thành công một iterator làm nền tảng cho một stream" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-22/src/main.rs:all}}
```

</Listing>

Khi ghép tất cả các mảnh này lại với nhau, đoạn code chạy đúng như chúng ta mong
muốn! Hơn thế nữa, giờ khi đã có `StreamExt` trong scope, ta có thể sử dụng tất
cả các method tiện ích của nó, giống hệt như với iterator.

[17-02-messages]: ch17-02-concurrency-with-async.html#message-passing
[iterator-trait]: ch13-02-iterators.html#the-iterator-trait-and-the-next-method
