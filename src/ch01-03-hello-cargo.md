<a id="hello-cargo"></a>

## Hello, Cargo!

Cargo là hệ thống build và trình quản lý package của Rust. Hầu hết Rustacean dùng công cụ này để quản lý dự án Rust vì Cargo tự động xử lý rất nhiều tác vụ cho bạn, chẳng hạn như build mã nguồn, tải về các thư viện mà mã của bạn phụ thuộc vào và build các thư viện đó. (Chúng ta gọi các thư viện mà mã của bạn cần là _dependencies_.)

Những chương trình Rust đơn giản nhất, như chương trình chúng ta vừa viết, không có dependency nào. Nếu dùng Cargo để build dự án “Hello, world!”, ta mới chỉ dùng đến phần xử lý build mã nguồn của Cargo. Khi viết những chương trình Rust phức tạp hơn, bạn sẽ thêm các dependency, và nếu khởi tạo dự án bằng Cargo ngay từ đầu, việc thêm dependency sẽ dễ dàng hơn nhiều.

Vì phần lớn các dự án Rust đều sử dụng Cargo, phần còn lại của cuốn sách này giả định bạn cũng dùng Cargo. Cargo được cài đặt sẵn cùng Rust nếu bạn dùng các trình cài đặt chính thức đã đề cập ở mục [“Cài đặt”][installation]<!-- ignore -->. Nếu cài Rust bằng cách khác, hãy kiểm tra xem Cargo đã được cài chưa bằng cách nhập lệnh sau vào terminal:

```console
$ cargo --version
```

Nếu thấy số phiên bản, tức là bạn đã có Cargo! Nếu thấy lỗi kiểu như `command not found`, hãy xem tài liệu của phương thức cài đặt bạn đã dùng để biết cách cài riêng Cargo.

<a id="creating-a-project-with-cargo"></a>

### Tạo dự án bằng Cargo

Hãy tạo một dự án mới bằng Cargo và xem nó khác gì so với dự án “Hello, world!” ban đầu của chúng ta. Quay trở lại thư mục _projects_ (hoặc nơi bạn chọn để lưu mã nguồn). Sau đó, trên bất kỳ hệ điều hành nào, hãy chạy lệnh sau:

```console
$ cargo new hello_cargo
$ cd hello_cargo
```

Lệnh đầu tiên tạo một thư mục và dự án mới tên là _hello_cargo_. Chúng ta đặt tên dự án là _hello_cargo_, và Cargo tạo các file của dự án trong thư mục cùng tên.

Hãy vào thư mục _hello_cargo_ và liệt kê các file bên trong. Bạn sẽ thấy Cargo đã tạo sẵn cho chúng ta hai file và một thư mục: file _Cargo.toml_ và thư mục _src_ chứa file _main.rs_ bên trong.

Nó cũng đã khởi tạo một Git repository mới kèm theo file _.gitignore_. Các file Git sẽ không được tạo nếu bạn chạy `cargo new` bên trong một Git repository có sẵn; bạn có thể ghi đè hành vi này bằng cách dùng `cargo new --vcs=git`.

> Note: Git là một hệ thống quản lý phiên bản phổ biến. Bạn có thể yêu cầu `cargo new` dùng một hệ thống quản lý phiên bản khác hoặc không dùng hệ thống quản lý phiên bản nào thông qua cờ `--vcs`. Hãy chạy `cargo new --help` để xem các tuỳ chọn khả dụng.

Hãy mở _Cargo.toml_ bằng trình soạn thảo văn bản tuỳ thích của bạn. Nội dung bên trong sẽ trông giống như Listing 1-2.

<Listing number="1-2" file-name="Cargo.toml" caption="Nội dung của *Cargo.toml* được tạo bởi `cargo new`">

```toml
[package]
name = "hello_cargo"
version = "0.1.0"
edition = "2024"

[dependencies]
```

</Listing>

File này sử dụng định dạng [_TOML_][toml]<!-- ignore --> (_Tom’s Obvious, Minimal Language_), đây là định dạng cấu hình của Cargo.

Dòng đầu tiên, `[package]`, là tiêu đề mục cho biết các khai báo theo sau đang cấu hình một package. Khi cần bổ sung thêm thông tin cho file này, chúng ta sẽ thêm các mục khác.

Ba dòng tiếp theo thiết lập thông tin cấu hình mà Cargo cần để biên dịch chương trình của bạn: tên, phiên bản và edition Rust sẽ sử dụng. Chúng ta sẽ nói về khoá `edition` trong [Phụ lục E][appendix-e]<!-- ignore -->.

Dòng cuối cùng, `[dependencies]`, đánh dấu sự bắt đầu của mục dùng để liệt kê mọi dependency của dự án. Trong Rust, các package chứa mã nguồn được gọi là _crate_. Chúng ta chưa cần crate nào khác cho dự án này, nhưng sẽ cần ở dự án đầu tiên trong Chương 2, khi đó ta sẽ dùng đến mục dependencies này.

Bây giờ hãy mở _src/main.rs_ và xem qua:

<span class="filename">Filename: src/main.rs</span>

```rust
fn main() {
    println!("Hello, world!");
}
```

Cargo đã tạo sẵn cho bạn một chương trình “Hello, world!”, y hệt chương trình chúng ta viết ở Listing 1-1! Đến đây, điểm khác biệt giữa dự án ta tự tạo và dự án Cargo tạo là Cargo đặt mã nguồn vào thư mục _src_, đồng thời ta có thêm file cấu hình _Cargo.toml_ ở thư mục gốc của dự án.

Cargo kỳ vọng các file mã nguồn của bạn nằm bên trong thư mục _src_. Thư mục cấp cao nhất của dự án chỉ dành cho file README, thông tin giấy phép (license), các file cấu hình và những thứ khác không liên quan trực tiếp đến mã nguồn. Dùng Cargo giúp bạn tổ chức dự án ngăn nắp: thứ gì cũng có vị trí riêng của nó.

Nếu bạn đã bắt đầu một dự án chưa dùng Cargo, giống như chúng ta vừa làm với dự án “Hello, world!”, bạn hoàn toàn có thể chuyển nó sang dự án dùng Cargo. Hãy di chuyển mã dự án vào thư mục _src_ và tạo một file _Cargo.toml_ phù hợp. Một cách nhanh gọn để có file _Cargo.toml_ đó là chạy `cargo init`, lệnh này sẽ tự động tạo file cho bạn.

<a id="building-and-running-a-cargo-project"></a>

### Build và chạy một dự án Cargo

Bây giờ hãy xem có gì khác khi chúng ta build và chạy chương trình “Hello, world!” bằng Cargo! Từ thư mục _hello_cargo_, hãy build dự án bằng lệnh sau:

```console
$ cargo build
   Compiling hello_cargo v0.1.0 (file:///projects/hello_cargo)
    Finished dev [unoptimized + debuginfo] target(s) in 2.85 secs
```

Lệnh này tạo một file thực thi tại _target/debug/hello_cargo_ (hoặc _target\debug\hello_cargo.exe_ trên Windows) thay vì ngay trong thư mục hiện tại. Vì kiểu build mặc định là debug build, Cargo đặt file nhị phân (*binary*) vào thư mục tên là _debug_. Bạn có thể chạy file thực thi bằng lệnh sau:

```console
$ ./target/debug/hello_cargo # or .\target\debug\hello_cargo.exe on Windows
Hello, world!
```

Nếu mọi thứ suôn sẻ, `Hello, world!` sẽ được in ra terminal. Chạy `cargo build` lần đầu tiên cũng khiến Cargo tạo thêm một file mới ở cấp cao nhất: _Cargo.lock_. File này theo dõi chính xác phiên bản của các dependency trong dự án. Dự án này chưa có dependency nên file này còn khá thưa thớt. Bạn sẽ không bao giờ cần sửa file này thủ công; Cargo tự quản lý nội dung của nó cho bạn.

Chúng ta vừa build dự án bằng `cargo build` và chạy nó bằng `./target/debug/hello_cargo`, nhưng ta cũng có thể dùng `cargo run` để vừa biên dịch mã vừa chạy file thực thi tạo ra chỉ trong một lệnh:

```console
$ cargo run
    Finished dev [unoptimized + debuginfo] target(s) in 0.0 secs
     Running `target/debug/hello_cargo`
Hello, world!
```

Dùng `cargo run` tiện lợi hơn việc phải nhớ chạy `cargo build` rồi gõ đầy đủ đường dẫn tới file nhị phân, nên đa số lập trình viên đều dùng `cargo run`.

Lưu ý rằng lần này chúng ta không thấy dòng thông báo Cargo đang biên dịch `hello_cargo`. Cargo nhận ra các file chưa thay đổi nên không build lại mà chỉ chạy thẳng file nhị phân. Nếu bạn đã sửa mã nguồn, Cargo sẽ build lại dự án trước khi chạy, và bạn sẽ thấy kết quả như sau:

```console
$ cargo run
   Compiling hello_cargo v0.1.0 (file:///projects/hello_cargo)
    Finished dev [unoptimized + debuginfo] target(s) in 0.33 secs
     Running `target/debug/hello_cargo`
Hello, world!
```

Cargo còn cung cấp một lệnh gọi là `cargo check`. Lệnh này kiểm tra nhanh mã nguồn để chắc chắn rằng nó biên dịch được nhưng không tạo ra file thực thi:

```console
$ cargo check
   Checking hello_cargo v0.1.0 (file:///projects/hello_cargo)
    Finished dev [unoptimized + debuginfo] target(s) in 0.32 secs
```

Tại sao bạn lại không muốn tạo file thực thi? Thông thường, `cargo check` nhanh hơn nhiều so với `cargo build` vì nó bỏ qua bước sinh file thực thi. Nếu bạn liên tục kiểm tra trong lúc viết mã, dùng `cargo check` sẽ giúp rút ngắn thời gian chờ xem dự án có còn biên dịch được hay không! Do đó, nhiều Rustacean chạy `cargo check` định kỳ khi viết chương trình để đảm bảo mã biên dịch ổn, rồi mới chạy `cargo build` khi sẵn sàng dùng file thực thi.

Hãy điểm lại những gì chúng ta vừa học về Cargo:

- Ta có thể tạo một dự án bằng `cargo new`.
- Ta có thể build một dự án bằng `cargo build`.
- Ta có thể vừa build vừa chạy một dự án trong một bước bằng `cargo run`.
- Ta có thể build dự án mà không tạo file nhị phân để kiểm tra lỗi bằng `cargo check`.
- Thay vì lưu kết quả build cùng thư mục với mã nguồn, Cargo lưu nó trong thư mục _target/debug_.

Một lợi thế nữa của việc dùng Cargo là các câu lệnh đều giống hệt nhau bất kể bạn làm việc trên hệ điều hành nào. Vì vậy, từ điểm này trở đi, chúng ta sẽ không còn tách riêng hướng dẫn cho Linux và macOS so với Windows nữa.

<a id="building-for-release"></a>

### Build bản release

Khi dự án của bạn cuối cùng đã sẵn sàng để phát hành, bạn có thể dùng `cargo build --release` để biên dịch kèm các tối ưu hoá. Lệnh này sẽ tạo file thực thi trong _target/release_ thay vì _target/debug_. Các tối ưu hoá giúp mã Rust chạy nhanh hơn, nhưng bật chúng lên sẽ làm thời gian biên dịch chương trình lâu hơn. Đây là lý do có hai profile khác nhau: một cho quá trình phát triển (development), khi bạn cần build lại nhanh và thường xuyên; và một cho việc build chương trình hoàn chỉnh gửi tới người dùng, vốn không cần build đi build lại và cần chạy nhanh nhất có thể. Nếu bạn benchmark thời gian chạy của mã nguồn, hãy chắc chắn mình chạy `cargo build --release` và benchmark với file thực thi trong _target/release_.

<!-- Old headings. Do not remove or links may break. -->
<a id="cargo-as-convention"></a>
<a id="leveraging-cargos-conventions"></a>

### Tận dụng các quy ước của Cargo

Với những dự án đơn giản, Cargo chưa mang lại nhiều giá trị vượt trội so với việc chỉ dùng `rustc`, nhưng nó sẽ chứng tỏ sức mạnh khi chương trình của bạn trở nên phức tạp hơn. Khi chương trình phát triển thành nhiều file hoặc cần một dependency, việc để Cargo điều phối quá trình build sẽ dễ dàng hơn rất nhiều.

Dù dự án `hello_cargo` còn đơn giản, giờ đây nó đã sử dụng phần lớn bộ công cụ thực tế mà bạn sẽ dùng trong suốt sự nghiệp lập trình Rust của mình. Thực tế, để làm việc trên bất kỳ dự án có sẵn nào, bạn có thể dùng các lệnh sau để lấy mã nguồn về bằng Git, di chuyển vào thư mục dự án và build:

```console
$ git clone example.org/someproject
$ cd someproject
$ cargo build
```

Để biết thêm thông tin về Cargo, hãy xem [tài liệu của Cargo][cargo].

<a id="summary"></a>

## Tổng kết

Bạn đã có một khởi đầu rất thuận lợi trên hành trình Rust của mình! Trong chương này, bạn đã học cách:

- Cài đặt phiên bản stable mới nhất của Rust bằng `rustup`.
- Cập nhật lên phiên bản Rust mới hơn.
- Mở tài liệu được cài sẵn cục bộ.
- Viết và chạy một chương trình “Hello, world!” bằng cách gọi trực tiếp `rustc`.
- Tạo và chạy một dự án mới theo các quy ước của Cargo.

Đây là thời điểm tuyệt vời để xây dựng một chương trình hoàn chỉnh hơn nhằm làm quen với việc đọc và viết mã Rust. Vì vậy, ở Chương 2, chúng ta sẽ làm một chương trình trò chơi đoán số. Nếu bạn muốn bắt đầu bằng cách tìm hiểu cách các khái niệm lập trình phổ biến hoạt động trong Rust trước, hãy xem Chương 3 rồi quay lại Chương 2.

[installation]: ch01-01-installation.html#installation
[toml]: https://toml.io
[appendix-e]: appendix-05-editions.html
[cargo]: https://doc.rust-lang.org/cargo/
