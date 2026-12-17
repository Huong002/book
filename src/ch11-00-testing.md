<a id="writing-automated-tests"></a>

# Viết các bài test tự động

Trong bài tiểu luận năm 1972 mang tên “The Humble Programmer” (*Lập trình viên
khiêm nhường*), Edsger W. Dijkstra đã nói rằng “việc kiểm thử chương trình có
thể là một cách rất hiệu quả để chỉ ra sự hiện diện của bug, nhưng lại hoàn toàn
bất lực trong việc chứng minh sự vắng mặt của chúng.” Điều đó không có nghĩa là
chúng ta không nên cố gắng kiểm thử nhiều nhất có thể!

_Tính đúng đắn_ (*correctness*) trong chương trình là mức độ mà code thực hiện
đúng những gì chúng ta dự định. Rust được thiết kế với sự chú trọng rất cao vào
tính đúng đắn của chương trình, nhưng tính đúng đắn là một khái niệm phức tạp và
không dễ chứng minh. Hệ thống kiểu (*type system*) của Rust gánh vác một phần rất
lớn trọng trách này, song hệ thống kiểu không thể bắt được mọi thứ. Vì vậy, Rust
tích hợp sẵn công cụ hỗ trợ viết các bài test phần mềm tự động.

Giả sử chúng ta viết một hàm `add_two` dùng để cộng thêm 2 vào bất kỳ số nào
được truyền vào. Chữ ký của hàm này nhận một số nguyên làm tham số và trả về kết
quả là một số nguyên. Khi chúng ta cài đặt và biên dịch hàm đó, Rust thực hiện
toàn bộ việc kiểm tra kiểu (*type checking*) và kiểm tra borrow (*borrow
checking*) mà bạn đã học từ trước đến nay để đảm bảo rằng, chẳng hạn, chúng ta
không truyền một giá trị `String` hay một reference không hợp lệ vào hàm này.
Nhưng Rust _không thể_ kiểm tra được liệu hàm này có làm chính xác điều chúng
ta muốn hay không — tức là trả về tham số cộng 2 thay vì, chẳng hạn, tham số
cộng 10 hoặc tham số trừ 50! Đó chính là lúc các bài test phát huy tác dụng.

Chúng ta có thể viết các bài test để khẳng định rằng, ví dụ, khi truyền `3` vào
hàm `add_two`, giá trị trả về là `5`. Chúng ta có thể chạy những bài test này
bất cứ khi nào sửa đổi code để đảm bảo rằng mọi hành vi đúng đắn sẵn có đều
không bị thay đổi.

Kiểm thử là một kỹ năng phức tạp: dù không thể bao quát trong một chương mọi chi
tiết về cách viết các bài test tốt, trong chương này chúng ta sẽ thảo luận về
cơ chế hoạt động của các công cụ kiểm thử trong Rust. Chúng ta sẽ nói về các
annotation và macro sẵn có khi bạn viết test, hành vi mặc định cùng các tuỳ
chọn khi chạy test, và cách tổ chức test thành unit test (*kiểm thử đơn vị*) và
integration test (*kiểm thử tích hợp*).
