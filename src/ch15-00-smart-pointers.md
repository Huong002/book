<a id="smart-pointers"></a>

# Smart Pointer

_Pointer_ (*con trỏ*) là khái niệm tổng quát chỉ một biến chứa một địa chỉ trong
bộ nhớ. Địa chỉ này tham chiếu, hay “trỏ tới”, một dữ liệu khác. Loại pointer
phổ biến nhất trong Rust là reference (*tham chiếu*), mà bạn đã tìm hiểu ở
Chương 4. Reference được ký hiệu bằng `&` và mượn giá trị mà chúng trỏ tới.
Chúng không có khả năng đặc biệt nào khác ngoài việc tham chiếu tới dữ liệu, và
cũng không phát sinh chi phí phụ trội nào.

Ngược lại, _smart pointer_ (*con trỏ thông minh*) là các cấu trúc dữ liệu hoạt
động giống như pointer nhưng có thêm metadata và các khả năng bổ sung. Khái
niệm smart pointer không chỉ có riêng ở Rust: smart pointer bắt nguồn từ C++ và
cũng tồn tại trong nhiều ngôn ngữ khác. Rust có nhiều loại smart pointer được
định nghĩa trong thư viện chuẩn, cung cấp những tính năng vượt xa so với
reference thông thường. Để tìm hiểu khái niệm tổng quát này, chúng ta sẽ xem
xét một vài ví dụ về smart pointer, bao gồm kiểu smart pointer *đếm tham chiếu*
(*reference counting*). Kiểu pointer này cho phép dữ liệu có nhiều owner bằng
cách theo dõi số lượng owner và dọn dẹp dữ liệu khi không còn owner nào nữa.

Trong Rust, với khái niệm ownership và borrowing, còn có một điểm khác biệt nữa
giữa reference và smart pointer: trong khi reference chỉ mượn dữ liệu, thì ở
nhiều trường hợp, smart pointer _sở hữu_ dữ liệu mà chúng trỏ tới.

Smart pointer thường được implement bằng struct. Khác với struct thông thường,
smart pointer implement hai trait `Deref` và `Drop`. Trait `Deref` cho phép một
instance của struct smart pointer hành xử giống như một reference, nhờ đó bạn có
thể viết code hoạt động được với cả reference lẫn smart pointer. Trait `Drop`
cho phép bạn tuỳ chỉnh đoạn code sẽ chạy khi một instance của smart pointer ra
khỏi scope. Trong chương này, chúng ta sẽ thảo luận về cả hai trait đó và minh
hoạ lý do chúng quan trọng đối với smart pointer.

Vì mẫu thiết kế smart pointer là một design pattern phổ biến được sử dụng thường
xuyên trong Rust, chương này sẽ không bao phủ mọi smart pointer hiện có. Nhiều
thư viện có smart pointer riêng, và thậm chí bạn cũng có thể tự viết smart
pointer cho mình. Chúng ta sẽ tìm hiểu những smart pointer phổ biến nhất trong
thư viện chuẩn:

- `Box<T>`, dùng để cấp phát giá trị trên heap
- `Rc<T>`, kiểu reference counting cho phép nhiều owner cùng sở hữu dữ liệu
- `Ref<T>` và `RefMut<T>`, được truy cập thông qua `RefCell<T>`, kiểu thực thi
  các quy tắc borrowing tại runtime thay vì ở thời điểm biên dịch

Ngoài ra, chúng ta sẽ tìm hiểu mẫu thiết kế *tính khả biến nội tại* (*interior
mutability*), nơi một kiểu immutable (*bất biến*) cung cấp API để thay đổi giá
trị bên trong nó. Chúng ta cũng sẽ bàn về chu trình tham chiếu (*reference
cycle*): cách chúng gây rò rỉ bộ nhớ và cách phòng tránh chúng.

Nào, chúng ta cùng bắt đầu!
