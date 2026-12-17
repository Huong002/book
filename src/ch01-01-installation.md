<a id="installation"></a>

## Cài đặt

Bước đầu tiên là cài đặt Rust. Chúng ta sẽ tải Rust thông qua `rustup`, một công cụ dòng lệnh dùng để quản lý các phiên bản Rust và các công cụ đi kèm. Bạn sẽ cần kết nối internet để tải về.

> Note: Nếu vì lý do nào đó bạn không muốn dùng `rustup`, bạn có thể xem [trang Các phương thức cài đặt Rust khác][otherinstall] để biết thêm các tuỳ chọn.

Các bước sau đây sẽ cài đặt phiên bản stable mới nhất của compiler (*trình biên dịch*) Rust. Các đảm bảo về tính ổn định của Rust giúp mọi ví dụ trong cuốn sách này biên dịch được ở hiện tại đều sẽ tiếp tục biên dịch được trên các phiên bản Rust mới hơn. Kết quả đầu ra có thể khác đi đôi chút giữa các phiên bản vì Rust thường xuyên cải thiện thông báo lỗi và cảnh báo. Nói cách khác, bất kỳ phiên bản Rust stable nào mới hơn mà bạn cài theo các bước này đều sẽ hoạt động đúng như mong đợi với nội dung của cuốn sách.

<a id="command-line-notation"></a>

> ### Ký hiệu dòng lệnh
>
> Trong chương này và xuyên suốt cuốn sách, chúng ta sẽ minh hoạ một số lệnh dùng trong terminal. Các dòng lệnh bạn cần nhập vào terminal đều bắt đầu bằng `$`. Bạn không cần gõ ký tự `$`; đó chỉ là dấu nhắc dòng lệnh (prompt) cho biết điểm bắt đầu của mỗi lệnh. Những dòng không bắt đầu bằng `$` thường hiển thị kết quả đầu ra của lệnh trước đó. Ngoài ra, các ví dụ dành riêng cho PowerShell sẽ dùng `>` thay cho `$`.

<a id="installing-rustup-on-linux-or-macos"></a>

### Cài đặt `rustup` trên Linux hoặc macOS

Nếu bạn đang dùng Linux hoặc macOS, hãy mở terminal và nhập lệnh sau:

```console
$ curl --proto '=https' --tlsv1.2 https://sh.rustup.rs -sSf | sh
```

Lệnh này tải xuống một script và bắt đầu cài đặt công cụ `rustup`, từ đó cài đặt phiên bản stable mới nhất của Rust. Bạn có thể được yêu cầu nhập mật khẩu. Nếu cài đặt thành công, dòng sau sẽ xuất hiện:

```text
Rust is installed now. Great!
```

Bạn cũng sẽ cần một _linker_, là chương trình mà Rust dùng để liên kết các kết quả biên dịch thành một file duy nhất. Nhiều khả năng máy bạn đã có sẵn linker. Nếu gặp lỗi linker, bạn nên cài đặt một compiler C, vì bộ công cụ này thường đi kèm với linker. Một compiler C cũng rất hữu ích vì nhiều package Rust phổ biến phụ thuộc vào mã C và sẽ cần đến nó.

Trên macOS, bạn có thể cài đặt compiler C bằng cách chạy lệnh:

```console
$ xcode-select --install
```

Người dùng Linux nhìn chung nên cài GCC hoặc Clang, tuỳ theo tài liệu của bản phân phối (distribution) đang dùng. Chẳng hạn, nếu bạn dùng Ubuntu, bạn có thể cài package `build-essential`.

<a id="installing-rustup-on-windows"></a>

### Cài đặt `rustup` trên Windows

Trên Windows, hãy truy cập [https://www.rust-lang.org/tools/install][install]<!-- ignore
--> và làm theo hướng dẫn cài đặt Rust. Đến một bước trong quá trình cài đặt, bạn sẽ được nhắc cài Visual Studio. Bộ công cụ này cung cấp linker và các thư viện hệ thống cần thiết để biên dịch chương trình. Nếu cần trợ giúp thêm cho bước này, xem [https://rust-lang.github.io/rustup/installation/windows-msvc.html][msvc]<!--
ignore -->.

Phần còn lại của cuốn sách sử dụng các lệnh hoạt động được trong cả _cmd.exe_ lẫn PowerShell. Nếu có điểm khác biệt cụ thể nào, chúng ta sẽ giải thích rõ nên dùng lệnh nào.

<a id="troubleshooting"></a>

### Khắc phục sự cố

Để kiểm tra xem Rust đã được cài đặt đúng cách hay chưa, hãy mở shell và nhập dòng lệnh sau:

```console
$ rustc --version
```

Bạn sẽ thấy số phiên bản, commit hash và ngày commit của phiên bản stable mới nhất đã phát hành theo định dạng sau:

```text
rustc x.y.z (abcabcabc yyyy-mm-dd)
```

Nếu thấy thông tin này, bạn đã cài đặt Rust thành công! Nếu không thấy, hãy kiểm tra xem Rust đã có trong biến hệ thống `%PATH%` của bạn chưa theo cách sau.

Trong Windows CMD, dùng:

```console
> echo %PATH%
```

Trong PowerShell, dùng:

```powershell
> echo $env:Path
```

Trong Linux và macOS, dùng:

```console
$ echo $PATH
```

Nếu mọi thứ đều đúng mà Rust vẫn không hoạt động, có nhiều nơi bạn có thể tìm sự trợ giúp. Hãy xem cách liên hệ với các Rustacean khác (biệt danh vui mà chúng tôi tự gọi mình) trên [trang cộng đồng][community].

<a id="updating-and-uninstalling"></a>

### Cập nhật và gỡ cài đặt

Khi đã cài đặt Rust qua `rustup`, việc cập nhật lên phiên bản mới phát hành rất đơn giản. Từ shell của bạn, hãy chạy lệnh cập nhật sau:

```console
$ rustup update
```

Để gỡ cài đặt Rust và `rustup`, hãy chạy lệnh gỡ cài đặt sau từ shell:

```console
$ rustup self uninstall
```

<!-- Old headings. Do not remove or links may break. -->
<a id="local-documentation"></a>
<a id="reading-the-local-documentation"></a>

### Đọc tài liệu cục bộ

Bộ cài đặt Rust cũng đi kèm một bản sao tài liệu cục bộ để bạn có thể đọc offline. Hãy chạy `rustup doc` để mở tài liệu cục bộ trong trình duyệt.

Bất cứ khi nào gặp một kiểu dữ liệu hoặc hàm do thư viện chuẩn cung cấp mà bạn chưa rõ công dụng hay cách dùng, hãy tra cứu tài liệu giao diện lập trình ứng dụng (API) để tìm hiểu!

<!-- Old headings. Do not remove or links may break. -->
<a id="text-editors-and-integrated-development-environments"></a>
<a id="using-text-editors-and-ides"></a>

### Sử dụng trình soạn thảo văn bản và IDE

Cuốn sách này không áp đặt bạn phải dùng công cụ nào để viết mã Rust. Hầu như mọi trình soạn thảo văn bản đều đáp ứng tốt! Tuy nhiên, nhiều trình soạn thảo văn bản và môi trường phát triển tích hợp (IDE) có hỗ trợ sẵn cho Rust. Bạn luôn có thể tìm thấy danh sách cập nhật khá đầy đủ các trình soạn thảo và IDE trên [trang công cụ][tools] của website Rust.

<a id="working-offline-with-this-book"></a>

### Làm việc offline với cuốn sách này

Trong một số ví dụ, chúng ta sẽ sử dụng các package Rust nằm ngoài thư viện chuẩn. Để thực hành những ví dụ đó, bạn cần có kết nối internet hoặc tải trước các thư viện phụ thuộc (*dependencies*) này về máy. Để tải trước chúng, bạn có thể chạy các lệnh sau. (Chúng ta sẽ giải thích chi tiết `cargo` là gì và từng lệnh dưới đây làm gì ở phần sau.)

<!-- When updating the version of `rand` used, also update the version of
`rand` used in these files so they all match:

* ch02-00-guessing-game-tutorial.md
* ch07-04-bringing-paths-into-scope-with-the-use-keyword.md
* ch14-03-cargo-workspaces.md
-->

```console
$ cargo new get-dependencies
$ cd get-dependencies
$ cargo add rand@0.10.1 trpl@0.2.0
```

Thao tác này sẽ cache sẵn các bản tải về cho những package đó để bạn không cần tải lại về sau. Sau khi chạy lệnh này, bạn không cần giữ lại thư mục `get-dependencies`. Nếu đã chạy lệnh này, bạn có thể truyền cờ `--offline` cho mọi lệnh `cargo` trong phần còn lại của cuốn sách để dùng các phiên bản đã cache thay vì cố gắng kết nối mạng.

[otherinstall]: https://forge.rust-lang.org/infra/other-installation-methods.html
[install]: https://www.rust-lang.org/tools/install
[msvc]: https://rust-lang.github.io/rustup/installation/windows-msvc.html
[community]: https://www.rust-lang.org/community
[tools]: https://www.rust-lang.org/tools
