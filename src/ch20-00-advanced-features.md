<a id="advanced-features"></a>

# Các tính năng nâng cao

Đến đây, bạn đã nắm được những phần được sử dụng phổ biến nhất của ngôn ngữ lập trình Rust. Trước khi thực hiện thêm một dự án nữa ở Chương 21, chúng ta sẽ cùng xem xét một vài khía cạnh của ngôn ngữ mà đôi khi bạn có thể bắt gặp nhưng không hẳn sẽ dùng hằng ngày. Bạn có thể xem chương này như tài liệu tra cứu mỗi khi gặp phải những điểm chưa quen. Các tính năng trình bày ở đây hữu ích trong những tình huống rất đặc thù. Dù bạn có thể không cần đụng tới chúng thường xuyên, chúng tôi vẫn muốn đảm bảo bạn nắm bắt được đầy đủ những gì Rust mang lại.

Trong chương này, chúng ta sẽ tìm hiểu về:

- Unsafe Rust: Cách chủ động bước ra khỏi một số đảm bảo của Rust và tự chịu trách nhiệm duy trì những đảm bảo đó
- Trait nâng cao: Associated type, tham số kiểu mặc định, cú pháp đầy đủ (*fully qualified syntax*), supertrait, và newtype pattern khi làm việc với trait
- Kiểu dữ liệu nâng cao: Tìm hiểu sâu hơn về newtype pattern, type alias, never type, và các kiểu có kích thước động (*dynamically sized types*)
- Hàm và closure nâng cao: Function pointer và cách trả về closure
- Macro: Cách viết code để sinh ra code khác tại thời điểm biên dịch

Đây là một loạt các tính năng đa dạng của Rust, hẳn sẽ có điều hữu ích cho mọi lập trình viên! Nào, hãy cùng đi sâu vào tìm hiểu!
