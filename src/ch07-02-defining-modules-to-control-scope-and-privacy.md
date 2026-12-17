<!-- Old headings. Do not remove or links may break. -->

<a id="defining-modules-to-control-scope-and-privacy"></a>
<a id="control-scope-and-privacy-with-modules"></a>

## Kiểm soát Scope và Privacy với Module

Trong phần này, chúng ta sẽ tìm hiểu về module và các thành phần khác của hệ
thống module, cụ thể là _đường dẫn_ (*path*) cho phép bạn định danh các item; từ
khoá `use` giúp đưa một đường dẫn vào scope; và từ khoá `pub` giúp công khai
các item. Chúng ta cũng sẽ bàn về từ khoá `as`, các package bên ngoài và toán
tử glob.

<a id="modules-cheat-sheet"></a>

### Bảng tóm tắt về Module

Trước khi đi sâu vào chi tiết của module và đường dẫn, phần này cung cấp một
tài liệu tra cứu nhanh về cách hoạt động của module, đường dẫn, từ khoá `use`
và từ khoá `pub` trong compiler, cũng như cách phần lớn lập trình viên tổ chức
mã nguồn. Chúng ta sẽ đi qua ví dụ minh hoạ cho từng quy tắc này trong suốt
chương, nhưng đây là nơi rất tiện để bạn quay lại tra cứu khi cần nhắc nhớ cách
module vận hành.

- **Bắt đầu từ crate root**: Khi biên dịch một crate, compiler trước tiên sẽ tìm
  code để biên dịch ở file crate root (thường là _src/lib.rs_ đối với library
  crate và _src/main.rs_ đối với binary crate).
- **Khai báo module**: Trong file crate root, bạn có thể khai báo các module
  mới; giả sử bạn khai báo module “garden” bằng lệnh `mod garden;`. Compiler sẽ
  tìm code của module này ở các vị trí sau:
  - Viết trực tiếp bên trong cặp ngoặc nhọn thay thế cho dấu chấm phẩy ngay sau
    `mod garden`
  - Trong file _src/garden.rs_
  - Trong file _src/garden/mod.rs_
- **Khai báo submodule**: Trong bất kỳ file nào không phải crate root, bạn có
  thể khai báo các submodule (*module con*). Ví dụ, bạn có thể khai báo `mod
  vegetables;` trong _src/garden.rs_. Compiler sẽ tìm code của submodule đó bên
  trong thư mục mang tên module cha tại các vị trí sau:
  - Viết trực tiếp ngay sau `mod vegetables`, bên trong cặp ngoặc nhọn thay vì
    dấu chấm phẩy
  - Trong file _src/garden/vegetables.rs_
  - Trong file _src/garden/vegetables/mod.rs_
- **Đường dẫn tới code trong module**: Một khi module đã là thành phần của
  crate, bạn có thể tham chiếu tới code trong module đó từ bất kỳ đâu trong
  cùng crate, miễn là quy tắc privacy (*quyền riêng tư*) cho phép, bằng cách
  dùng đường dẫn tới đoạn code đó. Ví dụ, một kiểu `Asparagus` nằm trong
  module `vegetables` của `garden` sẽ được tìm thấy tại
  `crate::garden::vegetables::Asparagus`.
- **Riêng tư và công khai (Private vs. Public)**: Theo mặc định, code bên trong
  một module là riêng tư (*private*) đối với các module cha của nó. Để công
  khai (*public*) một module, hãy khai báo nó bằng `pub mod` thay vì `mod`. Để
  các item bên trong một module public cũng trở nên public, hãy thêm `pub`
  trước phần khai báo của chúng.
- **Từ khoá `use`**: Trong một scope, từ khoá `use` tạo ra tên viết tắt tới
  các item để giảm việc phải lặp lại những đường dẫn dài. Trong bất kỳ scope nào
  có thể tham chiếu tới `crate::garden::vegetables::Asparagus`, bạn có thể tạo
  lối tắt bằng `use crate::garden::vegetables::Asparagus;`, và từ đó trở đi bạn
  chỉ cần viết `Asparagus` để sử dụng kiểu dữ liệu đó trong scope này.

Ở đây, chúng ta sẽ tạo một binary crate tên là `backyard` để minh hoạ các quy
tắc trên. Thư mục của crate, cũng tên là _backyard_, chứa các file và thư mục
sau:

```text
backyard
├── Cargo.lock
├── Cargo.toml
└── src
    ├── garden
    │   └── vegetables.rs
    ├── garden.rs
    └── main.rs
```

Trong trường hợp này, file crate root là _src/main.rs_, chứa nội dung:

<Listing file-name="src/main.rs">

```rust,noplayground,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/quick-reference-example/src/main.rs}}
```

</Listing>

Dòng `pub mod garden;` bảo với compiler hãy gộp đoạn code tìm thấy trong
_src/garden.rs_, file đó có nội dung:

<Listing file-name="src/garden.rs">

```rust,noplayground,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/quick-reference-example/src/garden.rs}}
```

</Listing>

Tại đây, `pub mod vegetables;` nghĩa là đoạn code trong
_src/garden/vegetables.rs_ cũng được gộp vào. Đoạn code đó là:

```rust,noplayground,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/quick-reference-example/src/garden/vegetables.rs}}
```

Bây giờ, chúng ta hãy đi vào chi tiết từng quy tắc và xem chúng hoạt động trong
thực tế!

<a id="grouping-related-code-in-modules"></a>

### Gom nhóm code liên quan vào các Module

_Module_ giúp chúng ta tổ chức code bên trong một crate để dễ đọc và dễ tái sử
dụng. Module cũng cho phép kiểm soát _privacy_ (*quyền riêng tư*) của các item
vì mặc định code bên trong một module là private. Các item private là chi tiết
triển khai nội bộ, không sẵn sàng cho bên ngoài sử dụng. Chúng ta có thể chọn
công khai các module và các item bên trong chúng, qua đó phơi bày chúng để code
bên ngoài sử dụng và phụ thuộc vào.

Làm ví dụ, hãy viết một library crate cung cấp các chức năng của một nhà hàng.
Chúng ta sẽ định nghĩa chữ ký (*signature*) của các hàm nhưng để trống phần
thân để tập trung vào cách tổ chức code thay vì phần cài đặt chi tiết của một
nhà hàng.

Trong ngành nhà hàng, một số khu vực được gọi là khu vực tiền sảnh (*front of
house*) và những khu vực khác là hậu trường (*back of house*). _Front of house_
là nơi khách hàng lui tới; bao gồm chỗ tiếp tân xếp bàn cho khách, nhân viên
phục vụ nhận gọi món và thanh toán, và nhân viên pha chế đồ uống. _Back of
house_ là nơi các đầu bếp làm việc trong bếp, nhân viên rửa bát dọn dẹp, và
người quản lý xử lý công việc hành chính.

Để cấu trúc crate theo cách này, ta có thể tổ chức các hàm vào những module
lồng nhau. Hãy tạo một thư viện mới tên `restaurant` bằng lệnh `cargo new
restaurant --lib`. Sau đó, nhập đoạn code trong Listing 7-1 vào file
_src/lib.rs_ để định nghĩa một số module và chữ ký hàm; đoạn code này biểu diễn
khu vực front of house.

<Listing number="7-1" file-name="src/lib.rs" caption="Module `front_of_house` chứa các module khác, và bên trong chúng chứa các hàm">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-01/src/lib.rs}}
```

</Listing>

Chúng ta định nghĩa một module bằng từ khoá `mod`, theo sau là tên của module
(trong trường hợp này là `front_of_house`). Phần thân của module nằm bên trong
cặp dấu ngoặc nhọn. Bên trong module, chúng ta có thể đặt các module khác, như
trường hợp của `hosting` và `serving` ở đây. Module cũng có thể chứa định nghĩa
của các item khác như struct, enum, hằng số, trait, và như trong Listing 7-1 là
các hàm.

Bằng cách dùng module, chúng ta có thể gom các định nghĩa liên quan lại với nhau
và đặt tên cho lý do chúng liên quan. Lập trình viên đọc đoạn code này có thể
điều hướng dựa theo từng nhóm thay vì phải đọc qua toàn bộ các định nghĩa, giúp
họ tìm thấy phần định nghĩa mình quan tâm dễ dàng hơn. Lập trình viên bổ sung
tính năng mới cho mã nguồn cũng sẽ biết nên đặt code ở đâu để chương trình giữ
được tổ chức gọn gàng.

Trước đó, chúng ta đã nhắc rằng _src/main.rs_ và _src/lib.rs_ được gọi là
_crate root_. Lý do có tên gọi này là vì nội dung của một trong hai file này
tạo thành một module tên là `crate` nằm ở gốc trong cấu trúc module của crate,
cấu trúc đó được gọi là _cây module_ (*module tree*).

Listing 7-2 minh hoạ cây module cho cấu trúc trong Listing 7-1.

<Listing number="7-2" caption="Cây module cho đoạn code trong Listing 7-1">

```text
crate
 └── front_of_house
     ├── hosting
     │   ├── add_to_waitlist
     │   └── seat_at_table
     └── serving
         ├── take_order
         ├── serve_order
         └── take_payment
```

</Listing>

Cây này cho thấy một số module lồng bên trong module khác; ví dụ, `hosting` nằm
bên trong `front_of_house`. Cây cũng cho thấy một số module ở vị trí _anh em_
(*siblings*), nghĩa là chúng được định nghĩa trong cùng một module; `hosting` và
`serving` là hai module anh em được định nghĩa bên trong `front_of_house`. Nếu
module A nằm bên trong module B, ta nói module A là _con_ (*child*) của module B
và module B là _cha_ (*parent*) của module A. Hãy chú ý rằng toàn bộ cây module
đều bắt nguồn từ một module ngầm định tên là `crate`.

Cây module hẳn sẽ làm bạn liên tưởng đến cây thư mục trong hệ thống file trên
máy tính; đây là một sự so sánh rất sát! Giống như các thư mục trong hệ thống
file, bạn dùng module để tổ chức code của mình. Và cũng giống như các file nằm
trong thư mục, chúng ta cần một cách để tìm đến các module của mình.
