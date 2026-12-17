<a id="patterns-and-matching"></a>

# Pattern và Pattern Matching

Pattern là một cú pháp đặc biệt trong Rust dùng để so khớp với cấu trúc của các kiểu dữ liệu, từ đơn giản đến phức tạp. Việc kết hợp pattern với biểu thức `match` và những cấu trúc khác mang lại cho bạn nhiều quyền kiểm soát hơn đối với luồng điều khiển của chương trình. Một pattern được cấu thành từ một số tổ hợp của các thành phần sau:

- Các giá trị literal
- Các array, enum, struct, hoặc tuple được phân rã (*destructured*)
- Biến
- Ký tự đại diện (*wildcard*)
- Ký hiệu giữ chỗ (*placeholder*)

Một số ví dụ về pattern gồm `x`, `(a, 3)`, và `Some(Color::Red)`. Trong những ngữ cảnh cho phép dùng pattern, các thành phần này mô tả hình dạng của dữ liệu. Chương trình của chúng ta sau đó sẽ so khớp các giá trị với pattern để xác định xem dữ liệu có đúng hình dạng cần thiết nhằm tiếp tục chạy một đoạn code cụ thể hay không.

Để sử dụng một pattern, chúng ta so sánh nó với một giá trị nào đó. Nếu pattern khớp với giá trị, ta sử dụng các phần giá trị tương ứng trong code của mình. Hãy nhớ lại các biểu thức `match` trong Chương 6 từng dùng pattern, chẳng hạn như ví dụ về chiếc máy phân loại tiền xu. Nếu giá trị khớp với hình dạng của pattern, ta có thể dùng các phần đã được đặt tên. Nếu không khớp, đoạn code gắn với pattern đó sẽ không chạy.

Chương này là tài liệu tham khảo về mọi thứ liên quan đến pattern. Chúng ta sẽ tìm hiểu những nơi hợp lệ để dùng pattern, sự khác biệt giữa pattern refutable (*có thể không khớp / có thể bác bỏ*) và irrefutable (*luôn khớp / bất khả bác bỏ*), cũng như các loại cú pháp pattern khác nhau mà bạn có thể gặp. Đến cuối chương, bạn sẽ biết cách dùng pattern để diễn đạt nhiều ý tưởng một cách rõ ràng.
