<a id="storing-utf-8-encoded-text-with-strings"></a>

## Lưu trữ văn bản mã hoá UTF-8 với Chuỗi

Chúng ta đã nói về chuỗi ở Chương 4, nhưng giờ hãy cùng tìm hiểu sâu hơn. Những
người mới học Rust thường gặp khó khăn với chuỗi vì ba lý do kết hợp lại: xu
hướng bộc lộ các lỗi tiềm ẩn của Rust, việc chuỗi là một cấu trúc dữ liệu phức
tạp hơn nhiều so với điều nhiều lập trình viên vẫn nghĩ, và UTF-8. Những yếu tố
này kết hợp theo cách có thể gây bối rối nếu bạn chuyển từ các ngôn ngữ lập
trình khác sang.

Chúng ta bàn về chuỗi trong bối cảnh các collection vì chuỗi được cài đặt như
một collection các byte, kèm theo một số method cung cấp các chức năng hữu ích
khi những byte đó được diễn giải thành văn bản. Trong phần này, chúng ta sẽ nói
về những thao tác trên `String` mà mọi kiểu collection đều có, như tạo, cập nhật
và đọc. Chúng ta cũng sẽ bàn về điểm khác biệt của `String` so với các
collection khác, cụ thể là cách đánh chỉ mục vào một `String` trở nên phức tạp
do sự khác nhau giữa cách con người và máy tính diễn giải dữ liệu `String`.

<!-- Old headings. Do not remove or links may break. -->

<a id="what-is-a-string"></a>
<a id="defining-strings"></a>

### Định nghĩa về Chuỗi

Trước hết, hãy định nghĩa rõ chúng ta muốn nói gì khi dùng thuật ngữ _chuỗi_
(*string*). Rust chỉ có một kiểu chuỗi trong phần ngôn ngữ cốt lõi, đó là
string slice `str`, thường gặp ở dạng được mượn là `&str`. Ở Chương 4, chúng ta
đã nói về string slice, tức là các reference trỏ tới dữ liệu chuỗi mã hoá UTF-8
được lưu ở một nơi khác. Chẳng hạn, string literal được lưu trong file nhị phân
của chương trình và vì thế chúng là các string slice.

Kiểu `String`, được cung cấp bởi thư viện chuẩn của Rust chứ không nằm cố định
trong phần ngôn ngữ cốt lõi, là một kiểu chuỗi có thể tăng kích thước, mutable,
được sở hữu trực tiếp (*owned*) và mã hoá theo UTF-8. Khi các Rustacean nhắc
tới “chuỗi” trong Rust, họ có thể đang nói đến `String` hoặc string slice `&str`,
chứ không chỉ một kiểu duy nhất. Dù phần này chủ yếu xoay quanh `String`, cả hai
kiểu đều được dùng rất phổ biến trong thư viện chuẩn của Rust, và cả `String` lẫn
string slice đều được mã hoá bằng UTF-8.

<a id="creating-a-new-string"></a>

### Tạo một Chuỗi mới

Nhiều thao tác có sẵn trên `Vec<T>` cũng dùng được với `String`, vì `String` thực
chất được cài đặt như một lớp bọc quanh một vector các byte cùng với một số đảm
bảo, ràng buộc và tính năng bổ sung. Một ví dụ về hàm hoạt động giống nhau trên
cả `Vec<T>` và `String` là hàm `new` để tạo một thể hiện mới, như minh hoạ
trong Listing 8-11.

<Listing number="8-11" caption="Tạo một `String` mới và rỗng">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-11/src/main.rs:here}}
```

</Listing>

Dòng lệnh này tạo một chuỗi mới rỗng tên là `s`, để sau đó chúng ta có thể đưa
dữ liệu vào. Thường thì ta sẽ có sẵn một số dữ liệu ban đầu để khởi tạo chuỗi.
Khi đó, ta dùng method `to_string`, vốn có sẵn trên bất kỳ kiểu nào cài đặt
trait `Display`, chẳng hạn như string literal. Listing 8-12 minh hoạ hai ví dụ.

<Listing number="8-12" caption="Dùng method `to_string` để tạo một `String` từ một string literal">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-12/src/main.rs:here}}
```

</Listing>

Đoạn code này tạo ra một chuỗi chứa `initial contents`.

Chúng ta cũng có thể dùng hàm `String::from` để tạo một `String` từ một string
literal. Đoạn code ở Listing 8-13 tương đương với đoạn code ở Listing 8-12 dùng
`to_string`.

<Listing number="8-13" caption="Dùng hàm `String::from` để tạo một `String` từ một string literal">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-13/src/main.rs:here}}
```

</Listing>

Vì chuỗi được dùng cho rất nhiều mục đích, chúng ta có thể sử dụng nhiều API
generic khác nhau cho chuỗi, mang lại rất nhiều lựa chọn. Một vài lựa chọn có
vẻ dư thừa, nhưng cái nào cũng có đất dụng võ! Trong trường hợp này,
`String::from` và `to_string` làm cùng một việc, nên việc chọn cách nào chỉ là
vấn đề phong cách và tính dễ đọc.

Hãy nhớ rằng chuỗi được mã hoá theo UTF-8, nên chúng ta có thể đưa vào đó bất kỳ
dữ liệu nào được mã hoá hợp lệ, như minh hoạ trong Listing 8-14.

<Listing number="8-14" caption="Lưu trữ lời chào bằng các ngôn ngữ khác nhau trong chuỗi">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-14/src/main.rs:here}}
```

</Listing>

Tất cả đều là các giá trị `String` hợp lệ.

<a id="updating-a-string"></a>

### Cập nhật một Chuỗi

Một `String` có thể tăng kích thước và nội dung của nó có thể thay đổi, giống
như nội dung của một `Vec<T>`, nếu bạn đẩy thêm dữ liệu vào đó. Ngoài ra, bạn
có thể dùng toán tử `+` hoặc macro `format!` một cách tiện lợi để nối các giá
trị `String`.

<!-- Old headings. Do not remove or links may break. -->

<a id="appending-to-a-string-with-push_str-and-push"></a>
<a id="appending-with-push_str-or-push"></a>

#### Nối thêm với `push_str` hoặc `push`

Chúng ta có thể mở rộng một `String` bằng cách dùng method `push_str` để nối
thêm một string slice vào cuối, như minh hoạ trong Listing 8-15.

<Listing number="8-15" caption="Nối một string slice vào `String` bằng method `push_str`">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-15/src/main.rs:here}}
```

</Listing>

Sau hai dòng này, `s` sẽ chứa `foobar`. Method `push_str` nhận vào một string
slice vì chúng ta không nhất thiết muốn lấy ownership của tham số truyền vào.
Chẳng hạn, trong đoạn code ở Listing 8-16, chúng ta muốn tiếp tục sử dụng `s2`
sau khi đã nối nội dung của nó vào `s1`.

<Listing number="8-16" caption="Sử dụng một string slice sau khi nối nội dung của nó vào một `String`">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-16/src/main.rs:here}}
```

</Listing>

Nếu method `push_str` lấy ownership của `s2`, chúng ta sẽ không thể in giá trị
của nó ở dòng cuối cùng. Tuy nhiên, đoạn code này hoạt động đúng như chúng ta
mong đợi!

Method `push` nhận vào một ký tự đơn làm tham số và thêm nó vào `String`.
Listing 8-17 thêm chữ cái _l_ vào một giá trị `String` bằng method `push`.

<Listing number="8-17" caption="Thêm một ký tự vào giá trị `String` bằng `push`">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-17/src/main.rs:here}}
```

</Listing>

Kết quả là `s` sẽ chứa `lol`.

<!-- Old headings. Do not remove or links may break. -->

<a id="concatenation-with-the--operator-or-the-format-macro"></a>
<a id="concatenating-with--or-format"></a>

#### Nối chuỗi với `+` hoặc `format!`

Thường thì bạn sẽ muốn ghép hai chuỗi có sẵn lại với nhau. Một cách để làm điều
đó là dùng toán tử `+`, như minh hoạ trong Listing 8-18.

<Listing number="8-18" caption="Dùng toán tử `+` để ghép hai giá trị `String` thành một giá trị `String` mới">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-18/src/main.rs:here}}
```

</Listing>

Chuỗi `s3` sẽ chứa `Hello, world!`. Lý do khiến `s1` không còn hợp lệ sau phép
cộng, và lý do chúng ta dùng một reference tới `s2`, nằm ở chữ ký (*signature*)
của method được gọi khi ta sử dụng toán tử `+`. Toán tử `+` gọi method `add`,
có chữ ký trông đại khái như sau:

```rust,ignore
fn add(self, s: &str) -> String {
```

Trong thư viện chuẩn, bạn sẽ thấy `add` được định nghĩa bằng generic và các
kiểu liên kết (*associated type*). Ở đây, chúng ta đã thay thế bằng các kiểu cụ
thể, chính là thứ xảy ra khi ta gọi method này với các giá trị `String`. Chúng
ta sẽ bàn về generic ở Chương 10. Chữ ký này cho chúng ta các manh mối cần
thiết để hiểu những điểm lắt léo của toán tử `+`.

Thứ nhất, `s2` có dấu `&`, nghĩa là chúng ta đang cộng một reference của chuỗi
thứ hai vào chuỗi thứ nhất. Điều này bắt nguồn từ tham số `s` trong hàm `add`:
chúng ta chỉ có thể cộng một string slice vào một `String`; ta không thể cộng
hai giá trị `String` trực tiếp với nhau. Nhưng khoan đã—kiểu của `&s2` là
`&String`, chứ không phải `&str` như đã khai báo ở tham số thứ hai của `add`.
Vậy tại sao Listing 8-18 vẫn biên dịch được?

Lý do chúng ta có thể dùng `&s2` khi gọi `add` là vì compiler có thể ép kiểu đối
số `&String` thành `&str`. Khi gọi method `add`, Rust áp dụng *deref coercion*
(tự động chuyển đổi qua deref), ở đây biến `&s2` thành `&s2[..]`. Chúng ta sẽ
bàn sâu hơn về deref coercion ở Chương 15. Vì `add` không lấy ownership của
tham số `s`, `s2` vẫn sẽ là một `String` hợp lệ sau thao tác này.

Thứ hai, ta thấy trong chữ ký rằng `add` lấy ownership của `self` vì `self`
_không_ có dấu `&`. Điều này có nghĩa là `s1` trong Listing 8-18 sẽ bị move vào
lời gọi `add` và không còn hợp lệ sau đó nữa. Vì vậy, dù `let s3 = s1 + &s2;`
trông như thể nó sẽ sao chép cả hai chuỗi để tạo thành một chuỗi mới, câu lệnh
này thực chất lấy ownership của `s1`, nối thêm bản sao nội dung của `s2` vào,
rồi trả về ownership của kết quả. Nói cách khác, trông nó giống như đang tạo ra
nhiều bản sao, nhưng thực ra không phải vậy; cách cài đặt này hiệu quả hơn
việc sao chép toàn bộ.

Nếu cần nối nhiều chuỗi cùng lúc, cách dùng toán tử `+` sẽ trở nên rườm rà:

```rust
{{#rustdoc_include ../listings/ch08-common-collections/no-listing-01-concat-multiple-strings/src/main.rs:here}}
```

Lúc này, `s` sẽ là `tic-tac-toe`. Với hàng loạt ký tự `+` và `"`, rất khó nhìn
ra đoạn code đang làm gì. Để ghép chuỗi theo những cách phức tạp hơn, chúng ta
có thể dùng macro `format!` thay thế:

```rust
{{#rustdoc_include ../listings/ch08-common-collections/no-listing-02-format/src/main.rs:here}}
```

Đoạn code này cũng gán `s` thành `tic-tac-toe`. Macro `format!` hoạt động tương
tự `println!`, nhưng thay vì in kết quả ra màn hình, nó trả về một `String`
chứa nội dung đó. Phiên bản dùng `format!` dễ đọc hơn nhiều, và đoạn code do
macro `format!` sinh ra sử dụng các reference nên lời gọi này không lấy
ownership của bất kỳ tham số nào.

<a id="indexing-into-strings"></a>

### Đánh chỉ mục vào Chuỗi

Trong nhiều ngôn ngữ lập trình khác, việc truy cập từng ký tự riêng lẻ trong
chuỗi bằng cách tham chiếu qua chỉ mục là một thao tác hợp lệ và phổ biến. Tuy
nhiên, nếu bạn thử truy cập các phần của một `String` bằng cú pháp chỉ mục
trong Rust, bạn sẽ gặp lỗi. Hãy xem đoạn code không hợp lệ ở Listing 8-19.

<Listing number="8-19" caption="Thử dùng cú pháp chỉ mục với một `String`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-19/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ dẫn đến lỗi sau:

```console
{{#include ../listings/ch08-common-collections/listing-08-19/output.txt}}
```

Thông báo lỗi đã nói lên tất cả: chuỗi trong Rust không hỗ trợ đánh chỉ mục.
Nhưng tại sao lại không? Để trả lời câu hỏi đó, chúng ta cần tìm hiểu cách Rust
lưu trữ chuỗi trong bộ nhớ.

<a id="internal-representation"></a>

#### Biểu diễn nội bộ

Một `String` thực chất là lớp bọc bên ngoài một `Vec<u8>`. Hãy xem lại một vài
chuỗi ví dụ mã hoá UTF-8 hợp lệ từ Listing 8-14. Đầu tiên là chuỗi này:

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-14/src/main.rs:spanish}}
```

Trong trường hợp này, `len` sẽ là `4`, nghĩa là vector lưu chuỗi `"Hola"` dài
4 byte. Mỗi chữ cái này chiếm 1 byte khi mã hoá theo UTF-8. Tuy nhiên, dòng tiếp
theo có thể khiến bạn bất ngờ (lưu ý rằng chuỗi này bắt đầu bằng chữ cái
Cyrillic viết hoa _Ze_, không phải số 3):

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-14/src/main.rs:russian}}
```

Nếu được hỏi chuỗi này dài bao nhiêu, bạn có thể trả lời là 12. Thực tế, câu
trả lời của Rust là 24: đó là số byte cần thiết để mã hoá “Здравствуйте” theo
UTF-8, vì mỗi Unicode scalar value (*giá trị vô hướng Unicode*) trong chuỗi đó
chiếm 2 byte lưu trữ. Do đó, một chỉ mục trỏ vào mảng byte của chuỗi không phải
lúc nào cũng tương ứng với một Unicode scalar value hợp lệ. Để minh hoạ, hãy
xem đoạn code Rust không hợp lệ sau:

```rust,ignore,does_not_compile
let hello = "Здравствуйте";
let answer = &hello[0];
```

Bạn hẳn đã biết `answer` sẽ không thể là `З`, chữ cái đầu tiên. Khi mã hoá theo
UTF-8, byte đầu tiên của `З` là `208` và byte thứ hai là `151`, nên thoạt nhìn
có vẻ `answer` sẽ là `208`, nhưng tự thân `208` không phải là một ký tự hợp
lệ. Việc trả về `208` rõ ràng không phải điều người dùng mong muốn khi hỏi chữ
cái đầu tiên của chuỗi này; tuy nhiên, đó lại là dữ liệu duy nhất mà Rust có ở
chỉ mục byte 0. Người dùng nhìn chung không muốn nhận về giá trị byte, ngay cả
khi chuỗi chỉ chứa các chữ cái Latin: nếu `&"hi"[0]` là code hợp lệ trả về giá
trị byte, nó sẽ trả về `104`, chứ không phải `h`.

Do đó, câu trả lời là: để tránh trả về một giá trị ngoài ý muốn và gây ra những
bug khó phát hiện ngay lập tức, Rust không cho biên dịch đoạn code này ngay từ
đầu và ngăn chặn sự hiểu nhầm sớm trong quá trình phát triển.

<!-- Old headings. Do not remove or links may break. -->

<a id="bytes-and-scalar-values-and-grapheme-clusters-oh-my"></a>
<a id="bytes-scalar-values-and-grapheme-clusters"></a>

#### Byte, Scalar Value và Grapheme Cluster

Một điểm nữa về UTF-8 là thực tế có ba góc nhìn phù hợp để xem xét chuỗi từ
phía Rust: dưới dạng byte, scalar value (*giá trị vô hướng*) và grapheme
cluster (*cụm ký tự grapheme* — thứ gần nhất với điều chúng ta thường gọi là
_chữ cái_).

Nếu xét từ tiếng Hindi “नमस्ते” viết bằng hệ chữ Devanagari, nó được lưu dưới
dạng một vector các giá trị `u8` trông như thế này:

```text
[224, 164, 168, 224, 164, 174, 224, 164, 184, 224, 165, 141, 224, 164, 164,
224, 165, 135]
```

Đó là 18 byte và là cách máy tính thực sự lưu trữ dữ liệu này. Nếu nhìn chúng
dưới dạng các Unicode scalar value — tức là kiểu `char` của Rust — những byte
đó trông như sau:

```text
['न', 'म', 'स', '्', 'त', 'े']
```

Có sáu giá trị `char` ở đây, nhưng giá trị thứ tư và thứ sáu không phải là chữ
cái đứng độc lập: chúng là các dấu phụ (*diacritic*) không có nghĩa khi đứng
một mình. Cuối cùng, nếu nhìn chúng dưới dạng các grapheme cluster, ta sẽ có
được bốn chữ cái theo cách hiểu của con người tạo nên từ tiếng Hindi đó:

```text
["न", "म", "स्", "ते"]
```

Rust cung cấp nhiều cách khác nhau để diễn giải dữ liệu chuỗi thô mà máy tính
lưu trữ, sao cho mỗi chương trình có thể chọn cách diễn giải nó cần, bất kể dữ
liệu thuộc ngôn ngữ loài người nào.

Lý do cuối cùng khiến Rust không cho phép đánh chỉ mục vào một `String` để lấy
ký tự là vì các thao tác đánh chỉ mục được kỳ vọng luôn tốn thời gian hằng số
(O(1)). Nhưng không thể đảm bảo hiệu năng đó với `String`, vì Rust sẽ phải
duyệt qua nội dung từ đầu cho tới chỉ mục cần tìm để xác định có bao nhiêu ký
tự hợp lệ đứng trước đó.

<a id="slicing-strings"></a>

### Tạo Slice từ Chuỗi

Đánh chỉ mục vào một chuỗi thường là ý tưởng tồi vì không rõ kiểu trả về của
thao tác đánh chỉ mục chuỗi nên là gì: một giá trị byte, một ký tự, một grapheme
cluster, hay một string slice. Vì vậy, nếu bạn thực sự cần dùng chỉ mục để tạo
các string slice, Rust yêu cầu bạn phải chỉ rõ hơn.

Thay vì đánh chỉ mục bằng `[]` với một con số đơn lẻ, bạn có thể dùng `[]` với
một khoảng (*range*) để tạo một string slice chứa các byte cụ thể:

```rust
let hello = "Здравствуйте";

let s = &hello[0..4];
```

Ở đây, `s` sẽ là một `&str` chứa 4 byte đầu tiên của chuỗi. Trước đó, chúng ta
đã nhắc rằng mỗi ký tự này chiếm 2 byte, nghĩa là `s` sẽ là `Зд`.

Nếu chúng ta thử tạo slice cắt ngang một phần số byte của một ký tự bằng cách
viết chẳng hạn `&hello[0..1]`, Rust sẽ panic lúc runtime giống hệt như khi truy
cập một chỉ mục không hợp lệ trong vector:

```console
{{#include ../listings/ch08-common-collections/output-only-01-not-char-boundary/output.txt}}
```

Bạn nên thận trọng khi tạo string slice bằng khoảng chỉ mục, vì làm vậy có thể
khiến chương trình của bạn bị sập.

<!-- Old headings. Do not remove or links may break. -->

<a id="methods-for-iterating-over-strings"></a>
<a id="iterating-over-strings"></a>

### Duyệt qua Chuỗi

Cách tốt nhất để thao tác trên từng phần của chuỗi là nói rõ bạn muốn làm việc
với ký tự hay với byte. Để lấy từng Unicode scalar value, hãy dùng method
`chars`. Gọi `chars` trên “Зд” sẽ tách ra và trả về hai giá trị kiểu `char`,
và bạn có thể duyệt qua kết quả đó để truy cập từng phần tử:

```rust
for c in "Зд".chars() {
    println!("{c}");
}
```

Đoạn code này sẽ in ra kết quả sau:

```text
З
д
```

Hoặc, method `bytes` sẽ trả về từng byte thô, có thể phù hợp với bài toán của
bạn:

```rust
for b in "Зд".bytes() {
    println!("{b}");
}
```

Đoạn code này sẽ in ra 4 byte tạo nên chuỗi trên:

```text
208
151
208
180
```

Nhưng hãy luôn nhớ rằng các Unicode scalar value hợp lệ có thể được cấu thành từ
nhiều hơn 1 byte.

Việc tách các grapheme cluster từ chuỗi, như với hệ chữ Devanagari, rất phức
tạp nên chức năng này không được cung cấp sẵn trong thư viện chuẩn. Có sẵn các
crate trên [crates.io](https://crates.io/)<!-- ignore --> nếu bạn cần tính năng
này.

<!-- Old headings. Do not remove or links may break. -->

<a id="strings-are-not-so-simple"></a>
<a id="handling-the-complexities-of-strings"></a>

### Xử lý sự phức tạp của Chuỗi

Tóm lại, chuỗi vốn phức tạp. Các ngôn ngữ lập trình khác nhau có những lựa chọn
khác nhau về cách phơi bày sự phức tạp này cho lập trình viên. Rust chọn cách
biến việc xử lý đúng dữ liệu `String` thành hành vi mặc định cho mọi chương
trình Rust, nghĩa là lập trình viên phải suy nghĩ kỹ hơn về việc xử lý dữ liệu
UTF-8 ngay từ đầu. Sự đánh đổi này bộc lộ phần phức tạp của chuỗi nhiều hơn so
với các ngôn ngữ khác, nhưng giúp bạn tránh phải xử lý các lỗi liên quan đến
ký tự không thuộc bảng mã ASCII ở giai đoạn sau của quá trình phát triển.

Tin vui là thư viện chuẩn cung cấp rất nhiều chức năng xây dựng trên hai kiểu
`String` và `&str` để giúp bạn xử lý đúng các tình huống phức tạp này. Hãy nhớ
xem qua tài liệu để biết thêm các method hữu ích như `contains` để tìm kiếm
trong chuỗi và `replace` để thay thế các phần của chuỗi bằng một chuỗi khác.

Giờ hãy chuyển sang một cấu trúc dữ liệu bớt phức tạp hơn một chút: hash map!
