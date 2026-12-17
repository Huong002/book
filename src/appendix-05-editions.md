<a id="appendix-e-editions"></a>

## Phụ lục E: Các Edition

Trong Chương 1, bạn đã thấy `cargo new` thêm một phần metadata về edition vào
file _Cargo.toml_ của bạn. Phụ lục này sẽ giải thích ý nghĩa của phần đó!

Ngôn ngữ và compiler Rust có chu kỳ phát hành sáu tuần một lần, nghĩa là người
dùng liên tục nhận được các tính năng mới. Các ngôn ngữ lập trình khác thường
phát hành những thay đổi lớn ít thường xuyên hơn; còn Rust phát hành các bản
cập nhật nhỏ hơn với tần suất dày hơn. Sau một thời gian, tất cả những thay đổi
nhỏ ấy cộng dồn lại. Nhưng từ bản phát hành này sang bản phát hành kế tiếp, thật
khó để nhìn lại và nói rằng: “Ồ, từ Rust 1.10 đến Rust 1.31, Rust đã thay đổi
rất nhiều!”

Cứ khoảng ba năm một lần, đội ngũ Rust lại cho ra mắt một Rust _edition_ mới.
Mỗi edition tập hợp các tính năng đã ổn định thành một bộ hoàn chỉnh, rõ ràng
với tài liệu và công cụ được cập nhật đầy đủ. Các edition mới được phát hành
như một phần của quy trình phát hành sáu tuần thông thường.

Các edition phục vụ những mục đích khác nhau cho những nhóm người khác nhau:

- Đối với người dùng Rust hiện tại, một edition mới tập hợp các thay đổi tích
  luỹ dần thành một gói tổng hợp dễ nắm bắt.
- Đối với những người chưa dùng Rust, một edition mới đánh dấu những bước tiến
  lớn đã đạt được, có thể khiến Rust đáng để họ cân nhắc lại.
- Đối với những người trực tiếp phát triển Rust, một edition mới tạo ra một
  cột mốc hội tụ chung cho toàn bộ dự án.

Tại thời điểm viết cuốn sách này, có bốn Rust edition đã ra mắt: Rust 2015,
Rust 2018, Rust 2021, và Rust 2024. Cuốn sách này được viết theo phong cách của
edition Rust 2024.

Khoá `edition` trong _Cargo.toml_ cho biết edition mà compiler cần sử dụng cho
mã nguồn của bạn. Nếu khoá này không tồn tại, Rust mặc định dùng giá trị `2015`
vì lý do tương thích ngược.

Mỗi dự án có thể chủ động chọn sử dụng một edition khác ngoài edition mặc định
2015. Các edition có thể chứa những thay đổi không tương thích ngược, chẳng hạn
như bổ sung một từ khoá mới xung đột với các tên định danh có sẵn trong mã
nguồn. Tuy nhiên, trừ khi bạn chủ động chọn áp dụng các thay đổi đó, mã nguồn
của bạn vẫn sẽ tiếp tục biên dịch bình thường ngay cả khi bạn nâng cấp phiên
bản compiler Rust đang dùng.

Mọi phiên bản compiler Rust đều hỗ trợ tất cả các edition từng tồn tại trước
thời điểm phát hành của compiler đó, và có thể liên kết các crate thuộc bất kỳ
edition nào được hỗ trợ lại với nhau. Thay đổi giữa các edition chỉ ảnh hưởng
đến cách compiler phân tích cú pháp mã nguồn ở bước đầu. Vì vậy, nếu bạn đang
dùng Rust 2015 và một trong các dependency của bạn dùng Rust 2018, dự án của bạn
vẫn biên dịch được và dùng được dependency đó. Trường hợp ngược lại, khi dự án
của bạn dùng Rust 2018 còn một dependency dùng Rust 2015, mọi thứ cũng hoạt
động hoàn toàn bình thường.

Nói rõ hơn: hầu hết các tính năng đều sẽ có mặt trên mọi edition. Lập trình viên
dùng bất kỳ Rust edition nào cũng vẫn tiếp tục nhận được các cải tiến khi có
những bản phát hành stable mới. Tuy nhiên, trong một số trường hợp, chủ yếu khi
có thêm từ khoá mới, một vài tính năng mới có thể chỉ khả dụng ở các edition
sau này. Bạn sẽ cần chuyển đổi edition nếu muốn tận dụng những tính năng như
vậy.

Để biết thêm chi tiết, hãy xem [_The Rust Edition Guide_][edition-guide]. Đây
là một cuốn sách hoàn chỉnh liệt kê các điểm khác biệt giữa các edition và giải
thích cách nâng cấp mã nguồn của bạn sang một edition mới một cách tự động qua
`cargo fix`.

[edition-guide]: https://doc.rust-lang.org/stable/edition-guide
