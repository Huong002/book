<!-- Old headings. Do not remove or links may break. -->

<a id="managing-growing-projects-with-packages-crates-and-modules"></a>
<a id="packages-crates-and-modules"></a>

# Package, Crate và Module

Khi viết các chương trình lớn, việc tổ chức mã nguồn ngày càng trở nên quan
trọng. Bằng cách gom nhóm các chức năng liên quan và tách riêng phần code có
tính năng khác biệt, bạn sẽ thấy rõ ràng nên tìm phần code triển khai một tính
năng cụ thể ở đâu và cần vào đâu để thay đổi cách tính năng đó hoạt động.

Những chương trình chúng ta viết từ đầu sách đến giờ đều chỉ nằm trong một
module duy nhất bên trong một file. Khi dự án lớn dần lên, bạn nên tổ chức mã
nguồn bằng cách chia nhỏ thành nhiều module và sau đó tách ra nhiều file. Một
package có thể chứa nhiều binary crate và tuỳ chọn một library crate. Khi một
package phát triển lớn hơn nữa, bạn có thể tách các phần thành những crate
riêng biệt để trở thành các dependency bên ngoài. Chương này sẽ đề cập đến tất
cả các kỹ thuật đó. Đối với những dự án rất lớn gồm một tập hợp các package liên
kết chặt chẽ và cùng phát triển song hành, Cargo cung cấp các workspace, nội
dung sẽ được trình bày trong phần [“Cargo Workspaces”][workspaces]<!-- ignore -->
ở Chương 14.

Chúng ta cũng sẽ bàn về việc đóng gói các chi tiết triển khai (*encapsulating
implementation details*), cho phép bạn tái sử dụng code ở mức độ trừu tượng cao
hơn: Một khi bạn đã cài đặt xong một thao tác, các đoạn code khác có thể gọi
code của bạn thông qua giao diện công khai (*public interface*) mà không cần
biết bên trong được triển khai như thế nào. Cách bạn viết code sẽ quyết định
phần nào được công khai cho code bên ngoài sử dụng và phần nào là chi tiết triển
khai riêng tư mà bạn giữ quyền thay đổi. Đây là một cách khác giúp giới hạn
lượng chi tiết bạn phải ghi nhớ trong đầu.

Một khái niệm liên quan là scope (*phạm vi*): Ngữ cảnh lồng nhau nơi code được
viết chứa một tập hợp các tên được định nghĩa là “trong scope” (*in scope*).
Khi đọc, viết và biên dịch code, cả lập trình viên lẫn compiler (*trình biên
dịch*) đều cần biết một cái tên cụ thể tại một vị trí cụ thể đang trỏ tới một
biến, hàm, struct, enum, module, hằng số hay một item khác, và item đó mang ý
nghĩa gì. Bạn có thể tạo các scope và thay đổi những tên nào nằm trong hoặc
ngoài scope. Bạn không thể có hai item trùng tên trong cùng một scope; nhưng
Rust có sẵn các công cụ để giải quyết xung đột tên.

Rust cung cấp một số tính năng cho phép bạn quản lý cấu trúc tổ chức mã nguồn,
bao gồm chi tiết nào được phơi bày, chi tiết nào là riêng tư và những tên nào
hiện diện trong từng scope của chương trình. Những tính năng này, đôi khi được
gọi chung là _hệ thống module_ (*module system*), bao gồm:

* **Packages**: Một tính năng của Cargo cho phép bạn build, kiểm thử và chia sẻ
  các crate
* **Crates**: Một cây các module tạo ra một thư viện hoặc một file thực thi
* **Modules và `use`**: Cho phép bạn kiểm soát việc tổ chức, scope và quyền
  riêng tư (*privacy*) của các đường dẫn
* **Paths**: Cách đặt tên và trỏ tới một item, chẳng hạn như struct, hàm hoặc
  module

Trong chương này, chúng ta sẽ tìm hiểu toàn bộ các tính năng này, thảo luận cách
chúng tương tác với nhau và giải thích cách dùng chúng để quản lý scope. Đến
cuối chương, bạn sẽ nắm vững hệ thống module và làm việc với scope thành thạo
như một chuyên gia!

[workspaces]: ch14-03-cargo-workspaces.html
