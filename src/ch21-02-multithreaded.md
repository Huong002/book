<!-- Old headings. Do not remove or links may break. -->

<a id="turning-our-single-threaded-server-into-a-multithreaded-server"></a>
<a id="from-single-threaded-to-multithreaded-server"></a>
<a id="from-a-single-threaded-to-a-multithreaded-server"></a>

## Từ Server đơn luồng sang Server đa luồng

Hiện tại, server sẽ xử lý lần lượt từng request một, nghĩa là nó sẽ không xử lý
kết nối thứ hai cho đến khi kết nối thứ nhất hoàn tất. Nếu server nhận ngày
càng nhiều request, cách thực thi tuần tự này sẽ ngày càng kém hiệu quả. Nếu
server nhận một request tốn nhiều thời gian xử lý, các request đến sau sẽ phải
chờ cho tới khi request lâu đó hoàn tất, ngay cả khi những request mới có thể
được xử lý rất nhanh. Chúng ta cần khắc phục điều này, nhưng trước hết hãy quan
sát vấn đề này trong thực tế.

<!-- Old headings. Do not remove or links may break. -->

<a id="simulating-a-slow-request-in-the-current-server-implementation"></a>
<a id="simulating-a-slow-request"></a>

### Mô phỏng một Request chậm

Hãy xem một request xử lý chậm có thể ảnh hưởng như thế nào đến các request
khác gửi tới triển khai server hiện tại của chúng ta. Listing 21-10 triển khai
việc xử lý một request tới _/sleep_ bằng một phản hồi chậm giả lập khiến server
tạm dừng (sleep) năm giây trước khi phản hồi.

<Listing number="21-10" file-name="src/main.rs" caption="Mô phỏng một request chậm bằng cách sleep trong năm giây">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-10/src/main.rs:here}}
```

</Listing>

Chúng ta đã chuyển từ `if` sang `match` vì giờ có ba trường hợp. Ta cần so khớp
tường minh trên một slice của `request_line` để thực hiện pattern matching với
các giá trị string literal; `match` không tự động thực hiện referencing và
dereferencing như phép so sánh bằng.

Nhánh đầu tiên giống với khối `if` ở Listing 21-9. Nhánh thứ hai khớp với
request tới _/sleep_. Khi nhận được request đó, server sẽ sleep năm giây trước
khi trả về trang HTML thành công. Nhánh thứ ba giống với khối `else` ở Listing
21-9.

Bạn có thể thấy server của chúng ta còn sơ khai ra sao: các thư viện thực tế sẽ
xử lý việc nhận diện nhiều loại request theo cách gọn gàng hơn nhiều!

Hãy khởi chạy server bằng `cargo run`. Sau đó, mở hai cửa sổ trình duyệt: một
cửa sổ truy cập _http://127.0.0.1:7878_ và cửa sổ kia truy cập
_http://127.0.0.1:7878/sleep_. Nếu bạn truy cập URI _/_ vài lần như trước, bạn
sẽ thấy nó phản hồi ngay lập tức. Nhưng nếu bạn truy cập _/sleep_ rồi tải _/_,
bạn sẽ thấy _/_ phải chờ cho tới khi `sleep` ngủ đủ năm giây xong xuôi mới tải
được.

Có nhiều kỹ thuật chúng ta có thể dùng để tránh việc các request bị dồn ứ phía
sau một request chậm, bao gồm việc dùng `async` như ở Chương 17; kỹ thuật mà
chúng ta sẽ triển khai ở đây là một thread pool.

<a id="improving-throughput-with-a-thread-pool"></a>

### Cải thiện thông lượng với Thread Pool

Một _thread pool_ là một nhóm các thread đã được tạo sẵn, luôn ở trạng thái
sẵn sàng chờ xử lý tác vụ. Khi chương trình nhận một tác vụ mới, nó giao tác vụ
đó cho một trong các thread trong pool, và thread đó sẽ xử lý tác vụ. Các
thread còn lại trong pool vẫn sẵn sàng xử lý bất kỳ tác vụ nào khác đến trong
lúc thread đầu tiên đang bận. Khi thread đầu tiên xử lý xong tác vụ của mình,
nó quay trở lại nhóm thread nhàn rỗi, sẵn sàng nhận tác vụ mới. Thread pool cho
phép bạn xử lý các kết nối một cách đồng thời, nhờ đó tăng thông lượng
(throughput) của server.

Chúng ta sẽ giới hạn số lượng thread trong pool ở một con số nhỏ để bảo vệ
server khỏi các cuộc tấn công từ chối dịch vụ (DoS); nếu chương trình tạo một
thread mới cho mỗi request gửi tới, ai đó gửi 10 triệu request tới server có
thể gây tê liệt hệ thống bằng cách ngốn sạch tài nguyên của server và làm việc
xử lý request đình trệ hoàn toàn.

Do đó, thay vì tạo số lượng thread không giới hạn, chúng ta sẽ giữ một số lượng
thread cố định chờ sẵn trong pool. Các request gửi đến được đưa vào pool để xử
lý. Pool sẽ duy trì một hàng đợi các request đến. Mỗi thread trong pool sẽ lấy
một request ra khỏi hàng đợi này, xử lý request đó, rồi lại hỏi hàng đợi để lấy
request tiếp theo. Với thiết kế này, chúng ta có thể xử lý đồng thời tối đa
_`N`_ request, trong đó _`N`_ là số lượng thread. Nếu mọi thread đều đang bận
phản hồi các request chạy lâu, các request tiếp theo vẫn có thể bị xếp hàng
chờ, nhưng chúng ta đã tăng số lượng request chạy lâu có thể xử lý song song
trước khi chạm tới ngưỡng đó.

Kỹ thuật này chỉ là một trong nhiều cách để cải thiện thông lượng của web
server. Những lựa chọn khác mà bạn có thể tìm hiểu thêm là mô hình fork/join, mô
hình async I/O đơn luồng và mô hình async I/O đa luồng. Nếu hứng thú với chủ
đề này, bạn có thể đọc thêm về các giải pháp khác và thử tự triển khai chúng;
với một ngôn ngữ tầng thấp như Rust, tất cả các lựa chọn này đều khả thi.

Trước khi bắt đầu triển khai thread pool, hãy bàn xem cách sử dụng pool trông
sẽ như thế nào. Khi thiết kế code, việc viết giao diện phía client trước có thể
giúp định hướng thiết kế của bạn. Hãy viết API của đoạn code theo đúng cấu trúc
mà bạn muốn gọi; sau đó mới triển khai phần chức năng bên trong cấu trúc đó,
thay vì viết phần chức năng trước rồi mới thiết kế public API.

Tương tự cách chúng ta dùng test-driven development trong dự án ở Chương 12, ở
đây chúng ta sẽ dùng compiler-driven development (*phát triển theo định hướng
compiler*). Ta sẽ viết đoạn code gọi các hàm mình mong muốn, rồi xem các thông
báo lỗi từ compiler để quyết định cần thay đổi gì tiếp theo nhằm làm code biên
dịch được. Tuy nhiên, trước khi làm điều đó, hãy xem qua kỹ thuật mà chúng ta
sẽ không dùng như một điểm khởi đầu.

<!-- Old headings. Do not remove or links may break. -->

<a id="code-structure-if-we-could-spawn-a-thread-for-each-request"></a>
<a id="spawning-a-thread-for-each-request"></a>

#### Tạo một Thread cho mỗi Request

Trước hết, hãy thử xem code của chúng ta sẽ trông ra sao nếu ta tạo một thread
mới cho mỗi kết nối. Như đã đề cập, đây không phải kế hoạch cuối cùng của chúng
ta vì vấn đề có thể sinh ra số lượng thread không giới hạn, nhưng nó là điểm
khởi đầu để có một server đa luồng chạy được trước. Sau đó, ta sẽ bổ sung
thread pool như một bước cải tiến, và việc đối chiếu hai giải pháp sẽ trở nên
dễ dàng hơn.

Listing 21-11 trình bày các thay đổi đối với `main` để tạo một thread mới xử lý
mỗi stream bên trong vòng lặp `for`.

<Listing number="21-11" file-name="src/main.rs" caption="Tạo một thread mới cho mỗi stream">

```rust,no_run
{{#rustdoc_include ../listings/ch21-web-server/listing-21-11/src/main.rs:here}}
```

</Listing>

Như bạn đã học ở Chương 16, `thread::spawn` sẽ tạo một thread mới rồi chạy
đoạn code trong closure ở thread mới đó. Nếu chạy đoạn code này và mở _/sleep_
trên trình duyệt, rồi mở _/_ ở hai tab trình duyệt khác, bạn sẽ thực sự thấy các
request tới _/_ không phải đợi _/sleep_ chạy xong. Tuy nhiên, như đã nói, cách
này rốt cuộc sẽ làm quá tải hệ thống vì bạn đang tạo thread mới không có giới
hạn.

Có lẽ bạn cũng nhớ từ Chương 17 rằng đây chính là tình huống mà `async` và
`await` phát huy thế mạnh rõ rệt! Hãy ghi nhớ điều đó trong lúc chúng ta xây
dựng thread pool và suy nghĩ xem mọi thứ sẽ khác hoặc giống nhau thế nào nếu
dùng `async`.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-a-similar-interface-for-a-finite-number-of-threads"></a>
<a id="creating-a-finite-number-of-threads"></a>

#### Tạo một số lượng hữu hạn Thread

Chúng ta muốn thread pool của mình hoạt động theo cách tương tự và quen thuộc,
để việc chuyển từ tạo thread trực tiếp sang dùng thread pool không đòi hỏi sửa
đổi nhiều phần code gọi API. Listing 21-12 minh hoạ giao diện giả định cho
struct `ThreadPool` mà chúng ta muốn dùng thay cho `thread::spawn`.

<Listing number="21-12" file-name="src/main.rs" caption="Giao diện `ThreadPool` lý tưởng của chúng ta">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch21-web-server/listing-21-12/src/main.rs:here}}
```

</Listing>

Chúng ta dùng `ThreadPool::new` để tạo một thread pool mới với số lượng thread
cấu hình được, trong trường hợp này là bốn. Sau đó, trong vòng lặp `for`,
`pool.execute` có giao diện tương tự `thread::spawn` ở chỗ nó nhận vào một
closure mà pool cần chạy cho mỗi stream. Chúng ta cần triển khai `pool.execute`
sao cho nó nhận closure và giao cho một thread trong pool chạy. Đoạn code này
chưa biên dịch được ngay, nhưng ta cứ thử chạy để compiler chỉ đường cho ta
cách hoàn thiện nó.

<!-- Old headings. Do not remove or links may break. -->

<a id="building-the-threadpool-struct-using-compiler-driven-development"></a>
<a id="building-threadpool-using-compiler-driven-development"></a>

#### Xây dựng `ThreadPool` theo hướng Compiler-Driven Development

Hãy áp dụng các thay đổi ở Listing 21-12 vào _src/main.rs_, rồi dùng các lỗi
compiler từ `cargo check` để dẫn dắt quá trình phát triển. Đây là lỗi đầu tiên
chúng ta nhận được:

```console
{{#include ../listings/ch21-web-server/listing-21-12/output.txt}}
```

Tuyệt! Lỗi này cho biết chúng ta cần một kiểu hoặc module `ThreadPool`, nên bây
giờ ta sẽ tạo nó. Triển khai `ThreadPool` của chúng ta sẽ độc lập với loại
công việc mà web server đang làm. Vì vậy, hãy chuyển crate `hello` từ một
binary crate sang kèm theo một library crate để chứa phần triển khai
`ThreadPool`. Sau khi chuyển sang library crate, chúng ta cũng có thể dùng thư
viện thread pool tách biệt này cho bất kỳ công việc nào muốn tận dụng thread
pool, chứ không riêng gì việc phục vụ web request.

Hãy tạo file _src/lib.rs_ chứa đoạn code sau—định nghĩa đơn giản nhất có thể
của struct `ThreadPool` vào lúc này:

<Listing file-name="src/lib.rs">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/no-listing-01-define-threadpool-struct/src/lib.rs}}
```

</Listing>


Sau đó, chỉnh sửa file _main.rs_ để đưa `ThreadPool` từ library crate vào scope
bằng cách thêm dòng code sau lên đầu file _src/main.rs_:

<Listing file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch21-web-server/no-listing-01-define-threadpool-struct/src/main.rs:here}}
```

</Listing>

Đoạn code này vẫn chưa chạy được, nhưng hãy kiểm tra lại để xem lỗi tiếp theo
chúng ta cần xử lý là gì:

```console
{{#include ../listings/ch21-web-server/no-listing-01-define-threadpool-struct/output.txt}}
```

Lỗi này cho thấy bước tiếp theo ta cần tạo một hàm liên kết (associated
function) tên là `new` cho `ThreadPool`. Ta cũng biết rằng `new` cần có một
tham số có thể nhận giá trị `4` làm đối số và phải trả về một thực thể
`ThreadPool`. Hãy triển khai hàm `new` đơn giản nhất đáp ứng các yêu cầu đó:

<Listing file-name="src/lib.rs">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/no-listing-02-impl-threadpool-new/src/lib.rs}}
```

</Listing>

Chúng ta chọn `usize` làm kiểu cho tham số `size` vì biết rằng một số lượng
thread âm là hoàn toàn vô nghĩa. Ta cũng biết mình sẽ dùng con số `4` này làm số
phần tử trong một tập hợp các thread—đây chính là mục đích sử dụng của kiểu
`usize`, như đã thảo luận ở mục [“Kiểu số nguyên”][integer-types]<!--
ignore --> trong Chương 3.

Hãy kiểm tra lại code:

```console
{{#include ../listings/ch21-web-server/no-listing-02-impl-threadpool-new/output.txt}}
```

Lúc này lỗi xảy ra vì chúng ta chưa có method `execute` trên `ThreadPool`. Hãy
nhớ lại từ mục [“Tạo một số lượng hữu hạn
Thread”](#creating-a-finite-number-of-threads)<!-- ignore --> rằng chúng ta đã
quyết định thread pool cần có giao diện tương tự `thread::spawn`. Ngoài ra, ta
sẽ triển khai hàm `execute` sao cho nó nhận vào closure được truyền tới và giao
closure đó cho một thread đang nhàn rỗi trong pool chạy.

Chúng ta sẽ định nghĩa method `execute` trên `ThreadPool` nhận vào một closure
làm tham số. Nhớ lại từ mục [“Di chuyển các giá trị đã capture ra khỏi
Closure”][moving-out-of-closures]<!-- ignore --> ở Chương 13 rằng chúng ta có
thể nhận closure làm tham số thông qua ba trait khác nhau: `Fn`, `FnMut`, và
`FnOnce`. Ta cần quyết định dùng loại closure nào ở đây. Vì biết cuối cùng mình
sẽ làm điều tương tự với triển khai `thread::spawn` của thư viện chuẩn, ta có
thể xem chữ ký của `thread::spawn` đặt những ràng buộc (bound) nào lên tham số
của nó. Tài liệu chuẩn cho chúng ta thấy như sau:

```rust,ignore
pub fn spawn<F, T>(f: F) -> JoinHandle<T>
    where
        F: FnOnce() -> T,
        F: Send + 'static,
        T: Send + 'static,
```

Tham số kiểu `F` là thứ chúng ta quan tâm ở đây; tham số kiểu `T` liên quan đến
giá trị trả về, và ta không cần dùng đến nó. Có thể thấy `spawn` sử dụng
`FnOnce` làm trait bound trên `F`. Đây cũng chính là thứ chúng ta muốn, vì sau
cùng ta sẽ truyền đối số nhận được trong `execute` sang cho `spawn`. Chúng ta
càng chắc chắn `FnOnce` là trait phù hợp vì thread xử lý một request sẽ chỉ
thực thi closure của request đó đúng một lần, khớp với chữ `Once` trong `FnOnce`.

Tham số kiểu `F` cũng có trait bound `Send` và lifetime bound `'static`, đều rất
hữu ích trong tình huống của chúng ta: ta cần `Send` để truyền closure từ
thread này sang thread khác và `'static` vì không biết thread sẽ mất bao lâu để
thực thi. Hãy tạo một method `execute` trên `ThreadPool` nhận vào một tham số
generic kiểu `F` với các bound này:

<Listing file-name="src/lib.rs">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/no-listing-03-define-execute/src/lib.rs:here}}
```

</Listing>

Chúng ta vẫn dùng `()` sau `FnOnce` vì `FnOnce` này đại diện cho một closure
không nhận tham số nào và trả về unit type `()`. Tương tự như khi định nghĩa
hàm, kiểu trả về có thể lược bỏ khỏi chữ ký, nhưng ngay cả khi không có tham số
thì ta vẫn cần cặp dấu ngoặc đơn.

Một lần nữa, đây là triển khai đơn giản nhất của method `execute`: nó chưa làm
gì cả, vì ta mới chỉ cố gắng giúp code biên dịch được. Hãy kiểm tra lại:

```console
{{#include ../listings/ch21-web-server/no-listing-03-define-execute/output.txt}}
```

Code đã biên dịch thành công! Nhưng lưu ý rằng nếu bạn thử chạy `cargo run` và
gửi request trên trình duyệt, bạn vẫn sẽ gặp lỗi trên trình duyệt như ở đầu
chương. Thư viện của chúng ta hiện vẫn chưa thực sự gọi closure được truyền vào
`execute`!

> Note: Có một câu nói bạn có thể từng nghe về những ngôn ngữ có compiler chặt
> chẽ như Haskell và Rust: “Code biên dịch được là chạy đúng.” Nhưng câu nói này
> không phải lúc nào cũng đúng. Dự án của chúng ta biên dịch được, nhưng hoàn
> toàn không làm gì cả! Nếu đang xây dựng một dự án hoàn chỉnh ngoài thực tế,
> đây sẽ là thời điểm thích hợp để bắt đầu viết unit test nhằm kiểm tra xem code
> vừa biên dịch được _lại vừa_ có đúng hành vi ta mong muốn hay không.

Hãy thử suy ngẫm: Ở đây có gì sẽ khác nếu chúng ta định thực thi một `future`
thay vì một closure?

<a id="validating-the-number-of-threads-in-new"></a>

#### Kiểm tra tính hợp lệ của số lượng Thread trong `new`

Hiện tại chúng ta chưa làm gì với các tham số của `new` và `execute`. Hãy triển
khai phần thân của các hàm này với hành vi mong muốn. Trước hết, hãy xem xét
`new`. Lúc trước ta chọn kiểu số nguyên không dấu cho tham số `size` vì một
pool có số lượng thread âm là vô nghĩa. Tuy nhiên, một pool có 0 thread cũng vô
nghĩa chẳng kém, dù số 0 hoàn toàn là một giá trị `usize` hợp lệ. Chúng ta sẽ
thêm đoạn kiểm tra `size` lớn hơn 0 trước khi trả về thực thể `ThreadPool`, và
cho chương trình panic nếu nhận được số 0 bằng cách dùng macro `assert!`, như
trong Listing 21-13.

<Listing number="21-13" file-name="src/lib.rs" caption="Triển khai `ThreadPool::new` để panic nếu `size` bằng 0">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-13/src/lib.rs:here}}
```

</Listing>

Chúng ta cũng đã bổ sung tài liệu cho `ThreadPool` bằng doc comment. Lưu ý
rằng ta đã tuân theo quy chuẩn viết tài liệu tốt bằng cách thêm một mục chỉ rõ
những tình huống mà hàm có thể panic, như đã thảo luận ở Chương 14. Hãy thử chạy
`cargo doc --open` rồi bấm vào struct `ThreadPool` để xem tài liệu sinh ra cho
`new` trông như thế nào!

Thay vì thêm macro `assert!` như vừa làm, chúng ta cũng có thể đổi `new` thành
`build` và trả về một `Result` giống như đã làm với `Config::build` trong dự
án I/O ở Listing 12-9. Nhưng trong trường hợp này, ta quyết định rằng việc cố
tạo một thread pool không có thread nào là một lỗi không thể phục hồi. Nếu bạn
muốn thử sức, hãy thử viết một hàm tên `build` với chữ ký sau để so sánh với
hàm `new`:

```rust,ignore
pub fn build(size: usize) -> Result<ThreadPool, PoolCreationError> {
```

<a id="creating-space-to-store-the-threads"></a>

#### Tạo vùng chứa để lưu trữ các Thread

Giờ đã có cách đảm bảo chúng ta luôn có số lượng thread hợp lệ để lưu trong
pool, ta có thể tạo các thread đó và lưu chúng trong struct `ThreadPool` trước
khi trả về struct. Nhưng làm thế nào để “lưu” một thread? Hãy xem lại chữ ký
của `thread::spawn`:

```rust,ignore
pub fn spawn<F, T>(f: F) -> JoinHandle<T>
    where
        F: FnOnce() -> T,
        F: Send + 'static,
        T: Send + 'static,
```

Hàm `spawn` trả về một `JoinHandle<T>`, trong đó `T` là kiểu mà closure trả về.
Hãy thử dùng `JoinHandle` xem sao. Trong trường hợp của chúng ta, các closure
mà ta truyền vào thread pool sẽ xử lý kết nối và không trả về gì cả, nên `T` sẽ
là unit type `()`.

Đoạn code trong Listing 21-14 biên dịch được, nhưng chưa tạo ra thread nào cả.
Chúng ta đã sửa định nghĩa `ThreadPool` để chứa một vector gồm các thực thể
`thread::JoinHandle<()>`, khởi tạo vector với sức chứa (capacity) là `size`,
dựng vòng lặp `for` để chạy code tạo các thread, rồi trả về một thực thể
`ThreadPool` chứa chúng.

<Listing number="21-14" file-name="src/lib.rs" caption="Tạo một vector cho `ThreadPool` để lưu giữ các thread">

```rust,ignore,not_desired_behavior
{{#rustdoc_include ../listings/ch21-web-server/listing-21-14/src/lib.rs:here}}
```

</Listing>

Chúng ta đã đưa `std::thread` vào scope trong library crate vì đang dùng
`thread::JoinHandle` làm kiểu cho các phần tử trong vector của `ThreadPool`.

Khi nhận được một `size` hợp lệ, `ThreadPool` của chúng ta sẽ tạo một vector mới
có thể chứa `size` phần tử. Hàm `with_capacity` làm cùng một việc như `Vec::new`
nhưng có một điểm khác biệt quan trọng: nó cấp phát trước không gian bộ nhớ cho
vector. Vì biết chắc mình cần lưu `size` phần tử trong vector, việc cấp phát
trước ngay từ đầu sẽ hiệu quả hơn đôi chút so với dùng `Vec::new`, vốn phải tự
thay đổi kích thước mỗi khi thêm phần tử.

Khi bạn chạy lại `cargo check`, lệnh sẽ thành công.

<!-- Old headings. Do not remove or links may break. -->
<a id ="a-worker-struct-responsible-for-sending-code-from-the-threadpool-to-a-thread"></a>
<a id="sending-code-from-the-threadpool-to-a-thread"></a>

#### Gửi code từ `ThreadPool` tới một Thread

Chúng ta đã để lại một chú thích trong vòng lặp `for` ở Listing 21-14 về việc
tạo các thread. Ở đây, ta sẽ xem cách tạo thread thực sự. Thư viện chuẩn cung
cấp `thread::spawn` để tạo thread, và `thread::spawn` kỳ vọng nhận được một
đoạn code mà thread sẽ chạy ngay khi được tạo. Tuy nhiên, trong trường hợp của
chúng ta, ta muốn tạo sẵn các thread và để chúng _chờ_ đoạn code sẽ được gửi
tới sau. Triển khai thread của thư viện chuẩn không có sẵn cơ chế làm việc đó;
ta phải tự xây dựng thủ công.

Chúng ta sẽ triển khai hành vi này bằng cách đưa thêm một cấu trúc dữ liệu trung
gian giữa `ThreadPool` và các thread để điều phối cơ chế mới này. Ta gọi kiểu
dữ liệu này là _Worker_, một thuật ngữ phổ biến trong các triển khai dạng pool.
`Worker` có nhiệm vụ nhận đoạn code cần chạy và thực thi đoạn code đó trong
thread của mình.

Hãy nghĩ đến những nhân viên làm việc trong bếp của một nhà hàng: các đầu bếp
(worker) chờ cho đến khi có đơn gọi món từ khách hàng gửi vào, rồi họ nhận các
đơn đó và chế biến món ăn.

Thay vì lưu trực tiếp một vector gồm các thực thể `JoinHandle<()>` trong thread
pool, chúng ta sẽ lưu các thực thể của struct `Worker`. Mỗi `Worker` sẽ giữ một
thực thể `JoinHandle<()>`. Sau đó, ta sẽ triển khai một method trên `Worker`
để nhận một closure chứa đoạn code cần chạy và gửi nó tới thread đang chạy sẵn
để thực thi. Ta cũng sẽ gán cho mỗi `Worker` một `id` để phân biệt giữa các
thực thể `Worker` khác nhau trong pool khi ghi log hoặc debug.

Đây là quy trình mới sẽ diễn ra khi chúng ta tạo một `ThreadPool`. Ta sẽ triển
khai phần code gửi closure tới thread sau khi đã thiết lập xong `Worker` theo
các bước sau:

1. Định nghĩa một struct `Worker` chứa một `id` và một `JoinHandle<()>`.
2. Sửa `ThreadPool` để chứa một vector gồm các thực thể `Worker`.
3. Định nghĩa một hàm `Worker::new` nhận vào một số `id` và trả về một thực thể
   `Worker` chứa `id` đó cùng một thread được tạo với closure rỗng.
4. Trong `ThreadPool::new`, dùng biến đếm của vòng lặp `for` để tạo `id`, tạo
   một `Worker` mới với `id` đó, rồi lưu `Worker` vào vector.

Nếu bạn thích thử thách, hãy tự triển khai các thay đổi này trước khi xem code
ở Listing 21-15.

Sẵn sàng chưa? Dưới đây là Listing 21-15 minh hoạ một cách thực hiện các thay
đổi trên.

<Listing number="21-15" file-name="src/lib.rs" caption="Sửa đổi `ThreadPool` để lưu giữ các thực thể `Worker` thay vì lưu trực tiếp các thread">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-15/src/lib.rs:here}}
```

</Listing>

Chúng ta đã đổi tên trường trên `ThreadPool` từ `threads` thành `workers` vì giờ
nó lưu các thực thể `Worker` thay vì các thực thể `JoinHandle<()>`. Ta dùng biến
đếm trong vòng lặp `for` làm đối số truyền vào `Worker::new`, rồi lưu từng
`Worker` mới vào vector mang tên `workers`.

Code bên ngoài (như server của chúng ta trong _src/main.rs_) không cần biết các
chi tiết triển khai nội bộ về việc dùng struct `Worker` bên trong `ThreadPool`,
nên ta để struct `Worker` và hàm `new` của nó ở trạng thái private. Hàm
`Worker::new` dùng `id` mà ta truyền vào và lưu một thực thể `JoinHandle<()>`
được tạo bằng cách gọi `thread::spawn` với một closure rỗng.

> Note: Nếu hệ điều hành không thể tạo thêm thread vì thiếu tài nguyên hệ
> thống, `thread::spawn` sẽ panic. Điều đó sẽ làm toàn bộ server của chúng ta
> panic, ngay cả khi việc tạo một vài thread trước đó đã thành công. Để đơn
> giản, hành vi này là chấp nhận được, nhưng trong một triển khai thread pool
> dùng cho production, có lẽ bạn sẽ muốn dùng
> [`std::thread::Builder`][builder]<!-- ignore --> và method
> [`spawn`][builder-spawn]<!-- ignore --> trả về `Result` của nó thay thế.

Đoạn code này biên dịch được và sẽ lưu trữ đúng số lượng thực thể `Worker` mà
ta truyền làm đối số cho `ThreadPool::new`. Nhưng chúng ta _vẫn_ chưa xử lý
closure nhận được trong `execute`. Hãy xem cách làm điều đó ở bước tiếp theo.

<a id="sending-requests-to-threads-via-channels"></a>

#### Gửi các Request tới Thread thông qua Channel

Vấn đề tiếp theo cần giải quyết là các closure truyền cho `thread::spawn` hiện
tại chẳng làm gì cả. Hiện giờ, ta nhận được closure cần thực thi bên trong
method `execute`. Nhưng ta cần đưa cho `thread::spawn` một closure để chạy ngay
tại thời điểm tạo từng `Worker` trong quá trình khởi tạo `ThreadPool`.

Chúng ta muốn các struct `Worker` vừa tạo lấy đoạn code cần chạy từ một hàng đợi
nằm trong `ThreadPool` và gửi đoạn code đó tới thread của mình để thực thi.

Các channel mà ta đã học ở Chương 16—một cách đơn giản để giao tiếp giữa hai
thread—sẽ cực kỳ phù hợp cho bài toán này. Chúng ta sẽ dùng một channel để đóng
vai trò hàng đợi công việc (job queue), và `execute` sẽ gửi một job từ
`ThreadPool` tới các thực thể `Worker`, để mỗi `Worker` gửi job đó vào thread
của mình. Kế hoạch như sau:

1. `ThreadPool` sẽ tạo một channel và giữ đầu gửi (sender).
2. Mỗi `Worker` sẽ giữ đầu nhận (receiver).
3. Chúng ta sẽ tạo một struct `Job` mới để chứa các closure muốn gửi qua
   channel.
4. Method `execute` sẽ gửi job cần thực thi thông qua sender.
5. Trong thread của mình, `Worker` sẽ lặp vô hạn trên receiver và thực thi
   closure của bất kỳ job nào nó nhận được.

Hãy bắt đầu bằng việc tạo một channel trong `ThreadPool::new` và để thực thể
`ThreadPool` giữ đầu gửi, như trong Listing 21-16. Struct `Job` hiện chưa chứa
gì cả nhưng sẽ là kiểu dữ liệu của các phần tử mà ta gửi qua channel.

<Listing number="21-16" file-name="src/lib.rs" caption="Sửa đổi `ThreadPool` để lưu giữ đầu gửi (sender) của một channel truyền các thực thể `Job`">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-16/src/lib.rs:here}}
```

</Listing>

Trong `ThreadPool::new`, chúng ta tạo channel mới và để pool giữ lấy sender.
Đoạn code này sẽ biên dịch thành công.

Giờ hãy thử truyền receiver của channel vào từng `Worker` khi thread pool tạo
channel. Vì biết mình muốn dùng receiver bên trong thread mà các thực thể
`Worker` tạo ra, ta sẽ tham chiếu tới tham số `receiver` trong closure. Đoạn
code ở Listing 21-17 sẽ chưa biên dịch được ngay.

<Listing number="21-17" file-name="src/lib.rs" caption="Truyền receiver cho mỗi `Worker`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch21-web-server/listing-21-17/src/lib.rs:here}}
```

</Listing>

Chúng ta mới thực hiện vài thay đổi nhỏ và trực tiếp: truyền receiver vào
`Worker::new`, rồi dùng nó bên trong closure.

Khi chạy `cargo check` cho đoạn code này, ta nhận được lỗi sau:

```console
{{#include ../listings/ch21-web-server/listing-21-17/output.txt}}
```

Đoạn code đang cố truyền `receiver` cho nhiều thực thể `Worker`. Cách này không
hoạt động, như bạn còn nhớ từ Chương 16: triển khai channel mà Rust cung cấp là
nhiều _producer_, một _consumer_ (*nhiều bên gửi, một bên nhận*). Nghĩa là ta
không thể đơn giản clone đầu nhận (consuming end) của channel để sửa lỗi này.
Chúng ta cũng không muốn gửi cùng một thông điệp nhiều lần tới nhiều consumer;
ta muốn có một danh sách thông điệp duy nhất với nhiều thực thể `Worker` sao cho
mỗi thông điệp chỉ được xử lý đúng một lần.

Thêm vào đó, việc lấy một job ra khỏi hàng đợi của channel đòi hỏi phải thay
đổi (mutate) `receiver`, nên các thread cần một cách an toàn để chia sẻ và sửa
đổi `receiver`; nếu không, ta có thể gặp race condition (như đã đề cập ở Chương
16).

Hãy nhớ lại các smart pointer an toàn cho đa luồng (thread-safe) đã thảo luận ở
Chương 16: để chia sẻ ownership giữa nhiều thread và cho phép các thread thay
đổi giá trị, chúng ta cần dùng `Arc<Mutex<T>>`. Kiểu `Arc` cho phép nhiều thực
thể `Worker` cùng sở hữu `receiver`, còn `Mutex` đảm bảo tại một thời điểm chỉ
có duy nhất một `Worker` lấy được một job từ `receiver`. Listing 21-18 trình
bày các thay đổi cần thực hiện.

<Listing number="21-18" file-name="src/lib.rs" caption="Chia sẻ `receiver` giữa các thực thể `Worker` bằng `Arc` và `Mutex`">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-18/src/lib.rs:here}}
```

</Listing>

Trong `ThreadPool::new`, chúng ta bọc `receiver` trong một `Arc` và một
`Mutex`. Với mỗi `Worker` mới, ta clone `Arc` để tăng bộ đếm tham chiếu, giúp
các thực thể `Worker` cùng chia sẻ ownership của `receiver`.

Với những thay đổi này, code đã biên dịch được! Chúng ta sắp về đích rồi!

<a id="implementing-the-execute-method"></a>

#### Triển khai Method `execute`

Cuối cùng, hãy triển khai method `execute` trên `ThreadPool`. Chúng ta cũng sẽ
đổi `Job` từ một struct thành một type alias cho trait object chứa kiểu closure
mà `execute` nhận vào. Như đã thảo luận ở mục [“Từ đồng nghĩa kiểu và Type
Alias”][type-aliases]<!-- ignore --> trong Chương 20, type alias giúp ta rút
gọn các kiểu dài dòng để dễ sử dụng hơn. Hãy xem Listing 21-19.

<Listing number="21-19" file-name="src/lib.rs" caption="Tạo type alias `Job` cho một `Box` giữ mỗi closure rồi gửi job xuống channel">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-19/src/lib.rs:here}}
```

</Listing>

Sau khi tạo một thực thể `Job` mới bằng closure nhận được trong `execute`, ta
gửi job đó qua đầu gửi của channel. Ta gọi `unwrap` trên `send` phòng trường hợp
việc gửi thất bại. Điều này có thể xảy ra chẳng hạn nếu ta dừng toàn bộ các
thread của mình, khiến đầu nhận không còn nhận thông điệp mới nữa. Hiện tại, ta
chưa thể dừng các thread: các thread của chúng ta tiếp tục chạy chừng nào pool
còn tồn tại. Lý do ta dùng `unwrap` là vì ta biết trường hợp lỗi đó sẽ không
xảy ra, nhưng compiler thì không biết điều đó.

Nhưng ta vẫn chưa hoàn toàn xong đâu! Trong `Worker`, closure truyền cho
`thread::spawn` hiện vẫn mới chỉ _tham chiếu_ tới đầu nhận của channel. Thay
vào đó, ta cần closure lặp vô hạn, liên tục hỏi đầu nhận của channel để lấy
job và chạy job đó mỗi khi nhận được. Hãy thực hiện thay đổi như Listing 21-20
cho `Worker::new`.

<Listing number="21-20" file-name="src/lib.rs" caption="Nhận và thực thi các job trong thread của thực thể `Worker`">

```rust,noplayground
{{#rustdoc_include ../listings/ch21-web-server/listing-21-20/src/lib.rs:here}}
```

</Listing>

Ở đây, trước tiên ta gọi `lock` trên `receiver` để lấy khoá của mutex, rồi gọi
`unwrap` để panic nếu có lỗi. Việc lấy khoá có thể thất bại nếu mutex đang ở
trạng thái _bị đầu độc_ (_poisoned_), điều xảy ra khi một thread khác bị panic
trong lúc đang giữ khoá thay vì giải phóng khoá. Trong tình huống đó, gọi
`unwrap` để thread này cũng panic là hành động đúng đắn. Bạn có thể thoải mái
đổi `unwrap` này thành `expect` kèm thông báo lỗi có ý nghĩa với mình.

Nếu lấy được khoá của mutex, ta gọi `recv` để nhận một `Job` từ channel. Lời
gọi `unwrap` cuối cùng cũng xử lý lỗi tại bước này—lỗi có thể xảy ra nếu thread
đang giữ đầu gửi đã tắt, tương tự cách method `send` trả về `Err` nếu đầu nhận
đã tắt.

Lời gọi `recv` có tính chất chặn (blocking), nên nếu chưa có job nào, thread
hiện tại sẽ đợi cho đến khi có một job khả dụng. `Mutex<T>` đảm bảo tại một
thời điểm chỉ có duy nhất một thread `Worker` đang cố lấy job.

Thread pool của chúng ta giờ đã hoạt động được rồi! Hãy chạy `cargo run` và thử
gửi một vài request:

<!-- manual-regeneration
cd listings/ch21-web-server/listing-21-20
cargo run
make some requests to 127.0.0.1:7878
Can't automate because the output depends on making requests
-->

```console
$ cargo run
   Compiling hello v0.1.0 (file:///projects/hello)
warning: field `workers` is never read
 --> src/lib.rs:7:5
  |
6 | pub struct ThreadPool {
  |            ---------- field in this struct
7 |     workers: Vec<Worker>,
  |     ^^^^^^^
  |
  = note: `#[warn(dead_code)]` on by default

warning: fields `id` and `thread` are never read
  --> src/lib.rs:48:5
   |
47 | struct Worker {
   |        ------ fields in this struct
48 |     id: usize,
   |     ^^
49 |     thread: thread::JoinHandle<()>,
   |     ^^^^^^

warning: `hello` (lib) generated 2 warnings
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 4.91s
     Running `target/debug/hello`
Worker 0 got a job; executing.
Worker 2 got a job; executing.
Worker 1 got a job; executing.
Worker 3 got a job; executing.
Worker 0 got a job; executing.
Worker 2 got a job; executing.
Worker 1 got a job; executing.
Worker 3 got a job; executing.
Worker 0 got a job; executing.
Worker 2 got a job; executing.
```

Thành công! Giờ đây chúng ta đã có một thread pool thực thi các kết nối một cách
bất đồng bộ. Không bao giờ có quá bốn thread được tạo, nên hệ thống của ta sẽ
không bị quá tải dù server nhận rất nhiều request. Nếu ta gửi request tới
_/sleep_, server vẫn có thể phục vụ các request khác bằng cách giao cho thread
khác chạy chúng.

> Note: Nếu bạn mở _/sleep_ trong nhiều cửa sổ trình duyệt cùng một lúc, chúng
> có thể tải lần lượt từng cái một theo từng quãng năm giây. Một số trình duyệt
> web thực thi tuần tự nhiều request giống hệt nhau vì lý do cache. Hạn chế này
> không phải do web server của chúng ta gây ra.

Đây là thời điểm tốt để tạm dừng và suy nghĩ xem code ở các Listing 21-18,
21-19 và 21-20 sẽ khác ra sao nếu ta dùng `future` thay cho closure cho phần
công việc cần thực hiện. Những kiểu dữ liệu nào sẽ thay đổi? Chữ ký của các
method sẽ khác đi thế nào, nếu có? Những phần nào của code sẽ giữ nguyên?

Sau khi đã học về vòng lặp `while let` ở Chương 17 và Chương 19, có thể bạn
đang thắc mắc vì sao chúng ta không viết code của thread `Worker` như trong
Listing 21-21.

<Listing number="21-21" file-name="src/lib.rs" caption="Một cách triển khai khác của `Worker::new` sử dụng `while let`">

```rust,ignore,not_desired_behavior
{{#rustdoc_include ../listings/ch21-web-server/listing-21-21/src/lib.rs:here}}
```

</Listing>

Đoạn code này biên dịch và chạy được nhưng không mang lại hành vi đa luồng như
ta mong muốn: một request chậm vẫn sẽ khiến các request khác phải chờ đến lượt
được xử lý. Nguyên nhân hơi tinh tế một chút: struct `Mutex` không có method
`unlock` công khai vì quyền sở hữu khoá dựa trên lifetime của `MutexGuard<T>`
nằm bên trong `LockResult<MutexGuard<T>>` mà method `lock` trả về. Tại thời
điểm biên dịch, borrow checker có thể cưỡng chế quy tắc rằng một tài nguyên
được bảo vệ bởi `Mutex` không thể bị truy cập trừ phi ta đang giữ khoá. Tuy
nhiên, cách triển khai này cũng có thể dẫn đến việc khoá bị giữ lâu hơn dự
định nếu chúng ta không để ý đến lifetime của `MutexGuard<T>`.

Đoạn code trong Listing 21-20 dùng `let job =
receiver.lock().unwrap().recv().unwrap();` hoạt động đúng vì với `let`, mọi giá
trị tạm (temporary value) được tạo ra trong biểu thức ở vế phải dấu bằng sẽ bị
drop ngay lập tức khi câu lệnh `let` kết thúc. Ngược lại, `while let` (cũng
như `if let` và `match`) không drop các giá trị tạm cho đến hết khối lệnh đi
kèm. Trong Listing 21-21, khoá vẫn tiếp tục bị giữ trong suốt thời gian gọi
`job()`, đồng nghĩa với việc các thực thể `Worker` khác không thể nhận thêm job
nào.

[type-aliases]: ch20-03-advanced-types.html#type-synonyms-and-type-aliases
[integer-types]: ch03-02-data-types.html#integer-types
[moving-out-of-closures]: ch13-01-closures.html#moving-captured-values-out-of-closures
[builder]: ../std/thread/struct.Builder.html
[builder-spawn]: ../std/thread/struct.Builder.html#method.spawn
