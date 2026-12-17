<a id="putting-it-all-together-futures-tasks-and-threads"></a>

## Tổng hợp lại: Futures, Tasks và Threads

Như chúng ta đã thấy ở [Chương 16][ch16]<!-- ignore -->, thread cung cấp một
cách tiếp cận cho concurrency. Chúng ta cũng đã thấy một cách tiếp cận khác
trong chương này: dùng async với future và stream. Nếu bạn đang băn khoăn khi
nào nên chọn phương pháp này thay cho phương pháp kia, câu trả lời là: tuỳ
trường hợp! Và trong nhiều tình huống, lựa chọn không phải là thread _hay_
async, mà là thread _và_ async.

Nhiều hệ điều hành đã cung cấp mô hình concurrency dựa trên thread suốt hàng
thập kỷ, và nhiều ngôn ngữ lập trình cũng hỗ trợ chúng theo đó. Tuy nhiên, các
mô hình này không phải không có đánh đổi. Trên nhiều hệ điều hành, chúng tiêu
tốn một lượng bộ nhớ đáng kể cho mỗi thread. Thread cũng chỉ là một lựa chọn
khi hệ điều hành và phần cứng của bạn hỗ trợ chúng. Khác với máy tính để bàn và
thiết bị di động phổ thông, một số hệ thống nhúng không hề có hệ điều hành, nên
chúng cũng không có thread.

Mô hình async mang lại một tập hợp các đánh đổi khác biệt — và rốt cuộc là bổ
trợ cho nhau. Trong mô hình async, các tác vụ đồng thời không đòi hỏi thread
riêng. Thay vào đó, chúng có thể chạy trên các task, như khi ta dùng
`trpl::spawn_task` để khởi chạy công việc từ một hàm đồng bộ trong mục về
stream. Một task giống với một thread, nhưng thay vì được quản lý bởi hệ điều
hành, nó được quản lý bởi code cấp thư viện: runtime.

Có lý do khiến các API để tạo thread và tạo task trông giống nhau đến vậy.
Thread đóng vai trò ranh giới cho các tập hợp thao tác đồng bộ; concurrency có
thể diễn ra _giữa_ các thread. Task đóng vai trò ranh giới cho các tập hợp thao
tác _bất đồng bộ_; concurrency có thể diễn ra cả _giữa_ lẫn _bên trong_ các
task, vì một task có thể chuyển đổi qua lại giữa các future trong phần thân của
nó. Cuối cùng, future là đơn vị concurrency nhỏ nhất của Rust, và mỗi future có
thể đại diện cho một cây gồm các future khác. Runtime — cụ thể là executor của
nó — quản lý các task, còn task quản lý các future. Ở khía cạnh đó, task giống
như các thread gọn nhẹ do runtime quản lý, kèm theo những khả năng bổ sung có
được nhờ việc được quản lý bởi runtime thay vì hệ điều hành.

Điều này không có nghĩa là async task luôn tốt hơn thread (hoặc ngược lại).
Concurrency với thread theo một số khía cạnh là mô hình lập trình đơn giản hơn
so với concurrency với `async`. Điều đó có thể là điểm mạnh hoặc điểm yếu.
Thread mang tính “bắn xong rồi quên” (*fire and forget*) phần nào; chúng không
có khái niệm gốc tương đương một future, nên chúng cứ chạy cho tới khi hoàn tất
mà không bị ngắt trừ phi chính hệ điều hành can thiệp.

Và hoá ra thread cùng task thường phối hợp với nhau rất ăn ý, bởi vì task (ít
nhất là trong một số runtime) có thể được di chuyển qua lại giữa các thread.
Thực tế, bên dưới hậu trường, runtime mà chúng ta đã sử dụng — bao gồm cả hai
hàm `spawn_blocking` và `spawn_task` — mặc định là đa luồng (*multithreaded*)!
Nhiều runtime sử dụng một kỹ thuật gọi là _work stealing_ (*đánh cắp công việc*)
để tự động di chuyển task qua lại giữa các thread một cách trong suốt, dựa trên
mức độ sử dụng hiện tại của các thread, nhằm cải thiện hiệu năng tổng thể của
hệ thống. Cách tiếp cận đó thực sự cần cả thread _lẫn_ task, và do đó cần cả
future.

Khi cân nhắc nên dùng phương pháp nào vào lúc nào, hãy tham khảo các nguyên tắc
kinh nghiệm sau:

- Nếu công việc _rất dễ song song hoá_ (tức là CPU-bound), chẳng hạn xử lý một
  lượng lớn dữ liệu mà từng phần có thể được xử lý tách biệt, thread là lựa chọn
  tốt hơn.
- Nếu công việc _có tính đồng thời cao_ (tức là I/O-bound), chẳng hạn xử lý
  thông điệp từ nhiều nguồn khác nhau có thể đến vào các thời điểm hoặc tốc độ
  khác nhau, async là lựa chọn tốt hơn.

Và nếu bạn cần cả parallelism lẫn concurrency, bạn không phải chọn giữa thread
và async. Bạn có thể tự do dùng cả hai cùng nhau, để mỗi công cụ phát huy đúng
vai trò sở trường của nó. Chẳng hạn, Listing 17-25 minh hoạ một ví dụ khá phổ
biến về kiểu kết hợp này trong code Rust thực tế.

<Listing number="17-25" caption="Gửi thông điệp bằng code blocking trong một thread và await các thông điệp trong một async block" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-25/src/main.rs:all}}
```

</Listing>

Chúng ta bắt đầu bằng việc tạo một async channel, rồi spawn một thread nhận
ownership của đầu gửi trong channel bằng từ khoá `move`. Bên trong thread, ta
gửi các số từ 1 đến 10, ngủ một giây giữa mỗi lần gửi. Cuối cùng, ta chạy một
future tạo bởi một async block truyền vào `trpl::block_on` giống như đã làm
xuyên suốt chương. Trong future đó, ta await các thông điệp ấy, hệt như trong
các ví dụ truyền thông điệp khác mà ta đã xem.

Quay lại kịch bản mà chúng ta đã mở đầu chương này: hãy hình dung việc chạy một
tập các tác vụ mã hoá video bằng một thread riêng (vì mã hoá video là tác vụ
compute-bound), nhưng thông báo cho UI biết các tác vụ đó đã xong thông qua một
async channel. Có vô số ví dụ về những kiểu kết hợp như thế này trong các bài
toán thực tế.

<a id="summary"></a>

## Tổng kết

Đây chưa phải lần cuối bạn gặp concurrency trong cuốn sách này. Dự án ở [Chương
21][ch21]<!-- ignore --> sẽ áp dụng những khái niệm này vào một tình huống thực
tế hơn so với các ví dụ đơn giản ở đây, và so sánh trực tiếp hơn việc giải
quyết bài toán bằng thread so với bằng task và future.

Dù bạn chọn hướng tiếp cận nào trong số này, Rust đều cung cấp cho bạn những
công cụ cần thiết để viết code đồng thời an toàn và nhanh chóng — bất kể là cho
một web server thông lượng cao hay một hệ điều hành nhúng.

Tiếp theo, chúng ta sẽ nói về những cách thức chuẩn mực (*idiomatic*) để mô
hình hoá bài toán và tổ chức giải pháp khi các chương trình Rust của bạn ngày
càng lớn hơn. Ngoài ra, ta cũng sẽ thảo luận cách các phong cách thiết kế của
Rust liên hệ như thế nào với những gì bạn có thể đã quen thuộc từ lập trình
hướng đối tượng.

[ch16]: ch16-00-concurrency.html
[combining-futures]: ch17-03-more-futures.html#building-our-own-async-abstractions
[streams]: ch17-04-streams.html#composing-streams
[ch21]: ch21-00-final-project-a-web-server.html
