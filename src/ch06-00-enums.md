<a id="enums-and-pattern-matching"></a>

# Enum và Pattern Matching

Trong chương này, chúng ta sẽ tìm hiểu về enumeration, thường được gọi tắt là _enum_.
Enum cho phép bạn định nghĩa một kiểu dữ liệu bằng cách kể ra toàn bộ các variant có thể có của kiểu đó. Trước hết, chúng ta sẽ định nghĩa và sử dụng một enum để thấy cách enum có thể mã hoá cả ngữ nghĩa lẫn dữ liệu. Tiếp theo, chúng ta sẽ khám phá một enum đặc biệt hữu ích có tên là `Option`, dùng để biểu diễn việc một giá trị có thể là một thứ gì đó hoặc không có gì cả. Sau đó, chúng ta sẽ xem cách pattern matching (*so khớp mẫu*) trong biểu thức `match` giúp bạn dễ dàng chạy những đoạn code khác nhau cho từng giá trị khác nhau của enum. Cuối cùng, chúng ta sẽ tìm hiểu cấu trúc `if let`—một cách viết tiện lợi và gọn gàng khác để xử lý enum trong code của bạn.
