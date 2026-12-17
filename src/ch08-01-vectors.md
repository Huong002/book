<a id="storing-lists-of-values-with-vectors"></a>

## Lưu trữ danh sách giá trị với Vector

Kiểu collection đầu tiên chúng ta sẽ xem xét là `Vec<T>`, còn được gọi là
vector. Vector cho phép bạn lưu trữ nhiều giá trị trong một cấu trúc dữ liệu
duy nhất, xếp tất cả các giá trị đó liền kề nhau trong bộ nhớ. Vector chỉ có
thể lưu trữ các giá trị có cùng một kiểu dữ liệu. Chúng rất hữu ích khi bạn có
một danh sách các phần tử, chẳng hạn như các dòng văn bản trong một file hoặc
giá của các món hàng trong giỏ hàng.

<a id="creating-a-new-vector"></a>

### Tạo một Vector mới

Để tạo một vector mới và rỗng, chúng ta gọi hàm `Vec::new`, như minh hoạ trong
Listing 8-1.

<Listing number="8-1" caption="Tạo một vector rỗng mới để chứa các giá trị kiểu `i32`">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-01/src/main.rs:here}}
```

</Listing>

Lưu ý rằng chúng ta đã thêm một chú thích kiểu (*type annotation*) ở đây. Vì
chưa chèn giá trị nào vào vector này, Rust không biết chúng ta dự định lưu trữ
loại phần tử nào. Đây là một điểm quan trọng. Vector được cài đặt bằng
generic; chúng ta sẽ tìm hiểu cách dùng generic với các kiểu do bạn tự định
nghĩa ở Chương 10. Hiện tại, bạn chỉ cần biết rằng kiểu `Vec<T>` do thư viện
chuẩn cung cấp có thể chứa bất kỳ kiểu dữ liệu nào. Khi tạo một vector để chứa
một kiểu cụ thể, ta có thể chỉ định kiểu đó bên trong cặp dấu ngoặc nhọn. Trong
Listing 8-1, ta đã báo cho Rust biết `Vec<T>` trong biến `v` sẽ chứa các phần
tử kiểu `i32`.

Thông thường hơn, bạn sẽ tạo một `Vec<T>` với các giá trị ban đầu, và Rust sẽ
tự suy luận kiểu giá trị bạn muốn lưu, nên bạn hiếm khi cần ghi chú thích kiểu
như vậy. Rust cung cấp sẵn macro `vec!` rất tiện lợi để tạo ra một vector mới
chứa các giá trị bạn truyền vào. Listing 8-2 tạo một `Vec<i32>` mới chứa các
giá trị `1`, `2` và `3`. Kiểu số nguyên là `i32` vì đó là kiểu số nguyên mặc
định, như chúng ta đã thảo luận trong phần [“Kiểu dữ liệu”][data-types]<!-- ignore -->
ở Chương 3.

<Listing number="8-2" caption="Tạo một vector mới chứa các giá trị">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-02/src/main.rs:here}}
```

</Listing>

Vì chúng ta đã truyền vào các giá trị `i32` ban đầu, Rust có thể suy luận kiểu
của `v` là `Vec<i32>`, và chú thích kiểu trở nên không cần thiết. Tiếp theo,
chúng ta sẽ xem cách thay đổi nội dung của một vector.

<a id="updating-a-vector"></a>

### Cập nhật một Vector

Để tạo một vector rồi thêm các phần tử vào đó, chúng ta có thể dùng method
`push`, như minh hoạ trong Listing 8-3.

<Listing number="8-3" caption="Dùng method `push` để thêm các giá trị vào một vector">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-03/src/main.rs:here}}
```

</Listing>

Cũng như mọi biến khác, nếu muốn có thể thay đổi giá trị của nó, chúng ta cần
làm cho biến trở nên mutable bằng từ khoá `mut`, như đã thảo luận ở Chương 3. Các
con số chúng ta đưa vào đều có kiểu `i32`, và Rust tự suy luận được điều này từ
dữ liệu, nên chúng ta không cần chú thích `Vec<i32>`.

<a id="reading-elements-of-vectors"></a>

### Đọc các phần tử của Vector

Có hai cách để trỏ tới một giá trị được lưu trong vector: thông qua chỉ mục
(*indexing*) hoặc bằng cách dùng method `get`. Trong các ví dụ dưới đây, chúng
ta đã chú thích sẵn kiểu của các giá trị trả về từ các hàm này để bạn dễ quan
sát hơn.

Listing 8-4 minh hoạ cả hai cách truy cập một giá trị trong vector, bằng cú
pháp chỉ mục và bằng method `get`.

<Listing number="8-4" caption="Dùng cú pháp chỉ mục và dùng method `get` để truy cập một phần tử trong vector">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-04/src/main.rs:here}}
```

</Listing>

Hãy để ý một vài chi tiết ở đây. Chúng ta dùng giá trị chỉ mục `2` để lấy phần
tử thứ ba vì vector được đánh chỉ mục bằng số, bắt đầu từ 0. Dùng `&` và `[]`
sẽ cho chúng ta một reference tới phần tử tại giá trị chỉ mục đó. Khi dùng
method `get` với chỉ mục được truyền vào làm đối số, ta nhận được một
`Option<&T>` để có thể xử lý bằng `match`.

Rust cung cấp hai cách tham chiếu tới phần tử này để bạn có thể lựa chọn hành
vi của chương trình khi thử dùng một chỉ mục nằm ngoài phạm vi các phần tử hiện
có. Chẳng hạn, hãy xem điều gì xảy ra khi ta có một vector gồm năm phần tử rồi
thử truy cập phần tử ở chỉ mục 100 bằng từng kỹ thuật, như minh hoạ trong
Listing 8-5.

<Listing number="8-5" caption="Thử truy cập phần tử ở chỉ mục 100 trong một vector chứa năm phần tử">

```rust,should_panic,panics
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-05/src/main.rs:here}}
```

</Listing>

Khi chạy đoạn code này, cách dùng `[]` đầu tiên sẽ khiến chương trình bị panic
vì nó trỏ tới một phần tử không tồn tại. Cách này phù hợp nhất khi bạn muốn
chương trình dừng đột ngột (*crash*) nếu có nỗ lực truy cập phần tử vượt quá
điểm cuối của vector.

Khi truyền cho method `get` một chỉ mục nằm ngoài vector, nó trả về `None` mà
không gây panic. Bạn nên dùng method này nếu việc truy cập phần tử vượt ngoài
phạm vi vector đôi khi có thể xảy ra trong điều kiện vận hành bình thường. Khi
đó, code của bạn sẽ có logic xử lý cả hai trường hợp nhận được `Some(&element)`
hoặc `None`, như đã thảo luận ở Chương 6. Ví dụ, chỉ mục có thể đến từ việc
người dùng nhập vào một con số. Nếu họ vô tình nhập một số quá lớn và chương
trình nhận được giá trị `None`, bạn có thể thông báo cho người dùng biết vector
hiện có bao nhiêu phần tử và cho họ cơ hội nhập lại một giá trị hợp lệ. Như vậy
sẽ thân thiện với người dùng hơn nhiều so với việc làm sập chương trình chỉ vì
một lỗi gõ nhầm!

Khi chương trình đang giữ một reference hợp lệ, borrow checker sẽ thực thi các
quy tắc ownership và borrowing (đã trình bày ở Chương 4) để đảm bảo reference
này cùng mọi reference khác trỏ tới nội dung của vector luôn còn hiệu lực. Hãy
nhớ lại quy tắc quy định bạn không thể có cả mutable reference lẫn immutable
reference trong cùng một scope. Quy tắc đó áp dụng trong Listing 8-6, nơi chúng
ta giữ một immutable reference tới phần tử đầu tiên của vector rồi thử thêm một
phần tử vào cuối vector. Chương trình này sẽ không chạy được nếu chúng ta còn
cố tham chiếu tới phần tử kia ở phía sau trong hàm.

<Listing number="8-6" caption="Thử thêm một phần tử vào vector trong khi đang giữ một reference tới một phần tử khác">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-06/src/main.rs:here}}
```

</Listing>

Biên dịch đoạn code này sẽ sinh ra lỗi sau:

```console
{{#include ../listings/ch08-common-collections/listing-08-06/output.txt}}
```

Đoạn code ở Listing 8-6 thoạt nhìn có vẻ như phải chạy được: Tại sao một
reference trỏ tới phần tử đầu tiên lại phải bận tâm đến các thay đổi ở cuối
vector? Lỗi này bắt nguồn từ cách vector hoạt động: Vì vector đặt các giá trị
liền kề nhau trong bộ nhớ, việc thêm một phần tử mới vào cuối vector có thể đòi
hỏi phải cấp phát vùng nhớ mới và sao chép các phần tử cũ sang vùng nhớ mới đó,
nếu tại vị trí vector đang lưu không còn đủ chỗ để đặt tất cả các phần tử liền
kề nhau. Trong trường hợp đó, reference tới phần tử đầu tiên sẽ trỏ vào vùng
nhớ đã bị giải phóng. Các quy tắc borrowing ngăn không cho chương trình rơi vào
tình huống như vậy.

> Note: Để biết thêm chi tiết về cách triển khai kiểu `Vec<T>`, hãy xem [“The
> Rustonomicon”][nomicon].

<a id="iterating-over-the-values-in-a-vector"></a>

### Duyệt qua các giá trị trong một Vector

Để lần lượt truy cập từng phần tử trong một vector, chúng ta sẽ duyệt qua toàn
bộ các phần tử thay vì dùng chỉ mục để truy cập từng cái một. Listing 8-7 cho
thấy cách dùng vòng lặp `for` để lấy immutable reference tới từng phần tử trong
một vector chứa các giá trị `i32` và in chúng ra.

<Listing number="8-7" caption="In ra từng phần tử trong vector bằng cách duyệt qua các phần tử với vòng lặp `for`">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-07/src/main.rs:here}}
```

</Listing>

Chúng ta cũng có thể duyệt qua các mutable reference tới từng phần tử trong một
mutable vector để thay đổi toàn bộ các phần tử. Vòng lặp `for` trong Listing 8-8
sẽ cộng thêm `50` vào mỗi phần tử.

<Listing number="8-8" caption="Duyệt qua các mutable reference tới các phần tử trong một vector">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-08/src/main.rs:here}}
```

</Listing>

Để thay đổi giá trị mà mutable reference đang trỏ tới, chúng ta phải dùng toán
tử dereference `*` để lấy ra giá trị bên trong `i` trước khi có thể dùng toán tử
`+=`. Chúng ta sẽ nói kỹ hơn về toán tử dereference trong phần [“Đi theo
Reference tới Giá trị”][deref]<!-- ignore --> ở Chương 15.

Việc duyệt qua một vector, dù là immutable hay mutable, đều an toàn nhờ các quy
tắc của borrow checker. Nếu chúng ta thử chèn hoặc xoá phần tử bên trong thân
vòng lặp `for` ở Listing 8-7 và Listing 8-8, ta sẽ gặp một lỗi từ compiler tương
tự như lỗi đã thấy ở Listing 8-6. Reference tới vector mà vòng lặp `for` đang
giữ sẽ ngăn việc chỉnh sửa đồng thời toàn bộ vector.

<a id="using-an-enum-to-store-multiple-types"></a>

### Dùng Enum để lưu trữ nhiều kiểu dữ liệu

Vector chỉ có thể lưu trữ các giá trị có cùng kiểu dữ liệu. Điều này đôi khi khá
bất tiện; chắc chắn có những trường hợp bạn cần lưu một danh sách các phần tử
thuộc các kiểu khác nhau. May mắn thay, các variant của một enum đều được định
nghĩa dưới cùng một kiểu enum đó, nên khi cần một kiểu duy nhất để biểu diễn các
phần tử thuộc nhiều kiểu khác nhau, chúng ta có thể định nghĩa và sử dụng một
enum!

Ví dụ, giả sử chúng ta muốn lấy các giá trị từ một hàng trong bảng tính, trong
đó một số cột chứa số nguyên, một số chứa số thực dấu phẩy động và một số chứa
chuỗi. Chúng ta có thể định nghĩa một enum có các variant nắm giữ từng kiểu giá
trị khác nhau đó, và mọi variant của enum đều được xem là cùng một kiểu: chính
là kiểu của enum đó. Sau đó, ta có thể tạo một vector chứa enum ấy và nhờ vậy,
cuối cùng có thể lưu được nhiều kiểu dữ liệu khác nhau. Chúng ta minh hoạ kỹ
thuật này trong Listing 8-9.

<Listing number="8-9" caption="Định nghĩa một enum để lưu trữ các giá trị thuộc nhiều kiểu khác nhau trong cùng một vector">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-09/src/main.rs:here}}
```

</Listing>

Rust cần biết những kiểu nào sẽ nằm trong vector tại thời điểm biên dịch để
tính chính xác lượng bộ nhớ trên heap cần thiết cho việc lưu trữ mỗi phần tử.
Chúng ta cũng phải chỉ rõ những kiểu nào được phép có trong vector này. Nếu Rust
cho phép một vector chứa bất kỳ kiểu nào, sẽ có nguy cơ một hoặc nhiều kiểu gây
ra lỗi với các thao tác thực hiện trên phần tử của vector. Việc kết hợp enum với
biểu thức `match` đảm bảo Rust sẽ kiểm tra ngay tại thời điểm biên dịch rằng
mọi trường hợp có thể xảy ra đều đã được xử lý, như đã bàn ở Chương 6.

Nếu bạn không biết trước tập hợp đầy đủ các kiểu dữ liệu mà chương trình sẽ
nhận được lúc runtime để lưu vào vector, kỹ thuật dùng enum sẽ không áp dụng
được. Thay vào đó, bạn có thể dùng trait object, khái niệm mà chúng ta sẽ tìm
hiểu ở Chương 18.

Giờ chúng ta đã điểm qua một số cách phổ biến nhất để sử dụng vector; bạn nhớ
xem thêm [tài liệu API][vec-api]<!-- ignore --> để biết tất cả rất nhiều method
hữu ích khác được định nghĩa trên `Vec<T>` bởi thư viện chuẩn. Chẳng hạn, ngoài
`push`, còn có method `pop` giúp xoá và trả về phần tử cuối cùng.

<a id="dropping-a-vector-drops-its-elements"></a>

### Giải phóng một Vector cũng giải phóng các phần tử của nó

Giống như bất kỳ `struct` nào khác, một vector sẽ được giải phóng khi nó ra
khỏi scope, như được chú thích trong Listing 8-10.

<Listing number="8-10" caption="Minh hoạ vị trí vector và các phần tử của nó bị drop">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-10/src/main.rs:here}}
```

</Listing>

Khi vector bị drop, toàn bộ nội dung bên trong nó cũng bị drop, nghĩa là các số
nguyên mà nó nắm giữ sẽ được dọn dẹp. Borrow checker đảm bảo rằng mọi reference
tới nội dung của vector chỉ được sử dụng trong khi bản thân vector đó vẫn còn
hợp lệ.

Hãy chuyển sang kiểu collection tiếp theo: `String`!

[data-types]: ch03-02-data-types.html#data-types
[nomicon]: ../nomicon/vec/vec.html
[vec-api]: ../std/vec/struct.Vec.html
[deref]: ch15-02-deref.html#following-the-pointer-to-the-value-with-the-dereference-operator
