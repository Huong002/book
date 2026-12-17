<a id="building-a-single-threaded-web-server"></a>

## Xây dựng một Web Server đơn luồng

Chúng ta sẽ bắt đầu bằng việc xây dựng một web server đơn luồng chạy được.
Trước khi bắt tay vào code, hãy điểm qua nhanh các giao thức liên quan đến
việc xây dựng web server. Chi tiết sâu về các giao thức này nằm ngoài phạm vi
cuốn sách, nhưng phần tổng quan ngắn gọn sau sẽ cung cấp cho bạn những thông
tin cần thiết.

Hai giao thức chính được dùng trong web server là _Hypertext Transfer Protocol_
_(HTTP)_ và _Transmission Control Protocol_ _(TCP)_. Cả hai đều là giao thức
_yêu cầu–phản hồi_ (_request-response_), nghĩa là một _client_ gửi yêu cầu
(request) và một _server_ lắng nghe các request đó rồi trả về phản hồi
(response) cho client. Nội dung của các request và response đó được quy định
bởi các giao thức này.

TCP là giao thức tầng thấp hơn, mô tả chi tiết cách thông tin di chuyển từ
server này sang server khác nhưng không quy định thông tin đó là gì. HTTP xây
dựng trên nền TCP bằng cách định nghĩa nội dung của request và response. Về mặt
kỹ thuật, có thể dùng HTTP với các giao thức khác, nhưng trong đại đa số trường
hợp, HTTP gửi dữ liệu của mình qua TCP. Chúng ta sẽ làm việc trực tiếp với các
byte thô của TCP cũng như của HTTP request và response.

<a id="listening-to-the-tcp-connection"></a>

### Lắng nghe kết nối TCP

Web server của chúng ta cần lắng nghe kết nối TCP, nên đó là phần đầu tiên ta
sẽ thực hiện. Thư viện chuẩn cung cấp module `std::net` cho phép chúng ta làm
điều này. Hãy tạo một dự án mới theo cách quen thuộc:

```console
$ cargo new hello
     Created binary (application) `hello` project
$ cd hello
```

Bây giờ, hãy nhập đoạn code trong Listing 21-1 vào file _src/main.rs_ để bắt
đầu. Đoạn code này sẽ lắng nghe tại địa chỉ cục bộ `127.0.0.1:7878` để đón các
TCP stream gửi đến. Khi nhận được một stream đến, chương trình sẽ in ra
`Connection established!`.

<Listing number="21-1" file-name="src/main.rs" caption="Lắng nghe các stream đến và in ra thông báo khi nhận được một stream">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-01/src/main.rs}}
```

</Listing>

Bằng cách sử dụng `TcpListener`, chúng ta có thể lắng nghe các kết nối TCP tại
địa chỉ `127.0.0.1:7878`. Trong địa chỉ này, phần đứng trước dấu hai chấm là
địa chỉ IP đại diện cho máy tính của bạn (địa chỉ này giống nhau trên mọi máy
tính chứ không phải của riêng máy tác giả), còn `7878` là cổng (port). Chúng ta
chọn cổng này vì hai lý do: thông thường HTTP không dùng cổng này nên server của
chúng ta khó xung đột với bất kỳ web server nào khác đang chạy trên máy bạn, và
7878 chính là chữ _rust_ khi bấm trên bàn phím điện thoại.

Trong ngữ cảnh này, hàm `bind` hoạt động tương tự hàm `new` ở chỗ nó sẽ trả về
một thực thể `TcpListener` mới. Hàm được đặt tên là `bind` vì trong mạng máy
tính, việc gắn vào một cổng để lắng nghe được gọi là “binding to a port” (*gắn
vào cổng*).

Hàm `bind` trả về một `Result<T, E>`, cho thấy thao tác bind có thể thất bại—ví
dụ nếu chúng ta chạy hai thực thể của chương trình cùng lúc khiến hai chương
trình cùng lắng nghe trên một cổng. Vì ta đang viết một server cơ bản chỉ nhằm
mục đích học tập nên sẽ không bận tâm xử lý những lỗi kiểu này; thay vào đó, ta
dùng `unwrap` để dừng chương trình nếu có lỗi xảy ra.

Method `incoming` trên `TcpListener` trả về một iterator cung cấp cho chúng ta
một chuỗi các stream (cụ thể hơn là các stream có kiểu `TcpStream`). Một
_stream_ đơn lẻ đại diện cho một kết nối đang mở giữa client và server. _Kết
nối_ (_connection_) là tên gọi cho toàn bộ quy trình request và response, trong
đó client kết nối tới server, server tạo response, rồi server đóng kết nối. Do
đó, chúng ta sẽ đọc từ `TcpStream` để xem client đã gửi gì và sau đó ghi
response vào stream để gửi dữ liệu lại cho client. Tổng thể, vòng lặp `for` này
sẽ xử lý lần lượt từng kết nối và tạo ra một chuỗi stream để chúng ta thao tác.

Hiện tại, cách chúng ta xử lý stream chỉ đơn giản là gọi `unwrap` để kết thúc
chương trình nếu stream có bất kỳ lỗi nào; nếu không có lỗi, chương trình sẽ in
ra một thông báo. Chúng ta sẽ bổ sung thêm chức năng cho trường hợp thành công
ở listing tiếp theo. Lý do chúng ta có thể nhận lỗi từ method `incoming` khi một
client kết nối tới server là vì thực chất ta không lặp qua các kết nối đã thiết
lập. Thay vào đó, ta đang lặp qua các _lượt thử kết nối_ (_connection attempts_).
Kết nối có thể không thành công vì nhiều lý do, phần lớn phụ thuộc vào hệ điều
hành. Chẳng hạn, nhiều hệ điều hành giới hạn số lượng kết nối mở đồng thời mà
chúng hỗ trợ; các lượt thử kết nối vượt quá giới hạn đó sẽ sinh ra lỗi cho đến
khi một số kết nối đang mở được đóng lại.

Hãy thử chạy đoạn code này! Chạy `cargo run` trong terminal rồi mở địa chỉ
_127.0.0.1:7878_ trên trình duyệt web. Trình duyệt sẽ hiển thị một thông báo lỗi
kiểu như “Connection reset” vì server hiện chưa gửi trả bất kỳ dữ liệu nào.
Nhưng khi nhìn vào terminal, bạn sẽ thấy một vài dòng thông báo được in ra khi
trình duyệt kết nối tới server!

```text
     Running `target/debug/hello`
Connection established!
Connection established!
Connection established!
```

Đôi khi bạn sẽ thấy nhiều thông báo được in ra cho chỉ một lần truy cập trên
trình duyệt; nguyên nhân có thể là trình duyệt đang gửi thêm request lấy trang
cùng với request lấy các tài nguyên khác, như biểu tượng _favicon.ico_ hiển thị
trên tab trình duyệt.

Cũng có thể trình duyệt đang thử kết nối tới server nhiều lần vì server không
trả về bất kỳ dữ liệu nào. Khi `stream` ra khỏi scope và bị drop ở cuối vòng
lặp, kết nối sẽ bị đóng như một phần của triển khai `drop`. Trình duyệt đôi khi
xử lý các kết nối bị đóng bằng cách thử lại, vì sự cố có thể chỉ là tạm thời.

Ngoài ra, đôi khi trình duyệt mở sẵn nhiều kết nối tới server mà chưa gửi ngay
request nào, để nếu sau đó nó *có* gửi request thì các request ấy có thể diễn ra
nhanh hơn. Khi điều này xảy ra, server của chúng ta sẽ nhìn thấy từng kết nối,
bất kể trên kết nối đó có gửi request nào hay không. Chẳng hạn, nhiều phiên bản
trình duyệt dựa trên Chrome làm điều này; bạn có thể tắt cơ chế tối ưu đó bằng
cách dùng chế độ duyệt web riêng tư hoặc dùng một trình duyệt khác.

Điều quan trọng là chúng ta đã nắm được handle tới một kết nối TCP thành công!

Hãy nhớ dừng chương trình bằng cách nhấn <kbd>ctrl</kbd>-<kbd>C</kbd> khi bạn
đã chạy xong một phiên bản code. Sau đó, khởi động lại chương trình bằng lệnh
`cargo run` mỗi khi bạn thực hiện xong một loạt thay đổi trong code để đảm bảo
mình đang chạy phần code mới nhất.

<a id="reading-the-request"></a>

### Đọc Request

Hãy triển khai chức năng đọc request từ trình duyệt! Để tách biệt hai mối quan
tâm là thiết lập kết nối và thực hiện thao tác với kết nối đó, chúng ta sẽ tạo
một hàm mới để xử lý kết nối. Trong hàm `handle_connection` mới này, ta sẽ đọc
dữ liệu từ TCP stream rồi in ra để xem trình duyệt đang gửi dữ liệu gì. Hãy sửa
code lại như Listing 21-2.

<Listing number="21-2" file-name="src/main.rs" caption="Đọc dữ liệu từ `TcpStream` và in ra màn hình">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-02/src/main.rs}}
```

</Listing>

Chúng ta đưa `std::io::BufReader` và `std::io::prelude` vào scope để dùng được
các trait và kiểu dữ liệu cho phép đọc từ stream và ghi vào stream. Trong vòng
lặp `for` ở hàm `main`, thay vì in thông báo đã tạo kết nối, giờ đây ta gọi hàm
`handle_connection` mới và truyền `stream` vào đó.

Trong hàm `handle_connection`, chúng ta tạo một thực thể `BufReader` mới bọc
lấy một reference tới `stream`. `BufReader` bổ sung bộ đệm (buffering) bằng
cách tự động quản lý các lời gọi tới các method của trait `std::io::Read` giúp
chúng ta.

Chúng ta tạo một biến tên là `http_request` để thu thập các dòng của request mà
trình duyệt gửi đến server. Ta chỉ định muốn thu thập các dòng này vào một
vector bằng cách thêm chú thích kiểu `Vec<_>`.

`BufReader` triển khai trait `std::io::BufRead`, trait này cung cấp method
`lines`. Method `lines` trả về một iterator gồm các `Result<String,
std::io::Error>` bằng cách tách luồng dữ liệu mỗi khi gặp byte xuống dòng. Để
lấy từng `String`, chúng ta `map` và `unwrap` từng `Result`. `Result` có thể
là lỗi nếu dữ liệu không phải UTF-8 hợp lệ hoặc nếu có sự cố khi đọc từ stream.
Một lần nữa, chương trình chạy trong thực tế nên xử lý các lỗi này khéo léo hơn,
nhưng ở đây ta chọn dừng chương trình khi gặp lỗi để mọi thứ thật đơn giản.

Trình duyệt báo hiệu kết thúc một HTTP request bằng cách gửi hai ký tự xuống
dòng liên tiếp, nên để lấy trọn vẹn một request từ stream, chúng ta lấy từng
dòng cho tới khi gặp một dòng là chuỗi rỗng. Sau khi đã thu thập các dòng vào
vector, ta in chúng ra bằng định dạng debug đẹp mắt (`{:#?}`) để xem các chỉ dẫn
mà trình duyệt web gửi tới server của mình.

Hãy chạy thử đoạn code này! Khởi động chương trình và gửi lại một request từ
trình duyệt web. Lưu ý rằng ta vẫn sẽ nhận được trang lỗi trên trình duyệt,
nhưng kết quả in ra trong terminal của chương trình lúc này sẽ trông tương tự
như sau:

<!-- manual-regeneration
cd listings/ch21-web-server/listing-21-02
cargo run
make a request to 127.0.0.1:7878
Can't automate because the output depends on making requests
-->

```console
$ cargo run
   Compiling hello v0.1.0 (file:///projects/hello)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running `target/debug/hello`
Request: [
    "GET / HTTP/1.1",
    "Host: 127.0.0.1:7878",
    "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:99.0) Gecko/20100101 Firefox/99.0",
    "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language: en-US,en;q=0.5",
    "Accept-Encoding: gzip, deflate, br",
    "DNT: 1",
    "Connection: keep-alive",
    "Upgrade-Insecure-Requests: 1",
    "Sec-Fetch-Dest: document",
    "Sec-Fetch-Mode: navigate",
    "Sec-Fetch-Site: none",
    "Sec-Fetch-User: ?1",
    "Cache-Control: max-age=0",
]
```

Tuỳ vào trình duyệt bạn dùng, kết quả đầu ra có thể hơi khác một chút. Giờ đây,
khi đã in được dữ liệu request, chúng ta có thể nhìn đường dẫn sau chữ `GET` ở
dòng đầu tiên của request để biết vì sao một thao tác trên trình duyệt lại tạo
ra nhiều kết nối. Nếu các kết nối lặp lại đều đang yêu cầu _/_, ta biết rằng
trình duyệt đang cố tải _/_ nhiều lần do không nhận được phản hồi từ chương
trình của chúng ta.

Hãy cùng phân tích dữ liệu request này để hiểu trình duyệt đang yêu cầu gì từ
chương trình của chúng ta.

<!-- Old headings. Do not remove or links may break. -->

<a id="a-closer-look-at-an-http-request"></a>
<a id="looking-closer-at-an-http-request"></a>
<a id="looking-more-closely-at-an-http-request"></a>

### Quan sát kỹ hơn một HTTP Request

HTTP là một giao thức dựa trên văn bản (text-based), và một request có định
dạng như sau:

```text
Method Request-URI HTTP-Version CRLF
headers CRLF
message-body
```

Dòng đầu tiên là _dòng request_ (_request line_) chứa thông tin về thứ mà
client đang yêu cầu. Phần đầu tiên của dòng request chỉ ra method đang được sử
dụng, chẳng hạn như `GET` hoặc `POST`, mô tả cách client thực hiện request này.
Client của chúng ta đã dùng request `GET`, nghĩa là nó đang yêu cầu lấy thông
tin.

Phần tiếp theo của dòng request là _/_, chỉ ra _uniform resource identifier_
_(URI)_ mà client đang yêu cầu: URI gần giống, nhưng không hoàn toàn giống hệt
với _uniform resource locator_ _(URL)_. Sự khác biệt giữa URI và URL không quan
trọng đối với mục đích của chúng ta trong chương này, nhưng đặc tả HTTP dùng
thuật ngữ _URI_, nên ở đây ta có thể tạm ngầm thay _URL_ cho _URI_.

Phần cuối cùng là phiên bản HTTP mà client sử dụng, và sau đó dòng request kết
thúc bằng một chuỗi CRLF. (_CRLF_ là viết tắt của _carriage return_ và _line
feed_, những thuật ngữ bắt nguồn từ thời máy đánh chữ!) Chuỗi CRLF cũng có thể
được viết là `\r\n`, trong đó `\r` là carriage return và `\n` là line feed.
_Chuỗi CRLF_ phân tách dòng request với phần dữ liệu còn lại của request. Lưu ý
rằng khi CRLF được in ra, chúng ta thấy nó bắt đầu một dòng mới chứ không hiển
thị thành `\r\n`.

Nhìn vào dữ liệu dòng request nhận được khi chạy chương trình vừa rồi, ta thấy
`GET` là method, _/_ là request URI, và `HTTP/1.1` là phiên bản.

Sau dòng request, các dòng còn lại bắt đầu từ `Host:` trở đi là các header. Các
request `GET` không có phần thân (body).

Hãy thử gửi request từ một trình duyệt khác hoặc truy cập một địa chỉ khác,
chẳng hạn như _127.0.0.1:7878/test_, để xem dữ liệu request thay đổi ra sao.

Giờ chúng ta đã biết trình duyệt đang yêu cầu gì, hãy gửi trả dữ liệu cho nó!

<a id="writing-a-response"></a>

### Ghi Response

Chúng ta sẽ triển khai việc gửi dữ liệu để phản hồi lại request của client. Một
response có định dạng như sau:

```text
HTTP-Version Status-Code Reason-Phrase CRLF
headers CRLF
message-body
```

Dòng đầu tiên là _dòng trạng thái_ (_status line_) chứa phiên bản HTTP được dùng
trong response, một mã trạng thái dạng số tóm tắt kết quả của request, và một
cụm từ lý do (reason phrase) mô tả bằng chữ cho mã trạng thái đó. Sau chuỗi
CRLF là các header (nếu có), một chuỗi CRLF nữa, rồi đến phần thân của
response.

Dưới đây là ví dụ về một response dùng HTTP phiên bản 1.1, có mã trạng thái
200, cụm từ lý do OK, không có header và không có phần thân:

```text
HTTP/1.1 200 OK\r\n\r\n
```

Mã trạng thái 200 là phản hồi thành công tiêu chuẩn. Đoạn văn bản trên là một
HTTP response thành công cực kỳ gọn nhẹ. Hãy ghi nội dung này vào stream để làm
response cho một request thành công! Trong hàm `handle_connection`, hãy xoá câu
lệnh `println!` dùng để in dữ liệu request và thay bằng đoạn code trong Listing
21-3.

<Listing number="21-3" file-name="src/main.rs" caption="Ghi một HTTP response thành công tối giản vào stream">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-03/src/main.rs:here}}
```

</Listing>

Dòng mới đầu tiên định nghĩa biến `response` chứa dữ liệu của thông báo thành
công. Tiếp theo, ta gọi `as_bytes` trên `response` để chuyển dữ liệu chuỗi sang
dạng byte. Method `write_all` trên `stream` nhận một `&[u8]` và gửi trực tiếp
các byte đó xuống kết nối. Vì thao tác `write_all` có thể thất bại, ta lại
dùng `unwrap` trên mọi kết quả lỗi như trước. Một lần nữa, trong một ứng dụng
thực tế, bạn sẽ cần bổ sung phần xử lý lỗi (error handling) tại đây.

Với những thay đổi này, hãy chạy code và gửi một request. Vì chúng ta không còn
in dữ liệu gì ra terminal nữa nên sẽ không thấy dòng output nào ngoài thông báo
của Cargo. Khi bạn mở _127.0.0.1:7878_ trên trình duyệt web, bạn sẽ nhận được
một trang trắng thay vì trang báo lỗi. Bạn vừa tự tay viết code nhận một HTTP
request và gửi lại một response đấy!

<a id="returning-real-html"></a>

### Trả về HTML thực sự

Hãy triển khai chức năng trả về nội dung phong phú hơn một trang trắng. Tạo file
mới tên _hello.html_ ở thư mục gốc của dự án, chứ không phải trong thư mục
_src_. Bạn có thể viết bất kỳ nội dung HTML nào mình muốn; Listing 21-4 là một
gợi ý.

<Listing number="21-4" file-name="hello.html" caption="Một file HTML mẫu để trả về trong response">

```html
{{#include ../listings/ch21-web-server/listing-21-05/hello.html}}
```

</Listing>

Đây là một tài liệu HTML5 tối giản gồm một tiêu đề và một đoạn chữ. Để server
trả về nội dung này khi nhận được request, chúng ta sẽ sửa `handle_connection`
như trong Listing 21-5 để đọc file HTML, gắn nó vào làm phần thân của
response rồi gửi đi.

<Listing number="21-5" file-name="src/main.rs" caption="Gửi nội dung của *hello.html* làm phần thân của response">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-05/src/main.rs:here}}
```

</Listing>

Chúng ta đã thêm `fs` vào câu lệnh `use` để đưa module hệ thống tập tin
(filesystem) của thư viện chuẩn vào scope. Đoạn code đọc nội dung một file thành
chuỗi hẳn trông rất quen thuộc; chúng ta đã dùng nó khi đọc nội dung file cho
dự án I/O ở Listing 12-4.

Tiếp theo, ta dùng `format!` để đưa nội dung file vào làm phần thân của response
thành công. Để đảm bảo có một HTTP response hợp lệ, ta thêm header
`Content-Length`, đặt giá trị bằng kích thước của phần thân response—trong
trường hợp này là kích thước của `hello.html`.

Hãy chạy đoạn code này bằng `cargo run` và mở _127.0.0.1:7878_ trên trình duyệt;
bạn sẽ thấy trang HTML của mình được hiển thị!

Hiện tại, chúng ta đang bỏ qua dữ liệu request trong `http_request` và lúc nào
cũng gửi trả nội dung của file HTML một cách vô điều kiện. Điều đó có nghĩa là
nếu bạn thử truy cập _127.0.0.1:7878/something-else_ trên trình duyệt, bạn vẫn
sẽ nhận lại đúng HTTP response HTML này. Lúc này server của chúng ta còn rất
hạn chế và chưa hoạt động giống đa số các web server khác. Chúng ta muốn tuỳ
biến response dựa trên từng request và chỉ gửi trả file HTML khi nhận được một
request hợp lệ tới _/_.

<a id="validating-the-request-and-selectively-responding"></a>

### Kiểm tra Request và phản hồi có chọn lọc

Hiện tại, web server của chúng ta sẽ trả về nội dung HTML trong file bất kể
client đã yêu cầu gì. Hãy bổ sung chức năng kiểm tra xem trình duyệt có đang yêu
cầu _/_ hay không trước khi trả về file HTML, và trả về lỗi nếu trình duyệt yêu
cầu bất kỳ đường dẫn nào khác. Để làm vậy, ta cần sửa `handle_connection` như
trong Listing 21-6. Đoạn code mới này kiểm tra nội dung request nhận được với
định dạng của một request tới _/_ mà ta đã biết, đồng thời thêm các khối `if`
và `else` để xử lý các request khác nhau theo những cách khác nhau.

<Listing number="21-6" file-name="src/main.rs" caption="Xử lý các request tới */* khác với các request khác">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-06/src/main.rs:here}}
```

</Listing>

Vì ta chỉ quan tâm tới dòng đầu tiên của HTTP request, nên thay vì đọc toàn bộ
request vào một vector, ta gọi `next` để lấy phần tử đầu tiên từ iterator. Lời
gọi `unwrap` thứ nhất xử lý `Option` và dừng chương trình nếu iterator không có
phần tử nào. Lời gọi `unwrap` thứ hai xử lý `Result` và có tác dụng tương tự
như `unwrap` bên trong `map` đã thêm ở Listing 21-2.

Tiếp theo, chúng ta kiểm tra xem `request_line` có khớp với dòng request của
một GET request tới đường dẫn _/_ hay không. Nếu đúng, khối `if` sẽ trả về nội
dung file HTML của chúng ta.

Nếu `request_line` _không_ khớp với GET request tới đường dẫn _/_, nghĩa là ta
đã nhận được một request khác. Chúng ta sẽ thêm code vào khối `else` ngay sau
đây để phản hồi mọi request khác.

Hãy chạy thử đoạn code này ngay và truy cập _127.0.0.1:7878_; bạn sẽ nhận được
trang HTML trong _hello.html_. Nếu bạn gửi bất kỳ request nào khác, chẳng hạn
_127.0.0.1:7878/something-else_, bạn sẽ gặp lỗi kết nối giống như khi chạy code
ở Listing 21-1 và Listing 21-2.

Giờ hãy thêm đoạn code ở Listing 21-7 vào khối `else` để trả về response với
mã trạng thái 404, báo hiệu rằng không tìm thấy nội dung cho request đó. Ta
cũng sẽ trả về một đoạn HTML để trình duyệt hiển thị trang thông báo lỗi cho
người dùng cuối.

<Listing number="21-7" file-name="src/main.rs" caption="Phản hồi với mã trạng thái 404 và một trang lỗi nếu client yêu cầu bất kỳ đường dẫn nào khác */*">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-07/src/main.rs:here}}
```

</Listing>

Ở đây, response của chúng ta có dòng trạng thái với mã trạng thái 404 và cụm từ
lý do `NOT FOUND`. Phần thân của response sẽ là đoạn HTML trong file _404.html_.
Bạn cần tạo file _404.html_ nằm cùng cấp với _hello.html_ cho trang lỗi này;
một lần nữa, bạn cứ thoải mái viết bất kỳ nội dung HTML nào mình thích, hoặc
dùng mẫu HTML trong Listing 21-8.

<Listing number="21-8" file-name="404.html" caption="Nội dung mẫu cho trang được gửi kèm mọi response 404">

```html
{{#include ../listings/ch21-web-server/listing-21-07/404.html}}
```

</Listing>

Sau khi thực hiện các thay đổi này, hãy chạy lại server. Truy cập
_127.0.0.1:7878_ sẽ trả về nội dung của _hello.html_, còn bất kỳ request nào
khác, chẳng hạn như _127.0.0.1:7878/foo_, sẽ trả về trang HTML báo lỗi từ
_404.html_.

<!-- Old headings. Do not remove or links may break. -->

<a id="a-touch-of-refactoring"></a>
<a id="refactoring"></a>

### Refactoring

Hiện tại, hai khối `if` và `else` có nhiều phần lặp lại: cả hai đều đọc file và
ghi nội dung file vào stream. Điểm khác biệt duy nhất nằm ở dòng trạng thái và
tên file. Hãy làm cho code gọn gàng hơn bằng cách tách những điểm khác biệt đó
ra thành các dòng `if` và `else` ngắn gọn chỉ gán giá trị cho dòng trạng thái
và tên file vào các biến; sau đó ta có thể dùng các biến đó một cách vô điều
kiện trong phần code đọc file và ghi response. Listing 21-9 cho thấy kết quả
sau khi thay thế hai khối `if` và `else` dài dòng trước đó.

<Listing number="21-9" file-name="src/main.rs" caption="Refactor các khối `if` và `else` để chỉ giữ lại phần code khác nhau giữa hai trường hợp">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-09/src/main.rs:here}}
```

</Listing>

Giờ đây, các khối `if` và `else` chỉ trả về giá trị tương ứng cho dòng trạng
thái và tên file trong một tuple; sau đó ta dùng kỹ thuật phân rã
(destructuring) để gán hai giá trị này vào `status_line` và `filename` thông qua
một pattern trong câu lệnh `let`, như đã bàn ở Chương 19.

Phần code từng bị lặp trước đây giờ nằm bên ngoài các khối `if` và `else` và
sử dụng hai biến `status_line` và `filename`. Điều này giúp ta dễ nhận ra sự
khác biệt giữa hai trường hợp hơn, đồng thời nghĩa là ta chỉ cần sửa tại một
nơi duy nhất nếu muốn thay đổi cách đọc file và ghi response. Hành vi của đoạn
code trong Listing 21-9 hoàn toàn giống với Listing 21-7.

Tuyệt vời! Chúng ta vừa có một web server đơn giản chỉ trong khoảng 40 dòng code
Rust, biết phản hồi một request bằng một trang nội dung và phản hồi tất cả các
request khác bằng mã 404.

Hiện tại, server của chúng ta chạy trên một thread duy nhất, nghĩa là tại một
thời điểm nó chỉ phục vụ được một request. Hãy xem điều đó có thể trở thành vấn
đề ra sao bằng cách mô phỏng một số request chậm. Sau đó, chúng ta sẽ khắc phục
để server có thể xử lý nhiều request cùng lúc.
