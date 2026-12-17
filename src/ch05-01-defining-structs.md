<a id="defining-and-instantiating-structs"></a>

## Định nghĩa và khởi tạo Struct

Struct khá giống với tuple — đã được bàn ở mục [“Kiểu Tuple”][tuples]<!--
ignore --> — ở chỗ cả hai đều lưu trữ nhiều giá trị có liên quan. Giống như
tuple, các thành phần bên trong một struct có thể có kiểu dữ liệu khác nhau.
Nhưng khác với tuple, trong struct bạn sẽ đặt tên cho từng phần dữ liệu để thể
hiện rõ ý nghĩa của các giá trị. Nhờ có tên gọi này, struct linh hoạt hơn
tuple: bạn không phải phụ thuộc vào thứ tự dữ liệu để chỉ định hoặc truy cập
các giá trị của một instance (*thể hiện*).

Để định nghĩa một struct, chúng ta dùng từ khoá `struct` và đặt tên cho toàn bộ
struct. Tên của struct nên mô tả ý nghĩa của nhóm dữ liệu được gom lại với
nhau. Sau đó, bên trong cặp dấu ngoặc nhọn, ta định nghĩa tên và kiểu của từng
phần dữ liệu, gọi là các _field_ (*trường*). Chẳng hạn, Listing 5-1 minh hoạ
một struct lưu thông tin của một tài khoản người dùng.

<Listing number="5-1" file-name="src/main.rs" caption="Định nghĩa struct `User`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-01/src/main.rs:here}}
```

</Listing>

Để sử dụng một struct sau khi đã định nghĩa, ta tạo một _instance_ của struct
đó bằng cách chỉ định giá trị cụ thể cho từng field. Ta tạo một instance bằng
cách nêu tên struct rồi mở cặp dấu ngoặc nhọn chứa các cặp _`key: value`_,
trong đó key là tên các field và value là dữ liệu muốn lưu vào các field đó.
Chúng ta không bắt buộc phải liệt kê các field theo đúng thứ tự đã khai báo
trong định nghĩa struct. Nói cách khác, định nghĩa struct giống như một khuôn
mẫu chung cho kiểu dữ liệu, còn các instance sẽ điền dữ liệu cụ thể vào khuôn
mẫu đó để tạo ra các giá trị của kiểu. Ví dụ, ta có thể khai báo một người dùng
cụ thể như ở Listing 5-2.

<Listing number="5-2" file-name="src/main.rs" caption="Tạo một instance của struct `User`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-02/src/main.rs:here}}
```

</Listing>

Để lấy một giá trị cụ thể từ struct, ta sử dụng cú pháp dấu chấm (*dot
notation*). Ví dụ, để truy cập địa chỉ email của người dùng này, ta viết
`user1.email`. Nếu instance đó là mutable (*có thể thay đổi giá trị*), ta có
thể thay đổi giá trị bằng cách dùng dấu chấm và gán giá trị mới cho một field
cụ thể. Listing 5-3 cho thấy cách thay đổi giá trị ở field `email` của một
instance `User` mutable.

<Listing number="5-3" file-name="src/main.rs" caption="Thay đổi giá trị trong field `email` của một instance `User`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-03/src/main.rs:here}}
```

</Listing>

Lưu ý rằng toàn bộ instance phải là mutable; Rust không cho phép đánh dấu chỉ
một vài field riêng lẻ là mutable. Cũng giống như mọi biểu thức khác, ta có thể
tạo một instance mới của struct làm biểu thức cuối cùng trong thân hàm để ngầm
trả về instance mới đó.

Listing 5-4 trình bày hàm `build_user` trả về một instance `User` với email và
username được truyền vào. Field `active` nhận giá trị `true`, còn
`sign_in_count` nhận giá trị `1`.

<Listing number="5-4" file-name="src/main.rs" caption="Hàm `build_user` nhận vào email và username rồi trả về một instance `User`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-04/src/main.rs:here}}
```

</Listing>

Đặt tên các tham số của hàm trùng với tên các field của struct là điều hoàn
toàn hợp lý, nhưng việc phải lặp đi lặp lại tên field và tên biến `email` cùng
`username` có phần dài dòng. Nếu struct có nhiều field hơn, việc lặp lại từng
tên như vậy sẽ còn phiền hơn nữa. May mắn là Rust có một cú pháp viết tắt rất
tiện lợi!

<!-- Old headings. Do not remove or links may break. -->

<a id="using-the-field-init-shorthand-when-variables-and-fields-have-the-same-name"></a>
<a id="using-the-field-init-shorthand"></a>

### Sử dụng cú pháp viết tắt khởi tạo field

Vì tên tham số và tên field của struct trong Listing 5-4 trùng khớp hoàn toàn,
chúng ta có thể dùng cú pháp _viết tắt khởi tạo field_ (_field init shorthand_)
để viết lại `build_user` sao cho hành vi giống hệt nhưng không phải lặp lại
`username` và `email`, như ở Listing 5-5.

<Listing number="5-5" file-name="src/main.rs" caption="Hàm `build_user` sử dụng cú pháp viết tắt khởi tạo field vì tham số `username` và `email` trùng tên với các field của struct">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-05/src/main.rs:here}}
```

</Listing>

Ở đây, ta đang tạo một instance mới của struct `User`, vốn có một field tên là
`email`. Ta muốn gán giá trị cho field `email` bằng giá trị trong tham số
`email` của hàm `build_user`. Vì field `email` và tham số `email` có cùng tên,
ta chỉ cần viết `email` thay vì `email: email`.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-instances-from-other-instances-with-struct-update-syntax"></a>
<a id="creating-instances-with-struct-update-syntax"></a>

### Tạo instance bằng cú pháp cập nhật struct

Trong thực tế, chúng ta thường muốn tạo một instance mới của struct sao cho nó
giữ lại phần lớn giá trị từ một instance khác cùng kiểu, chỉ thay đổi một vài
field. Bạn có thể làm điều này bằng cú pháp cập nhật struct (_struct update
syntax_).

Trước hết, ở Listing 5-6, chúng ta xem cách tạo một instance `User` mới trong
`user2` theo cách thông thường mà không dùng cú pháp cập nhật. Ta đặt giá trị
mới cho `email`, còn các giá trị khác thì lấy lại từ `user1` đã tạo ở Listing
5-2.

<Listing number="5-6" file-name="src/main.rs" caption="Tạo một instance `User` mới sử dụng gần như toàn bộ các giá trị từ `user1`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-06/src/main.rs:here}}
```

</Listing>

Với cú pháp cập nhật struct, ta có thể đạt hiệu quả tương tự bằng ít code hơn,
như trong Listing 5-7. Cú pháp `..` chỉ định rằng những field còn lại chưa được
gán tường minh sẽ lấy cùng giá trị với các field tương ứng trong instance đã
cho.

<Listing number="5-7" file-name="src/main.rs" caption="Sử dụng cú pháp cập nhật struct để đặt giá trị `email` mới cho một instance `User` nhưng giữ nguyên phần giá trị còn lại từ `user1`">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/listing-05-07/src/main.rs:here}}
```

</Listing>

Đoạn code ở Listing 5-7 cũng tạo ra một instance trong `user2` có giá trị
`email` khác nhưng giữ nguyên giá trị các field `username`, `active` và
`sign_in_count` từ `user1`. Phần `..user1` phải đặt ở cuối cùng để chỉ định
rằng mọi field còn lại sẽ lấy giá trị từ các field tương ứng trong `user1`, còn
chúng ta có thể tuỳ ý chỉ định giá trị cho bao nhiêu field cũng được theo bất kỳ
thứ tự nào, không phụ thuộc vào thứ tự các field trong định nghĩa struct.

Lưu ý rằng cú pháp cập nhật struct dùng dấu `=` giống như phép gán; lý do là
nó thực hiện move dữ liệu, y như chúng ta đã thấy trong mục [“Biến và dữ liệu
tương tác với Move”][move]<!-- ignore -->. Ở ví dụ này, ta không thể tiếp tục
sử dụng `user1` sau khi đã tạo `user2` vì giá trị `String` trong field
`username` của `user1` đã bị move sang `user2`. Nếu ta cấp cho `user2` các giá
trị `String` mới cho cả `email` lẫn `username` — tức là chỉ lấy `active` và
`sign_in_count` từ `user1` — thì `user1` vẫn còn hợp lệ sau khi tạo `user2`.
Cả `active` và `sign_in_count` đều là những kiểu dữ liệu implement trait `Copy`,
nên hành vi đã bàn ở mục [“Dữ liệu chỉ nằm trên Stack: Copy”][copy]<!-- ignore -->
sẽ được áp dụng. Trong ví dụ này ta cũng vẫn dùng được `user1.email`, vì
giá trị của nó không bị move ra khỏi `user1`.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-tuple-structs-without-named-fields-to-create-different-types"></a>
<a id="creating-different-types-with-tuple-structs"></a>

### Tạo các kiểu khác nhau với Tuple Struct

Rust cũng hỗ trợ loại struct có hình dáng tương tự tuple, gọi là _tuple
struct_. Tuple struct có thêm ý nghĩa nhờ tên của struct nhưng không gắn tên
cho các field; thay vào đó, chúng chỉ khai báo kiểu của các field. Tuple
struct hữu ích khi bạn muốn đặt tên cho cả tuple và biến tuple đó thành một kiểu
tách biệt với các tuple khác, đồng thời việc đặt tên cho từng field như struct
thông thường trở nên dài dòng hoặc dư thừa.

Để định nghĩa một tuple struct, hãy bắt đầu với từ khoá `struct` và tên struct,
theo sau là các kiểu dữ liệu trong tuple. Ví dụ, dưới đây ta định nghĩa và sử
dụng hai tuple struct tên là `Color` và `Point`:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/no-listing-01-tuple-structs/src/main.rs}}
```

</Listing>

Lưu ý rằng hai giá trị `black` và `origin` có kiểu khác nhau vì chúng là
instance của hai tuple struct khác nhau. Mỗi struct bạn định nghĩa đều là một
kiểu riêng biệt, ngay cả khi các field bên trong struct có cùng kiểu dữ liệu.
Chẳng hạn, một hàm nhận tham số kiểu `Color` không thể nhận `Point` làm đối
số, dù cả hai kiểu đều cấu thành từ ba giá trị `i32`. Ngoài điểm đó ra, các
instance của tuple struct giống tuple ở chỗ bạn có thể destructure (*phân rã*)
chúng thành từng phần riêng lẻ và dùng dấu `.` kèm chỉ số để truy cập từng giá
trị. Khác với tuple, tuple struct yêu cầu bạn phải ghi rõ tên kiểu struct khi
destructure. Ví dụ, ta phải viết `let Point(x, y, z) = origin;` để destructure
các giá trị trong điểm `origin` thành các biến `x`, `y` và `z`.

<!-- Old headings. Do not remove or links may break. -->

<a id="unit-like-structs-without-any-fields"></a>
<a id="defining-unit-like-structs"></a>

### Định nghĩa Unit-Like Struct

Bạn cũng có thể định nghĩa những struct không có bất kỳ field nào! Chúng được
gọi là _unit-like struct_ vì chúng hành xử tương tự như `()`, tức kiểu unit mà
ta đã nhắc tới ở mục [“Kiểu Tuple”][tuples]<!-- ignore -->. Unit-like struct rất
hữu ích khi bạn cần implement một trait trên một kiểu nào đó nhưng không có dữ
liệu nào muốn lưu trong chính kiểu đó. Chúng ta sẽ bàn về trait ở Chương 10.
Dưới đây là ví dụ khai báo và khởi tạo một unit struct tên là `AlwaysEqual`:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch05-using-structs-to-structure-related-data/no-listing-04-unit-like-structs/src/main.rs}}
```

</Listing>

Để định nghĩa `AlwaysEqual`, ta dùng từ khoá `struct`, tên muốn đặt, rồi kết
thúc bằng dấu chấm phẩy. Không cần dấu ngoặc nhọn hay ngoặc tròn! Sau đó, ta có
thể tạo một instance của `AlwaysEqual` trong biến `subject` theo cách tương
tự: chỉ cần dùng tên đã định nghĩa, không cần ngoặc nhọn hay ngoặc tròn. Hãy
tưởng tượng sau này chúng ta sẽ implement hành vi cho kiểu này sao cho mọi
instance của `AlwaysEqual` luôn bằng mọi instance của bất kỳ kiểu nào khác,
chẳng hạn để có một kết quả định sẵn phục vụ kiểm thử. Chúng ta chẳng cần lưu
dữ liệu nào để implement hành vi đó cả! Bạn sẽ thấy ở Chương 10 cách định nghĩa
trait và implement chúng trên bất kỳ kiểu nào, bao gồm cả unit-like struct.

<a id="ownership-of-struct-data"></a>

> ### Ownership đối với dữ liệu của Struct
>
> Trong định nghĩa struct `User` ở Listing 5-1, chúng ta đã dùng kiểu `String`
> có ownership thay vì kiểu string slice `&str`. Đây là lựa chọn có chủ đích vì
> ta muốn mỗi instance của struct này sở hữu toàn bộ dữ liệu của nó, và dữ liệu
> đó phải hợp lệ chừng nào toàn bộ struct còn hợp lệ.
>
> Struct cũng có thể lưu các reference tới dữ liệu thuộc sở hữu của thứ khác,
> nhưng để làm vậy cần sử dụng _lifetime_, một tính năng của Rust mà ta sẽ thảo
> luận ở Chương 10. Lifetime đảm bảo rằng dữ liệu mà struct tham chiếu tới vẫn
> hợp lệ chừng nào struct còn tồn tại. Giả sử bạn thử lưu một reference vào
> struct mà không chỉ định lifetime, như đoạn code sau trong *src/main.rs*;
> cách này sẽ không chạy được:
>
> <Listing file-name="src/main.rs">
>
> <!-- CAN'T EXTRACT SEE https://github.com/rust-lang/mdBook/issues/1127 -->
>
> ```rust,ignore,does_not_compile
> struct User {
>     active: bool,
>     username: &str,
>     email: &str,
>     sign_in_count: u64,
> }
>
> fn main() {
>     let user1 = User {
>         active: true,
>         username: "someusername123",
>         email: "someone@example.com",
>         sign_in_count: 1,
>     };
> }
> ```
>
> </Listing>
>
> Compiler sẽ báo lỗi rằng nó cần các chỉ định lifetime (*lifetime specifier*):
>
> ```console
> $ cargo run
>    Compiling structs v0.1.0 (file:///projects/structs)
> error[E0106]: missing lifetime specifier
>  --> src/main.rs:3:15
>   |
> 3 |     username: &str,
>   |               ^ expected named lifetime parameter
>   |
> help: consider introducing a named lifetime parameter
>   |
> 1 ~ struct User<'a> {
> 2 |     active: bool,
> 3 ~     username: &'a str,
>   |
>
> error[E0106]: missing lifetime specifier
>  --> src/main.rs:4:12
>   |
> 4 |     email: &str,
>   |            ^ expected named lifetime parameter
>   |
> help: consider introducing a named lifetime parameter
>   |
> 1 ~ struct User<'a> {
> 2 |     active: bool,
> 3 |     username: &str,
> 4 ~     email: &'a str,
>   |
>
> For more information about this error, try `rustc --explain E0106`.
> error: could not compile `structs` (bin "structs") due to 2 previous errors
> ```
>
> Ở Chương 10, chúng ta sẽ bàn cách sửa những lỗi này để bạn có thể lưu
> reference bên trong struct, còn hiện tại, chúng ta sẽ tránh những lỗi như thế
> bằng cách dùng các kiểu có ownership như `String` thay cho reference như `&str`.

<!-- manual-regeneration
for the error above
after running update-rustc.sh:
pbcopy < listings/ch05-using-structs-to-structure-related-data/no-listing-02-reference-in-struct/output.txt
paste above
add `> ` before every line -->

[tuples]: ch03-02-data-types.html#the-tuple-type
[move]: ch04-01-what-is-ownership.html#variables-and-data-interacting-with-move
[copy]: ch04-01-what-is-ownership.html#stack-only-data-copy
