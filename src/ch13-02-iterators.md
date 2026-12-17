<a id="processing-a-series-of-items-with-iterators"></a>

## Xử lý chuỗi phần tử với Iterator

Mẫu iterator cho phép bạn thực hiện một tác vụ nào đó lần lượt trên một chuỗi
các phần tử. Một iterator chịu trách nhiệm cho logic duyệt qua từng phần tử và
xác định khi nào chuỗi đã kết thúc. Khi dùng iterator, bạn không phải tự mình
triển khai lại logic đó.

Trong Rust, iterator có tính _lazy_ (*trì hoãn*, tức là chỉ thực thi khi cần),
nghĩa là chúng không có tác dụng gì cho đến khi bạn gọi các method tiêu thụ
iterator để sử dụng hết nó. Ví dụ, đoạn code trong Listing 13-10 tạo một
iterator duyệt qua các phần tử trong vector `v1` bằng cách gọi method `iter`
được định nghĩa trên `Vec<T>`. Bản thân đoạn code này chưa làm gì hữu ích cả.

<Listing number="13-10" file-name="src/main.rs" caption="Tạo một iterator">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-10/src/main.rs:here}}
```

</Listing>

Iterator được lưu trong biến `v1_iter`. Một khi đã tạo iterator, chúng ta có
thể dùng nó theo nhiều cách. Trong Listing 3-5, chúng ta đã duyệt qua một mảng
bằng vòng lặp `for` để thực thi một đoạn code trên từng phần tử của nó. Bên dưới
bề mặt, thao tác đó đã ngầm tạo ra rồi tiêu thụ một iterator, nhưng đến giờ
chúng ta mới đi sâu vào cách hoạt động chính xác của nó.

Trong ví dụ ở Listing 13-11, chúng ta tách riêng việc tạo iterator khỏi việc sử
dụng iterator trong vòng lặp `for`. Khi vòng lặp `for` được gọi với iterator
trong `v1_iter`, mỗi phần tử trong iterator được sử dụng trong một lượt lặp
của vòng lặp và in ra từng giá trị.

<Listing number="13-11" file-name="src/main.rs" caption="Dùng iterator trong vòng lặp `for`">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-11/src/main.rs:here}}
```

</Listing>

Ở những ngôn ngữ không có sẵn iterator trong thư viện chuẩn, bạn có thể sẽ viết
chức năng tương tự bằng cách khởi tạo một biến ở chỉ số 0, dùng biến đó để truy
cập theo chỉ số vào vector nhằm lấy giá trị, rồi tăng giá trị biến trong vòng
lặp cho đến khi đạt tổng số phần tử trong vector.

Iterator xử lý toàn bộ phần logic đó thay cho bạn, giảm bớt đoạn code lặp đi
lặp lại vốn rất dễ viết nhầm. Iterator cũng mang lại nhiều sự linh hoạt hơn để
dùng cùng một logic trên nhiều loại chuỗi khác nhau, chứ không chỉ giới hạn ở
những cấu trúc dữ liệu cho phép truy cập theo chỉ số như vector. Hãy cùng xem
cách iterator làm điều đó.

<a id="the-iterator-trait-and-the-next-method"></a>

### Trait `Iterator` và Method `next`

Mọi iterator đều triển khai một trait tên là `Iterator` được định nghĩa trong
thư viện chuẩn. Định nghĩa của trait đó trông như sau:

```rust
pub trait Iterator {
    type Item;

    fn next(&mut self) -> Option<Self::Item>;

    // methods with default implementations elided
}
```

Để ý rằng định nghĩa này dùng một vài cú pháp mới: `type Item` và `Self::Item`,
dùng để định nghĩa một _kiểu liên kết_ (*associated type*) với trait này. Chúng
ta sẽ bàn sâu về associated type trong Chương 20. Hiện tại, bạn chỉ cần biết
rằng đoạn code này quy định việc triển khai trait `Iterator` đòi hỏi bạn cũng
phải định nghĩa một kiểu `Item`, và kiểu `Item` này được dùng trong kiểu trả về
của method `next`. Nói cách khác, kiểu `Item` chính là kiểu dữ liệu được trả về
từ iterator.

Trait `Iterator` chỉ yêu cầu bên triển khai định nghĩa đúng một method: method
`next`, trả về từng phần tử một của iterator được bọc trong `Some`, và khi việc
lặp kết thúc, trả về `None`.

Chúng ta có thể gọi trực tiếp method `next` trên các iterator; Listing 13-12
minh hoạ những giá trị được trả về từ các lần gọi `next` liên tiếp trên
iterator được tạo từ vector.

<Listing number="13-12" file-name="src/lib.rs" caption="Gọi method `next` trên một iterator">

```rust,noplayground
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-12/src/lib.rs:here}}
```

</Listing>

Lưu ý rằng chúng ta cần khai báo `v1_iter` là mutable: việc gọi method `next`
trên một iterator làm thay đổi trạng thái nội bộ mà iterator dùng để theo dõi
vị trí hiện tại của nó trong chuỗi. Nói cách khác, đoạn code này _tiêu thụ_
(*consume*), hay dùng hết, iterator đó. Mỗi lần gọi `next` sẽ lấy đi một phần
tử từ iterator. Chúng ta không cần khai báo `v1_iter` là mutable khi dùng vòng
lặp `for`, vì vòng lặp đó đã lấy ownership của `v1_iter` và ngầm chuyển nó
thành mutable ở phía sau.

Cũng cần lưu ý rằng các giá trị nhận được từ những lần gọi `next` là các
immutable reference tới những giá trị bên trong vector. Method `iter` tạo ra
một iterator duyệt qua các immutable reference. Nếu muốn tạo một iterator lấy
ownership của `v1` và trả về các giá trị được sở hữu trực tiếp, ta có thể gọi
`into_iter` thay cho `iter`. Tương tự, nếu muốn duyệt qua các mutable
reference, ta có thể gọi `iter_mut` thay cho `iter`.

<a id="methods-that-consume-the-iterator"></a>

### Các Method tiêu thụ Iterator

Trait `Iterator` có một số method khác nhau kèm theo phần triển khai mặc định
được cung cấp bởi thư viện chuẩn; bạn có thể tìm hiểu về những method này bằng
cách tra cứu tài liệu API thư viện chuẩn cho trait `Iterator`. Một số method
trong đó gọi method `next` trong định nghĩa của chúng, đó là lý do bạn bắt buộc
phải triển khai method `next` khi triển khai trait `Iterator`.

Những method có gọi `next` được gọi là _consuming adapter_ (*bộ điều hợp tiêu
thụ*) vì việc gọi chúng sẽ dùng hết iterator. Một ví dụ là method `sum`, lấy
ownership của iterator và duyệt qua các phần tử bằng cách liên tục gọi `next`,
qua đó tiêu thụ iterator. Trong khi duyệt, nó cộng dồn từng phần tử vào một tổng
tạm và trả về tổng cuối cùng khi kết thúc việc lặp. Listing 13-13 có một
bài kiểm thử minh hoạ cách dùng method `sum`.

<Listing number="13-13" file-name="src/lib.rs" caption="Gọi method `sum` để lấy tổng của tất cả phần tử trong iterator">

```rust,noplayground
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-13/src/lib.rs:here}}
```

</Listing>

Chúng ta không được phép dùng lại `v1_iter` sau khi gọi `sum`, vì `sum` đã lấy
ownership của iterator mà ta gọi nó trên đó.

<a id="methods-that-produce-other-iterators"></a>

### Các Method tạo ra Iterator khác

_Iterator adapter_ (*bộ điều hợp iterator*) là các method được định nghĩa trên
trait `Iterator` nhưng không tiêu thụ iterator. Thay vào đó, chúng tạo ra các
iterator khác bằng cách biến đổi một khía cạnh nào đó của iterator ban đầu.

Listing 13-14 trình bày một ví dụ về việc gọi iterator adapter method `map`,
vốn nhận vào một closure để gọi trên từng phần tử khi duyệt qua các phần tử.
Method `map` trả về một iterator mới sinh ra các phần tử đã được biến đổi.
Closure ở đây tạo ra một iterator mới trong đó mỗi phần tử từ vector sẽ được
cộng thêm 1.

<Listing number="13-14" file-name="src/main.rs" caption="Gọi iterator adapter `map` để tạo một iterator mới">

```rust,not_desired_behavior
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-14/src/main.rs:here}}
```

</Listing>

Tuy nhiên, đoạn code này tạo ra một cảnh báo:

```console
{{#include ../listings/ch13-functional-features/listing-13-14/output.txt}}
```

Đoạn code trong Listing 13-14 không làm gì cả; closure mà chúng ta chỉ định
không bao giờ được gọi. Cảnh báo này nhắc chúng ta lý do: các iterator adapter
có tính lazy, và ở đây chúng ta cần tiêu thụ iterator đó.

Để khắc phục cảnh báo này và tiêu thụ iterator, chúng ta sẽ dùng method
`collect`, vốn đã dùng với `env::args` ở Listing 12-1. Method này tiêu thụ
iterator và gom các giá trị kết quả vào một kiểu dữ liệu collection.

Trong Listing 13-15, chúng ta gom kết quả của việc duyệt qua iterator được trả
về từ lời gọi `map` vào một vector. Vector này cuối cùng sẽ chứa từng phần tử
từ vector ban đầu đã được cộng thêm 1.

<Listing number="13-15" file-name="src/main.rs" caption="Gọi method `map` để tạo một iterator mới, rồi gọi method `collect` để tiêu thụ iterator mới đó và tạo ra một vector">

```rust
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-15/src/main.rs:here}}
```

</Listing>

Vì `map` nhận vào một closure, chúng ta có thể chỉ định bất kỳ thao tác nào
muốn thực hiện trên từng phần tử. Đây là một ví dụ tuyệt vời về cách closure
cho phép bạn tuỳ chỉnh một số hành vi trong khi tái sử dụng hành vi lặp mà
trait `Iterator` cung cấp.

Bạn có thể nối chuỗi nhiều lời gọi đến các iterator adapter để thực hiện những
tác vụ phức tạp theo cách dễ đọc. Nhưng vì mọi iterator đều có tính lazy, bạn
phải gọi một trong các consuming adapter method thì mới thu được kết quả từ
các lời gọi đến iterator adapter.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-closures-that-capture-their-environment"></a>
<a id="closures-that-capture-their-environment"></a>

### Closure capture môi trường của chúng

Nhiều iterator adapter nhận closure làm đối số, và thông thường các closure mà
chúng ta truyền làm đối số cho iterator adapter sẽ là những closure capture môi
trường của chúng.

Trong ví dụ này, chúng ta sẽ dùng method `filter`, vốn nhận vào một closure.
Closure nhận một phần tử từ iterator và trả về một giá trị `bool`. Nếu closure
trả về `true`, giá trị đó sẽ được đưa vào iterator do `filter` tạo ra. Nếu
closure trả về `false`, giá trị đó sẽ không được đưa vào.

Trong Listing 13-16, chúng ta dùng `filter` với một closure capture biến
`shoe_size` từ môi trường của nó để duyệt qua một collection các thể hiện của
struct `Shoe`. Nó sẽ chỉ trả về những đôi giày có đúng kích cỡ được chỉ định.

<Listing number="13-16" file-name="src/lib.rs" caption="Dùng method `filter` với một closure capture `shoe_size`">

```rust,noplayground
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-16/src/lib.rs}}
```

</Listing>

Hàm `shoes_in_size` nhận vào ownership của một vector giày và một kích cỡ giày
làm tham số. Nó trả về một vector chỉ chứa các đôi giày có kích cỡ đã chỉ định.

Trong thân hàm `shoes_in_size`, chúng ta gọi `into_iter` để tạo một iterator
lấy ownership của vector đó. Sau đó, chúng ta gọi `filter` để điều hợp
iterator đó thành một iterator mới chỉ chứa các phần tử mà closure trả về
`true`.

Closure capture tham số `shoe_size` từ môi trường và so sánh giá trị đó với
kích cỡ của từng đôi giày, chỉ giữ lại những đôi giày đúng kích cỡ đã chỉ định.
Cuối cùng, lời gọi `collect` gom các giá trị được trả về bởi iterator đã điều
hợp vào một vector để hàm trả về.

Bài kiểm thử cho thấy khi gọi `shoes_in_size`, chúng ta nhận lại đúng những đôi
giày có cùng kích cỡ với giá trị đã chỉ định.
