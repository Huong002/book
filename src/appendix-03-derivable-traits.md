<a id="appendix-c-derivable-traits"></a>

## Phụ lục C: Các trait có thể derive

Ở nhiều nơi trong cuốn sách, chúng ta đã thảo luận về attribute `derive`, mà bạn
có thể gắn vào định nghĩa của một struct hoặc enum. Attribute `derive` sinh ra
mã nguồn triển khai một trait với phần cài đặt mặc định riêng cho kiểu mà bạn đã
chú thích bằng cú pháp `derive`.

Trong phụ lục này, chúng tôi cung cấp tài liệu tra cứu về tất cả các trait
trong thư viện chuẩn mà bạn có thể sử dụng cùng `derive`. Mỗi phần sẽ trình
bày:

- Những toán tử và method nào sẽ được kích hoạt khi derive trait này
- Phần triển khai của trait do `derive` tạo ra thực hiện điều gì
- Việc triển khai trait mang ý nghĩa gì đối với kiểu dữ liệu
- Các điều kiện cho phép hoặc không cho phép bạn triển khai trait
- Các ví dụ về thao tác đòi hỏi trait đó

Nếu bạn muốn hành vi khác với hành vi mặc định do attribute `derive` cung cấp,
hãy tham khảo [tài liệu thư viện chuẩn](../std/index.html)<!-- ignore --> cho
từng trait để biết chi tiết cách tự triển khai chúng thủ công.

Các trait được liệt kê ở đây là những trait duy nhất do thư viện chuẩn định
nghĩa mà có thể triển khai trên kiểu của bạn bằng `derive`. Những trait khác
trong thư viện chuẩn không có hành vi mặc định hợp lý chung, nên bạn cần tự
triển khai chúng theo cách phù hợp với mục tiêu của mình.

Một ví dụ về trait không thể derive là `Display`, vốn xử lý việc định dạng hiển
thị cho người dùng cuối. Bạn luôn phải cân nhắc cách hiển thị phù hợp cho một
kiểu đối với người dùng cuối: người dùng cuối nên được phép thấy những phần nào
của kiểu? Họ sẽ thấy phần nào hữu ích? Định dạng dữ liệu nào sẽ phù hợp nhất
với họ? Compiler của Rust không có thông tin ngữ cảnh đó, nên nó không thể
cung cấp hành vi mặc định thích hợp thay cho bạn.

Danh sách các trait có thể derive trong phụ lục này không phải là danh sách cố
định: các thư viện có thể triển khai `derive` cho những trait riêng của họ,
khiến danh sách trait bạn có thể dùng với `derive` hoàn toàn mở rộng được. Việc
triển khai `derive` sử dụng procedural macro, nội dung này được trình bày trong
mục [“Macro `derive` tuỳ chỉnh”][custom-derive-macros]<!-- ignore --> ở Chương 20.

<a id="debug-for-programmer-output"></a>

### `Debug` cho đầu ra dành cho lập trình viên

Trait `Debug` kích hoạt định dạng gỡ lỗi trong chuỗi định dạng (format string),
được bạn chỉ định bằng cách thêm `:?` vào bên trong cặp dấu `{}`.

Trait `Debug` cho phép bạn in các thực thể của một kiểu để phục vụ mục đích gỡ
lỗi (debug), giúp bạn và các lập trình viên khác khi dùng kiểu dữ liệu của bạn có
thể kiểm tra giá trị của một thực thể tại một thời điểm cụ thể trong quá trình
chạy chương trình.

Ví dụ, trait `Debug` là bắt buộc khi sử dụng macro `assert_eq!`. Macro này sẽ
in ra giá trị của các thực thể được truyền vào làm đối số nếu phép kiểm tra bằng
nhau thất bại, để lập trình viên thấy được lý do hai thực thể đó không bằng
nhau.

<a id="partialeq-and-eq-for-equality-comparisons"></a>

### `PartialEq` và `Eq` cho phép so sánh bằng

Trait `PartialEq` cho phép bạn so sánh các thực thể của một kiểu để kiểm tra
tính bằng nhau và kích hoạt việc sử dụng các toán tử `==` và `!=`.

Khi derive `PartialEq`, method `eq` sẽ được triển khai. Khi `PartialEq` được
derive trên struct, hai thực thể chỉ bằng nhau nếu _tất cả_ các trường đều bằng
nhau, và hai thực thể không bằng nhau nếu _bất kỳ_ trường nào không bằng nhau.
Khi derive trên enum, mỗi variant bằng chính nó và không bằng các variant khác.

Ví dụ, trait `PartialEq` là bắt buộc khi dùng macro `assert_eq!`, vì macro này
cần có khả năng so sánh hai thực thể của một kiểu xem có bằng nhau hay không.

Trait `Eq` không có method nào. Mục đích của nó là đánh dấu rằng với mọi giá trị
của kiểu được chú thích, giá trị đó luôn bằng chính nó. Trait `Eq` chỉ có thể áp
dụng cho những kiểu cũng đã triển khai `PartialEq`, mặc dù không phải mọi kiểu
triển khai `PartialEq` đều có thể triển khai `Eq`. Một ví dụ điển hình là các
kiểu số thực dấu phẩy động: quy chuẩn của số thực dấu phẩy động quy định rằng
hai giá trị không phải là số (`NaN`) không bằng nhau.

Một ví dụ về trường hợp cần đến `Eq` là các khoá (key) trong `HashMap<K, V>`, để
`HashMap<K, V>` có thể xác định xem hai khoá có giống nhau hay không.

<a id="partialord-and-ord-for-ordering-comparisons"></a>

### `PartialOrd` và `Ord` cho phép so sánh thứ tự

Trait `PartialOrd` cho phép bạn so sánh các thực thể của một kiểu để phục vụ
việc sắp xếp. Một kiểu triển khai `PartialOrd` có thể được dùng với các toán tử
`<`, `>`, `<=`, và `>=`. Bạn chỉ có thể áp dụng trait `PartialOrd` cho các kiểu
đã triển khai `PartialEq`.

Khi derive `PartialOrd`, method `partial_cmp` sẽ được triển khai; method này
trả về một `Option<Ordering>` và sẽ là `None` khi các giá trị đưa vào không
tạo ra được một thứ tự xác định. Một ví dụ về giá trị không có thứ tự so sánh,
ngay cả khi hầu hết các giá trị khác cùng kiểu đều so sánh được, là giá trị số
thực `NaN`. Gọi `partial_cmp` với bất kỳ số thực dấu phẩy động nào và giá trị
`NaN` sẽ trả về `None`.

Khi được derive trên struct, `PartialOrd` so sánh hai thực thể bằng cách lần
lượt so sánh giá trị trong từng trường theo đúng thứ tự các trường xuất hiện
trong định nghĩa struct. Khi được derive trên enum, các variant khai báo trước
trong định nghĩa enum được coi là nhỏ hơn các variant liệt kê sau.

Ví dụ, trait `PartialOrd` được yêu cầu bởi method `gen_range` từ crate `rand`
dùng để sinh một giá trị ngẫu nhiên trong khoảng được chỉ định bởi một biểu thức
range.

Trait `Ord` đảm bảo với bạn rằng với bất kỳ hai giá trị nào của kiểu được chú
thích, luôn tồn tại một thứ tự hợp lệ. Trait `Ord` triển khai method `cmp`, trả
về `Ordering` thay vì `Option<Ordering>` vì một thứ tự hợp lệ luôn luôn tồn
tại. Bạn chỉ có thể áp dụng trait `Ord` cho các kiểu đã triển khai cả
`PartialOrd` và `Eq` (và `Eq` lại yêu cầu `PartialEq`). Khi được derive trên
struct và enum, `cmp` hoạt động tương tự như phần triển khai được derive cho
`partial_cmp` với `PartialOrd`.

Một ví dụ về trường hợp cần `Ord` là khi lưu trữ giá trị trong `BTreeSet<T>`,
một cấu trúc dữ liệu lưu dữ liệu dựa trên thứ tự sắp xếp của các giá trị.

<a id="clone-and-copy-for-duplicating-values"></a>

### `Clone` và `Copy` cho việc sao chép giá trị

Trait `Clone` cho phép bạn tạo một bản sao sâu (deep copy) một cách tường minh
cho một giá trị, và quá trình nhân bản này có thể bao gồm việc chạy mã tuỳ ý
cũng như sao chép dữ liệu trên heap. Xem mục [“Biến và dữ liệu tương tác với
Clone”][variables-and-data-interacting-with-clone]<!-- ignore --> ở Chương 4 để
biết thêm thông tin về `Clone`.

Khi derive `Clone`, method `clone` sẽ được triển khai; khi triển khai cho toàn
bộ kiểu, nó gọi `clone` lên từng thành phần của kiểu đó. Điều này có nghĩa là
tất cả các trường hoặc giá trị bên trong kiểu cũng phải triển khai `Clone` thì
mới có thể derive `Clone`.

Ví dụ về trường hợp cần `Clone` là khi gọi method `to_vec` trên một slice.
Slice không sở hữu các thực thể kiểu mà nó chứa, nhưng vector được trả về từ
`to_vec` sẽ cần sở hữu các thực thể của nó, vì vậy `to_vec` gọi `clone` trên
từng phần tử. Do đó, kiểu dữ liệu được lưu trong slice phải triển khai `Clone`.

Trait `Copy` cho phép bạn nhân bản một giá trị bằng cách chỉ sao chép các bit
được lưu trên stack; không cần chạy bất kỳ đoạn mã tuỳ ý nào. Xem mục [“Dữ liệu
chỉ trên Stack: Copy”][stack-only-data-copy]<!-- ignore --> ở Chương 4 để biết
thêm thông tin về `Copy`.

Trait `Copy` không định nghĩa bất kỳ method nào nhằm ngăn lập trình viên nạp
chồng các method đó và làm phá vỡ giả định rằng không có mã tuỳ ý nào được thực
thi. Nhờ vậy, mọi lập trình viên đều có thể tin chắc rằng việc sao chép một giá
trị sẽ diễn ra rất nhanh.

Bạn có thể derive `Copy` trên bất kỳ kiểu nào mà toàn bộ các thành phần của nó
đều triển khai `Copy`. Một kiểu triển khai `Copy` cũng bắt buộc phải triển khai
`Clone`, bởi vì một kiểu triển khai `Copy` có sẵn một phần triển khai `Clone`
tầm thường thực hiện cùng công việc như `Copy`.

Trait `Copy` hiếm khi là điều kiện bắt buộc; các kiểu triển khai `Copy` có sẵn
các tối ưu hoá, nghĩa là bạn không phải gọi `clone`, giúp mã nguồn gọn gàng
hơn.

Mọi thứ làm được với `Copy` bạn đều có thể làm với `Clone`, nhưng mã nguồn có
thể chạy chậm hơn hoặc phải gọi `clone` ở nhiều nơi.

<a id="hash-for-mapping-a-value-to-a-value-of-fixed-size"></a>

### `Hash` cho việc ánh xạ giá trị sang giá trị có kích thước cố định

Trait `Hash` cho phép bạn lấy một thực thể của một kiểu có kích thước tuỳ ý và
ánh xạ thực thể đó sang một giá trị có kích thước cố định bằng hàm băm (hash
function). Khi derive `Hash`, method `hash` sẽ được triển khai. Phần triển khai
được derive của method `hash` kết hợp kết quả của việc gọi `hash` trên từng
thành phần của kiểu, nghĩa là mọi trường hoặc giá trị bên trong cũng phải triển
khai `Hash` để có thể derive `Hash`.

Một ví dụ về trường hợp cần `Hash` là khi lưu trữ các khoá trong `HashMap<K, V>`
để lưu dữ liệu một cách hiệu quả.

<a id="default-for-default-values"></a>

### `Default` cho giá trị mặc định

Trait `Default` cho phép bạn tạo một giá trị mặc định cho một kiểu. Khi derive
`Default`, hàm `default` sẽ được triển khai. Phần triển khai được derive của hàm
`default` gọi hàm `default` trên từng thành phần của kiểu, nghĩa là tất cả các
trường hoặc giá trị trong kiểu cũng phải triển khai `Default` để có thể derive
`Default`.

Hàm `Default::default` thường được dùng kết hợp với cú pháp cập nhật struct
(struct update syntax) đã thảo luận trong mục [“Tạo thực thể từ các thực thể
khác bằng cú pháp Struct
Update”][creating-instances-from-other-instances-with-struct-update-syntax]<!--
ignore --> ở Chương 5. Bạn có thể tuỳ chỉnh một vài trường của struct rồi thiết
lập và dùng giá trị mặc định cho phần còn lại của các trường bằng
`..Default::default()`.

Ví dụ, trait `Default` là bắt buộc khi bạn dùng method `unwrap_or_default` trên
các thực thể `Option<T>`. Nếu `Option<T>` là `None`, method
`unwrap_or_default` sẽ trả về kết quả của `Default::default` cho kiểu `T` được
lưu bên trong `Option<T>`.

[creating-instances-from-other-instances-with-struct-update-syntax]: ch05-01-defining-structs.html#creating-instances-from-other-instances-with-struct-update-syntax
[stack-only-data-copy]: ch04-01-what-is-ownership.html#stack-only-data-copy
[variables-and-data-interacting-with-clone]: ch04-01-what-is-ownership.html#variables-and-data-interacting-with-clone
[custom-derive-macros]: ch20-05-macros.html#custom-derive-macros
