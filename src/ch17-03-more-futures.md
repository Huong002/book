<!-- Old headings. Do not remove or links may break. -->

<a id="yielding"></a>
<a id="yielding-control-to-the-runtime"></a>

### Nhường quyền điều khiển cho Runtime

Hãy nhớ lại từ mục [“Chương trình Async đầu tiên của chúng
ta”][async-program]<!-- ignore --> rằng tại mỗi điểm await, Rust trao cho
runtime một cơ hội để tạm dừng task hiện tại và chuyển sang một task khác nếu
future đang được await chưa sẵn sàng. Chiều ngược lại cũng đúng: Rust _chỉ_ tạm
dừng các async block và trao quyền điều khiển lại cho runtime tại một điểm
await. Mọi thứ nằm giữa các điểm await đều là đồng bộ.

Điều đó có nghĩa là nếu bạn thực hiện hàng loạt công việc trong một async block
mà không có điểm await nào, future đó sẽ chặn mọi future khác tạo ra tiến
triển. Đôi khi bạn có thể nghe người ta gọi hiện tượng này là một future _bỏ
đói_ (_starving_) các future khác. Trong một số tình huống, điều đó có thể
không phải chuyện lớn. Tuy nhiên, nếu bạn đang thực hiện một khâu khởi tạo tốn
kém hoặc tác vụ chạy lâu, hoặc nếu có một future cứ thực hiện mãi một công
việc nào đó vô thời hạn, bạn sẽ cần cân nhắc khi nào và ở đâu nên trao quyền
điều khiển lại cho runtime.

Hãy mô phỏng một tác vụ chạy lâu để minh hoạ vấn đề starvation này, rồi khám phá
cách giải quyết nó. Listing 17-14 giới thiệu hàm `slow`.

<Listing number="17-14" caption="Dùng `thread::sleep` để mô phỏng các tác vụ chậm" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-14/src/main.rs:slow}}
```

</Listing>

Đoạn code này dùng `std::thread::sleep` thay vì `trpl::sleep` để việc gọi
`slow` sẽ chặn thread hiện tại trong một số mili-giây nhất định. Chúng ta có
thể dùng `slow` để thay thế cho các tác vụ thực tế vừa chạy lâu vừa mang tính
blocking.

Trong Listing 17-15, chúng ta dùng `slow` để giả lập việc thực hiện loại công
việc CPU-bound này trong một cặp future.

<Listing number="17-15" caption="Gọi hàm `slow` để mô phỏng các tác vụ chậm" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-15/src/main.rs:slow-futures}}
```

</Listing>

Mỗi future chỉ trả quyền điều khiển về cho runtime _sau khi_ thực hiện hàng
loạt tác vụ chậm. Nếu bạn chạy đoạn code này, bạn sẽ thấy đầu ra như sau:

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-15/
cargo run
copy just the output
-->

```text
'a' started.
'a' ran for 30ms
'a' ran for 10ms
'a' ran for 20ms
'b' started.
'b' ran for 75ms
'b' ran for 10ms
'b' ran for 15ms
'b' ran for 350ms
'a' finished.
```

Giống như ở Listing 17-5 khi ta dùng `trpl::select` để đua các future tải hai
URL, `select` vẫn kết thúc ngay khi `a` xong. Tuy nhiên, không hề có sự xen kẽ
nào giữa các lời gọi `slow` trong hai future. Future `a` làm toàn bộ công việc
của nó cho tới khi lời gọi `trpl::sleep` được await, rồi future `b` làm toàn bộ
công việc của nó cho tới khi lời gọi `trpl::sleep` của riêng nó được await, và
cuối cùng future `a` hoàn tất. Để cho phép cả hai future đều tạo được tiến
triển xen kẽ giữa các tác vụ chậm của chúng, ta cần các điểm await để có thể
trao quyền điều khiển lại cho runtime. Điều đó có nghĩa là ta cần thứ gì đó có
thể await được!

Chúng ta đã có thể thấy kiểu chuyển giao quyền điều khiển này xảy ra trong
Listing 17-15: nếu ta xoá lời gọi `trpl::sleep` ở cuối future `a`, nó sẽ hoàn
tất mà future `b` thậm chí không được chạy _chút nào_. Hãy thử dùng hàm
`trpl::sleep` làm điểm khởi đầu để các thao tác đổi lượt cho nhau cùng tiến
triển, như minh hoạ trong Listing 17-16.

<Listing number="17-16" caption="Dùng `trpl::sleep` để các thao tác luân phiên tiến triển" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-16/src/main.rs:here}}
```

</Listing>

Chúng ta đã thêm các lời gọi `trpl::sleep` kèm điểm await giữa mỗi lần gọi
`slow`. Giờ đây, công việc của hai future đã được thực thi xen kẽ:

<!-- manual-regeneration
cd listings/ch17-async-await/listing-17-16
cargo run
copy just the output
-->

```text
'a' started.
'a' ran for 30ms
'b' started.
'b' ran for 75ms
'a' ran for 10ms
'b' ran for 10ms
'a' ran for 20ms
'b' ran for 15ms
'a' finished.
```

Future `a` vẫn chạy một đoạn trước khi nhường quyền điều khiển cho `b`, vì nó
gọi `slow` trước khi từng gọi `trpl::sleep`, nhưng sau đó hai future đổi lượt
qua lại mỗi khi một trong hai chạm tới điểm await. Trong trường hợp này, ta đã
làm điều đó sau mỗi lời gọi `slow`, nhưng ta hoàn toàn có thể chia nhỏ công việc
theo bất kỳ cách nào hợp lý nhất với mình.

Tuy nhiên, ở đây chúng ta không thực sự muốn _ngủ_ (*sleep*): chúng ta muốn
tiến triển nhanh nhất có thể. Ta chỉ cần trả quyền điều khiển về cho runtime.
Ta có thể làm điều đó trực tiếp bằng hàm `trpl::yield_now`. Trong Listing
17-17, ta thay toàn bộ các lời gọi `trpl::sleep` đó bằng `trpl::yield_now`.

<Listing number="17-17" caption="Dùng `yield_now` để các thao tác luân phiên tiến triển" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-17/src/main.rs:yields}}
```

</Listing>

Đoạn code này vừa thể hiện rõ ràng hơn ý định thực sự vừa có thể nhanh hơn đáng
kể so với việc dùng `sleep`, bởi các bộ định thời (*timer*) như loại mà `sleep`
dùng thường có giới hạn về độ chi tiết của khoảng thời gian. Chẳng hạn, phiên
bản `sleep` mà ta đang dùng sẽ luôn ngủ ít nhất một mili-giây, ngay cả khi ta
truyền vào một `Duration` bằng một nano-giây. Một lần nữa, máy tính hiện đại
rất _nhanh_: chúng có thể làm được vô số việc trong một mili-giây!

Điều này có nghĩa là async vẫn có thể hữu ích ngay cả với các tác vụ
compute-bound, tuỳ thuộc vào những việc khác mà chương trình của bạn đang làm,
vì nó cung cấp một công cụ hữu ích để cấu trúc mối quan hệ giữa các phần khác
nhau của chương trình (nhưng phải trả chi phí cho phần overhead của máy trạng
thái async). Đây là một dạng _đa nhiệm hợp tác_ (_cooperative multitasking_),
nơi mỗi future có quyền quyết định khi nào nó nhường quyền điều khiển thông qua
các điểm await. Do đó mỗi future cũng có trách nhiệm tránh chặn quá lâu. Trong
một số hệ điều hành nhúng viết bằng Rust, đây là dạng đa nhiệm _duy nhất_!

Tất nhiên, trong code thực tế, bạn thường sẽ không xen kẽ lời gọi hàm với điểm
await trên từng dòng một. Dù việc nhường quyền điều khiển theo cách này tương
đối nhẹ, nó không phải là miễn phí. Trong nhiều trường hợp, cố chia nhỏ một tác
vụ compute-bound có thể khiến nó chậm đi đáng kể, nên đôi khi để một thao tác
chặn trong chốc lát lại tốt hơn cho hiệu năng _tổng thể_. Hãy luôn đo đạc để
xem nút thắt cổ chai hiệu năng thực sự của code nằm ở đâu. Tuy vậy, cơ chế nền
tảng này rất đáng để ghi nhớ nếu bạn _thấy_ nhiều công việc đang chạy tuần tự
trong khi bạn kỳ vọng chúng chạy đồng thời!

<a id="building-our-own-async-abstractions"></a>

### Tự xây dựng các lớp trừu tượng Async

Chúng ta cũng có thể kết hợp các future lại với nhau để tạo ra các mẫu thiết kế
mới. Chẳng hạn, ta có thể xây dựng một hàm `timeout` từ những khối dựng async
mà ta đã có sẵn. Khi hoàn thành, kết quả thu được lại là một khối dựng khác mà
ta có thể dùng để tạo ra thêm nhiều lớp trừu tượng async nữa.

Listing 17-18 minh hoạ cách chúng ta kỳ vọng hàm `timeout` này hoạt động với
một future chạy chậm.

<Listing number="17-18" caption="Dùng hàm `timeout` giả định của chúng ta để chạy một tác vụ chậm có giới hạn thời gian" file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch17-async-await/listing-17-18/src/main.rs:here}}
```

</Listing>

Hãy triển khai nó! Trước tiên, hãy nghĩ về API của `timeout`:

- Bản thân nó cần là một hàm async để ta có thể await nó.
- Tham số thứ nhất của nó là future cần chạy. Ta có thể làm cho nó generic để
  nó hoạt động được với bất kỳ future nào.
- Tham số thứ hai sẽ là thời gian chờ tối đa. Nếu dùng `Duration`, ta sẽ dễ
  dàng truyền tiếp nó cho `trpl::sleep`.
- Nó nên trả về một `Result`. Nếu future hoàn tất thành công, `Result` sẽ là
  `Ok` chứa giá trị do future tạo ra. Nếu hết thời gian chờ trước, `Result` sẽ
  là `Err` chứa khoảng thời gian mà timeout đã chờ.

Listing 17-19 cho thấy phần khai báo này.

<!-- This is not tested because it intentionally does not compile. -->

<Listing number="17-19" caption="Định nghĩa chữ ký hàm của `timeout`" file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch17-async-await/listing-17-19/src/main.rs:declaration}}
```

</Listing>

Chữ ký đó đáp ứng các mục tiêu của chúng ta về mặt kiểu dữ liệu. Bây giờ hãy
nghĩ về _hành vi_ ta cần: ta muốn cho future được truyền vào chạy đua với
khoảng thời gian chờ. Ta có thể dùng `trpl::sleep` để tạo một future hẹn giờ
từ `Duration`, và dùng `trpl::select` để chạy bộ hẹn giờ đó cùng với future mà
bên gọi truyền vào.

Trong Listing 17-20, chúng ta triển khai `timeout` bằng cách `match` trên kết
quả của việc await `trpl::select`.

<Listing number="17-20" caption="Định nghĩa `timeout` bằng `select` và `sleep`" file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch17-async-await/listing-17-20/src/main.rs:implementation}}
```

</Listing>

Cách triển khai của `trpl::select` không công bằng: nó luôn poll các đối số
theo đúng thứ tự mà chúng được truyền vào (một số bản triển khai `select` khác
sẽ chọn ngẫu nhiên đối số nào được poll trước). Do đó, ta truyền
`future_to_try` vào `select` trước để nó có cơ hội hoàn tất ngay cả khi
`max_time` là một khoảng thời gian rất ngắn. Nếu `future_to_try` hoàn tất trước,
`select` sẽ trả về `Left` chứa đầu ra từ `future_to_try`. Nếu `timer` hoàn tất
trước, `select` sẽ trả về `Right` chứa đầu ra `()` của bộ hẹn giờ.

Nếu `future_to_try` thành công và ta nhận được `Left(output)`, ta trả về
`Ok(output)`. Ngược lại, nếu bộ hẹn giờ ngủ hết giờ trước và ta nhận được
`Right(())`, ta bỏ qua `()` bằng `_` và trả về `Err(max_time)`.

Với từng đó thôi, ta đã có một hàm `timeout` chạy được, được xây dựng từ hai
hàm trợ giúp async khác. Nếu chạy đoạn code, nó sẽ in ra nhánh lỗi sau khi hết
thời gian chờ:

```text
Failed after 2 seconds
```

Vì future kết hợp được với các future khác, bạn có thể tạo ra những công cụ cực
kỳ mạnh mẽ từ các khối dựng async nhỏ hơn. Chẳng hạn, bạn có thể dùng chính
cách tiếp cận này để kết hợp timeout với cơ chế thử lại (*retry*), rồi dùng
chúng với những tác vụ như lời gọi mạng (như trong Listing 17-5).

Trong thực tế, bạn thường sẽ làm việc trực tiếp với `async` và `await`, và thứ
yếu là với các hàm như `select` cùng các macro như macro `join!` để kiểm soát
cách các future ngoài cùng được thực thi.

Đến đây, chúng ta đã thấy nhiều cách làm việc với nhiều future cùng lúc. Tiếp
theo, hãy xem cách ta có thể làm việc với nhiều future nối tiếp nhau theo thời
gian bằng _stream_.

[async-program]: ch17-01-futures-and-syntax.html#our-first-async-program
