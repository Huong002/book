<!-- Old headings. Do not remove or links may break. -->

<a id="digging-into-the-traits-for-async"></a>
<a id="a-closer-look-at-the-traits-for-async"></a>

## Tìm hiểu sâu hơn về các Trait cho Async

Xuyên suốt chương này, chúng ta đã dùng các trait `Future`, `Stream` và
`StreamExt` theo nhiều cách khác nhau. Tuy nhiên, cho tới giờ, ta vẫn tránh đi
quá sâu vào chi tiết cách chúng hoạt động hoặc cách chúng khớp với nhau — điều
đó hoàn toàn ổn trong phần lớn công việc hằng ngày với Rust. Dù vậy, đôi lúc
bạn sẽ gặp những tình huống cần hiểu kỹ hơn một chút về chi tiết của các trait
này, cùng với kiểu `Pin` và trait `Unpin`. Trong mục này, chúng ta sẽ đào sâu
vừa đủ để giúp bạn xử lý các tình huống đó, vẫn để dành phần đào sâu _thực sự_
cho các tài liệu khác.

<!-- Old headings. Do not remove or links may break. -->

<a id="future"></a>
<a id="the-future-trait"></a>

### Trait `Future`

Hãy bắt đầu bằng việc xem kỹ hơn cách trait `Future` hoạt động. Đây là cách
Rust định nghĩa nó:

```rust
use std::pin::Pin;
use std::task::{Context, Poll};

pub trait Future {
    type Output;

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}
```

Định nghĩa trait này chứa hàng loạt kiểu dữ liệu mới và cả một số cú pháp mà
chúng ta chưa thấy trước đây, nên hãy đi qua từng mảnh của định nghĩa này.

Đầu tiên, associated type `Output` của `Future` cho biết future đó phân giải
thành kiểu gì. Điều này tương tự với associated type `Item` của trait
`Iterator`. Thứ hai, `Future` có method `poll`, nhận vào một reference dạng
`Pin` đặc biệt cho tham số `self` và một mutable reference tới kiểu `Context`,
rồi trả về một `Poll<Self::Output>`. Chúng ta sẽ nói thêm về `Pin` và `Context`
ngay sau đây. Trước hết, hãy tập trung vào giá trị mà method này trả về — kiểu
`Poll`:

```rust
pub enum Poll<T> {
    Ready(T),
    Pending,
}
```

Kiểu `Poll` này khá giống với `Option`. Nó có một variant chứa giá trị,
`Ready(T)`, và một variant không chứa giá trị, `Pending`. Tuy nhiên, `Poll`
mang ý nghĩa rất khác với `Option`! Variant `Pending` cho biết future vẫn còn
việc phải làm, vì vậy bên gọi sẽ cần kiểm tra lại sau. Variant `Ready` cho
biết `Future` đã hoàn thành công việc và giá trị `T` đã sẵn sàng.

> Note: Hiếm khi bạn cần gọi trực tiếp `poll`, nhưng nếu có cần, hãy nhớ rằng
> với hầu hết các future, bên gọi không nên gọi `poll` lần nữa sau khi future
> đã trả về `Ready`. Nhiều future sẽ panic nếu bị poll lại sau khi đã sẵn
> sàng. Những future an toàn để poll lại sẽ ghi rõ điều đó trong tài liệu của
> chúng. Điều này tương tự với cách `Iterator::next` hành xử.

Khi bạn thấy đoạn code dùng `await`, Rust biên dịch nó bên dưới thành code gọi
`poll`. Nếu nhìn lại Listing 17-4, nơi ta in ra tiêu đề trang cho một URL duy
nhất sau khi nó phân giải xong, Rust biên dịch nó thành thứ gì đó gần giống
(dù không hoàn toàn y hệt) như thế này:

```rust,ignore
match page_title(url).poll() {
    Ready(page_title) => match page_title {
        Some(title) => println!("The title for {url} was {title}"),
        None => println!("{url} had no title"),
    }
    Pending => {
        // But what goes here?
    }
}
```

Chúng ta nên làm gì khi future vẫn đang ở trạng thái `Pending`? Ta cần một cách
nào đó để thử lại, thử lại và thử lại nữa, cho đến khi future cuối cùng sẵn
sàng. Nói cách khác, ta cần một vòng lặp:

```rust,ignore
let mut page_title_fut = page_title(url);
loop {
    match page_title_fut.poll() {
        Ready(value) => match page_title {
            Some(title) => println!("The title for {url} was {title}"),
            None => println!("{url} had no title"),
        }
        Pending => {
            // continue
        }
    }
}
```

Tuy nhiên, nếu Rust biên dịch thành chính xác đoạn code đó, mọi `await` sẽ trở
thành blocking — hoàn toàn trái ngược với điều chúng ta hướng tới! Thay vào đó,
Rust đảm bảo vòng lặp có thể chuyển quyền điều khiển cho một thành phần có khả
năng tạm dừng công việc trên future này để xử lý các future khác rồi quay lại
kiểm tra future này sau. Như chúng ta đã thấy, thành phần đó chính là một async
runtime, và công việc lập lịch cùng điều phối này là một trong những nhiệm vụ
chính của nó.

Trong mục [“Gửi dữ liệu giữa hai Task bằng Truyền thông
điệp”][message-passing]<!-- ignore -->, chúng ta đã mô tả việc chờ đợi trên
`rx.recv`. Lời gọi `recv` trả về một future, và việc await future đó sẽ poll
nó. Ta đã lưu ý rằng một runtime sẽ tạm dừng future cho tới khi nó sẵn sàng
với `Some(message)` hoặc `None` khi channel đóng. Với hiểu biết sâu hơn về
trait `Future`, và cụ thể là `Future::poll`, chúng ta có thể thấy cơ chế đó vận
hành ra sao. Runtime biết future chưa sẵn sàng khi nó trả về `Poll::Pending`.
Ngược lại, runtime biết future _đã_ sẵn sàng và thúc đẩy nó tiếp tục khi `poll`
trả về `Poll::Ready(Some(message))` hoặc `Poll::Ready(None)`.

Chi tiết chính xác về cách một runtime làm việc đó nằm ngoài phạm vi của cuốn
sách này, nhưng điểm cốt lõi là thấy được cơ chế cơ bản của future: một runtime
_poll_ từng future mà nó phụ trách, đưa future quay lại trạng thái ngủ khi nó
chưa sẵn sàng.

<!-- Old headings. Do not remove or links may break. -->

<a id="pinning-and-the-pin-and-unpin-traits"></a>
<a id="the-pin-and-unpin-traits"></a>
<a id="the-pin-type-and-the-unpin-trait"></a>

### Kiểu `Pin` và Trait `Unpin`

Quay lại Listing 17-13, chúng ta đã dùng macro `trpl::join!` để await ba
future. Tuy nhiên, trong thực tế rất hay gặp tình huống có một tập hợp như
vector chứa một số lượng future chưa được biết trước cho tới runtime. Hãy sửa
Listing 17-13 thành đoạn code trong Listing 17-23, đặt ba future vào một vector
và gọi hàm `trpl::join_all` thay thế — đoạn code này chưa biên dịch được.

<Listing number="17-23" caption="Await các future trong một tập hợp"  file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch17-async-await/listing-17-23/src/main.rs:here}}
```

</Listing>

Chúng ta đặt mỗi future vào trong một `Box` để biến chúng thành các _trait
object_, giống như ta đã làm trong mục “Trả về Lỗi từ `run`” ở Chương 12. (Ta
sẽ tìm hiểu chi tiết về trait object ở Chương 18.) Việc dùng trait object cho
phép ta đối xử với từng future ẩn danh do các kiểu này tạo ra như cùng một
kiểu, bởi tất cả chúng đều triển khai trait `Future`.

Điều này có thể gây bất ngờ. Suy cho cùng, không có async block nào trả về giá
trị gì cả, nên mỗi block đều tạo ra một `Future<Output = ()>`. Tuy nhiên, hãy
nhớ rằng `Future` là một trait, và compiler tạo ra một enum riêng biệt cho mỗi
async block, ngay cả khi chúng có cùng kiểu đầu ra. Cũng giống như bạn không
thể đặt hai struct tự viết khác nhau vào cùng một `Vec`, bạn không thể trộn lẫn
các enum do compiler sinh ra.

Sau đó, ta truyền tập hợp các future cho hàm `trpl::join_all` và await kết quả.
Tuy nhiên, đoạn code này không biên dịch được; dưới đây là phần liên quan trong
các thông báo lỗi.

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-23
cargo build
copy *only* the final `error` block from the errors
-->

```text
error[E0277]: `dyn Future<Output = ()>` cannot be unpinned
  --> src/main.rs:48:33
   |
48 |         trpl::join_all(futures).await;
   |                                 ^^^^^ the trait `Unpin` is not implemented for `dyn Future<Output = ()>`
   |
   = note: consider using the `pin!` macro
           consider using `Box::pin` if you need to access the pinned value outside of the current scope
   = note: required for `Box<dyn Future<Output = ()>>` to implement `Future`
note: required by a bound in `futures_util::future::join_all::JoinAll`
  --> file:///home/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/futures-util-0.3.30/src/future/join_all.rs:29:8
   |
27 | pub struct JoinAll<F>
   |            ------- required by a bound in this struct
28 | where
29 |     F: Future,
   |        ^^^^^^ required by this bound in `JoinAll`
```

Ghi chú trong thông báo lỗi này bảo chúng ta nên dùng macro `pin!` để _pin_
(*ghim cố định*) các giá trị, nghĩa là đặt chúng vào bên trong kiểu `Pin` vốn
đảm bảo các giá trị sẽ không bị di chuyển vị trí trong bộ nhớ. Thông báo lỗi
nói rằng việc pin là bắt buộc vì `dyn Future<Output = ()>` cần triển khai trait
`Unpin` nhưng hiện tại nó không triển khai trait đó.

Hàm `trpl::join_all` trả về một struct tên là `JoinAll`. Struct đó là generic
theo kiểu `F`, với ràng buộc phải triển khai trait `Future`. Việc trực tiếp
await một future bằng `await` sẽ ngầm định pin future đó. Đó là lý do ta không
cần dùng `pin!` ở mọi nơi mỗi khi muốn await future.

Tuy nhiên, ở đây ta không trực tiếp await một future. Thay vào đó, ta tạo ra
một future mới là `JoinAll` bằng cách truyền một tập hợp future vào hàm
`join_all`. Chữ ký của `join_all` yêu cầu kiểu của các phần tử trong tập hợp
đều phải triển khai trait `Future`, và `Box<T>` chỉ triển khai `Future` nếu
kiểu `T` mà nó bọc là một future có triển khai trait `Unpin`.

Chỗ này có rất nhiều thông tin cần tiêu hoá! Để thực sự hiểu nó, hãy đào sâu
hơn một chút vào cách trait `Future` thực sự hoạt động, đặc biệt là xung quanh
cơ chế pin. Hãy nhìn lại định nghĩa của trait `Future`:

```rust
use std::pin::Pin;
use std::task::{Context, Poll};

pub trait Future {
    type Output;

    // Required method
    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}
```

Tham số `cx` và kiểu `Context` của nó là chìa khoá giúp runtime thực sự biết
khi nào cần kiểm tra một future bất kỳ trong khi vẫn giữ được tính lazy. Một
lần nữa, chi tiết cách thức hoạt động của phần này nằm ngoài phạm vi chương,
và thông thường bạn chỉ cần nghĩ tới nó khi tự viết một bản triển khai `Future`
tuỳ chỉnh. Thay vào đó, chúng ta sẽ tập trung vào kiểu của `self`, vì đây là
lần đầu tiên ta thấy một method mà `self` có chú thích kiểu (*type annotation*).
Chú thích kiểu cho `self` hoạt động tương tự chú thích kiểu cho các tham số hàm
khác nhưng có hai điểm khác biệt chính:

- Nó cho Rust biết `self` phải có kiểu gì để method có thể được gọi.
- Nó không thể là một kiểu tuỳ ý bất kỳ. Nó bị giới hạn trong chính kiểu mà
  method được triển khai trên đó, một reference hoặc smart pointer tới kiểu đó,
  hoặc một `Pin` bọc lấy một reference tới kiểu đó.

Chúng ta sẽ xem thêm về cú pháp này ở [Chương 18][ch-18]<!-- ignore -->. Hiện
tại, bạn chỉ cần biết rằng nếu muốn poll một future để kiểm tra xem nó đang ở
trạng thái `Pending` hay `Ready(Output)`, ta cần một mutable reference được bọc
trong `Pin` trỏ tới kiểu đó.

`Pin` là một lớp bọc dành cho các kiểu giống pointer như `&`, `&mut`, `Box` và
`Rc`. (Về mặt kỹ thuật, `Pin` hoạt động với các kiểu triển khai trait `Deref`
hoặc `DerefMut`, nhưng điều đó về bản chất tương đương với việc chỉ làm việc
với reference và smart pointer.) Bản thân `Pin` không phải là một pointer và
không có hành vi riêng nào như `Rc` và `Arc` làm với *đếm tham chiếu*
(*reference counting*); nó đơn thuần là một công cụ để compiler thực thi các
ràng buộc lên việc sử dụng pointer.

Nhớ lại rằng `await` được triển khai thông qua các lời gọi tới `poll` giúp bắt
đầu lý giải thông báo lỗi mà ta thấy trước đó, nhưng lỗi đó lại nhắc tới
`Unpin` chứ không phải `Pin`. Vậy chính xác thì `Pin` liên quan gì tới `Unpin`,
và tại sao `Future` lại cần `self` nằm trong kiểu `Pin` để gọi `poll`?

Hãy nhớ lại từ phần đầu chương rằng một chuỗi các điểm await trong một future
được biên dịch thành một máy trạng thái, và compiler đảm bảo máy trạng thái đó
tuân thủ toàn bộ các quy tắc thông thường của Rust về tính an toàn, bao gồm
borrowing và ownership. Để làm được điều đó, Rust xem xét dữ liệu nào cần thiết
giữa một điểm await và điểm await tiếp theo hoặc phần cuối của async block. Sau
đó nó tạo ra một variant tương ứng trong máy trạng thái đã biên dịch. Mỗi
variant có quyền truy cập cần thiết vào dữ liệu sẽ được sử dụng trong đoạn mã
nguồn đó, bằng cách nhận ownership của dữ liệu hoặc lấy một mutable hay
immutable reference tới nó.

Đến đây mọi thứ đều ổn: nếu chúng ta làm sai bất kỳ điều gì về ownership hoặc
reference trong một async block, borrow checker sẽ báo cho ta biết. Khi ta muốn
di chuyển đi nơi khác future tương ứng với block đó — chẳng hạn như đưa nó vào
một `Vec` để truyền cho `join_all` — mọi chuyện bắt đầu rắc rối hơn.

Khi ta di chuyển một future — dù bằng cách đẩy nó vào một cấu trúc dữ liệu để
dùng làm iterator với `join_all` hay bằng cách trả nó về từ một hàm — thực chất
điều đó có nghĩa là di chuyển máy trạng thái mà Rust tạo ra cho ta. Và khác với
hầu hết các kiểu khác trong Rust, các future mà Rust tạo ra cho async block có
thể chứa các reference trỏ tới chính bản thân chúng bên trong các trường của
một variant bất kỳ, như minh hoạ đơn giản trong Hình 17-4.

<figure>

<img alt="Một bảng gồm một cột, ba hàng biểu diễn một future, fut1, có các giá trị dữ liệu 0 và 1 ở hai hàng đầu tiên và một mũi tên chỉ từ hàng thứ ba ngược lên hàng thứ hai, biểu diễn một reference nội bộ bên trong future." src="img/trpl17-04.svg" class="center" />

<figcaption>Hình 17-4: Một kiểu dữ liệu tự tham chiếu (self-referential)</figcaption>

</figure>

Tuy nhiên, theo mặc định, bất kỳ đối tượng nào có reference trỏ tới chính nó
đều không an toàn để di chuyển, bởi vì các reference luôn trỏ tới địa chỉ bộ
nhớ thực tế của thứ mà chúng tham chiếu tới (xem Hình 17-5). Nếu bạn di chuyển
chính cấu trúc dữ liệu đó, các reference nội bộ kia sẽ vẫn trỏ tới vị trí cũ.
Thế nhưng vị trí bộ nhớ đó giờ đã không còn hợp lệ nữa. Thứ nhất, giá trị của
nó sẽ không được cập nhật khi bạn thay đổi cấu trúc dữ liệu. Thứ hai — quan
trọng hơn — máy tính giờ được tự do tái sử dụng vùng nhớ đó cho các mục đích
khác! Sau này bạn có thể đọc nhầm phải dữ liệu hoàn toàn không liên quan.

<figure>

<img alt="Hai bảng biểu diễn hai future, fut1 và fut2, mỗi bảng gồm một cột và ba hàng, thể hiện kết quả sau khi di chuyển một future từ fut1 sang fut2. Bảng đầu tiên, fut1, bị làm mờ, với một dấu chấm hỏi ở mỗi ô, đại diện cho vùng nhớ không xác định. Bảng thứ hai, fut2, có giá trị 0 và 1 ở hàng thứ nhất và thứ hai cùng một mũi tên chỉ từ hàng thứ ba của nó ngược về hàng thứ hai của fut1, biểu diễn một pointer đang tham chiếu tới vị trí cũ trong bộ nhớ của future trước khi nó bị di chuyển." src="img/trpl17-05.svg" class="center" />

<figcaption>Hình 17-5: Kết quả không an toàn khi di chuyển một kiểu dữ liệu tự tham chiếu</figcaption>

</figure>

Về mặt lý thuyết, trình biên dịch Rust có thể thử cập nhật mọi reference trỏ
tới một đối tượng mỗi khi nó bị di chuyển, nhưng việc đó có thể làm phát sinh
chi phí hiệu năng rất lớn, đặc biệt nếu cả một mạng lưới reference cần được cập
nhật. Thay vào đó, nếu ta có thể đảm bảo cấu trúc dữ liệu đang xét _không di
chuyển trong bộ nhớ_, ta sẽ không phải cập nhật bất kỳ reference nào cả. Đây
chính xác là vai trò của borrow checker trong Rust: trong code an toàn, nó ngăn
bạn di chuyển bất kỳ mục nào đang có reference hoạt động trỏ tới.

`Pin` xây dựng dựa trên nguyên lý đó để mang lại cho chúng ta đúng đảm bảo mà
ta cần. Khi ta _pin_ một giá trị bằng cách bọc một pointer trỏ tới giá trị đó
trong `Pin`, giá trị ấy không thể di chuyển được nữa. Do đó, nếu bạn có
`Pin<Box<SomeType>>`, thực chất bạn đang pin giá trị `SomeType`, _chứ không
phải_ pin pointer `Box`. Hình 17-6 minh hoạ quá trình này.

<figure>

<img alt="Ba hộp xếp cạnh nhau. Hộp đầu tiên mang nhãn “Pin”, hộp thứ hai mang nhãn “b1”, và hộp thứ ba mang nhãn “pinned”. Bên trong “pinned” là một bảng mang nhãn “fut” với một cột duy nhất; nó biểu diễn một future với các ô cho từng phần của cấu trúc dữ liệu. Ô đầu tiên có giá trị “0”, ô thứ hai có một mũi tên đi ra và chỉ tới ô thứ tư cuối cùng mang giá trị “1”, còn ô thứ ba có đường đứt đoạn và dấu ba chấm để chỉ có thể có các phần khác của cấu trúc dữ liệu. Tổng thể, bảng “fut” biểu diễn một future tự tham chiếu. Một mũi tên xuất phát từ hộp “Pin”, đi xuyên qua hộp “b1” và kết thúc bên trong hộp “pinned” tại bảng “fut”." src="img/trpl17-06.svg" class="center" />

<figcaption>Hình 17-6: Pin một `Box` trỏ tới một kiểu future tự tham chiếu</figcaption>

</figure>

Thực tế, bản thân pointer `Box` vẫn có thể di chuyển tự do. Hãy nhớ: điều chúng
ta quan tâm là đảm bảo dữ liệu đích đang được tham chiếu phải nằm yên một chỗ.
Nếu một pointer di chuyển xung quanh, _nhưng dữ liệu mà nó trỏ tới_ vẫn ở nguyên
vị trí cũ, như trong Hình 17-7, thì không có vấn đề gì tiềm ẩn cả. (Như một bài
tập tự tìm hiểu, hãy xem tài liệu của các kiểu này cũng như module `std::pin`
và thử nghĩ xem bạn sẽ làm điều này như thế nào với một `Pin` bọc lấy `Box`.)
Điểm mấu chốt là bản thân kiểu tự tham chiếu không thể di chuyển, vì nó vẫn
đang được pin.

<figure>

<img alt="Bốn hộp sắp xếp đại khái thành ba cột, giống hệt sơ đồ trước nhưng thay đổi ở cột thứ hai. Giờ có hai hộp ở cột thứ hai, mang nhãn “b1” và “b2”, “b1” bị làm mờ, và mũi tên từ “Pin” đi qua “b2” thay vì “b1”, cho thấy pointer đã di chuyển từ “b1” sang “b2”, nhưng dữ liệu trong “pinned” thì không hề di chuyển." src="img/trpl17-07.svg" class="center" />

<figcaption>Hình 17-7: Di chuyển một `Box` trỏ tới một kiểu future tự tham chiếu</figcaption>

</figure>

Tuy nhiên, hầu hết các kiểu dữ liệu đều hoàn toàn an toàn khi di chuyển xung
quanh, ngay cả khi chúng vô tình nằm sau một pointer `Pin`. Chúng ta chỉ cần
nghĩ đến việc pin khi các mục có reference nội bộ. Những giá trị nguyên thuỷ
như số và Boolean là an toàn vì rõ ràng chúng không có reference nội bộ nào.
Hầu hết các kiểu bạn thường làm việc trong Rust cũng vậy. Chẳng hạn, bạn có thể
di chuyển một `Vec` đi khắp nơi mà không cần lo lắng. Với những gì ta đã thấy
đến giờ, nếu bạn có một `Pin<Vec<String>>`, bạn sẽ phải làm mọi thứ thông qua
các API an toàn nhưng gò bó do `Pin` cung cấp, mặc dù một `Vec<String>` luôn an
toàn để di chuyển nếu không có reference nào khác trỏ tới nó. Chúng ta cần một
cách để báo cho compiler biết rằng việc di chuyển các mục trong những trường
hợp như vậy là ổn — và đó là lúc `Unpin` phát huy tác dụng.

`Unpin` là một marker trait (*trait đánh dấu*), tương tự như hai trait `Send`
và `Sync` mà chúng ta đã thấy ở Chương 16, và do đó không có chức năng riêng
nào. Marker trait tồn tại chỉ để báo cho compiler biết rằng việc dùng kiểu triển
khai trait đó trong một ngữ cảnh cụ thể là an toàn. `Unpin` thông báo cho
compiler rằng một kiểu cho trước _không_ cần duy trì bất kỳ đảm bảo nào về
việc giá trị đó có thể được di chuyển an toàn hay không.

<!--
  The inline `<code>` in the next block is to allow the inline `<em>` inside it,
  matching what NoStarch does style-wise, and emphasizing within the text here
  that it is something distinct from a normal type.
-->

Cũng giống như `Send` và `Sync`, compiler tự động triển khai `Unpin` cho mọi
kiểu mà nó chứng minh được là an toàn. Một trường hợp đặc biệt, một lần nữa
tương tự `Send` và `Sync`, là khi `Unpin` _không_ được triển khai cho một kiểu.
Ký hiệu cho việc này là <code>impl !Unpin for <em>SomeType</em></code>, trong đó
<code><em>SomeType</em></code> là tên của một kiểu _thực sự_ cần duy trì các
đảm bảo đó để giữ an toàn mỗi khi một pointer tới kiểu đó được dùng trong
`Pin`.

Nói cách khác, có hai điều cần ghi nhớ về mối quan hệ giữa `Pin` và `Unpin`.
Thứ nhất, `Unpin` là trường hợp “bình thường”, còn `!Unpin` là trường hợp đặc
biệt. Thứ hai, việc một kiểu triển khai `Unpin` hay `!Unpin` _chỉ_ quan trọng
khi bạn đang dùng một pointer đã pin tới kiểu đó như <code>Pin<&mut
<em>SomeType</em>></code>.

Để cụ thể hơn, hãy nghĩ về một `String`: nó có độ dài và các ký tự Unicode cấu
thành nên nó. Ta có thể bọc một `String` trong `Pin`, như thấy ở Hình 17-8.
Tuy nhiên, `String` tự động triển khai `Unpin`, giống như hầu hết các kiểu khác
trong Rust.

<figure>

<img alt="Một hộp mang nhãn “Pin” ở bên trái có mũi tên trỏ sang một hộp mang nhãn “String” ở bên phải. Hộp “String” chứa dữ liệu 5usize, biểu diễn độ dài chuỗi, và các chữ cái “h”, “e”, “l”, “l” và “o” biểu diễn các ký tự của chuỗi “hello” được lưu trong thể hiện String này. Một hình chữ nhật viền chấm đứt đoạn bao quanh hộp “String” và nhãn của nó, nhưng không bao quanh hộp “Pin”." src="img/trpl17-08.svg" class="center" />

<figcaption>Hình 17-8: Pin một `String`; đường chấm đứt đoạn cho biết `String` triển khai trait `Unpin` và do đó không bị pin</figcaption>

</figure>

Kết quả là ta có thể làm những việc vốn sẽ bị cấm nếu `String` triển khai
`!Unpin`, chẳng hạn như thay thế một chuỗi này bằng một chuỗi khác tại đúng
cùng một vị trí trong bộ nhớ như ở Hình 17-9. Việc này không vi phạm giao ước
của `Pin`, bởi vì `String` không có reference nội bộ nào khiến nó mất an toàn
khi di chuyển. Đó chính xác là lý do nó triển khai `Unpin` thay vì `!Unpin`.

<figure>

<img alt="Cùng dữ liệu chuỗi “hello” từ ví dụ trước, giờ mang nhãn “s1” và bị làm mờ. Hộp “Pin” từ ví dụ trước giờ trỏ tới một thể hiện String khác, mang nhãn “s2”, hợp lệ, có độ dài 7usize, và chứa các ký tự của chuỗi “goodbye”. s2 được bao quanh bởi một hình chữ nhật viền chấm đứt đoạn vì nó cũng triển khai trait Unpin." src="img/trpl17-09.svg" class="center" />

<figcaption>Hình 17-9: Thay thế `String` bằng một `String` hoàn toàn khác trong bộ nhớ</figcaption>

</figure>

Giờ chúng ta đã hiểu đủ để giải thích các lỗi được báo cho lời gọi `join_all`
từ Listing 17-23. Ban đầu, ta đã cố đưa các future do các async block tạo ra
vào một `Vec<Box<dyn Future<Output = ()>>>`, nhưng như chúng ta đã thấy, các
future đó có thể có reference nội bộ, nên chúng không tự động triển khai
`Unpin`. Một khi ta pin chúng lại, ta có thể đưa kiểu `Pin` thu được vào
`Vec`, với sự chắc chắn rằng dữ liệu bên dưới trong các future sẽ _không_ bị di
chuyển. Listing 17-24 cho thấy cách sửa đoạn code bằng cách gọi macro `pin!` tại
nơi từng future trong số ba future được định nghĩa và điều chỉnh kiểu trait
object.

<Listing number="17-24" caption="Pin các future để có thể di chuyển chúng vào trong vector">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-24/src/main.rs:here}}
```

</Listing>

Ví dụ này giờ đã biên dịch và chạy được, và ta có thể thêm hoặc xoá các future
khỏi vector tại runtime rồi join tất cả chúng lại.

`Pin` và `Unpin` chủ yếu quan trọng khi xây dựng các thư viện cấp thấp hơn,
hoặc khi bạn tự xây dựng một runtime, hơn là trong code Rust hằng ngày. Tuy
nhiên, khi bắt gặp các trait này trong thông báo lỗi, giờ bạn đã hình dung rõ
hơn cách sửa code của mình!

> Note: Sự kết hợp giữa `Pin` và `Unpin` này giúp ta có thể triển khai một cách
> an toàn cả một lớp các kiểu dữ liệu phức tạp trong Rust vốn sẽ rất thách
> thức vì tính tự tham chiếu của chúng. Các kiểu đòi hỏi `Pin` ngày nay xuất
> hiện phổ biến nhất trong Rust bất đồng bộ, nhưng thỉnh thoảng bạn cũng có thể
> bắt gặp chúng trong các ngữ cảnh khác nữa.
>
> Chi tiết cụ thể về cách `Pin` và `Unpin` hoạt động, cũng như các quy tắc mà
> chúng bắt buộc phải tuân thủ, được trình bày rất kỹ trong tài liệu API của
> `std::pin`, nên nếu bạn muốn tìm hiểu thêm thì đó là một điểm khởi đầu tuyệt
> vời.
>
> Nếu bạn muốn hiểu cách mọi thứ vận hành bên dưới ở mức chi tiết hơn nữa, hãy
> xem Chương [2][under-the-hood]<!-- ignore --> và [4][pinning]<!-- ignore -->
> của cuốn [_Asynchronous Programming in Rust_][async-book].

<a id="the-stream-trait"></a>

### Trait `Stream`

Giờ khi đã nắm chắc hơn về các trait `Future`, `Pin` và `Unpin`, chúng ta có
thể chuyển sự chú ý sang trait `Stream`. Như bạn đã học ở phần trước của
chương, stream tương tự như các iterator bất đồng bộ. Tuy nhiên, khác với
`Iterator` và `Future`, `Stream` chưa có định nghĩa trong thư viện chuẩn tính
đến thời điểm viết sách, nhưng _có_ một định nghĩa rất phổ biến từ crate
`futures` được dùng rộng rãi khắp hệ sinh thái.

Hãy ôn lại định nghĩa của hai trait `Iterator` và `Future` trước khi xem cách
một trait `Stream` có thể hợp nhất chúng lại. Từ `Iterator`, ta có ý tưởng về
một chuỗi phần tử: method `next` của nó cung cấp một `Option<Self::Item>`. Từ
`Future`, ta có ý tưởng về mức độ sẵn sàng theo thời gian: method `poll` của nó
cung cấp một `Poll<Self::Output>`. Để biểu diễn một chuỗi phần tử trở nên sẵn
sàng theo thời gian, ta định nghĩa một trait `Stream` kết hợp hai tính năng đó
lại với nhau:

```rust
use std::pin::Pin;
use std::task::{Context, Poll};

trait Stream {
    type Item;

    fn poll_next(
        self: Pin<&mut Self>,
        cx: &mut Context<'_>
    ) -> Poll<Option<Self::Item>>;
}
```

Trait `Stream` định nghĩa một associated type tên là `Item` cho kiểu của các
phần tử do stream tạo ra. Điều này tương tự `Iterator`, nơi có thể có từ không
tới nhiều phần tử, và khác với `Future`, nơi luôn chỉ có một `Output` duy nhất,
ngay cả khi đó là kiểu unit `()`.

`Stream` cũng định nghĩa một method để lấy các phần tử đó. Ta gọi nó là
`poll_next`, nhằm thể hiện rõ rằng nó poll theo cùng cách `Future::poll` làm và
tạo ra một chuỗi phần tử theo cùng cách `Iterator::next` làm. Kiểu trả về của
nó kết hợp `Poll` với `Option`. Kiểu bên ngoài là `Poll`, vì nó phải được kiểm
tra xem đã sẵn sàng chưa, giống như một future. Kiểu bên trong là `Option`, vì
nó cần báo hiệu xem còn thông điệp nào nữa hay không, giống như một iterator.

Một định nghĩa rất giống như thế này nhiều khả năng sẽ trở thành một phần của
thư viện chuẩn Rust sau này. Trong lúc chờ đợi, nó là một phần trong bộ công cụ
của hầu hết các runtime, nên bạn có thể tin dùng nó, và mọi thứ chúng ta đề
cập tiếp theo nhìn chung đều áp dụng được!

Tuy nhiên, trong các ví dụ ta đã xem ở mục
[“Streams: Các Future nối tiếp nhau”][streams]<!--
ignore -->, ta không dùng `poll_next` _hay_ `Stream`, mà thay vào đó dùng `next` và `StreamExt`. Tất nhiên ta _có thể_ làm việc trực tiếp với API `poll_next` bằng cách tự tay viết các máy trạng thái `Stream` của riêng mình, cũng giống như ta _có thể_ làm việc trực tiếp với future qua method `poll` của chúng. Nhưng dùng `await` dễ chịu hơn nhiều, và trait `StreamExt` cung cấp method `next` để ta làm được chính xác điều đó:

```rust
{{#rustdoc_include ../listings/ch17-async-await/no-listing-stream-ext/src/lib.rs:here}}
```

<!--
TODO: update this if/when tokio/etc. update their MSRV and switch to using async functions
in traits, since the lack thereof is the reason they do not yet have this.
-->

> Note: Định nghĩa thực tế mà ta đã dùng ở phần trước của chương trông hơi khác
> một chút so với đoạn này, vì nó hỗ trợ các phiên bản Rust chưa hỗ trợ dùng
> hàm async trong trait. Kết quả là nó trông như thế này:
>
> ```rust,ignore
> fn next(&mut self) -> Next<'_, Self> where Self: Unpin;
> ```
>
> Kiểu `Next` đó là một `struct` triển khai `Future` và cho phép ta đặt tên
> lifetime của reference tới `self` bằng `Next<'_, Self>`, để `await` có thể
> hoạt động được với method này.

Trait `StreamExt` cũng là nơi tập trung tất cả các method thú vị có thể dùng
với stream. `StreamExt` được tự động triển khai cho mọi kiểu triển khai
`Stream`, nhưng hai trait này được tách riêng để cộng đồng có thể cải tiến các
API tiện ích mà không làm ảnh hưởng tới trait nền tảng.

Trong phiên bản `StreamExt` được dùng trong crate `trpl`, trait này không chỉ
định nghĩa method `next` mà còn cung cấp một bản triển khai mặc định cho
`next` xử lý đúng các chi tiết của việc gọi `Stream::poll_next`. Điều này có
nghĩa là ngay cả khi bạn cần tự viết kiểu dữ liệu stream của riêng mình, bạn
_chỉ_ cần triển khai `Stream`, rồi bất kỳ ai sử dụng kiểu dữ liệu của bạn đều
có thể tự động dùng `StreamExt` và các method của nó với kiểu đó.

Đó là tất cả những gì chúng ta sẽ đề cập về các chi tiết cấp thấp của những
trait này. Để khép lại chương, hãy xem xét cách các future (bao gồm cả
stream), task và thread phối hợp với nhau như thế nào!

[message-passing]: ch17-02-concurrency-with-async.md#sending-data-between-two-tasks-using-message-passing
[ch-18]: ch18-00-oop.html
[async-book]: https://rust-lang.github.io/async-book/
[under-the-hood]: https://rust-lang.github.io/async-book/02_execution/01_chapter.html
[pinning]: https://rust-lang.github.io/async-book/04_pinning/01_chapter.html
[first-async]: ch17-01-futures-and-syntax.html#our-first-async-program
[any-number-futures]: ch17-03-more-futures.html#working-with-any-number-of-futures
[streams]: ch17-04-streams.html
