<a id="accepting-command-line-arguments"></a>

## Tiếp nhận các đối số dòng lệnh

Như thường lệ, hãy tạo một dự án mới bằng `cargo new`. Chúng ta sẽ đặt tên dự án
là `minigrep` để phân biệt với công cụ `grep` có thể đã được cài sẵn trên hệ
thống của bạn:

```console
$ cargo new minigrep
     Created binary (application) `minigrep` project
$ cd minigrep
```

Nhiệm vụ đầu tiên là làm cho `minigrep` tiếp nhận hai đối số dòng lệnh: đường dẫn
file và chuỗi cần tìm kiếm. Nghĩa là chúng ta muốn chạy được chương trình bằng
`cargo run`, theo sau là hai dấu gạch nối để báo rằng các đối số phía sau dành
cho chương trình của chúng ta chứ không phải cho `cargo`, tiếp đến là chuỗi cần
tìm và đường dẫn đến file cần tìm kiếm, như sau:

```console
$ cargo run -- searchstring example-filename.txt
```

Hiện tại, chương trình do `cargo new` tạo ra chưa thể xử lý các đối số mà ta
truyền vào. Một số library có sẵn trên [crates.io](https://crates.io/) có thể
hỗ trợ viết chương trình tiếp nhận đối số dòng lệnh, nhưng vì bạn mới làm quen
với khái niệm này, hãy tự mình cài đặt khả năng đó.

<a id="reading-the-argument-values"></a>

### Đọc giá trị các đối số

Để `minigrep` đọc được giá trị của các đối số dòng lệnh truyền vào, chúng ta sẽ
cần hàm `std::env::args` do thư viện chuẩn của Rust cung cấp. Hàm này trả về
một iterator chứa các đối số dòng lệnh được truyền cho `minigrep`. Chúng ta sẽ
tìm hiểu đầy đủ về iterator ở [Chương 13][ch13]<!-- ignore
-->. Hiện tại, bạn
chỉ cần biết hai điểm về iterator: iterator tạo ra một chuỗi các giá trị, và
chúng ta có thể gọi method `collect` trên một iterator để chuyển nó thành một
collection, chẳng hạn như vector, chứa toàn bộ các phần tử mà iterator tạo ra.

Đoạn code trong Listing 12-1 cho phép chương trình `minigrep` đọc mọi đối số
dòng lệnh được truyền vào rồi thu thập các giá trị đó vào một vector.

<Listing number="12-1" file-name="src/main.rs" caption="Thu thập các đối số dòng lệnh vào một vector và in chúng ra">

```rust
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-01/src/main.rs}}
```

</Listing>

Đầu tiên, chúng ta đưa module `std::env` vào scope bằng câu lệnh `use` để có
thể sử dụng hàm `args` của nó. Lưu ý rằng hàm `std::env::args` nằm lồng qua hai
cấp module. Như đã thảo luận ở [Chương 7][ch7-idiomatic-use]<!-- ignore -->,
trong trường hợp hàm cần dùng nằm lồng qua nhiều hơn một module, chúng ta chọn
đưa module cha vào scope thay vì đưa trực tiếp hàm đó. Làm vậy giúp ta dễ dàng
sử dụng thêm các hàm khác từ `std::env`. Cách này cũng ít gây nhầm lẫn hơn so
với việc viết `use std::env::args` rồi chỉ gọi `args`, bởi `args` rất dễ bị
hiểu nhầm là một hàm được định nghĩa ngay trong module hiện tại.

<a id="the-args-function-and-invalid-unicode"></a>

> ### Hàm `args` và Unicode không hợp lệ
>
> Lưu ý rằng `std::env::args` sẽ panic nếu bất kỳ đối số nào chứa Unicode
> không hợp lệ. Nếu chương trình của bạn cần tiếp nhận các đối số chứa Unicode
> không hợp lệ, hãy dùng `std::env::args_os` để thay thế. Hàm đó trả về một
> iterator tạo ra các giá trị `OsString` thay vì `String`. Ở đây chúng ta chọn
> dùng `std::env::args` để giữ mọi thứ đơn giản vì giá trị `OsString` khác nhau
> theo từng nền tảng và phức tạp hơn khi thao tác so với `String`.

Ở dòng đầu tiên trong `main`, chúng ta gọi `env::args` và ngay lập tức dùng
`collect` để chuyển iterator thành một vector chứa tất cả các giá trị do
iterator tạo ra. Chúng ta có thể dùng hàm `collect` để tạo nhiều loại
collection khác nhau, nên ta chú thích rõ kiểu của `args` để chỉ định rằng mình
muốn một vector chứa các chuỗi. Dù bạn rất hiếm khi cần chú thích kiểu trong
Rust, `collect` là một trong những hàm thường đòi hỏi chú thích kiểu vì Rust
không thể tự suy ra loại collection bạn muốn.

Cuối cùng, chúng ta in vector bằng macro debug. Hãy thử chạy đoạn code này: lần
đầu không truyền đối số nào, sau đó truyền hai đối số:

```console
{{#include ../listings/ch12-an-io-project/listing-12-01/output.txt}}
```

```console
{{#include ../listings/ch12-an-io-project/output-only-01-with-args/output.txt}}
```

Để ý rằng giá trị đầu tiên trong vector là `"target/debug/minigrep"`, chính là
tên binary của chúng ta. Hành vi này tương đồng với danh sách đối số trong C,
cho phép chương trình dùng lại tên mà nó được gọi khi thực thi. Việc truy cập
được tên chương trình thường rất tiện trong trường hợp bạn muốn in nó vào thông
báo hoặc thay đổi hành vi của chương trình dựa trên alias dòng lệnh đã dùng để
gọi chương trình. Nhưng trong phạm vi chương này, chúng ta sẽ bỏ qua giá trị đó
và chỉ lưu hai đối số mình cần.

<a id="saving-the-argument-values-in-variables"></a>

### Lưu giá trị các đối số vào biến

Hiện tại chương trình đã truy cập được các giá trị truyền vào qua dòng lệnh.
Bây giờ chúng ta cần lưu giá trị của hai đối số vào biến để có thể sử dụng chúng
trong phần còn lại của chương trình. Chúng ta thực hiện điều đó ở Listing 12-2.

<Listing number="12-2" file-name="src/main.rs" caption="Tạo các biến để giữ đối số truy vấn và đối số đường dẫn file">

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-02/src/main.rs}}
```

</Listing>

Như chúng ta đã thấy khi in vector ra, tên chương trình chiếm phần tử đầu tiên
trong vector tại `args[0]`, vì vậy ta bắt đầu lấy các đối số từ chỉ mục 1. Đối
số đầu tiên mà `minigrep` nhận là chuỗi chúng ta muốn tìm kiếm, nên ta gán một
reference tới đối số đầu tiên vào biến `query`. Đối số thứ hai sẽ là đường dẫn
file, nên ta gán một reference tới đối số thứ hai vào biến `file_path`.

Chúng ta tạm thời in giá trị của các biến này để chứng minh code đang hoạt động
đúng như dự định. Hãy chạy lại chương trình với hai đối số `test` và
`sample.txt`:

```console
{{#include ../listings/ch12-an-io-project/listing-12-02/output.txt}}
```

Tuyệt vời, chương trình đang chạy đúng! Giá trị của các đối số chúng ta cần đã
được lưu vào đúng các biến. Sau này chúng ta sẽ bổ sung phần error handling
(*xử lý lỗi*) cho một số tình huống lỗi tiềm ẩn, chẳng hạn như khi người dùng
không truyền đối số nào; còn lúc này, ta tạm gác tình huống đó sang một bên để
tập trung thêm khả năng đọc file trước.

[ch13]: ch13-00-functional-features.html
[ch7-idiomatic-use]: ch07-04-bringing-paths-into-scope-with-the-use-keyword.html#creating-idiomatic-use-paths
