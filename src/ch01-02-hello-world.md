<a id="hello-world"></a>

## Hello, World!

Sau khi đã cài đặt Rust, đã đến lúc viết chương trình Rust đầu tiên của bạn. Theo truyền thống khi học một ngôn ngữ mới, chúng ta thường viết một chương trình nhỏ in dòng chữ `Hello, world!` ra màn hình, và ở đây cũng vậy!

> Note: Cuốn sách này giả định bạn đã quen thuộc cơ bản với dòng lệnh. Rust không đặt ra yêu cầu cụ thể nào về trình soạn thảo, bộ công cụ hay nơi bạn lưu mã nguồn, vì vậy nếu thích dùng IDE thay vì dòng lệnh, bạn cứ thoải mái chọn IDE yêu thích của mình. Hiện nay nhiều IDE đã có mức độ hỗ trợ Rust nhất định; hãy xem tài liệu của IDE đó để biết chi tiết. Đội ngũ Rust đang tập trung mang lại trải nghiệm hỗ trợ IDE tuyệt vời thông qua `rust-analyzer`. Xem [Phụ lục D][devtools]<!-- ignore --> để biết thêm chi tiết.

<!-- Old headings. Do not remove or links may break. -->
<a id="creating-a-project-directory"></a>
<a id="project-directory-setup"></a>

### Thiết lập thư mục dự án

Bạn sẽ bắt đầu bằng cách tạo một thư mục để lưu mã Rust. Đối với Rust thì mã nguồn nằm ở đâu không quan trọng, nhưng với các bài tập và dự án trong cuốn sách này, chúng tôi gợi ý bạn tạo một thư mục _projects_ trong thư mục home của bạn và lưu toàn bộ dự án tại đó.

Hãy mở terminal và nhập các lệnh sau để tạo thư mục _projects_ cùng thư mục cho dự án “Hello, world!” bên trong _projects_.

Trên Linux, macOS và PowerShell trên Windows, nhập lệnh sau:

```console
$ mkdir ~/projects
$ cd ~/projects
$ mkdir hello_world
$ cd hello_world
```

Trên Windows CMD, nhập lệnh sau:

```cmd
> mkdir "%USERPROFILE%\projects"
> cd /d "%USERPROFILE%\projects"
> mkdir hello_world
> cd hello_world
```

<!-- Old headings. Do not remove or links may break. -->
<a id="writing-and-running-a-rust-program"></a>
<a id="rust-program-basics"></a>

### Kiến thức cơ bản về chương trình Rust

Tiếp theo, hãy tạo một file mã nguồn mới và đặt tên là _main.rs_. Các file Rust luôn có phần mở rộng là _.rs_. Nếu tên file gồm nhiều hơn một từ, quy ước là dùng dấu gạch dưới để ngăn cách. Ví dụ: hãy dùng _hello_world.rs_ thay vì _helloworld.rs_.

Bây giờ hãy mở file _main.rs_ vừa tạo và nhập đoạn mã trong Listing 1-1.

<Listing number="1-1" file-name="main.rs" caption="Chương trình in ra `Hello, world!`">

```rust
fn main() {
    println!("Hello, world!");
}
```

</Listing>

Lưu file lại và quay về cửa sổ terminal đang mở tại thư mục _~/projects/hello_world_. Trên Linux hoặc macOS, nhập các lệnh sau để biên dịch và chạy file:

```console
$ rustc main.rs
$ ./main
Hello, world!
```

Trên Windows, nhập lệnh `.\main` thay cho `./main`:

```powershell
> rustc main.rs
> .\main
Hello, world!
```

Dù bạn đang dùng hệ điều hành nào, chuỗi `Hello, world!` cũng sẽ được in ra terminal. Nếu không thấy kết quả này, hãy quay lại phần [“Khắc phục sự cố”][troubleshooting]<!-- ignore --> trong mục Cài đặt để xem cách tìm trợ giúp.

Nếu `Hello, world!` đã được in ra, xin chúc mừng! Bạn đã chính thức viết được một chương trình Rust. Điều đó khiến bạn trở thành một lập trình viên Rust—chào mừng bạn!

<!-- Old headings. Do not remove or links may break. -->

<a id="anatomy-of-a-rust-program"></a>
<a id="the-anatomy-of-a-rust-program"></a>

### Cấu trúc của một chương trình Rust

Hãy cùng xem xét kỹ chương trình “Hello, world!” này. Đây là mảnh ghép đầu tiên:

```rust
fn main() {

}
```

Những dòng này định nghĩa một hàm có tên là `main`. Hàm `main` rất đặc biệt: đây luôn là đoạn mã đầu tiên chạy trong mọi chương trình Rust có thể thực thi. Ở đây, dòng đầu tiên khai báo một hàm tên `main` không có tham số và không trả về gì cả. Nếu có tham số, chúng sẽ nằm bên trong cặp dấu ngoặc tròn (`()`).

Phần thân hàm được bọc trong cặp dấu `{}`. Rust bắt buộc phải có dấu ngoặc nhọn bao quanh mọi thân hàm. Theo quy ước viết mã đẹp, bạn nên đặt dấu ngoặc nhọn mở trên cùng dòng với phần khai báo hàm và chèn một khoảng trắng ở giữa.

> Note: Nếu muốn giữ phong cách định dạng chuẩn xuyên suốt các dự án Rust, bạn có thể dùng công cụ định dạng tự động tên là `rustfmt` để định dạng mã theo một quy chuẩn thống nhất (xem thêm về `rustfmt` tại [Phụ lục D][devtools]<!-- ignore -->). Đội ngũ Rust đã tích hợp sẵn công cụ này vào bản phân phối Rust chuẩn giống như `rustc`, nên hẳn là nó đã được cài sẵn trên máy của bạn!

Phần thân của hàm `main` chứa dòng mã sau:

```rust
println!("Hello, world!");
```

Dòng này đảm nhiệm toàn bộ công việc trong chương trình nhỏ bé này: in văn bản ra màn hình. Có ba chi tiết quan trọng cần lưu ý ở đây.

Thứ nhất, `println!` gọi một macro của Rust. Nếu nó gọi một hàm thông thường thì sẽ viết là `println` (không có dấu `!`). Macro trong Rust là một cơ chế cho phép viết mã để sinh ra mã nhằm mở rộng cú pháp Rust, và chúng ta sẽ tìm hiểu chi tiết hơn ở [Chương 20][ch20-macros]<!-- ignore -->. Hiện tại, bạn chỉ cần biết rằng dấu `!` cho thấy bạn đang gọi một macro chứ không phải hàm thông thường, và macro không phải lúc nào cũng tuân theo cùng quy tắc với hàm.

Thứ hai, bạn thấy chuỗi `"Hello, world!"`. Chúng ta truyền chuỗi này làm đối số cho `println!`, và chuỗi được in ra màn hình.

Thứ ba, chúng ta kết thúc dòng bằng dấu chấm phẩy (`;`), báo hiệu rằng biểu thức này đã xong và biểu thức tiếp theo sẵn sàng bắt đầu. Hầu hết các dòng mã Rust đều kết thúc bằng dấu chấm phẩy.

<!-- Old headings. Do not remove or links may break. -->
<a id="compiling-and-running-are-separate-steps"></a>
<a id="compilation-and-execution"></a>

### Biên dịch và thực thi

Bạn vừa chạy một chương trình mới tạo, giờ hãy xem xét từng bước trong quy trình đó.

Trước khi chạy một chương trình Rust, bạn phải biên dịch nó bằng compiler Rust bằng cách chạy lệnh `rustc` và truyền vào tên file mã nguồn của bạn, như sau:

```console
$ rustc main.rs
```

Nếu đã có nền tảng C hoặc C++, bạn sẽ thấy cách làm này tương tự như `gcc` hay `clang`. Sau khi biên dịch thành công, Rust xuất ra một file thực thi dạng nhị phân (*binary executable*).

Trên Linux, macOS và PowerShell trên Windows, bạn có thể xem file thực thi bằng cách nhập lệnh `ls` trong shell:

```console
$ ls
main  main.rs
```

Trên Linux và macOS, bạn sẽ thấy hai file. Với PowerShell trên Windows, bạn sẽ thấy ba file giống như khi dùng CMD. Với CMD trên Windows, bạn sẽ nhập lệnh sau:

```cmd
> dir /B %= the /B option says to only show the file names =%
main.exe
main.pdb
main.rs
```

Kết quả hiển thị file mã nguồn có phần mở rộng _.rs_, file thực thi (_main.exe_ trên Windows, còn trên mọi nền tảng khác là _main_), và khi dùng Windows sẽ có thêm một file chứa thông tin debug với phần mở rộng _.pdb_. Từ đây, bạn chạy file _main_ hoặc _main.exe_ như sau:

```console
$ ./main # or .\main on Windows
```

Nếu _main.rs_ là chương trình “Hello, world!” của bạn, dòng lệnh này sẽ in `Hello, world!` ra terminal.

Nếu quen thuộc hơn với các ngôn ngữ động như Ruby, Python hoặc JavaScript, có lẽ bạn chưa quen với việc biên dịch và chạy chương trình là hai bước tách biệt. Rust là ngôn ngữ _biên dịch trước khi chạy_ (*ahead-of-time compiled*), nghĩa là bạn có thể biên dịch một chương trình rồi gửi file thực thi cho người khác, và họ có thể chạy được ngay cả khi máy không cài Rust. Nếu gửi cho ai đó một file _.rb_, _.py_ hay _.js_, họ bắt buộc phải cài sẵn môi trường thực thi Ruby, Python hoặc JavaScript tương ứng. Đổi lại, ở các ngôn ngữ đó bạn chỉ cần một lệnh duy nhất để biên dịch và chạy chương trình. Mọi lựa chọn trong thiết kế ngôn ngữ đều là sự đánh đổi.

Chỉ biên dịch bằng `rustc` là đủ tốt với các chương trình đơn giản, nhưng khi dự án lớn dần, bạn sẽ muốn quản lý toàn bộ các tuỳ chọn và dễ dàng chia sẻ mã nguồn hơn. Tiếp theo, chúng ta sẽ làm quen với công cụ Cargo, trợ thủ giúp bạn viết các chương trình Rust thực tế.

[troubleshooting]: ch01-01-installation.html#troubleshooting
[devtools]: appendix-04-useful-development-tools.html
[ch20-macros]: ch20-05-macros.html
