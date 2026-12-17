<a id="packages-and-crates"></a>

## Package và Crate

Phần đầu tiên của hệ thống module mà chúng ta sẽ tìm hiểu là package và crate.

Một _crate_ là đơn vị mã nguồn nhỏ nhất mà compiler Rust xem xét trong một lần
biên dịch. Ngay cả khi bạn chạy `rustc` thay vì `cargo` và truyền vào một file mã
nguồn duy nhất (như chúng ta đã làm ở phần [“Kiến thức cơ bản về chương trình
Rust”][basics]<!-- ignore
--> trong Chương 1), compiler vẫn coi file đó là một
crate. Các crate có thể chứa nhiều module, và các module đó có thể được định
nghĩa ở các file khác rồi được biên dịch cùng với crate, như chúng ta sẽ thấy
trong các phần tiếp theo.

Một crate có thể tồn tại dưới một trong hai dạng: binary crate hoặc library
crate. _Binary crate_ là các chương trình bạn có thể biên dịch thành file thực
thi để chạy được, chẳng hạn như chương trình dòng lệnh hoặc một server. Mỗi
binary crate bắt buộc phải có một hàm tên là `main` để định nghĩa việc gì sẽ xảy
ra khi file thực thi chạy. Tất cả các crate chúng ta đã tạo từ đầu sách đến giờ
đều là binary crate.

_Library crate_ không có hàm `main` và cũng không biên dịch thành file thực thi.
Thay vào đó, chúng định nghĩa các chức năng nhằm chia sẻ cho nhiều dự án khác
nhau. Ví dụ, crate `rand` mà chúng ta đã dùng ở [Chương 2][rand]<!-- ignore -->
cung cấp chức năng sinh số ngẫu nhiên. Phần lớn thời gian khi cộng đồng Rust
nói “crate”, họ đang nói đến library crate, và họ dùng từ “crate” tương đương
với khái niệm “thư viện” (*library*) nói chung trong lập trình.

_Crate root_ là file mã nguồn mà compiler Rust bắt đầu đọc từ đó và tạo thành
module gốc cho crate của bạn (chúng ta sẽ giải thích kỹ về module trong phần
[“Kiểm soát Scope và Privacy với Module”][modules]<!-- ignore -->).

Một _package_ là một gói gồm một hoặc nhiều crate cung cấp một tập hợp các
chức năng. Một package chứa một file _Cargo.toml_ mô tả cách build các crate
đó. Thực tế, bản thân Cargo là một package chứa binary crate cho công cụ dòng
lệnh mà bạn vẫn dùng để build code. Package Cargo cũng chứa một library crate mà
binary crate phụ thuộc vào. Các dự án khác có thể khai báo phụ thuộc vào library
crate của Cargo để sử dụng chính logic mà công cụ dòng lệnh Cargo dùng.

Một package có thể chứa bao nhiêu binary crate tuỳ ý, nhưng chỉ có thể chứa tối
đa một library crate. Một package bắt buộc phải chứa ít nhất một crate, bất kể
đó là library crate hay binary crate.

Hãy cùng xem điều gì xảy ra khi chúng ta tạo một package. Trước tiên, ta nhập
lệnh `cargo new my-project`:

```console
$ cargo new my-project
     Created binary (application) `my-project` package
$ ls my-project
Cargo.toml
src
$ ls my-project/src
main.rs
```

Sau khi chạy `cargo new my-project`, chúng ta dùng `ls` để xem Cargo đã tạo ra
những gì. Trong thư mục _my-project_, có một file _Cargo.toml_, mang lại cho ta
một package. Ngoài ra còn có thư mục _src_ chứa file _main.rs_. Hãy mở
_Cargo.toml_ trong trình soạn thảo của bạn và để ý rằng trong đó không hề nhắc
gì đến _src/main.rs_. Cargo tuân theo một quy ước: _src/main.rs_ là crate root
của một binary crate có cùng tên với package. Tương tự, Cargo hiểu rằng nếu thư
mục của package chứa _src/lib.rs_, thì package đó có chứa một library crate
cùng tên với package, và _src/lib.rs_ chính là crate root của nó. Cargo sẽ
truyền các file crate root này cho `rustc` để build thành thư viện hoặc file
thực thi.

Ở đây, chúng ta có một package chỉ chứa _src/main.rs_, nghĩa là nó chỉ chứa một
binary crate tên là `my-project`. Nếu một package chứa cả _src/main.rs_ lẫn
_src/lib.rs_, nó có hai crate: một binary và một library, cả hai đều mang cùng
tên với package. Một package có thể có nhiều binary crate bằng cách đặt các file
vào trong thư mục _src/bin_: mỗi file sẽ trở thành một binary crate riêng biệt.

[basics]: ch01-02-hello-world.html#rust-program-basics
[modules]: ch07-02-defining-modules-to-control-scope-and-privacy.html
[rand]: ch02-00-guessing-game-tutorial.html#generating-a-random-number
