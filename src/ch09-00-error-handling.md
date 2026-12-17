<a id="error-handling"></a>

# Xử lý lỗi

Lỗi là một phần tất yếu trong phần mềm, vì vậy Rust cung cấp nhiều tính năng phục vụ error handling (*xử lý lỗi*) cho những tình huống có sự cố xảy ra. Trong nhiều trường hợp, Rust yêu cầu bạn phải thừa nhận khả năng xảy ra lỗi và có hành động xử lý trước khi mã nguồn có thể biên dịch. Yêu cầu này giúp chương trình của bạn vững chắc hơn nhờ đảm bảo rằng bạn sẽ phát hiện lỗi và xử lý chúng phù hợp trước khi triển khai mã nguồn lên production!

Rust chia lỗi thành hai nhóm chính: lỗi có thể phục hồi và lỗi không thể phục hồi. Với một _lỗi có thể phục hồi_ (_recoverable error_), chẳng hạn như lỗi _không tìm thấy file_, thông thường ta chỉ muốn báo lại sự cố cho người dùng và thử lại thao tác. Còn _lỗi không thể phục hồi_ (_unrecoverable error_) luôn là dấu hiệu của bug, chẳng hạn như cố truy cập vào vị trí vượt quá cuối một array, vì vậy ta muốn dừng chương trình ngay lập tức.

Phần lớn các ngôn ngữ lập trình không phân biệt giữa hai loại lỗi này và xử lý cả hai theo cùng một cách, thông qua những cơ chế như exception. Rust không có exception. Thay vào đó, Rust có kiểu `Result<T, E>` dành cho các lỗi có thể phục hồi và macro `panic!` giúp dừng thực thi khi chương trình gặp một lỗi không thể phục hồi. Chương này sẽ đề cập đến việc gọi `panic!` trước, rồi mới nói đến việc trả về các giá trị `Result<T, E>`. Ngoài ra, chúng ta cũng sẽ xem xét các yếu tố cần cân nhắc khi quyết định nên cố gắng phục hồi từ một lỗi hay dừng hẳn quá trình thực thi.
