<!-- Old headings. Do not remove or links may break. -->

<a id="writing-error-messages-to-standard-error-instead-of-standard-output"></a>

## Chuyển hướng thông báo lỗi sang standard error

Hiện tại, chúng ta đang ghi toàn bộ đầu ra ra terminal bằng macro `println!`.
Trên hầu hết các terminal, có hai loại đầu ra: _standard output_ (`stdout`) cho
thông tin thông thường và _standard error_ (`stderr`) cho thông báo lỗi. Sự
phân tách này cho phép người dùng lựa chọn chuyển hướng đầu ra thành công của
chương trình vào một file nhưng vẫn in thông báo lỗi lên màn hình.

Macro `println!` chỉ có khả năng in ra standard output, nên chúng ta phải dùng
thứ khác để in ra standard error.

<a id="checking-where-errors-are-written"></a>

### Kiểm tra nơi lỗi được ghi ra

Trước hết, hãy quan sát nội dung do `minigrep` in ra hiện đang được ghi vào
standard output như thế nào, bao gồm cả những thông báo lỗi mà ta muốn ghi ra
standard error thay thế. Chúng ta sẽ làm điều đó bằng cách chuyển hướng luồng
standard output vào một file trong khi cố tình gây ra lỗi. Ta sẽ không chuyển
hướng luồng standard error, vì vậy mọi nội dung gửi tới standard error vẫn sẽ
tiếp tục hiển thị trên màn hình.

Các chương trình dòng lệnh được kỳ vọng phải gửi thông báo lỗi ra luồng
standard error để ta vẫn thấy thông báo lỗi trên màn hình ngay cả khi đã chuyển
hướng luồng standard output vào file. Chương trình của chúng ta hiện chưa cư xử
đúng chuẩn đó: ta sắp thấy nó lưu cả thông báo lỗi vào file!

Để minh hoạ hành vi này, chúng ta sẽ chạy chương trình với `>` và đường dẫn
file _output.txt_ mà ta muốn chuyển hướng luồng standard output tới. Ta sẽ
không truyền đối số nào để cố tình gây ra lỗi:

```console
$ cargo run > output.txt
```

Cú pháp `>` bảo shell ghi nội dung của standard output vào _output.txt_ thay vì
ra màn hình. Chúng ta không thấy thông báo lỗi như mong đợi hiển thị trên màn
hình, nghĩa là nó hẳn đã đi vào file. Đây là nội dung bên trong _output.txt_:

```text
Problem parsing arguments: not enough arguments
```

Đúng vậy, thông báo lỗi của chúng ta đang bị in ra standard output. Việc in
những thông báo lỗi như thế này ra standard error sẽ hữu ích hơn nhiều để chỉ
dữ liệu từ một lần chạy thành công mới được ghi vào file. Chúng ta sẽ sửa điều
đó.

<a id="printing-errors-to-standard-error"></a>

### In thông báo lỗi ra standard error

Chúng ta sẽ dùng đoạn code trong Listing 12-24 để thay đổi cách in thông báo
lỗi. Nhờ phần tái cấu trúc đã làm từ đầu chương, toàn bộ đoạn code in thông báo
lỗi đều nằm trong một hàm duy nhất là `main`. Thư viện chuẩn cung cấp macro
`eprintln!` để in ra luồng standard error, vì vậy hãy đổi cả hai chỗ ta từng
gọi `println!` để in lỗi sang dùng `eprintln!` thay thế.

<Listing number="12-24" file-name="src/main.rs" caption="Ghi thông báo lỗi ra standard error thay vì standard output bằng `eprintln!`">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-24/src/main.rs:here}}
```

</Listing>

Bây giờ hãy chạy lại chương trình theo cách tương tự, không truyền đối số và
chuyển hướng standard output bằng `>`:

```console
$ cargo run > output.txt
Problem parsing arguments: not enough arguments
```

Lúc này chúng ta đã thấy thông báo lỗi trên màn hình và _output.txt_ không
chứa gì cả — đúng với hành vi ta mong đợi ở các chương trình dòng lệnh.

Hãy chạy lại chương trình với các đối số hợp lệ không gây lỗi nhưng vẫn chuyển
hướng standard output vào file, như sau:

```console
$ cargo run -- to poem.txt > output.txt
```

Chúng ta sẽ không thấy bất kỳ đầu ra nào trên terminal, và _output.txt_ sẽ chứa
kết quả tìm kiếm của chúng ta:

<span class="filename">Filename: output.txt</span>

```text
Are you nobody, too?
How dreary to be somebody!
```

Điều này chứng minh chúng ta đã sử dụng standard output cho kết quả thành công
và standard error cho thông báo lỗi một cách chuẩn xác.

<a id="summary"></a>

## Tổng kết

Chương này đã ôn lại một số khái niệm quan trọng bạn đã học từ đầu sách và
hướng dẫn cách thực hiện các thao tác I/O phổ biến trong Rust. Nhờ sử dụng đối
số dòng lệnh, file, biến môi trường và macro `eprintln!` để in lỗi, giờ bạn đã
sẵn sàng viết các ứng dụng dòng lệnh. Kết hợp với các khái niệm ở những chương
trước, code của bạn sẽ được tổ chức tốt, lưu trữ dữ liệu hiệu quả trong các cấu
trúc dữ liệu phù hợp, xử lý lỗi chỉn chu và được kiểm thử đầy đủ.

Tiếp theo, chúng ta sẽ khám phá một số tính năng của Rust chịu ảnh hưởng từ các
ngôn ngữ lập trình hàm: closure và iterator.
