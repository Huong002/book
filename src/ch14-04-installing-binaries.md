<!-- Old headings. Do not remove or links may break. -->

<a id="installing-binaries-from-cratesio-with-cargo-install"></a>
<a id="installing-binaries-with-cargo-install"></a>

## Cài đặt các binary bằng `cargo install`

Lệnh `cargo install` cho phép bạn cài đặt và sử dụng các binary crate ở máy cục
bộ. Lệnh này không nhằm thay thế trình quản lý package của hệ thống; nó được tạo
ra như một cách thuận tiện để lập trình viên Rust cài đặt các công cụ mà người
khác đã chia sẻ trên [crates.io](https://crates.io/)<!-- ignore -->. Lưu ý rằng
bạn chỉ có thể cài đặt các package có binary target. Một _binary target_ là
chương trình có thể chạy được tạo ra nếu crate có file _src/main.rs_ hoặc một
file khác được chỉ định là binary, trái ngược với library target vốn không thể
chạy độc lập mà phù hợp để nhúng vào các chương trình khác. Thông thường, các
crate đều ghi thông tin trong file README cho biết crate đó là thư viện, có
binary target, hay cả hai.

Tất cả các binary được cài đặt bằng `cargo install` đều được lưu trong thư mục
_bin_ thuộc thư mục gốc cài đặt. Nếu bạn cài đặt Rust bằng _rustup.rs_ và không
có cấu hình tuỳ chỉnh nào, thư mục này sẽ là *$HOME/.cargo/bin*. Hãy đảm bảo
thư mục này nằm trong biến môi trường `$PATH` của bạn để có thể chạy các chương
trình bạn đã cài đặt bằng `cargo install`.

Chẳng hạn, trong Chương 12 chúng ta đã nhắc đến một phiên bản Rust của công cụ
`grep` tên là `ripgrep` dùng để tìm kiếm trong các file. Để cài đặt `ripgrep`,
chúng ta có thể chạy lệnh sau:

<!-- manual-regeneration
cargo install something you don't have, copy relevant output below
-->

```console
$ cargo install ripgrep
    Updating crates.io index
  Downloaded ripgrep v14.1.1
  Downloaded 1 crate (213.6 KB) in 0.40s
  Installing ripgrep v14.1.1
--snip--
   Compiling grep v0.3.2
    Finished `release` profile [optimized + debuginfo] target(s) in 6.73s
  Installing ~/.cargo/bin/rg
   Installed package `ripgrep v14.1.1` (executable `rg`)
```

Dòng áp chót trong kết quả cho thấy vị trí và tên của binary vừa được cài đặt,
trong trường hợp của `ripgrep` là `rg`. Miễn là thư mục cài đặt đã nằm trong
`$PATH` như đã đề cập ở trên, bạn có thể chạy ngay `rg --help` và bắt đầu sử
dụng một công cụ tìm kiếm file nhanh hơn, chuẩn Rust hơn!
