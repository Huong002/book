<a id="storing-keys-with-associated-values-in-hash-maps"></a>

## Lưu trữ Key cùng Giá trị liên kết trong Hash Map

Kiểu collection phổ biến cuối cùng của chúng ta là hash map. Kiểu
`HashMap<K, V>` lưu trữ ánh xạ từ các key kiểu `K` tới các giá trị kiểu `V`
bằng một _hàm băm_ (*hashing function*), vốn quyết định cách nó đặt những key
và giá trị này vào bộ nhớ. Nhiều ngôn ngữ lập trình cũng hỗ trợ cấu trúc dữ
liệu dạng này, nhưng thường dùng một tên gọi khác, chẳng hạn như _hash_, _map_,
_object_, _hash table_, _dictionary_ hoặc _associative array_.

Hash map hữu ích khi bạn muốn tra cứu dữ liệu không phải theo chỉ mục như với
vector, mà bằng một key có thể thuộc bất kỳ kiểu dữ liệu nào. Ví dụ, trong một
trò chơi, bạn có thể theo dõi điểm số của từng đội trong một hash map, trong đó
mỗi key là tên đội và giá trị là điểm số của đội đó. Khi biết tên một đội, bạn
có thể lấy ra điểm số tương ứng.

Chúng ta sẽ đi qua các API cơ bản của hash map trong phần này, nhưng còn rất
nhiều tính năng hay ho khác nằm trong các hàm được định nghĩa trên
`HashMap<K, V>` bởi thư viện chuẩn. Như mọi khi, hãy kiểm tra tài liệu thư viện
chuẩn để biết thêm thông tin.

<a id="creating-a-new-hash-map"></a>

### Tạo một Hash Map mới

Một cách để tạo một hash map rỗng là dùng `new` và thêm các phần tử bằng
`insert`. Trong Listing 8-20, chúng ta theo dõi điểm số của hai đội có tên là
_Blue_ và _Yellow_. Đội Blue bắt đầu với 10 điểm, còn đội Yellow bắt đầu với
50 điểm.

<Listing number="8-20" caption="Tạo một hash map mới và chèn một số key cùng giá trị">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-20/src/main.rs:here}}
```

</Listing>

Lưu ý rằng trước tiên chúng ta cần `use` kiểu `HashMap` từ phần collections của
thư viện chuẩn. Trong ba collection phổ biến của chúng ta, đây là kiểu ít được
dùng nhất, nên nó không nằm trong danh sách các tính năng tự động được đưa vào
scope trong prelude. Hash map cũng ít được hỗ trợ cú pháp rút gọn hơn từ thư
viện chuẩn; chẳng hạn, không có macro tích hợp sẵn để khởi tạo chúng.

Cũng giống như vector, hash map lưu trữ dữ liệu trên heap. `HashMap` này có các
key kiểu `String` và các giá trị kiểu `i32`. Tương tự vector, hash map có tính
đồng nhất (*homogeneous*): tất cả các key phải có cùng một kiểu, và tất cả các
giá trị phải có cùng một kiểu.

<a id="accessing-values-in-a-hash-map"></a>

### Truy cập Giá trị trong Hash Map

Chúng ta có thể lấy một giá trị ra khỏi hash map bằng cách truyền key của nó cho
method `get`, như minh hoạ trong Listing 8-21.

<Listing number="8-21" caption="Truy cập điểm số của đội Blue được lưu trong hash map">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-21/src/main.rs:here}}
```

</Listing>

Ở đây, `score` sẽ có giá trị gắn với đội Blue, và kết quả sẽ là `10`. Method
`get` trả về một `Option<&V>`; nếu không có giá trị nào ứng với key đó trong
hash map, `get` sẽ trả về `None`. Chương trình này xử lý `Option` bằng cách gọi
`copied` để nhận về `Option<i32>` thay vì `Option<&i32>`, sau đó gọi
`unwrap_or` để đặt `score` bằng 0 nếu `scores` không có mục nào ứng với key đó.

Chúng ta có thể duyệt qua từng cặp key-giá trị trong hash map theo cách tương
tự như với vector, bằng vòng lặp `for`:

```rust
{{#rustdoc_include ../listings/ch08-common-collections/no-listing-03-iterate-over-hashmap/src/main.rs:here}}
```

Đoạn code này sẽ in ra từng cặp theo một thứ tự bất kỳ:

```text
Yellow: 50
Blue: 10
```

<!-- Old headings. Do not remove or links may break. -->

<a id="hash-maps-and-ownership"></a>
<a id="managing-ownership-in-hash-maps"></a>

### Quản lý Ownership trong Hash Map

Đối với các kiểu cài đặt trait `Copy`, chẳng hạn như `i32`, giá trị sẽ được sao
chép vào trong hash map. Đối với các giá trị có quyền sở hữu (*owned*) như
`String`, giá trị sẽ bị move và hash map sẽ trở thành chủ sở hữu của những giá
trị đó, như minh hoạ trong Listing 8-22.

<Listing number="8-22" caption="Cho thấy các key và giá trị thuộc quyền sở hữu của hash map sau khi được chèn vào">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-22/src/main.rs:here}}
```

</Listing>

Chúng ta không thể sử dụng hai biến `field_name` và `field_value` sau khi chúng
đã bị move vào hash map thông qua lời gọi `insert`.

Nếu chúng ta chèn các reference tới giá trị vào hash map, các giá trị đó sẽ
không bị move vào hash map. Những giá trị mà các reference trỏ tới phải còn hợp
lệ ít nhất bằng thời gian hash map còn hợp lệ. Chúng ta sẽ bàn sâu hơn về vấn
đề này trong phần [“Kiểm tra Tính hợp lệ của Reference với
Lifetime”][validating-references-with-lifetimes]<!-- ignore --> ở Chương 10.

<a id="updating-a-hash-map"></a>

### Cập nhật một Hash Map

Mặc dù số lượng cặp key và giá trị có thể tăng lên, mỗi key duy nhất tại một
thời điểm chỉ có thể gắn với một giá trị (nhưng chiều ngược lại thì không bắt
buộc: chẳng hạn, cả đội Blue và đội Yellow đều có thể có giá trị `10` được lưu
trong hash map `scores`).

Khi muốn thay đổi dữ liệu trong một hash map, bạn phải quyết định cách xử lý
trường hợp một key đã có sẵn giá trị được gán. Bạn có thể thay thế giá trị cũ
bằng giá trị mới, hoàn toàn bỏ qua giá trị cũ. Bạn có thể giữ nguyên giá trị cũ
và phớt lờ giá trị mới, chỉ thêm giá trị mới nếu key đó _chưa_ có giá trị. Hoặc
bạn có thể kết hợp giá trị cũ và giá trị mới. Hãy xem cách thực hiện từng
phương án này!

<a id="overwriting-a-value"></a>

#### Ghi đè một giá trị

Nếu chúng ta chèn một key và một giá trị vào hash map, rồi sau đó lại chèn
chính key đó với một giá trị khác, giá trị gắn với key ấy sẽ bị thay thế. Mặc
dù đoạn code trong Listing 8-23 gọi `insert` hai lần, hash map sẽ chỉ chứa một
cặp key-giá trị vì cả hai lần chúng ta đều chèn giá trị cho key của đội Blue.

<Listing number="8-23" caption="Thay thế một giá trị được lưu cùng một key cụ thể">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-23/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ in ra `{"Blue": 25}`. Giá trị `10` ban đầu đã bị ghi đè.

<!-- Old headings. Do not remove or links may break. -->

<a id="only-inserting-a-value-if-the-key-has-no-value"></a>
<a id="adding-a-key-and-value-only-if-a-key-isnt-present"></a>

#### Chỉ thêm Key và Giá trị nếu Key chưa tồn tại

Một thao tác phổ biến là kiểm tra xem một key cụ thể đã có giá trị trong hash
map hay chưa rồi thực hiện như sau: nếu key đã tồn tại trong hash map, giá trị
hiện có được giữ nguyên như cũ; nếu key chưa tồn tại, chèn key đó cùng một giá
trị cho nó.

Hash map có một API riêng cho việc này gọi là `entry`, nhận vào key bạn muốn
kiểm tra làm tham số. Giá trị trả về của method `entry` là một enum tên `Entry`
biểu diễn một giá trị có thể tồn tại hoặc không. Giả sử chúng ta muốn kiểm tra
xem key cho đội Yellow đã có giá trị gắn với nó chưa. Nếu chưa, ta muốn chèn
giá trị `50`, và làm tương tự cho đội Blue. Khi dùng API `entry`, đoạn code sẽ
trông như Listing 8-24.

<Listing number="8-24" caption="Dùng method `entry` để chỉ chèn khi key chưa có sẵn giá trị">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-24/src/main.rs:here}}
```

</Listing>

Method `or_insert` trên `Entry` được định nghĩa để trả về một mutable reference
tới giá trị của key `Entry` tương ứng nếu key đó đã tồn tại, còn nếu không, nó
chèn tham số truyền vào làm giá trị mới cho key này rồi trả về một mutable
reference tới giá trị mới. Kỹ thuật này gọn gàng hơn nhiều so với việc tự viết
logic kiểm tra và còn hoà hợp tốt hơn với borrow checker.

Chạy đoạn code trong Listing 8-24 sẽ in ra `{"Yellow": 50, "Blue": 10}`. Lời
gọi `entry` đầu tiên sẽ chèn key cho đội Yellow với giá trị `50` vì đội Yellow
chưa có giá trị nào trước đó. Lời gọi `entry` thứ hai sẽ không thay đổi hash map,
vì đội Blue đã có sẵn giá trị `10`.

<a id="updating-a-value-based-on-the-old-value"></a>

#### Cập nhật giá trị dựa trên giá trị cũ

Một trường hợp sử dụng phổ biến khác của hash map là tra cứu giá trị của một
key rồi cập nhật nó dựa trên giá trị cũ. Chẳng hạn, Listing 8-25 minh hoạ đoạn
code đếm số lần mỗi từ xuất hiện trong một đoạn văn bản. Chúng ta dùng một hash
map với các từ làm key và tăng dần giá trị để theo dõi số lần ta đã gặp từ đó.
Nếu đây là lần đầu tiên ta gặp một từ, trước tiên ta sẽ chèn giá trị `0`.

<Listing number="8-25" caption="Đếm số lần xuất hiện của các từ bằng một hash map lưu từ và số đếm">

```rust
{{#rustdoc_include ../listings/ch08-common-collections/listing-08-25/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ in ra `{"world": 2, "hello": 1, "wonderful": 1}`. Bạn có thể
thấy các cặp key-giá trị được in ra theo một thứ tự khác: hãy nhớ lại từ phần
[“Truy cập Giá trị trong Hash Map”][access]<!-- ignore --> rằng việc duyệt qua
một hash map diễn ra theo thứ tự bất kỳ.

Method `split_whitespace` trả về một iterator duyệt qua các subslice (được phân
tách bởi khoảng trắng) của giá trị trong `text`. Method `or_insert` trả về một
mutable reference (`&mut V`) tới giá trị của key được chỉ định. Ở đây, chúng ta
lưu mutable reference đó vào biến `count`, nên để gán giá trị mới cho nó, trước
tiên ta phải dereference `count` bằng dấu hoa thị (`*`). Mutable reference này
ra khỏi scope ở cuối vòng lặp `for`, nên mọi thay đổi này đều an toàn và được
các quy tắc borrowing cho phép.

<a id="hashing-functions"></a>

### Hàm băm

Theo mặc định, `HashMap` sử dụng một hàm băm có tên là _SipHash_ có thể giúp
chống lại các cuộc tấn công từ chối dịch vụ (DoS) nhắm vào bảng băm
(*hash table*)[^siphash]<!-- ignore -->. Đây không phải là thuật toán băm nhanh
nhất hiện có, nhưng sự đánh đổi để có mức độ bảo mật tốt hơn kèm theo việc giảm
đôi chút hiệu năng là hoàn toàn xứng đáng. Nếu bạn đo hiệu năng (*profile*) code
của mình và thấy hàm băm mặc định quá chậm cho mục đích sử dụng, bạn có thể
chuyển sang một hàm khác bằng cách chỉ định một hasher khác. _Hasher_ là một
kiểu cài đặt trait `BuildHasher`. Chúng ta sẽ nói về trait và cách cài đặt
chúng ở [Chương 10][traits]<!-- ignore -->. Bạn không nhất thiết phải tự cài
đặt hasher từ đầu; [crates.io](https://crates.io/)<!-- ignore --> có sẵn các thư
viện được người dùng Rust khác chia sẻ cung cấp những hasher cài đặt nhiều thuật
toán băm phổ biến.

[^siphash]: [https://en.wikipedia.org/wiki/SipHash](https://en.wikipedia.org/wiki/SipHash)

<a id="summary"></a>

## Tổng kết

Vector, chuỗi và hash map sẽ cung cấp một lượng lớn chức năng cần thiết trong
các chương trình khi bạn cần lưu trữ, truy cập và chỉnh sửa dữ liệu. Dưới đây
là một số bài tập bạn đã đủ kiến thức để giải quyết:

1. Cho một danh sách các số nguyên, hãy dùng một vector để trả về số trung vị
   (*median* — giá trị ở vị trí chính giữa sau khi sắp xếp) và yếu vị (*mode* —
   giá trị xuất hiện nhiều lần nhất; một hash map sẽ rất hữu ích ở đây) của
   danh sách.
1. Chuyển đổi các chuỗi sang Pig Latin. Phụ âm đầu tiên của mỗi từ được chuyển
   xuống cuối từ và thêm _ay_, vì vậy _first_ trở thành _irst-fay_. Những từ
   bắt đầu bằng nguyên âm thì được thêm _hay_ vào cuối (_apple_ trở thành
   _apple-hay_). Hãy lưu ý các chi tiết về mã hoá UTF-8!
1. Sử dụng hash map và vector, hãy tạo một giao diện văn bản cho phép người dùng
   thêm tên nhân viên vào một phòng ban trong công ty; ví dụ: “Add Sally to
   Engineering” hoặc “Add Amir to Sales”. Sau đó, cho phép người dùng lấy ra
   danh sách tất cả mọi người trong một phòng ban hoặc tất cả mọi người trong
   công ty theo từng phòng ban, được sắp xếp theo thứ tự bảng chữ cái.

Tài liệu API của thư viện chuẩn mô tả rất nhiều method của vector, chuỗi và hash
map sẽ hữu ích cho các bài tập này!

Chúng ta sắp bước vào những chương trình phức tạp hơn, nơi các thao tác có thể
thất bại, vì vậy đây là thời điểm hoàn hảo để bàn về error handling (*xử lý
lỗi*). Chúng ta sẽ tìm hiểu nội dung đó tiếp theo!

[validating-references-with-lifetimes]: ch10-03-lifetime-syntax.html#validating-references-with-lifetimes
[access]: #accessing-values-in-a-hash-map
[traits]: ch10-02-traits.html
