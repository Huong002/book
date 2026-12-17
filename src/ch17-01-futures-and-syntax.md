<a id="futures-and-the-async-syntax"></a>

## Futures và Cú pháp Async

Những thành phần cốt lõi của lập trình bất đồng bộ trong Rust là _future_ và hai
từ khoá `async` và `await` của Rust.

Một _future_ là một giá trị có thể chưa sẵn sàng ngay lúc này nhưng sẽ trở nên
sẵn sàng tại một thời điểm sau đó. (Khái niệm tương tự cũng xuất hiện trong
nhiều ngôn ngữ khác, đôi khi dưới những tên gọi như _task_ hay _promise_.) Rust
cung cấp trait `Future` làm viên gạch nền tảng để các tác vụ async khác nhau có
thể được triển khai bằng những cấu trúc dữ liệu khác nhau nhưng vẫn dùng chung
một giao diện. Trong Rust, các future là những kiểu dữ liệu triển khai trait
`Future`. Mỗi future tự lưu giữ thông tin riêng về tiến độ đã đạt được và thế
nào là “sẵn sàng”.

Bạn có thể gắn từ khoá `async` vào các block và hàm để chỉ định rằng chúng có
thể bị ngắt quãng và tiếp tục lại sau. Bên trong một async block hoặc hàm async,
bạn có thể dùng từ khoá `await` để _await một future_ (tức là chờ cho đến khi nó
sẵn sàng). Mọi điểm mà bạn await một future bên trong một async block hoặc hàm
đều là một vị trí tiềm năng để block hoặc hàm đó tạm dừng và tiếp tục lại. Quá
trình kiểm tra một future xem giá trị của nó đã có sẵn hay chưa được gọi là
_polling_ (*thăm dò trạng thái*).

Một số ngôn ngữ khác, chẳng hạn như C# và JavaScript, cũng dùng các từ khoá
`async` và `await` cho lập trình bất đồng bộ. Nếu đã quen với các ngôn ngữ đó,
bạn có thể nhận ra một vài khác biệt đáng kể trong cách Rust xử lý cú pháp này.
Điều đó hoàn toàn có lý do chính đáng, như chúng ta sẽ thấy ngay sau đây!

Khi viết Rust bất đồng bộ, phần lớn thời gian chúng ta sẽ dùng hai từ khoá
`async` và `await`. Rust biên dịch chúng thành đoạn code tương đương sử dụng
trait `Future`, cũng giống như cách nó biên dịch vòng lặp `for` thành đoạn code
tương đương sử dụng trait `Iterator`. Tuy nhiên, vì Rust cung cấp sẵn trait
`Future`, bạn cũng có thể tự triển khai nó cho các kiểu dữ liệu của riêng mình
khi cần. Nhiều hàm mà chúng ta sẽ gặp xuyên suốt chương này trả về các kiểu có
phần triển khai `Future` riêng của chúng. Chúng ta sẽ quay lại xem định nghĩa
của trait này ở cuối chương và tìm hiểu sâu hơn cách nó hoạt động, nhưng chừng
đó chi tiết là đủ để chúng ta tiếp tục tiến bước.

Tất cả những điều này có thể hơi trừu tượng, nên hãy cùng viết chương trình
async đầu tiên: một trình thu thập dữ liệu web (*web scraper*) nhỏ. Chúng ta
sẽ truyền vào hai URL từ dòng lệnh, tải cả hai đồng thời, và trả về kết quả của
trang nào hoàn tất trước. Ví dụ này sẽ có khá nhiều cú pháp mới, nhưng đừng lo
— chúng ta sẽ giải thích mọi thứ bạn cần biết đến đâu rõ đến đó.

<a id="our-first-async-program"></a>

## Chương trình Async đầu tiên của chúng ta

Để giữ trọng tâm của chương này vào việc học async thay vì phải xoay xở nhiều
mảnh ghép trong hệ sinh thái, chúng tôi đã tạo ra crate `trpl` (`trpl` là viết
tắt của “The Rust Programming Language”). Nó re-export tất cả các kiểu, trait và
hàm mà bạn sẽ cần, chủ yếu lấy từ hai crate
[`futures`][futures-crate]<!-- ignore --> và [`tokio`][tokio]<!-- ignore -->.
Crate `futures` là nơi thử nghiệm chính thức cho code async của Rust, và thực tế
`Future` ban đầu được thiết kế. Tokio là async runtime được sử dụng rộng rãi
nhất trong Rust hiện nay, đặc biệt cho các ứng dụng web. Ngoài ra còn có những
runtime tuyệt vời khác, và chúng có thể phù hợp hơn với mục đích của bạn.
Chúng tôi dùng crate `tokio` bên dưới `trpl` vì nó đã được kiểm chứng kỹ lưỡng
và rất phổ biến.

Trong một số trường hợp, `trpl` cũng đổi tên hoặc bọc lại các API gốc để giúp
bạn tập trung vào những chi tiết liên quan tới chương này. Nếu muốn hiểu crate
này làm gì, chúng tôi khuyến khích bạn xem qua [mã nguồn của
nó][crate-source]. Bạn sẽ thấy mỗi mục re-export đến từ crate nào, và chúng tôi
đã để lại nhiều chú thích chi tiết giải thích cách crate này hoạt động.

Hãy tạo một binary project mới tên là `hello-async` và thêm crate `trpl` làm
dependency (*thư viện phụ thuộc*):

```console
$ cargo new hello-async
$ cd hello-async
$ cargo add trpl
```

Bây giờ chúng ta có thể dùng các thành phần khác nhau do `trpl` cung cấp để viết
chương trình async đầu tiên. Chúng ta sẽ xây dựng một công cụ dòng lệnh nhỏ tải
hai trang web, trích xuất phần tử `<title>` từ mỗi trang, và in ra tiêu đề của
trang nào hoàn tất toàn bộ quá trình đó trước.

<a id="defining-the-page_title-function"></a>

### Định nghĩa hàm `page_title`

Hãy bắt đầu bằng việc viết một hàm nhận vào một URL trang web làm tham số, gửi
request tới URL đó và trả về nội dung văn bản của phần tử `<title>` (xem
Listing 17-1).

<Listing number="17-1" file-name="src/main.rs" caption="Định nghĩa một hàm async để lấy phần tử title từ một trang HTML">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-01/src/main.rs:all}}
```

</Listing>

Đầu tiên, chúng ta định nghĩa một hàm tên `page_title` và đánh dấu nó bằng từ
khoá `async`. Sau đó, ta dùng hàm `trpl::get` để tải bất kỳ URL nào được truyền
vào và thêm từ khoá `await` để chờ phản hồi (*response*). Để lấy văn bản từ
`response`, ta gọi method `text` của nó và một lần nữa chờ nó bằng từ khoá
`await`. Cả hai bước này đều là bất đồng bộ. Với hàm `get`, ta phải chờ server
gửi về phần đầu tiên của phản hồi, bao gồm các HTTP header, cookie, v.v. — phần
này có thể được gửi tách biệt với phần thân (*body*) của phản hồi. Đặc biệt khi
phần thân rất lớn, có thể mất một khoảng thời gian để toàn bộ dữ liệu tới nơi.
Vì phải chờ _toàn bộ_ phản hồi tải về xong, method `text` cũng là async.

Chúng ta phải tường minh await cả hai future này, bởi vì các future trong Rust
có tính _lazy_: chúng không làm gì cả cho đến khi bạn yêu cầu chúng thực thi
bằng từ khoá `await`. (Thực tế, Rust sẽ hiện cảnh báo từ compiler nếu bạn không
sử dụng một future.) Điều này có thể gợi bạn nhớ tới phần thảo luận về iterator
trong mục [“Xử lý chuỗi phần tử với Iterator”][iterators-lazy]<!-- ignore --> ở
Chương 13. Các iterator cũng không làm gì trừ khi bạn gọi method `next` của
chúng — dù là gọi trực tiếp hay thông qua vòng lặp `for` hoặc các method như
`map` vốn dùng `next` bên dưới. Tương tự, các future không làm gì trừ khi bạn
yêu cầu chúng một cách tường minh. Tính chất lazy này cho phép Rust tránh chạy
code async cho tới khi thực sự cần thiết.

> Note: Điều này khác với hành vi chúng ta thấy khi dùng `thread::spawn` trong
> mục [“Tạo một Thread mới với `spawn`”][thread-spawn]<!-- ignore --> ở Chương
> 16, nơi closure mà chúng ta truyền sang một thread khác bắt đầu chạy ngay lập
> tức. Nó cũng khác với cách nhiều ngôn ngữ khác tiếp cận async. Nhưng điều này
> rất quan trọng để Rust có thể mang lại các đảm bảo về hiệu năng, giống hệt
> như đối với iterator.

Khi đã có `response_text`, ta có thể parse nó thành một thể hiện của kiểu
`Html` bằng hàm `Html::parse`. Thay vì một chuỗi thô, giờ đây ta đã có một kiểu
dữ liệu cho phép thao tác với HTML như một cấu trúc dữ liệu giàu thông tin hơn.
Cụ thể, ta có thể dùng method `select_first` để tìm phần tử đầu tiên khớp với
một CSS selector cho trước. Bằng cách truyền vào chuỗi `"title"`, ta sẽ lấy được
phần tử `<title>` đầu tiên trong tài liệu, nếu có. Vì có thể không có phần tử
nào khớp, `select_first` trả về một `Option<ElementRef>`. Cuối cùng, ta dùng
method `Option::map`, cho phép ta thao tác với phần tử bên trong `Option` nếu
nó tồn tại, và không làm gì nếu nó không có. (Ở đây ta cũng có thể dùng biểu
thức `match`, nhưng `map` chuẩn Rust hơn.) Trong phần thân hàm truyền cho
`map`, ta gọi `inner_html` trên `title` để lấy nội dung của nó dưới dạng một
`String`. Sau tất cả các bước đó, ta thu được một `Option<String>`.

Hãy chú ý rằng từ khoá `await` của Rust nằm _sau_ biểu thức mà bạn đang chờ,
chứ không nằm trước. Tức là nó là một từ khoá _hậu tố_ (_postfix_). Điều này
có thể khác với những gì bạn từng quen nếu đã dùng `async` ở các ngôn ngữ khác,
nhưng trong Rust nó giúp các chuỗi gọi method liên tiếp (*method chaining*) dễ
đọc và viết hơn nhiều. Nhờ vậy, ta có thể sửa phần thân của `page_title` để nối
tiếp hai lời gọi `trpl::get` và `text` cùng từ khoá `await` ở giữa chúng, như
minh hoạ trong Listing 17-2.

<Listing number="17-2" file-name="src/main.rs" caption="Nối chuỗi lời gọi với từ khoá `await`">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-02/src/main.rs:chaining}}
```

</Listing>

Vậy là chúng ta đã viết xong hàm async đầu tiên của mình! Trước khi thêm code
vào `main` để gọi hàm này, hãy nói thêm một chút về những gì chúng ta vừa viết
và ý nghĩa của nó.

Khi Rust gặp một _block_ được đánh dấu bằng từ khoá `async`, nó biên dịch block
đó thành một kiểu dữ liệu ẩn danh, duy nhất có triển khai trait `Future`. Khi
Rust gặp một _hàm_ được đánh dấu bằng `async`, nó biên dịch hàm đó thành một hàm
không async với phần thân là một async block. Kiểu trả về của hàm async chính
là kiểu dữ liệu ẩn danh mà compiler tạo ra cho async block đó.

Vì vậy, viết `async fn` tương đương với viết một hàm trả về một _future_ của
kiểu dữ liệu trả về. Đối với compiler, một định nghĩa hàm như `async fn
page_title` trong Listing 17-1 gần tương đương với một hàm không async được
định nghĩa như sau:

```rust
# extern crate trpl; // required for mdbook test
use std::future::Future;
use trpl::Html;

fn page_title(url: &str) -> impl Future<Output = Option<String>> {
    async move {
        let text = trpl::get(url).await.text().await;
        Html::parse(&text)
            .select_first("title")
            .map(|title| title.inner_html())
    }
}
```

Hãy cùng đi qua từng phần của phiên bản đã được biến đổi này:

- Nó dùng cú pháp `impl Trait` mà chúng ta đã thảo luận ở Chương 10 trong mục
  [“Traits làm Tham số”][impl-trait]<!-- ignore -->.
- Giá trị trả về triển khai trait `Future` với một associated type là `Output`.
  Lưu ý rằng kiểu `Output` là `Option<String>`, giống hệt kiểu trả về ban đầu
  của phiên bản `async fn page_title`.
- Toàn bộ code được gọi trong phần thân hàm gốc được bọc trong một block
  `async move`. Hãy nhớ rằng các block đều là biểu thức. Toàn bộ block này chính
  là biểu thức được trả về từ hàm.
- Async block này tạo ra một giá trị có kiểu `Option<String>`, như vừa mô tả.
  Giá trị đó khớp với kiểu `Output` trong kiểu trả về. Điều này giống hệt các
  block khác mà bạn đã từng thấy.
- Phần thân hàm mới là một block `async move` do cách nó sử dụng tham số `url`.
  (Chúng ta sẽ nói kỹ hơn về `async` so với `async move` ở phần sau của
  chương.)

Bây giờ chúng ta có thể gọi `page_title` trong `main`.

<!-- Old headings. Do not remove or links may break. -->

<a id ="determining-a-single-pages-title"></a>
<a id="executing-an-async-function-with-a-runtime"></a>

### Thực thi một hàm Async bằng Runtime

Trước tiên, chúng ta sẽ lấy tiêu đề của một trang duy nhất, như trong Listing
17-3. Đáng tiếc là đoạn code này chưa biên dịch được.

<Listing number="17-3" file-name="src/main.rs" caption="Gọi hàm `page_title` từ `main` với đối số do người dùng cung cấp">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch17-async-await/listing-17-03/src/main.rs:main}}
```

</Listing>

Chúng ta làm theo cùng mẫu đã dùng để lấy các đối số dòng lệnh trong mục
[“Nhận đối số dòng lệnh”][cli-args]<!-- ignore --> ở Chương 12. Sau đó ta truyền
đối số URL cho `page_title` và await kết quả. Vì giá trị do future tạo ra là
một `Option<String>`, ta dùng biểu thức `match` để in ra các thông báo khác
nhau tuỳ theo trang có thẻ `<title>` hay không.

Nơi duy nhất ta có thể dùng từ khoá `await` là bên trong các hàm hoặc block
async, nhưng Rust lại không cho phép đánh dấu hàm `main` đặc biệt là `async`.

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-03
cargo build
copy just the compiler error
-->

```text
error[E0752]: `main` function is not allowed to be `async`
 --> src/main.rs:6:1
  |
6 | async fn main() {
  | ^^^^^^^^^^^^^^^ `main` function is not allowed to be `async`
```

Lý do `main` không thể được đánh dấu là `async` là vì code async cần một
_runtime_: một crate Rust quản lý các chi tiết thực thi code bất đồng bộ. Hàm
`main` của một chương trình có thể _khởi tạo_ một runtime, nhưng bản thân nó
không phải là một runtime. (Chúng ta sẽ thấy rõ hơn lý do ngay sau đây.) Mọi
chương trình Rust thực thi code async đều có ít nhất một nơi thiết lập một
runtime để chạy các future.

Hầu hết các ngôn ngữ hỗ trợ async đều đóng gói sẵn một runtime, nhưng Rust thì
không. Thay vào đó, có rất nhiều async runtime khác nhau, mỗi runtime đưa ra
những đánh đổi khác nhau phù hợp với bài toán mà nó hướng tới. Chẳng hạn, một
web server thông lượng cao với nhiều nhân CPU và lượng RAM lớn có nhu cầu rất
khác so với một vi điều khiển (*microcontroller*) chỉ có một nhân, ít RAM và
không có khả năng cấp phát trên heap. Các crate cung cấp những runtime này cũng
thường cung cấp các phiên bản async của những tác vụ phổ biến như I/O file hoặc
mạng.

Ở đây và trong suốt phần còn lại của chương này, chúng ta sẽ dùng hàm
`block_on` từ crate `trpl`. Hàm này nhận vào một future làm đối số và chặn
thread hiện tại cho đến khi future đó chạy xong hoàn toàn. Đằng sau hậu trường,
lời gọi `block_on` thiết lập một runtime bằng crate `tokio` để chạy future được
truyền vào (hành vi của `block_on` trong crate `trpl` tương tự với hàm
`block_on` của các crate runtime khác). Khi future hoàn tất, `block_on` trả về
bất kỳ giá trị nào mà future đó tạo ra.

Chúng ta có thể truyền trực tiếp future do `page_title` trả về vào `block_on`
và sau khi nó hoàn tất thì `match` trên `Option<String>` thu được như ta đã thử
ở Listing 17-3. Tuy nhiên, với hầu hết các ví dụ trong chương này (và phần lớn
code async trong thực tế), ta sẽ thực hiện nhiều hơn một lời gọi hàm async, nên
thay vào đó ta sẽ truyền vào một block `async` và tường minh await kết quả của
lời gọi `page_title`, như trong Listing 17-4.

<Listing number="17-4" caption="Await một async block bằng `trpl::block_on`" file-name="src/main.rs">

<!-- should_panic,noplayground because mdbook test does not pass args -->

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch17-async-await/listing-17-04/src/main.rs:run}}
```

</Listing>

Khi chạy đoạn code này, chúng ta nhận được đúng hành vi đã kỳ vọng ban đầu:

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-04
cargo build # skip all the build noise
cargo run -- "https://www.rust-lang.org"
# copy the output here
-->

```console
$ cargo run -- "https://www.rust-lang.org"
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.05s
     Running `target/debug/async_await 'https://www.rust-lang.org'`
The title for https://www.rust-lang.org was
            Rust Programming Language
```

Phù — cuối cùng chúng ta cũng đã có một đoạn code async chạy được! Nhưng trước
khi thêm code để đua hai trang web với nhau, hãy quay lại xem xét ngắn gọn cách
các future hoạt động.

Mỗi _điểm await_ (_await point_) — tức là mỗi vị trí mà code dùng từ khoá
`await` — đại diện cho một nơi quyền điều khiển được trả lại cho runtime. Để
làm được điều đó, Rust cần theo dõi trạng thái liên quan trong async block để
runtime có thể kích hoạt một số công việc khác rồi quay lại khi nó sẵn sàng thử
thúc đẩy công việc đầu tiên tiến thêm. Đây là một máy trạng thái (*state
machine*) ẩn, giống như thể bạn tự viết một enum như sau để lưu trạng thái hiện
tại tại mỗi điểm await:

```rust
{{#rustdoc_include ../listings/ch17-async-await/no-listing-state-machine/src/lib.rs:enum}}
```

Tuy nhiên, việc tự tay viết code chuyển đổi giữa các trạng thái sẽ rất tẻ nhạt
và dễ sai sót, nhất là khi sau này bạn cần thêm chức năng và thêm trạng thái vào
code. May mắn thay, trình biên dịch Rust tự động tạo và quản lý các cấu trúc dữ
liệu máy trạng thái cho code async. Toàn bộ các quy tắc borrowing và ownership
thông thường quanh các cấu trúc dữ liệu vẫn được áp dụng, và đáng mừng là
compiler cũng xử lý việc kiểm tra chúng giúp chúng ta kèm theo các thông báo lỗi
hữu ích. Chúng ta sẽ làm việc qua một vài tình huống như vậy ở phần sau của
chương.

Sau cùng, phải có thứ gì đó thực thi máy trạng thái này, và thứ đó chính là
runtime. (Đây cũng là lý do bạn có thể bắt gặp thuật ngữ _executor_ khi tìm hiểu
về runtime: một executor là thành phần của runtime chịu trách nhiệm thực thi
code async.)

Giờ bạn đã thấy vì sao compiler ngăn chúng ta biến chính `main` thành một hàm
async ở Listing 17-3. Nếu `main` là một hàm async, một thứ khác sẽ cần quản lý
máy trạng thái cho future mà `main` trả về, nhưng `main` lại là điểm khởi đầu
của chương trình! Thay vào đó, ta gọi hàm `trpl::block_on` trong `main` để
thiết lập một runtime và chạy future do block `async` trả về cho đến khi xong.

> Note: Một số runtime cung cấp macro để bạn _có thể_ viết hàm `main` dạng
> async. Những macro đó viết lại `async fn main() { ... }` thành một hàm `fn
> main` bình thường, thực hiện đúng công việc mà chúng ta đã làm thủ công ở
> Listing 17-4: gọi một hàm chạy một future đến khi hoàn tất theo cách
> `trpl::block_on` làm.

Bây giờ hãy ghép các mảnh này lại và xem cách viết code đồng thời.

<!-- Old headings. Do not remove or links may break. -->

<a id="racing-our-two-urls-against-each-other"></a>
<a id="racing-two-urls-against-each-other-concurrently"></a>

### Đua hai URL với nhau một cách đồng thời

Trong Listing 17-5, chúng ta gọi `page_title` với hai URL khác nhau được truyền
vào từ dòng lệnh và cho chúng chạy đua bằng cách chọn ra future nào hoàn tất
trước.

<Listing number="17-5" caption="Gọi `page_title` cho hai URL để xem trang nào trả về trước" file-name="src/main.rs">

<!-- should_panic,noplayground because mdbook does not pass args -->

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch17-async-await/listing-17-05/src/main.rs:all}}
```

</Listing>

Chúng ta bắt đầu bằng việc gọi `page_title` cho từng URL do người dùng cung cấp.
Ta lưu các future thu được vào `title_fut_1` và `title_fut_2`. Hãy nhớ rằng
những future này chưa làm gì cả, vì future có tính lazy và ta chưa await chúng.
Sau đó, ta truyền các future này vào `trpl::select`, hàm trả về một giá trị cho
biết future nào trong số các future được truyền vào hoàn tất trước.

> Note: Bên dưới hậu trường, `trpl::select` được xây dựng trên một hàm `select`
> tổng quát hơn được định nghĩa trong crate `futures`. Hàm `select` của crate
> `futures` có thể làm nhiều thứ mà hàm `trpl::select` không làm được, nhưng nó
> cũng đi kèm thêm độ phức tạp mà ta có thể tạm bỏ qua lúc này.

Bất kỳ future nào trong hai future đều có thể “thắng” một cách hợp lệ, nên việc
trả về `Result` không hợp lý. Thay vào đó, `trpl::select` trả về một kiểu mà
chúng ta chưa từng thấy trước đây: `trpl::Either`. Kiểu `Either` khá giống
`Result` ở chỗ nó có hai trường hợp. Tuy nhiên, khác với `Result`, `Either`
không gắn khái niệm thành công hay thất bại. Thay vào đó, nó dùng `Left` và
`Right` để biểu thị “cái này hoặc cái kia”:

```rust
enum Either<A, B> {
    Left(A),
    Right(B),
}
```

Hàm `select` trả về `Left` chứa đầu ra của future đó nếu đối số đầu tiên thắng,
và `Right` chứa đầu ra của future thứ hai nếu đối số _đó_ thắng. Điều này khớp
với thứ tự các đối số xuất hiện khi gọi hàm: đối số thứ nhất nằm bên trái đối
số thứ hai.

Chúng ta cũng cập nhật `page_title` để trả về chính URL đã được truyền vào.
Nhờ vậy, nếu trang trả về trước không có thẻ `<title>` để phân giải, chúng ta
vẫn có thể in ra một thông báo có nghĩa. Với thông tin đó trong tay, ta hoàn
thiện bằng cách cập nhật câu lệnh `println!` để in ra cả URL nào hoàn tất trước
lẫn `<title>` (nếu có) của trang web tại URL đó.

Bạn đã xây dựng xong một trình thu thập dữ liệu web nhỏ chạy được rồi đấy! Hãy
chọn vài URL và chạy công cụ dòng lệnh này. Bạn có thể thấy một số trang luôn
nhanh hơn những trang khác, trong khi ở những trường hợp khác thì trang nhanh
hơn lại thay đổi qua từng lần chạy. Quan trọng hơn, bạn đã nắm được những kiến
thức cơ bản khi làm việc với future, nên giờ chúng ta có thể đào sâu hơn những
gì có thể làm với async.

[impl-trait]: ch10-02-traits.html#traits-as-parameters
[iterators-lazy]: ch13-02-iterators.html
[thread-spawn]: ch16-01-threads.html#creating-a-new-thread-with-spawn
[cli-args]: ch12-01-accepting-command-line-arguments.html

<!-- TODO: map source link version to version of Rust? -->

[crate-source]: https://github.com/rust-lang/book/tree/main/packages/trpl
[futures-crate]: https://crates.io/crates/futures
[tokio]: https://tokio.rs
