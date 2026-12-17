<a id="common-collections"></a>

# Các Collection phổ biến

Thư viện chuẩn của Rust bao gồm một số cấu trúc dữ liệu rất hữu ích được gọi là
_collection_. Phần lớn các kiểu dữ liệu khác chỉ biểu diễn một giá trị cụ thể,
nhưng collection có thể chứa nhiều giá trị. Khác với các kiểu array và tuple
tích hợp sẵn, dữ liệu mà các collection này trỏ tới được lưu trên heap, nghĩa là
lượng dữ liệu không cần phải biết trước tại thời điểm biên dịch và có thể tăng
hoặc giảm kích thước trong lúc chương trình chạy. Mỗi loại collection có khả
năng và chi phí riêng, và việc chọn loại phù hợp cho tình huống hiện tại là kỹ
năng bạn sẽ rèn luyện dần theo thời gian. Trong chương này, chúng ta sẽ tìm hiểu
ba collection được dùng rất thường xuyên trong các chương trình Rust:

- _Vector_ cho phép bạn lưu trữ một số lượng giá trị biến thiên nằm liền kề
  nhau.
- _Chuỗi_ (*string*) là một collection chứa các ký tự. Trước đây chúng ta đã
  nhắc tới kiểu `String`, nhưng trong chương này, chúng ta sẽ tìm hiểu sâu hơn
  về nó.
- _Hash map_ cho phép bạn liên kết một giá trị với một key cụ thể. Đây là một
  cài đặt cụ thể của cấu trúc dữ liệu tổng quát hơn gọi là _map_.

Để tìm hiểu về các loại collection khác do thư viện chuẩn cung cấp, hãy xem
[tài liệu thư viện chuẩn][collections].

Chúng ta sẽ thảo luận cách tạo và cập nhật vector, chuỗi và hash map, cũng như
điểm đặc biệt của từng loại.

[collections]: ../std/collections/index.html
