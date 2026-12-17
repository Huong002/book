<a id="extending-cargo-with-custom-commands"></a>

## Mở rộng Cargo bằng các lệnh tuỳ chỉnh

Cargo được thiết kế để bạn có thể mở rộng nó bằng các subcommand mới mà không
cần phải sửa đổi chính Cargo. Nếu một binary trong `$PATH` của bạn có tên là
`cargo-something`, bạn có thể chạy nó như thể đó là một subcommand của Cargo
bằng lệnh `cargo something`. Những lệnh tuỳ chỉnh như vậy cũng được liệt kê khi
bạn chạy `cargo --list`. Việc có thể dùng `cargo install` để cài đặt các phần mở
rộng rồi chạy chúng hệt như các công cụ tích hợp sẵn của Cargo là một lợi ích
vô cùng tiện lợi từ thiết kế của Cargo!

<a id="summary"></a>

## Tổng kết

Việc chia sẻ code thông qua Cargo và [crates.io](https://crates.io/)<!-- ignore
--> là một phần làm nên sự hữu ích của hệ sinh thái Rust cho rất nhiều tác vụ
khác nhau. Thư viện chuẩn của Rust nhỏ gọn và ổn định, nhưng các crate lại dễ
dàng được chia sẻ, sử dụng và cải tiến theo một nhịp độ riêng biệt với ngôn
ngữ. Đừng ngại chia sẻ những đoạn code hữu ích cho bạn lên
[crates.io](https://crates.io/)<!-- ignore -->; rất có thể chúng cũng sẽ hữu ích
với những người khác nữa!
