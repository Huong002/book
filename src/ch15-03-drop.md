<a id="running-code-on-cleanup-with-the-drop-trait"></a>

## Chạy code dọn dẹp với Trait `Drop`

Trait quan trọng thứ hai đối với mẫu thiết kế smart pointer là `Drop`, cho phép
bạn tuỳ chỉnh điều gì sẽ xảy ra khi một giá trị sắp ra khỏi scope. Bạn có thể
cung cấp phần implement cho trait `Drop` trên bất kỳ kiểu nào, và đoạn code đó
có thể được dùng để giải phóng các tài nguyên như file hoặc kết nối mạng.

Chúng ta giới thiệu `Drop` trong ngữ cảnh smart pointer vì chức năng của trait
`Drop` gần như luôn được dùng khi implement một smart pointer. Chẳng hạn, khi
một `Box<T>` bị drop, nó sẽ giải phóng vùng nhớ trên heap mà box đó trỏ tới.

Ở một số ngôn ngữ, với một số kiểu dữ liệu nhất định, lập trình viên phải tự
gọi hàm giải phóng bộ nhớ hoặc tài nguyên mỗi khi dùng xong một instance của
những kiểu đó. Ví dụ như file handle, socket và lock. Nếu lập trình viên quên,
hệ thống có thể bị quá tải và sập. Trong Rust, bạn có thể chỉ định một đoạn
code cụ thể chạy mỗi khi một giá trị ra khỏi scope, và compiler sẽ tự động chèn
đoạn code này. Nhờ vậy, bạn không cần phải cẩn trọng đặt code dọn dẹp ở khắp
nơi trong chương trình mỗi khi một instance của một kiểu kết thúc sử dụng — mà
vẫn không làm rò rỉ tài nguyên!

Bạn chỉ định đoạn code cần chạy khi một giá trị ra khỏi scope bằng cách
implement trait `Drop`. Trait `Drop` yêu cầu bạn implement một method tên là
`drop` nhận vào một reference mutable tới `self`. Để xem thời điểm Rust gọi
`drop`, hãy tạm thời implement `drop` bằng các câu lệnh `println!`.

Listing 15-14 trình bày một struct `CustomSmartPointer` với chức năng tuỳ biến
duy nhất là in ra `Dropping CustomSmartPointer!` khi instance ra khỏi scope,
nhằm cho thấy khi nào Rust chạy method `drop`.

<Listing number="15-14" file-name="src/main.rs" caption="Struct `CustomSmartPointer` implement trait `Drop` nơi chúng ta sẽ đặt code dọn dẹp">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-14/src/main.rs}}
```

</Listing>

Trait `Drop` đã nằm sẵn trong prelude, nên chúng ta không cần đưa nó vào scope.
Chúng ta implement trait `Drop` trên `CustomSmartPointer` và cung cấp phần
implement cho method `drop` gọi hàm `println!`. Phần thân của method `drop` là
nơi bạn sẽ đặt bất kỳ logic nào muốn chạy khi một instance của kiểu dữ liệu ra
khỏi scope. Ở đây chúng ta in ra một dòng chữ để minh hoạ trực quan thời điểm
Rust gọi `drop`.

Trong `main`, chúng ta tạo hai instance của `CustomSmartPointer` rồi in ra
`CustomSmartPointers created`. Tại cuối hàm `main`, các instance
`CustomSmartPointer` của chúng ta sẽ ra khỏi scope, và Rust sẽ gọi đoạn code
ta đặt trong method `drop`, in ra thông điệp cuối cùng. Lưu ý rằng chúng ta
không cần phải gọi tường minh method `drop`.

Khi chạy chương trình này, chúng ta sẽ thấy kết quả đầu ra sau:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-14/output.txt}}
```

Rust đã tự động gọi `drop` giúp chúng ta khi các instance ra khỏi scope, thực
thi đoạn code ta đã chỉ định. Các biến được drop theo thứ tự ngược lại với thứ
tự tạo ra chúng, nên `d` bị drop trước `c`. Mục đích của ví dụ này là giúp bạn
hình dung trực quan cách method `drop` hoạt động; thông thường bạn sẽ đặt đoạn
code dọn dẹp mà kiểu của mình cần chạy chứ không phải chỉ in một dòng thông báo.

<!-- Old headings. Do not remove or links may break. -->

<a id="dropping-a-value-early-with-std-mem-drop"></a>

Đáng tiếc là việc vô hiệu hoá cơ chế `drop` tự động không hề đơn giản. Việc tắt
`drop` thường cũng không cần thiết; toàn bộ ý nghĩa của trait `Drop` là để việc
dọn dẹp được xử lý tự động. Tuy nhiên, đôi khi bạn có thể muốn dọn dẹp một giá
trị sớm hơn. Một ví dụ là khi dùng các smart pointer quản lý lock: bạn có thể
muốn ép chạy method `drop` để nhả lock nhằm cho phép đoạn code khác trong cùng
scope giành được lock đó. Rust không cho phép bạn gọi thủ công method `drop` của
trait `Drop`; thay vào đó, bạn phải gọi hàm `std::mem::drop` do thư viện chuẩn
cung cấp nếu muốn ép một giá trị bị drop trước khi kết thúc scope của nó.

Việc cố gắng gọi thủ công method `drop` của trait `Drop` bằng cách sửa đổi hàm
`main` từ Listing 15-14 sẽ không hoạt động, như minh hoạ trong Listing 15-15.

<Listing number="15-15" file-name="src/main.rs" caption="Thử gọi thủ công method `drop` từ trait `Drop` để dọn dẹp sớm">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-15/src/main.rs:here}}
```

</Listing>

Khi thử biên dịch đoạn code này, chúng ta sẽ nhận được lỗi sau:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-15/output.txt}}
```

Thông báo lỗi này cho biết chúng ta không được phép gọi tường minh `drop`. Thông
báo lỗi sử dụng thuật ngữ _destructor_, đây là thuật ngữ lập trình chung chỉ một
hàm dùng để dọn dẹp một instance. _Destructor_ (*hàm huỷ*) là khái niệm đối
ứng với _constructor_ (*hàm khởi tạo*), vốn tạo ra một instance. Hàm `drop`
trong Rust là một dạng destructor cụ thể.

Rust không cho phép chúng ta gọi tường minh `drop`, bởi vì Rust vẫn sẽ tự động
gọi `drop` trên giá trị đó ở cuối hàm `main`. Điều này sẽ gây ra lỗi giải phóng
kép (*double free*) vì Rust sẽ cố gắng dọn dẹp cùng một giá trị hai lần.

Chúng ta không thể tắt việc tự động chèn `drop` khi một giá trị ra khỏi scope,
và cũng không thể gọi tường minh method `drop`. Vì vậy, nếu cần ép một giá trị
phải được dọn dẹp sớm, chúng ta dùng hàm `std::mem::drop`.

Hàm `std::mem::drop` khác với method `drop` trong trait `Drop`. Chúng ta gọi nó
bằng cách truyền giá trị muốn ép drop làm đối số. Hàm này nằm sẵn trong
prelude, nên chúng ta có thể sửa `main` ở Listing 15-15 để gọi hàm `drop`, như
minh hoạ trong Listing 15-16.

<Listing number="15-16" file-name="src/main.rs" caption="Gọi `std::mem::drop` để drop tường minh một giá trị trước khi nó ra khỏi scope">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-16/src/main.rs:here}}
```

</Listing>

Chạy đoạn code này sẽ in ra kết quả sau:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-16/output.txt}}
```

Dòng chữ ``Dropping CustomSmartPointer with data `some data`!`` được in ra giữa
`CustomSmartPointer created` và `CustomSmartPointer dropped before the end of
main`, cho thấy code của method `drop` đã được gọi để drop `c` ngay tại thời
điểm đó.

Bạn có thể sử dụng đoạn code được chỉ định trong phần implement trait `Drop` theo
nhiều cách để giúp việc dọn dẹp trở nên thuận tiện và an toàn: chẳng hạn, bạn có
thể dùng nó để tự tạo trình cấp phát bộ nhớ của riêng mình! Với trait `Drop` và
hệ thống ownership của Rust, bạn không cần phải nhớ việc dọn dẹp, vì Rust tự
động làm điều đó.

Bạn cũng không cần phải lo lắng về các vấn đề phát sinh do vô tình dọn dẹp
những giá trị vẫn đang được sử dụng: chính hệ thống ownership đảm bảo các
reference luôn hợp lệ cũng sẽ đảm bảo rằng `drop` chỉ được gọi duy nhất một lần
khi giá trị không còn được dùng nữa.

Sau khi đã xem xét `Box<T>` và một số tính chất của smart pointer, hãy cùng tìm
hiểu một vài smart pointer khác được định nghĩa trong thư viện chuẩn.
