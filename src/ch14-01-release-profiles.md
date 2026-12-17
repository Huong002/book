<a id="customizing-builds-with-release-profiles"></a>

## Tuỳ chỉnh quá trình build với Release Profile

Trong Rust, _release profile_ là các cấu hình được định nghĩa sẵn và có thể tuỳ
chỉnh với những thiết lập khác nhau, cho phép lập trình viên kiểm soát chi tiết
hơn nhiều tuỳ chọn khi biên dịch code. Mỗi profile được cấu hình độc lập với
các profile khác.

Cargo có hai profile chính: profile `dev` mà Cargo dùng khi bạn chạy `cargo
build`, và profile `release` mà Cargo dùng khi bạn chạy `cargo build
--release`. Profile `dev` được định nghĩa với các giá trị mặc định phù hợp cho
quá trình phát triển, còn profile `release` có các giá trị mặc định phù hợp cho
các release build.

Tên của các profile này hẳn đã quen thuộc với bạn từ kết quả đầu ra khi build:

<!-- manual-regeneration
anywhere, run:
cargo build
cargo build --release
and ensure output below is accurate
-->

```console
$ cargo build
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.00s
$ cargo build --release
    Finished `release` profile [optimized] target(s) in 0.32s
```

`dev` và `release` chính là hai profile khác nhau mà compiler sử dụng.

Cargo có sẵn các thiết lập mặc định cho từng profile, áp dụng khi bạn chưa thêm
tường minh bất kỳ mục `[profile.*]` nào vào file _Cargo.toml_ của dự án. Bằng
cách thêm các mục `[profile.*]` cho bất kỳ profile nào muốn tuỳ chỉnh, bạn có
thể ghi đè một phần các thiết lập mặc định đó. Chẳng hạn, dưới đây là các giá
trị mặc định cho thiết lập `opt-level` của profile `dev` và `release`:

<span class="filename">Filename: Cargo.toml</span>

```toml
[profile.dev]
opt-level = 0

[profile.release]
opt-level = 3
```

Thiết lập `opt-level` điều khiển mức độ tối ưu hoá mà Rust áp dụng cho code của
bạn, với giá trị từ 0 đến 3. Áp dụng nhiều bước tối ưu hoá hơn sẽ kéo dài thời
gian biên dịch, nên khi đang trong giai đoạn phát triển và phải biên dịch code
thường xuyên, bạn sẽ muốn ít tối ưu hoá hơn để biên dịch nhanh hơn, dù code tạo
ra chạy chậm hơn một chút. Vì vậy, `opt-level` mặc định cho `dev` là `0`. Khi
đã sẵn sàng phát hành code, bạn nên dành nhiều thời gian biên dịch hơn. Bạn chỉ
cần biên dịch ở chế độ release một lần, nhưng chương trình đã biên dịch sẽ được
chạy rất nhiều lần, nên chế độ release đánh đổi thời gian biên dịch lâu hơn để
code chạy nhanh hơn. Đó là lý do `opt-level` mặc định cho profile `release` là
`3`.

Bạn có thể ghi đè một thiết lập mặc định bằng cách thêm giá trị khác cho nó
trong _Cargo.toml_. Ví dụ, nếu muốn dùng mức tối ưu hoá 1 trong profile phát
triển, chúng ta có thể thêm hai dòng sau vào file _Cargo.toml_ của dự án:

<span class="filename">Filename: Cargo.toml</span>

```toml
[profile.dev]
opt-level = 1
```

Đoạn cấu hình này ghi đè thiết lập mặc định là `0`. Giờ đây, khi chúng ta chạy
`cargo build`, Cargo sẽ sử dụng các giá trị mặc định của profile `dev` cộng với
phần tuỳ chỉnh của chúng ta cho `opt-level`. Vì chúng ta đã đặt `opt-level` là
`1`, Cargo sẽ áp dụng nhiều bước tối ưu hoá hơn mức mặc định, nhưng vẫn ít hơn
so với một release build.

Để xem danh sách đầy đủ các tuỳ chọn cấu hình và giá trị mặc định cho từng
profile, hãy xem [tài liệu của Cargo](https://doc.rust-lang.org/cargo/reference/profiles.html).
