<a id="separating-modules-into-different-files"></a>

## Tách các Module ra nhiều file khác nhau

Đến đây, tất cả các ví dụ trong chương này đều định nghĩa nhiều module trong
cùng một file. Khi các module phình to, bạn có thể muốn chuyển phần định nghĩa
của chúng sang một file riêng để code dễ điều hướng hơn.

Ví dụ, hãy bắt đầu từ đoạn code trong Listing 7-17 vốn có nhiều module của nhà
hàng. Chúng ta sẽ tách các module ra các file riêng thay vì giữ toàn bộ định
nghĩa module trong file crate root. Trong trường hợp này, file crate root là
_src/lib.rs_, nhưng quy trình này cũng áp dụng tương tự cho binary crate có
file crate root là _src/main.rs_.

Trước tiên, ta sẽ tách module `front_of_house` ra file riêng. Hãy xoá phần code
nằm trong cặp ngoặc nhọn của module `front_of_house`, chỉ giữ lại khai báo `mod
front_of_house;`, sao cho _src/lib.rs_ chứa đoạn code như trong Listing 7-21.
Lưu ý rằng đoạn code này sẽ chưa biên dịch được cho tới khi chúng ta tạo file
_src/front_of_house.rs_ ở Listing 7-22.

<Listing number="7-21" file-name="src/lib.rs" caption="Khai báo module `front_of_house` có phần thân nằm trong *src/front_of_house.rs*">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-21-and-22/src/lib.rs}}
```

</Listing>

Tiếp theo, đặt phần code từng nằm trong cặp ngoặc nhọn vào một file mới tên là
_src/front_of_house.rs_, như minh hoạ ở Listing 7-22. Compiler biết phải tìm
trong file này vì nó bắt gặp khai báo module mang tên `front_of_house` ngay tại
crate root.

<Listing number="7-22" file-name="src/front_of_house.rs" caption="Các định nghĩa bên trong module `front_of_house` nằm ở *src/front_of_house.rs*">

```rust,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-21-and-22/src/front_of_house.rs}}
```

</Listing>

Lưu ý rằng bạn chỉ cần nạp một file bằng khai báo `mod` _duy nhất một lần_
trong cây module của mình. Một khi compiler đã biết file đó là một phần của dự
án (và biết code trong file đó nằm ở vị trí nào trong cây module dựa trên chỗ
bạn đặt câu lệnh `mod`), các file khác trong dự án phải tham chiếu tới code của
file đã nạp thông qua đường dẫn tới nơi nó được khai báo, như đã trình bày ở
phần [“Đường dẫn để tham chiếu tới một item trong cây Module”][paths]<!-- ignore -->.
Nói cách khác, `mod` _không phải_ là một thao tác “include” như bạn từng
thấy ở các ngôn ngữ lập trình khác.

Tiếp theo, ta sẽ tách module `hosting` ra file riêng. Quy trình lần này có hơi
khác một chút vì `hosting` là module con của `front_of_house`, không phải của
module gốc. Chúng ta sẽ đặt file dành cho `hosting` trong một thư mục mới được
đặt tên theo các module tổ tiên của nó trong cây module, trong trường hợp này
là _src/front_of_house_.

Để bắt đầu di chuyển `hosting`, ta sửa _src/front_of_house.rs_ sao cho chỉ còn
khai báo của module `hosting`:

<Listing file-name="src/front_of_house.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/no-listing-02-extracting-hosting/src/front_of_house.rs}}
```

</Listing>

Sau đó, ta tạo thư mục _src/front_of_house_ và file _hosting.rs_ để chứa các
định nghĩa được viết trong module `hosting`:

<Listing file-name="src/front_of_house/hosting.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/no-listing-02-extracting-hosting/src/front_of_house/hosting.rs}}
```

</Listing>

Nếu thay vào đó ta đặt _hosting.rs_ trong thư mục _src_, compiler sẽ kỳ vọng
code của _hosting.rs_ thuộc về một module `hosting` khai báo ở crate root chứ
không phải được khai báo làm con của module `front_of_house`. Các quy tắc của
compiler về việc kiểm tra file nào cho code của module nào giúp cấu trúc thư
mục và file bám sát với cây module hơn.

<a id="alternate-file-paths"></a>

> ### Đường dẫn file thay thế
>
> Từ đầu tới giờ chúng ta đã tìm hiểu những đường dẫn file chuẩn mực nhất mà
> compiler Rust sử dụng, nhưng Rust cũng hỗ trợ một kiểu đường dẫn file cũ hơn.
> Với một module tên `front_of_house` khai báo ở crate root, compiler sẽ tìm
> code của module đó trong:
>
> - _src/front_of_house.rs_ (cách ta vừa dùng)
> - _src/front_of_house/mod.rs_ (kiểu cũ, đường dẫn vẫn được hỗ trợ)
>
> Với một module tên `hosting` là submodule của `front_of_house`, compiler sẽ
> tìm code của module đó trong:
>
> - _src/front_of_house/hosting.rs_ (cách ta vừa dùng)
> - _src/front_of_house/hosting/mod.rs_ (kiểu cũ, đường dẫn vẫn được hỗ trợ)
>
> Nếu bạn dùng đồng thời cả hai kiểu cho cùng một module, bạn sẽ gặp lỗi biên
> dịch. Việc dùng xen kẽ cả hai kiểu cho những module khác nhau trong cùng một
> dự án được phép, nhưng có thể gây bối rối cho những người đọc và điều hướng
> dự án của bạn.
>
> Nhược điểm chính của kiểu dùng các file tên _mod.rs_ là dự án của bạn có thể
> kết thúc với rất nhiều file cùng tên _mod.rs_, rất dễ gây nhầm lẫn khi bạn
> mở chúng cùng lúc trong trình soạn thảo.

Chúng ta đã chuyển code của từng module sang các file riêng biệt, và cây module
vẫn giữ nguyên như cũ. Các lời gọi hàm trong `eat_at_restaurant` vẫn hoạt động
mà không cần sửa đổi gì, dù các định nghĩa giờ nằm ở những file khác nhau. Kỹ
thuật này cho phép bạn di chuyển các module sang những file mới khi kích thước
của chúng lớn dần.

Lưu ý rằng câu lệnh `pub use crate::front_of_house::hosting` trong _src/lib.rs_
cũng không thay đổi, và `use` cũng không ảnh hưởng gì tới việc những file nào
được biên dịch thành một phần của crate. Từ khoá `mod` khai báo các module, và
Rust tìm trong file có cùng tên với module để lấy phần code thuộc về module
đó.

<a id="summary"></a>

## Tổng kết

Rust cho phép bạn chia một package thành nhiều crate và chia một crate thành
nhiều module để bạn có thể tham chiếu tới các item được định nghĩa ở module này
từ một module khác. Bạn có thể làm điều đó bằng cách chỉ định đường dẫn tuyệt
đối hoặc đường dẫn tương đối. Những đường dẫn này có thể được đưa vào scope
bằng câu lệnh `use` để bạn dùng được đường dẫn ngắn gọn hơn khi sử dụng item đó
nhiều lần trong cùng scope. Theo mặc định, code trong module là private, nhưng
bạn có thể công khai các định nghĩa bằng cách thêm từ khoá `pub`.

Trong chương tiếp theo, chúng ta sẽ tìm hiểu một số cấu trúc dữ liệu
collection trong thư viện chuẩn mà bạn có thể sử dụng trong mã nguồn đã được
tổ chức gọn gàng của mình.

[paths]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html
