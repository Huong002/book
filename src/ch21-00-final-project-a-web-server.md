<a id="final-project-building-a-multithreaded-web-server"></a>

# Dự án cuối sách: Xây dựng một Web Server đa luồng

Hành trình thật dài, nhưng cuối cùng chúng ta cũng đã đi đến chương cuối của
cuốn sách. Trong chương này, chúng ta sẽ cùng nhau xây dựng thêm một dự án nữa
để minh hoạ một số khái niệm đã học ở các chương cuối, đồng thời ôn lại những
bài học trước đó.

Với dự án cuối cùng này, chúng ta sẽ tạo một web server hiển thị dòng chữ
“Hello!” và trông giống Hình 21-1 khi mở trên trình duyệt web.

Dưới đây là kế hoạch xây dựng web server của chúng ta:

1. Tìm hiểu đôi chút về TCP và HTTP.
2. Lắng nghe các kết nối TCP trên một socket.
3. Phân tích (parse) một số lượng nhỏ các HTTP request.
4. Tạo một HTTP response hợp lệ.
5. Cải thiện thông lượng (throughput) của server bằng một thread pool.

<img alt="Ảnh chụp màn hình trình duyệt web truy cập địa chỉ 127.0.0.1:8080 hiển thị trang web có nội dung chữ “Hello! Hi from Rust”" src="img/trpl21-01.png" class="center" style="width: 50%;" />

<span class="caption">Hình 21-1: Dự án chung cuối cùng của chúng ta</span>

Trước khi bắt đầu, chúng ta cần lưu ý hai điều. Thứ nhất, cách làm mà chúng ta
sử dụng sẽ không phải là cách tối ưu nhất để xây dựng web server bằng Rust. Cộng
đồng đã xuất bản nhiều crate sẵn sàng cho môi trường production trên
[crates.io](https://crates.io/) cung cấp các triển khai web server và thread
pool hoàn thiện hơn nhiều so với những gì chúng ta sắp viết. Tuy nhiên, mục
tiêu của chúng ta trong chương này là giúp bạn học và hiểu bản chất, chứ không
phải đi đường tắt dễ dàng. Vì Rust là một ngôn ngữ lập trình hệ thống, chúng ta
có thể tự chọn mức độ trừu tượng muốn làm việc và có thể đi sâu xuống tầng thấp
hơn so với mức khả thi hoặc thực tế ở nhiều ngôn ngữ khác.

Thứ hai, chúng ta sẽ không sử dụng `async` và `await` ở đây. Tự xây dựng một
thread pool đã là một thử thách đủ lớn rồi, chưa kể đến việc phải xây dựng thêm
một async runtime! Tuy nhiên, chúng ta sẽ ghi chú lại cách `async` và `await`
có thể áp dụng cho một số bài toán tương tự xuất hiện trong chương này. Sau
cùng, như đã nhắc ở Chương 17, rất nhiều async runtime cũng dùng thread pool để
quản lý công việc của chúng.

Do đó, chúng ta sẽ tự tay viết một HTTP server và thread pool cơ bản để bạn nắm
được các ý tưởng và kỹ thuật tổng quát đằng sau những crate mà sau này bạn có
thể sử dụng.
