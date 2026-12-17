<a id="improving-our-io-project"></a>

## Cải tiến dự án I/O của chúng ta

Với kiến thức mới về iterator, chúng ta có thể cải tiến dự án I/O ở Chương 12
bằng cách dùng iterator để làm cho nhiều chỗ trong code trở nên rõ ràng và gọn
gàng hơn. Hãy xem cách iterator có thể cải thiện phần triển khai của hàm
`Config::build` và hàm `search`.

<a id="removing-a-clone-using-an-iterator"></a>

### Loại bỏ `clone` bằng Iterator

Trong Listing 12-6, chúng ta đã thêm đoạn code nhận vào một slice chứa các giá
trị `String` và tạo một thể hiện của struct `Config` bằng cách truy cập theo
chỉ số vào slice rồi clone các giá trị đó, cho phép struct `Config` sở hữu
chúng. Trong Listing 13-17, chúng ta tái hiện lại phần triển khai của hàm
`Config::build` như ở Listing 12-23.

<Listing number="13-17" file-name="src/main.rs" caption="Tái hiện hàm `Config::build` từ Listing 12-23">

```rust,ignore
{{#rustdoc_include ../listings/ch13-functional-features/listing-12-23-reproduced/src/main.rs:ch13}}
```

</Listing>

Lúc đó, chúng ta đã nói đừng lo lắng về những lời gọi `clone` kém hiệu quả vì
ta sẽ loại bỏ chúng trong tương lai. Giờ chính là lúc đó!

Trước đây chúng ta cần `clone` vì ta có một slice với các phần tử `String` trong
tham số `args`, nhưng hàm `build` lại không có ownership của `args`. Để trả về
ownership của một thể hiện `Config`, chúng ta phải clone các giá trị cho hai
trường `query` và `file_path` của `Config` để thể hiện `Config` có thể sở hữu
các giá trị của riêng nó.

Với kiến thức mới về iterator, chúng ta có thể sửa hàm `build` để nhận vào
ownership của một iterator làm đối số thay vì mượn một slice. Ta sẽ dùng tính
năng của iterator thay cho đoạn code kiểm tra độ dài slice và truy cập theo chỉ
số vào các vị trí cụ thể. Điều này sẽ làm rõ hơn công việc mà hàm
`Config::build` đang thực hiện vì chính iterator sẽ truy cập các giá trị.

Một khi `Config::build` nhận ownership của iterator và ngừng dùng các thao tác
truy cập chỉ số vốn phải mượn dữ liệu, chúng ta có thể di chuyển các giá trị
`String` từ iterator vào `Config` thay vì gọi `clone` và cấp phát bộ nhớ mới.

<a id="using-the-returned-iterator-directly"></a>

#### Sử dụng trực tiếp Iterator được trả về

Hãy mở file _src/main.rs_ của dự án I/O, trông nó sẽ như thế này:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch13-functional-features/listing-12-24-reproduced/src/main.rs:ch13}}
```

Đầu tiên, chúng ta sẽ thay đổi phần đầu hàm `main` từ Listing 12-24 thành đoạn
code trong Listing 13-18, lần này có sử dụng iterator. Đoạn code này sẽ chưa
biên dịch được cho đến khi chúng ta cập nhật cả `Config::build`.

<Listing number="13-18" file-name="src/main.rs" caption="Truyền giá trị trả về của `env::args` cho `Config::build`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-18/src/main.rs:here}}
```

</Listing>

Hàm `env::args` trả về một iterator! Thay vì gom các giá trị của iterator vào
một vector rồi truyền một slice cho `Config::build`, giờ đây chúng ta truyền
trực tiếp ownership của iterator do `env::args` trả về vào `Config::build`.

Tiếp theo, chúng ta cần cập nhật định nghĩa của `Config::build`. Hãy sửa chữ
ký của `Config::build` sao cho giống với Listing 13-19. Đoạn code này vẫn
chưa biên dịch được, vì ta còn cần cập nhật phần thân hàm.

<Listing number="13-19" file-name="src/main.rs" caption="Cập nhật chữ ký của `Config::build` để nhận một iterator">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-19/src/main.rs:here}}
```

</Listing>

Tài liệu thư viện chuẩn cho hàm `env::args` cho biết kiểu của iterator mà nó trả
về là `std::env::Args`, và kiểu đó triển khai trait `Iterator` và trả về các
giá trị `String`.

Chúng ta đã cập nhật chữ ký của hàm `Config::build` sao cho tham số `args` có
một kiểu generic với trait bound `impl Iterator<Item = String>` thay vì
`&[String]`. Cách dùng cú pháp `impl Trait` mà chúng ta đã thảo luận ở phần
[“Sử dụng Trait làm tham số”][impl-trait]<!-- ignore --> trong Chương 10 này có
nghĩa là `args` có thể là bất kỳ kiểu nào triển khai trait `Iterator` và trả
về các phần tử `String`.

Vì chúng ta nhận ownership của `args` và sẽ thay đổi trạng thái của `args` khi
duyệt qua nó, ta có thể thêm từ khoá `mut` vào khai báo tham số `args` để biến
nó thành mutable.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-iterator-trait-methods-instead-of-indexing"></a>
<a id="using-iterator-trait-methods"></a>

#### Sử dụng các Method của Trait `Iterator`

Tiếp theo, chúng ta sẽ sửa phần thân của `Config::build`. Vì `args` triển khai
trait `Iterator`, ta biết rằng mình có thể gọi method `next` trên nó! Listing
13-20 cập nhật đoạn code từ Listing 12-23 để sử dụng method `next`.

<Listing number="13-20" file-name="src/main.rs" caption="Thay đổi phần thân của `Config::build` để sử dụng các method của iterator">

```rust,ignore,noplayground
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-20/src/main.rs:here}}
```

</Listing>

Hãy nhớ rằng giá trị đầu tiên trong giá trị trả về của `env::args` là tên của
chương trình. Chúng ta muốn bỏ qua giá trị đó để lấy giá trị kế tiếp, nên đầu
tiên ta gọi `next` và không làm gì với giá trị trả về. Sau đó, ta gọi `next`
để lấy giá trị muốn đưa vào trường `query` của `Config`. Nếu `next` trả về
`Some`, ta dùng `match` để trích xuất giá trị. Nếu nó trả về `None`, nghĩa là
không đủ đối số được truyền vào, và ta trả về sớm với một giá trị `Err`. Chúng
ta làm tương tự cho giá trị `file_path`.

<!-- Old headings. Do not remove or links may break. -->

<a id="making-code-clearer-with-iterator-adapters"></a>
<a id="clarifying-code-with-iterator-adapters"></a>

### Làm code rõ ràng hơn với Iterator Adapter

Chúng ta cũng có thể tận dụng iterator trong hàm `search` ở dự án I/O, được tái
hiện lại tại đây trong Listing 13-21 đúng như trong Listing 12-19.

<Listing number="13-21" file-name="src/lib.rs" caption="Phần triển khai của hàm `search` từ Listing 12-19">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-19/src/lib.rs:ch13}}
```

</Listing>

Chúng ta có thể viết đoạn code này gọn gàng hơn bằng cách dùng các method
iterator adapter. Làm như vậy cũng giúp ta tránh phải có một vector trung gian
mutable là `results`. Phong cách lập trình hàm ưu tiên giảm thiểu lượng trạng
thái mutable để code rõ ràng hơn. Việc loại bỏ trạng thái mutable có thể mở
đường cho một cải tiến trong tương lai giúp việc tìm kiếm diễn ra song song, vì
khi đó ta không cần phải quản lý quyền truy cập đồng thời vào vector `results`.
Listing 13-22 trình bày sự thay đổi này.

<Listing number="13-22" file-name="src/lib.rs" caption="Sử dụng các method của iterator adapter trong phần triển khai hàm `search`">

```rust,ignore
{{#rustdoc_include ../listings/ch13-functional-features/listing-13-22/src/lib.rs:here}}
```

</Listing>

Nhớ lại rằng mục đích của hàm `search` là trả về tất cả các dòng trong
`contents` có chứa `query`. Tương tự ví dụ dùng `filter` trong Listing 13-16,
đoạn code này dùng adapter `filter` để chỉ giữ lại những dòng mà
`line.contains(query)` trả về `true`. Sau đó chúng ta gom các dòng khớp được
vào một vector khác bằng `collect`. Đơn giản hơn rất nhiều! Bạn hãy thoải mái
áp dụng thay đổi tương tự để dùng các method của iterator trong cả hàm
`search_case_insensitive` nhé.

Để cải tiến thêm một bước nữa, bạn có thể trả về một iterator từ hàm `search`
bằng cách bỏ lời gọi `collect` và đổi kiểu trả về thành `impl Iterator<Item =
&'a str>` để hàm trở thành một iterator adapter. Lưu ý rằng bạn cũng sẽ cần cập
nhật lại các bài kiểm thử! Hãy thử tìm kiếm trên một file lớn bằng công cụ
`minigrep` của bạn trước và sau khi thực hiện thay đổi này để quan sát sự khác
biệt về hành vi. Trước thay đổi này, chương trình sẽ không in ra bất kỳ kết quả
nào cho đến khi đã gom xong toàn bộ kết quả, nhưng sau thay đổi này, kết quả
sẽ được in ra ngay khi từng dòng khớp được tìm thấy bởi vì vòng lặp `for` trong
hàm `run` có thể tận dụng tính lazy của iterator.

<!-- Old headings. Do not remove or links may break. -->

<a id="choosing-between-loops-or-iterators"></a>
<a id="choosing-between-loops-and-iterators"></a>

### Lựa chọn giữa vòng lặp và Iterator

Câu hỏi hợp lý tiếp theo là bạn nên chọn phong cách nào trong code của riêng
mình và vì sao: phần triển khai ban đầu trong Listing 13-21 hay phiên bản dùng
iterator trong Listing 13-22 (giả sử chúng ta gom hết kết quả trước khi trả về
thay vì trả về iterator). Phần lớn lập trình viên Rust ưa chuộng phong cách
iterator hơn. Ban đầu có thể hơi khó làm quen một chút, nhưng một khi đã nắm
được các iterator adapter khác nhau và công dụng của chúng, iterator có thể dễ
hiểu hơn. Thay vì phải loay hoay với từng chi tiết vụn vặt của việc lặp và dựng
vector mới, đoạn code tập trung vào mục tiêu ở mức cao của vòng lặp. Cách này
trừu tượng hoá bớt những đoạn code lặp đi lặp lại thông thường để bạn dễ nhìn
thấy những khái niệm đặc thù của đoạn code, chẳng hạn như điều kiện lọc mà mỗi
phần tử trong iterator phải thoả mãn.

Nhưng liệu hai phần triển khai đó có thực sự tương đương nhau không? Suy đoán
theo trực giác có thể là vòng lặp ở mức thấp hơn sẽ chạy nhanh hơn. Hãy cùng
bàn về hiệu năng.

[impl-trait]: ch10-02-traits.html#traits-as-parameters
