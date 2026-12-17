<a id="functional-language-features-iterators-and-closures"></a>

# Các tính năng ngôn ngữ hàm: Iterator và Closure

Thiết kế của Rust lấy cảm hứng từ nhiều ngôn ngữ và kỹ thuật hiện có, và một
trong những ảnh hưởng đáng kể đó là _lập trình hàm_ (_functional programming_).
Lập trình theo phong cách hàm thường bao gồm việc sử dụng hàm như các giá trị
bằng cách truyền chúng làm đối số, trả về chúng từ các hàm khác, gán chúng vào
biến để thực thi sau, v.v.

Trong chương này, chúng ta sẽ không tranh luận về việc thế nào là lập trình hàm
hay không phải lập trình hàm, mà thay vào đó sẽ thảo luận một số tính năng của
Rust tương đồng với các tính năng trong nhiều ngôn ngữ thường được gọi là ngôn
ngữ hàm.

Cụ thể hơn, chúng ta sẽ tìm hiểu:

- _Closure_, một cấu trúc giống hàm mà bạn có thể lưu vào một biến
- _Iterator_, một cách để xử lý một chuỗi các phần tử
- Cách sử dụng closure và iterator để cải tiến dự án I/O ở Chương 12
- Hiệu năng của closure và iterator (bật mí trước: chúng nhanh hơn bạn nghĩ
  đấy!)

Chúng ta đã tìm hiểu một số tính năng khác của Rust, chẳng hạn như pattern
matching và enum, cũng chịu ảnh hưởng từ phong cách hàm. Vì việc làm chủ
closure và iterator là một phần quan trọng để viết code Rust nhanh và chuẩn
mực, chúng ta sẽ dành trọn chương này cho chúng.
