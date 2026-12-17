<!-- Old headings. Do not remove or links may break. -->

<a id="extensible-concurrency-with-the-sync-and-send-traits"></a>
<a id="extensible-concurrency-with-the-send-and-sync-traits"></a>
<a id="extensible-concurrency-with-send-and-sync"></a>

## Lập trình đồng thời có thể mở rộng với `Send` và `Sync`

Một điều thú vị là hầu hết mọi tính năng concurrency mà chúng ta đã thảo luận
từ đầu chương đến giờ đều thuộc về thư viện chuẩn, chứ không phải bản thân ngôn
ngữ. Các lựa chọn của bạn để xử lý concurrency không bị giới hạn trong phạm vi
ngôn ngữ hay thư viện chuẩn; bạn hoàn toàn có thể tự viết các tính năng
concurrency của riêng mình hoặc sử dụng những tính năng do người khác viết.

Tuy nhiên, trong số các khái niệm concurrency cốt lõi được tích hợp sẵn vào
ngôn ngữ thay vì thư viện chuẩn có hai trait trong `std::marker` là `Send` và
`Sync`.

<!-- Old headings. Do not remove or links may break. -->

<a id="allowing-transference-of-ownership-between-threads-with-send"></a>
<a id="transferring-ownership-between-threads"></a>

### Chuyển Ownership giữa các Thread

Marker trait `Send` biểu thị rằng ownership của các giá trị thuộc kiểu
implement `Send` có thể được chuyển giao giữa các thread. Hầu như mọi kiểu trong
Rust đều implement `Send`, nhưng có một vài ngoại lệ, bao gồm `Rc<T>`: kiểu này
không thể implement `Send` bởi vì nếu bạn clone một giá trị `Rc<T>` rồi cố
chuyển ownership của bản clone sang một thread khác, cả hai thread có thể cập
nhật bộ đếm tham chiếu cùng một lúc. Vì lý do đó, `Rc<T>` được cài đặt để dùng
trong các tình huống đơn luồng, nơi bạn không muốn phải trả chi phí hiệu năng
cho tính an toàn thread.

Nhờ vậy, hệ thống kiểu và các trait bound của Rust đảm bảo rằng bạn không bao
giờ có thể vô tình gửi một giá trị `Rc<T>` qua các thread một cách thiếu an
toàn. Khi chúng ta thử làm điều này ở Listing 16-14, ta đã nhận được lỗi
`` the trait `Send` is not implemented for `Rc<Mutex<i32>>` `` (trait `Send`
chưa được implement cho `Rc<Mutex<i32>>`). Khi chuyển sang dùng `Arc<T>`, vốn
có implement `Send`, đoạn code đã biên dịch thành công.

Bất kỳ kiểu nào được cấu thành hoàn toàn từ các kiểu `Send` cũng tự động được
đánh dấu là `Send`. Hầu hết mọi kiểu nguyên thuỷ đều là `Send`, ngoại trừ raw
pointer, thứ mà chúng ta sẽ thảo luận ở Chương 20.

<!-- Old headings. Do not remove or links may break. -->

<a id="allowing-access-from-multiple-threads-with-sync"></a>
<a id="accessing-from-multiple-threads"></a>

### Truy cập từ nhiều Thread

Marker trait `Sync` biểu thị rằng một kiểu implement `Sync` sẽ an toàn khi được
tham chiếu từ nhiều thread. Nói cách khác, bất kỳ kiểu `T` nào cũng implement
`Sync` nếu `&T` (một immutable reference tới `T`) implement `Send`, nghĩa là
reference đó có thể được gửi một cách an toàn sang thread khác. Tương tự `Send`,
mọi kiểu nguyên thuỷ đều implement `Sync`, và những kiểu được cấu thành hoàn
toàn từ các kiểu implement `Sync` cũng implement `Sync`.

Smart pointer `Rc<T>` cũng không implement `Sync` vì cùng lý do mà nó không
implement `Send`. Kiểu `RefCell<T>` (mà ta đã nói ở Chương 15) và họ các kiểu
`Cell<T>` liên quan cũng không implement `Sync`. Cơ chế kiểm tra borrowing tại
runtime mà `RefCell<T>` thực hiện không an toàn cho thread. Smart pointer
`Mutex<T>` có implement `Sync` và có thể được dùng để chia sẻ quyền truy cập
với nhiều thread, như bạn đã thấy ở mục [“Chia sẻ quyền truy cập tới
`Mutex<T>`”][shared-access]<!-- ignore -->.

<a id="implementing-send-and-sync-manually-is-unsafe"></a>

### Tự implement `Send` và `Sync` là Unsafe

Vì các kiểu được cấu thành hoàn toàn từ những kiểu khác có implement trait
`Send` và `Sync` cũng tự động implement `Send` và `Sync`, chúng ta không phải
tự tay implement hai trait đó. Là các marker trait, chúng thậm chí không có
bất kỳ method nào cần cài đặt. Chúng chỉ hữu ích trong việc thực thi các bất
biến (*invariant*) liên quan đến concurrency.

Việc tự tay implement các trait này đòi hỏi phải viết code Rust `unsafe`. Chúng
ta sẽ nói về việc sử dụng code Rust `unsafe` ở Chương 20; tại thời điểm này,
điều quan trọng cần biết là việc xây dựng các kiểu đồng thời mới không được
cấu thành từ các thành phần `Send` và `Sync` đòi hỏi sự suy xét cẩn trọng để
duy trì các đảm bảo về an toàn. [“The Rustonomicon”][nomicon] có thêm thông
tin chi tiết về những đảm bảo này và cách duy trì chúng.

<a id="summary"></a>

## Tổng kết

Đây chưa phải là phần cuối cùng bạn gặp về concurrency trong cuốn sách này:
chương tiếp theo sẽ tập trung vào lập trình async (*bất đồng bộ*), và dự án ở
Chương 21 sẽ áp dụng các khái niệm trong chương này vào một tình huống thực tế
hơn so với những ví dụ nhỏ được thảo luận ở đây.

Như đã đề cập trước đó, vì chỉ có rất ít phần trong cách Rust xử lý concurrency
nằm trực tiếp trong ngôn ngữ, nhiều giải pháp concurrency được cài đặt dưới
dạng các crate. Những crate này phát triển nhanh hơn thư viện chuẩn, nên bạn
hãy nhớ tìm kiếm trực tuyến các crate mới nhất, hiện đại nhất để sử dụng trong
các tình huống đa luồng.

Thư viện chuẩn của Rust cung cấp channel để truyền thông điệp cùng các kiểu
smart pointer như `Mutex<T>` và `Arc<T>`, vốn an toàn để sử dụng trong ngữ
cảnh đồng thời. Hệ thống kiểu và borrow checker đảm bảo rằng đoạn code sử dụng
các giải pháp này sẽ không vướng phải data race hay reference không hợp lệ. Một
khi code của bạn đã biên dịch thành công, bạn có thể yên tâm rằng nó sẽ chạy
êm ả trên nhiều thread mà không mắc phải những loại bug khó truy vết thường
gặp ở các ngôn ngữ khác. Lập trình đồng thời không còn là khái niệm đáng sợ
nữa: hãy mạnh dạn viết các chương trình đồng thời của bạn mà không chút lo âu!

[shared-access]: ch16-03-shared-state.html#shared-access-to-mutext
[nomicon]: ../nomicon/index.html
