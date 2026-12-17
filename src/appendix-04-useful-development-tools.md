<a id="appendix-d-useful-development-tools"></a>

## Phụ lục D: Các công cụ phát triển hữu ích

Trong phụ lục này, chúng ta sẽ nói về một số công cụ phát triển hữu ích do dự
án Rust cung cấp. Chúng ta sẽ tìm hiểu về định dạng mã nguồn tự động, các cách
nhanh chóng để áp dụng bản sửa lỗi từ cảnh báo của compiler, công cụ kiểm tra
mã nguồn (linter), và tích hợp với các IDE.

<a id="automatic-formatting-with-rustfmt"></a>

### Định dạng tự động với `rustfmt`

Công cụ `rustfmt` định dạng lại mã nguồn của bạn theo phong cách chuẩn của cộng
đồng Rust. Nhiều dự án cộng tác sử dụng `rustfmt` để tránh tranh cãi về việc
nên dùng phong cách nào khi viết Rust: mọi người đều định dạng mã của mình bằng
công cụ này.

Các bản cài đặt Rust đều tích hợp sẵn `rustfmt` theo mặc định, vì vậy bạn hẳn
đã có sẵn hai chương trình `rustfmt` và `cargo-fmt` trên hệ thống của mình. Hai
lệnh này tương tự như `rustc` và `cargo` ở chỗ `rustfmt` cho phép kiểm soát chi
tiết hơn, còn `cargo-fmt` hiểu các quy ước của một dự án sử dụng Cargo. Để định
dạng bất kỳ dự án Cargo nào, hãy nhập lệnh sau:

```console
$ cargo fmt
```

Khi chạy lệnh này, toàn bộ mã Rust trong crate hiện tại sẽ được định dạng lại.
Thao tác này chỉ thay đổi phong cách trình bày mã, không làm thay đổi ngữ nghĩa
của mã nguồn. Để biết thêm thông tin về `rustfmt`, hãy xem [tài liệu của
`rustfmt`][rustfmt].

<a id="fix-your-code-with-rustfix"></a>

### Sửa mã nguồn của bạn với `rustfix`

Công cụ `rustfix` được đi kèm trong các bản cài đặt Rust và có thể tự động sửa
các cảnh báo của compiler khi có một cách khắc phục rõ ràng đúng với ý định của
bạn. Chắc hẳn trước đây bạn đã từng thấy các cảnh báo từ compiler. Ví dụ, hãy
xét đoạn mã sau:

<span class="filename">Filename: src/main.rs</span>

```rust
fn main() {
    let mut x = 42;
    println!("{x}");
}
```

Ở đây, chúng ta đang định nghĩa biến `x` là mutable, nhưng thực tế lại không
bao giờ thay đổi giá trị của nó. Rust sẽ cảnh báo chúng ta về điều đó:

```console
$ cargo build
   Compiling myprogram v0.1.0 (file:///projects/myprogram)
warning: variable does not need to be mutable
 --> src/main.rs:2:9
  |
2 |     let mut x = 0;
  |         ----^
  |         |
  |         help: remove this `mut`
  |
  = note: `#[warn(unused_mut)]` on by default
```

Cảnh báo này gợi ý rằng chúng ta nên bỏ từ khoá `mut`. Chúng ta có thể tự động
áp dụng gợi ý đó bằng công cụ `rustfix` thông qua việc chạy lệnh `cargo fix`:

```console
$ cargo fix
    Checking myprogram v0.1.0 (file:///projects/myprogram)
      Fixing src/main.rs (1 fix)
    Finished dev [unoptimized + debuginfo] target(s) in 0.59s
```

Khi mở lại file _src/main.rs_, chúng ta sẽ thấy `cargo fix` đã thay đổi đoạn
mã thành:

<span class="filename">Filename: src/main.rs</span>

```rust
fn main() {
    let x = 42;
    println!("{x}");
}
```

Biến `x` giờ đây đã trở thành immutable, và cảnh báo không còn xuất hiện nữa.

Bạn cũng có thể dùng lệnh `cargo fix` để chuyển đổi mã nguồn của mình giữa các
Rust edition khác nhau. Các edition được trình bày trong [Phụ lục E][editions]<!--
ignore -->.

<a id="more-lints-with-clippy"></a>

### Thêm các quy tắc kiểm tra với Clippy

Công cụ Clippy là một tập hợp các lint (quy tắc phân tích mã) giúp phân tích mã
nguồn để bạn có thể phát hiện các lỗi phổ biến và cải thiện mã Rust của mình.
Clippy được tích hợp sẵn trong các bản cài đặt Rust chuẩn.

Để chạy các lint của Clippy trên bất kỳ dự án Cargo nào, hãy nhập lệnh sau:

```console
$ cargo clippy
```

Ví dụ, giả sử bạn viết một chương trình sử dụng giá trị xấp xỉ của một hằng số
toán học, chẳng hạn như số pi, như chương trình sau:

<Listing file-name="src/main.rs">

```rust
fn main() {
    let x = 3.1415;
    let r = 8.0;
    println!("the area of the circle is {}", x * r * r);
}
```

</Listing>

Khi chạy `cargo clippy` trên dự án này, bạn sẽ nhận được thông báo lỗi sau:

```text
error: approximate value of `f{32, 64}::consts::PI` found
 --> src/main.rs:2:13
  |
2 |     let x = 3.1415;
  |             ^^^^^^
  |
  = note: `#[deny(clippy::approx_constant)]` on by default
  = help: consider using the constant directly
  = help: for further information visit https://rust-lang.github.io/rust-clippy/master/index.html#approx_constant
```

Lỗi này cho bạn biết rằng Rust đã định nghĩa sẵn một hằng số `PI` chính xác
hơn, và chương trình của bạn sẽ chuẩn xác hơn nếu dùng hằng số đó thay thế. Khi
đó, bạn sẽ sửa mã nguồn của mình để sử dụng hằng số `PI`.

Đoạn mã sau đây không còn gây ra bất kỳ lỗi hay cảnh báo nào từ Clippy:

<Listing file-name="src/main.rs">

```rust
fn main() {
    let x = std::f64::consts::PI;
    let r = 8.0;
    println!("the area of the circle is {}", x * r * r);
}
```

</Listing>

Để biết thêm thông tin về Clippy, hãy xem [tài liệu của Clippy][clippy].

<a id="ide-integration-using-rust-analyzer"></a>

### Tích hợp IDE bằng `rust-analyzer`

Để hỗ trợ tích hợp IDE, cộng đồng Rust khuyến nghị sử dụng
[`rust-analyzer`][rust-analyzer]<!-- ignore -->. Công cụ này là một tập hợp các
tiện ích xoay quanh compiler giao tiếp qua [Language Server Protocol][lsp]<!--
ignore -->, một chuẩn giao tiếp giữa các IDE và ngôn ngữ lập trình. Nhiều
client khác nhau có thể dùng `rust-analyzer`, chẳng hạn như [tiện ích mở rộng
Rust analyzer cho Visual Studio Code][vscode].

Hãy truy cập [trang chủ][rust-analyzer]<!-- ignore --> của dự án `rust-analyzer`
để xem hướng dẫn cài đặt, sau đó cài đặt hỗ trợ language server trong IDE của
bạn. IDE của bạn sẽ có thêm các tính năng như tự động hoàn thành mã, nhảy tới
định nghĩa, và hiển thị lỗi trực tiếp ngay trên dòng mã.

[rustfmt]: https://github.com/rust-lang/rustfmt
[editions]: appendix-05-editions.md
[clippy]: https://github.com/rust-lang/rust-clippy
[rust-analyzer]: https://rust-analyzer.github.io
[lsp]: http://langserver.org/
[vscode]: https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer
