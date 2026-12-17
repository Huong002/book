<a id="using-structs-to-structure-related-data"></a>

# Sử dụng Struct để tổ chức dữ liệu liên quan

Một _struct_ (hay _structure_) là một kiểu dữ liệu tuỳ chỉnh cho phép bạn đóng
gói và đặt tên cho nhiều giá trị liên quan tạo thành một nhóm có ý nghĩa. Nếu
bạn đã quen với một ngôn ngữ hướng đối tượng, struct giống như các thuộc tính dữ
liệu của một đối tượng. Trong chương này, chúng ta sẽ so sánh và đối chiếu giữa
tuple và struct dựa trên những gì bạn đã biết, đồng thời chỉ ra khi nào struct
là cách tốt hơn để nhóm dữ liệu.

Chúng ta sẽ trình bày cách định nghĩa và khởi tạo struct. Chúng ta cũng sẽ thảo
luận về cách định nghĩa các associated function (*hàm liên kết*), đặc biệt là
loại associated function được gọi là _method_ (*phương thức*), nhằm chỉ định
hành vi gắn với một kiểu struct. Struct và enum (sẽ bàn ở Chương 6) là những
viên gạch nền tảng để tạo ra các kiểu mới trong miền bài toán của chương trình,
giúp tận dụng tối đa khả năng kiểm tra kiểu tại thời điểm biên dịch của Rust.
