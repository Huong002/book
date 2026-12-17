<a id="using-threads-to-run-code-simultaneously"></a>

## Dùng Thread để chạy code đồng thời

Trong hầu hết các hệ điều hành hiện đại, code của một chương trình đang chạy được
thực thi trong một _process_ (*tiến trình*), và hệ điều hành sẽ quản lý nhiều
process cùng một lúc. Bên trong một chương trình, bạn cũng có thể có các phần
độc lập chạy đồng thời với nhau. Tính năng chạy các phần độc lập này được gọi
là _thread_ (*luồng*). Ví dụ, một web server có thể có nhiều thread để phản hồi
nhiều request cùng một lúc.

Việc tách phần tính toán trong chương trình thành nhiều thread để chạy đồng thời
nhiều tác vụ có thể cải thiện hiệu năng, nhưng cũng làm tăng độ phức tạp. Vì các
thread có thể chạy cùng lúc, không có gì đảm bảo sẵn về thứ tự thực thi các
đoạn code nằm trên các thread khác nhau. Điều này có thể dẫn đến những vấn đề
như:

- Race condition, khi các thread truy cập dữ liệu hoặc tài nguyên theo một thứ
  tự không nhất quán
- Deadlock, khi hai thread chờ lẫn nhau, khiến cả hai đều không thể tiếp tục
- Những bug chỉ xảy ra trong một số tình huống nhất định và rất khó tái hiện
  cũng như sửa chữa một cách triệt để

Rust cố gắng giảm thiểu các tác động tiêu cực khi sử dụng thread, nhưng lập trình
trong ngữ cảnh đa luồng (*multithreaded*) vẫn đòi hỏi sự cân nhắc kỹ lưỡng và
cấu trúc code khác so với các chương trình chạy trên một thread duy nhất.

Các ngôn ngữ lập trình triển khai thread theo một vài cách khác nhau, và nhiều
hệ điều hành cung cấp một API để ngôn ngữ lập trình có thể gọi nhằm tạo thread
mới. Thư viện chuẩn của Rust sử dụng mô hình triển khai thread _1:1_, theo đó
chương trình sử dụng một thread của hệ điều hành cho mỗi thread của ngôn ngữ.
Có những crate triển khai các mô hình threading khác với những đánh đổi khác so
với mô hình 1:1. (Hệ thống async của Rust, mà chúng ta sẽ tìm hiểu ở chương
tiếp theo, cũng cung cấp một cách tiếp cận khác cho concurrency.)

<a id="creating-a-new-thread-with-spawn"></a>

### Tạo một Thread mới với `spawn`

Để tạo một thread mới, chúng ta gọi hàm `thread::spawn` và truyền cho nó một
closure (chúng ta đã nói về closure ở Chương 13) chứa đoạn code ta muốn chạy
trong thread mới. Ví dụ ở Listing 16-1 in ra một số dòng chữ từ main thread
(*thread chính*) và những dòng khác từ một thread mới.

<Listing number="16-1" file-name="src/main.rs" caption="Tạo một thread mới để in ra nội dung này trong khi main thread in ra nội dung khác">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-01/src/main.rs}}
```

</Listing>

Lưu ý rằng khi main thread của một chương trình Rust kết thúc, mọi thread được
spawn (*tạo ra*) đều bị tắt, bất kể chúng đã chạy xong hay chưa. Kết quả in ra
của chương trình này có thể hơi khác nhau mỗi lần chạy, nhưng nhìn chung sẽ
giống như sau:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the main thread!
hi number 1 from the spawned thread!
hi number 2 from the main thread!
hi number 2 from the spawned thread!
hi number 3 from the main thread!
hi number 3 from the spawned thread!
hi number 4 from the main thread!
hi number 4 from the spawned thread!
hi number 5 from the spawned thread!
```

Các lời gọi `thread::sleep` buộc một thread tạm dừng thực thi trong một khoảng
thời gian ngắn, nhường cho một thread khác chạy. Các thread có thể sẽ thay phiên
nhau chạy, nhưng điều đó không được đảm bảo: nó phụ thuộc vào cách hệ điều hành
của bạn lập lịch cho các thread. Trong lần chạy này, main thread đã in ra trước,
dù câu lệnh in của spawned thread nằm trước trong mã nguồn. Và dù chúng ta bảo
spawned thread in đến khi `i` bằng `9`, nó mới chỉ chạy tới `5` trước khi main
thread kết thúc.

Nếu bạn chạy đoạn code này và chỉ thấy output từ main thread, hoặc không thấy sự
xen kẽ nào, hãy thử tăng các con số trong khoảng lặp (*range*) lên để tạo thêm
cơ hội cho hệ điều hành chuyển đổi qua lại giữa các thread.

<!-- Old headings. Do not remove or links may break. -->

<a id="waiting-for-all-threads-to-finish-using-join-handles"></a>
<a id="waiting-for-all-threads-to-finish"></a>

### Chờ tất cả các Thread hoàn tất

Đoạn code trong Listing 16-1 không chỉ thường xuyên làm spawned thread dừng
sớm do main thread kết thúc, mà vì không có đảm bảo nào về thứ tự chạy của các
thread, chúng ta thậm chí không thể đảm bảo spawned thread sẽ được chạy chút nào!

Ta có thể khắc phục vấn đề spawned thread không được chạy hoặc bị dừng sớm bằng
cách lưu giá trị trả về của `thread::spawn` vào một biến. Kiểu trả về của
`thread::spawn` là `JoinHandle<T>`. `JoinHandle<T>` là một giá trị sở hữu
(*owned value*), và khi gọi method `join` trên nó, chương trình sẽ chờ cho đến
khi thread tương ứng kết thúc. Listing 16-2 minh hoạ cách sử dụng
`JoinHandle<T>` của thread chúng ta đã tạo ở Listing 16-1 và cách gọi `join` để
đảm bảo spawned thread hoàn tất trước khi `main` thoát.

<Listing number="16-2" file-name="src/main.rs" caption="Lưu `JoinHandle<T>` từ `thread::spawn` để đảm bảo thread chạy đến khi hoàn tất">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-02/src/main.rs}}
```

</Listing>

Việc gọi `join` trên handle sẽ chặn (*block*) thread đang chạy hiện tại cho đến
khi thread mà handle đó đại diện kết thúc. _Chặn_ (_blocking_) một thread có
nghĩa là thread đó không được thực hiện công việc hay thoát ra. Vì chúng ta đặt
lời gọi `join` sau vòng lặp `for` của main thread, việc chạy Listing 16-2 sẽ
cho ra kết quả tương tự như sau:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the main thread!
hi number 2 from the main thread!
hi number 1 from the spawned thread!
hi number 3 from the main thread!
hi number 2 from the spawned thread!
hi number 4 from the main thread!
hi number 3 from the spawned thread!
hi number 4 from the spawned thread!
hi number 5 from the spawned thread!
hi number 6 from the spawned thread!
hi number 7 from the spawned thread!
hi number 8 from the spawned thread!
hi number 9 from the spawned thread!
```

Hai thread tiếp tục chạy xen kẽ nhau, nhưng main thread chờ lại nhờ lời gọi
`handle.join()` và không kết thúc cho tới khi spawned thread chạy xong.

Nhưng hãy xem điều gì xảy ra nếu thay vào đó ta chuyển `handle.join()` lên
trước vòng lặp `for` trong `main`, như thế này:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/no-listing-01-join-too-early/src/main.rs}}
```

</Listing>

Main thread sẽ chờ spawned thread kết thúc rồi mới chạy vòng lặp `for` của nó,
do đó output sẽ không còn xen kẽ nữa, như minh hoạ ở đây:

<!-- Not extracting output because changes to this output aren't significant;
the changes are likely to be due to the threads running differently rather than
changes in the compiler -->

```text
hi number 1 from the spawned thread!
hi number 2 from the spawned thread!
hi number 3 from the spawned thread!
hi number 4 from the spawned thread!
hi number 5 from the spawned thread!
hi number 6 from the spawned thread!
hi number 7 from the spawned thread!
hi number 8 from the spawned thread!
hi number 9 from the spawned thread!
hi number 1 from the main thread!
hi number 2 from the main thread!
hi number 3 from the main thread!
hi number 4 from the main thread!
```

Những chi tiết nhỏ, chẳng hạn như vị trí gọi `join`, có thể ảnh hưởng đến việc
các thread của bạn có chạy cùng lúc hay không.

<a id="using-move-closures-with-threads"></a>

### Dùng `move` Closure với Thread

Chúng ta thường dùng từ khoá `move` với các closure truyền vào `thread::spawn`
bởi khi đó closure sẽ lấy ownership của những giá trị mà nó sử dụng từ môi
trường, qua đó chuyển ownership của các giá trị đó từ thread này sang thread
khác. Trong phần [“Capture Reference hoặc chuyển Ownership”][capture]<!-- ignore
--> ở Chương 13, chúng ta đã bàn về `move` trong ngữ cảnh closure. Bây giờ chúng
ta sẽ tập trung sâu hơn vào sự tương tác giữa `move` và `thread::spawn`.

Hãy để ý ở Listing 16-1, closure mà ta truyền cho `thread::spawn` không nhận
tham số nào: chúng ta không dùng bất kỳ dữ liệu nào từ main thread trong đoạn
code của spawned thread. Để dùng dữ liệu từ main thread trong spawned thread,
closure của spawned thread phải capture các giá trị mà nó cần. Listing 16-3
minh hoạ một nỗ lực tạo một vector ở main thread rồi sử dụng nó trong spawned
thread. Tuy nhiên, đoạn code này chưa hoạt động được, như bạn sẽ thấy ngay sau
đây.

<Listing number="16-3" file-name="src/main.rs" caption="Thử sử dụng một vector được tạo bởi main thread trong một thread khác">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-03/src/main.rs}}
```

</Listing>

Closure có sử dụng `v`, nên nó sẽ capture `v` và đưa vào môi trường của closure.
Vì `thread::spawn` chạy closure này trong một thread mới, đáng lẽ ta phải truy
cập được `v` bên trong thread mới đó. Nhưng khi biên dịch ví dụ này, ta nhận
được lỗi sau:

```console
{{#include ../listings/ch16-fearless-concurrency/listing-16-03/output.txt}}
```

Rust _suy luận_ cách capture `v`, và vì `println!` chỉ cần một reference tới
`v`, closure cố gắng mượn `v`. Tuy nhiên, có một vấn đề: Rust không thể biết
spawned thread sẽ chạy trong bao lâu, nên nó không biết liệu reference tới `v`
có luôn hợp lệ hay không.

Listing 16-4 đưa ra một kịch bản dễ thấy hơn nơi reference tới `v` sẽ không còn
hợp lệ.

<Listing number="16-4" file-name="src/main.rs" caption="Một thread với closure cố capture reference tới `v` từ main thread vốn sẽ drop `v`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-04/src/main.rs}}
```

</Listing>

Nếu Rust cho phép chạy đoạn code này, hoàn toàn có khả năng spawned thread bị
đẩy ngay vào chạy nền mà chưa thực thi chút nào. Bên trong spawned thread đang
giữ một reference tới `v`, nhưng main thread lập tức giải phóng `v` bằng hàm
`drop` mà chúng ta đã thảo luận ở Chương 15. Sau đó, khi spawned thread bắt đầu
thực thi, `v` không còn hợp lệ nữa, kéo theo reference tới nó cũng không hợp lệ.
Nguy to!

Để sửa lỗi compiler ở Listing 16-3, ta có thể làm theo gợi ý trong thông báo
lỗi:

<!-- manual-regeneration
after automatic regeneration, look at listings/ch16-fearless-concurrency/listing-16-03/output.txt and copy the relevant part
-->

```text
help: to force the closure to take ownership of `v` (and any other referenced variables), use the `move` keyword
  |
6 |     let handle = thread::spawn(move || {
  |                                ++++
```

Bằng cách thêm từ khoá `move` trước closure, chúng ta buộc closure lấy
ownership của các giá trị mà nó đang sử dụng thay vì để Rust tự suy luận rằng
nó chỉ cần mượn các giá trị đó. Bản chỉnh sửa cho Listing 16-3 trong Listing
16-5 sẽ biên dịch và chạy đúng như ý định của chúng ta.

<Listing number="16-5" file-name="src/main.rs" caption="Dùng từ khoá `move` để buộc closure lấy ownership của các giá trị mà nó sử dụng">

```rust
{{#rustdoc_include ../listings/ch16-fearless-concurrency/listing-16-05/src/main.rs}}
```

</Listing>

Bạn có thể muốn thử cách tương tự để sửa đoạn code ở Listing 16-4 — nơi main
thread gọi `drop` — bằng cách dùng một `move` closure. Tuy nhiên, cách sửa này
sẽ không hiệu quả vì điều mà Listing 16-4 cố làm bị cấm bởi một lý do khác. Nếu
thêm `move` vào closure, ta sẽ move `v` vào môi trường của closure, và khi đó ta
không thể gọi `drop` trên `v` ở main thread được nữa. Thay vào đó, ta sẽ nhận
được lỗi biên dịch sau:

```console
{{#include ../listings/ch16-fearless-concurrency/output-only-01-move-drop/output.txt}}
```

Các quy tắc ownership của Rust lại một lần nữa cứu chúng ta! Ta gặp lỗi ở
Listing 16-3 vì Rust giữ thái độ thận trọng khi chỉ mượn `v` cho thread, đồng
nghĩa với việc về mặt lý thuyết, main thread có thể làm mất hiệu lực reference
của spawned thread. Khi bảo Rust chuyển ownership của `v` sang spawned thread,
chúng ta đang đảm bảo với Rust rằng main thread sẽ không dùng `v` nữa. Nếu ta
sửa Listing 16-4 theo cách tương tự, ta lại vi phạm quy tắc ownership khi cố
dùng `v` trong main thread. Từ khoá `move` ghi đè mặc định thận trọng là mượn
(*borrowing*) của Rust; chứ nó không cho phép ta vi phạm các quy tắc ownership.

Giờ đây chúng ta đã nắm được thread là gì và các method mà API của thread cung
cấp, hãy cùng xem xét một số tình huống mà ta có thể áp dụng thread.

[capture]: ch13-01-closures.html#capturing-references-or-moving-ownership
