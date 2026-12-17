<a id="references-and-borrowing"></a>

## Reference và Borrowing

Vấn đề với đoạn code dùng tuple ở Listing 4-5 là chúng ta phải trả `String` về
cho hàm gọi để vẫn tiếp tục dùng được `String` sau lời gọi `calculate_length`,
bởi vì `String` đã bị move vào trong `calculate_length`. Thay vào đó, ta có thể
cung cấp một *reference* (*tham chiếu*) tới giá trị `String`. Một reference
giống như một pointer ở chỗ nó là một địa chỉ mà ta có thể đi theo để truy cập
dữ liệu lưu tại địa chỉ đó; dữ liệu đó thuộc sở hữu của một biến khác. Khác
với pointer, một reference được đảm bảo luôn trỏ tới một giá trị hợp lệ của một
kiểu cụ thể trong suốt khoảng thời gian tồn tại của reference đó.

Dưới đây là cách bạn định nghĩa và sử dụng hàm `calculate_length` nhận tham số
là một reference tới đối tượng thay vì lấy ownership của giá trị:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-07-reference/src/main.rs:all}}
```

</Listing>

Trước hết, hãy chú ý rằng toàn bộ phần code tuple ở chỗ khai báo biến và giá
trị trả về của hàm đã biến mất. Thứ hai, hãy để ý chúng ta truyền `&s1` vào
`calculate_length`, và trong phần định nghĩa hàm, ta nhận `&String` thay vì
`String`. Những dấu và `&` này đại diện cho reference, cho phép bạn tham chiếu
tới một giá trị nào đó mà không lấy ownership của nó. Hình 4-6 minh hoạ khái
niệm này.

<img alt="Ba bảng: bảng của s chỉ chứa một pointer trỏ tới bảng của s1. Bảng
của s1 chứa dữ liệu trên stack của s1 và trỏ tới dữ liệu chuỗi trên heap."
src="img/trpl04-06.svg" class="center" />

<span class="caption">Hình 4-6: Sơ đồ của `&String` `s` trỏ tới `String`
`s1`</span>

> Note: Ngược lại với việc tạo reference bằng `&` là _dereferencing_ (*giải
> tham chiếu*), được thực hiện bằng toán tử dereference `*`. Chúng ta sẽ thấy
> một số cách dùng toán tử dereference trong Chương 8 và bàn chi tiết về
> dereferencing ở Chương 15.

Hãy xem kỹ hơn lời gọi hàm tại đây:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-07-reference/src/main.rs:here}}
```

Cú pháp `&s1` cho phép ta tạo một reference _trỏ tới_ giá trị của `s1` nhưng
không sở hữu nó. Vì reference không sở hữu giá trị, nên giá trị mà nó trỏ tới
sẽ không bị giải phóng (`drop`) khi reference ngừng được sử dụng.

Tương tự, chữ ký hàm (*signature*) sử dụng `&` để chỉ rõ kiểu của tham số `s`
là một reference. Hãy thêm vài dòng chú thích giải thích vào code:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-08-reference-with-annotations/src/main.rs:here}}
```

Scope mà biến `s` có hiệu lực cũng giống như scope của bất kỳ tham số hàm nào,
nhưng giá trị được reference trỏ tới không bị giải phóng khi `s` ngừng được sử
dụng, vì `s` không có ownership. Khi các hàm nhận tham số là reference thay vì
giá trị thực tế, chúng ta sẽ không cần phải trả về các giá trị đó để hoàn trả
ownership nữa, bởi ngay từ đầu ta chưa từng nắm ownership.

Chúng ta gọi hành động tạo một reference là _borrowing_ (*mượn tham chiếu*).
Giống như ngoài đời thực, nếu một người sở hữu món đồ gì đó, bạn có thể mượn
từ họ. Khi dùng xong, bạn phải trả lại. Bạn không sở hữu món đồ đó.

Vậy chuyện gì xảy ra nếu ta thử chỉnh sửa thứ mà mình đang mượn? Hãy thử đoạn
code ở Listing 4-6. Bật mí trước: nó không chạy được đâu!

<Listing number="4-6" file-name="src/main.rs" caption="Thử chỉnh sửa một giá trị đang được mượn">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-06/src/main.rs}}
```

</Listing>

Đây là lỗi nhận được:

```console
{{#include ../listings/ch04-understanding-ownership/listing-04-06/output.txt}}
```

Cũng giống như các biến mặc định là immutable, các reference cũng mặc định là
immutable. Ta không được phép chỉnh sửa thứ mà ta chỉ đang nắm reference tới nó.

<a id="mutable-references"></a>

### Mutable Reference

Chúng ta có thể sửa đoạn code từ Listing 4-6 để cho phép chỉnh sửa giá trị đang
mượn chỉ với vài chỉnh sửa nhỏ nhằm dùng một _mutable reference_:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-09-fixes-listing-04-06/src/main.rs}}
```

</Listing>

Đầu tiên, ta đổi `s` thành `mut`. Sau đó, ta tạo một mutable reference bằng
`&mut s` tại nơi gọi hàm `change` và cập nhật chữ ký hàm để nhận một mutable
reference với `some_string: &mut String`. Cách viết này thể hiện rất rõ ràng
rằng hàm `change` sẽ thay đổi giá trị mà nó mượn.

Mutable reference có một giới hạn rất lớn: nếu bạn đang có một mutable
reference tới một giá trị, bạn không thể có thêm bất kỳ reference nào khác tới
giá trị đó. Đoạn code sau cố tạo hai mutable reference tới `s` và sẽ thất bại:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-10-multiple-mut-not-allowed/src/main.rs:here}}
```

</Listing>

Đây là thông báo lỗi:

```console
{{#include ../listings/ch04-understanding-ownership/no-listing-10-multiple-mut-not-allowed/output.txt}}
```

Lỗi này cho biết đoạn code không hợp lệ vì ta không thể mượn `s` ở dạng
mutable nhiều hơn một lần tại cùng một thời điểm. Lần mượn mutable đầu tiên nằm
trong `r1` và phải kéo dài cho tới khi được dùng ở `println!`, nhưng giữa thời
điểm tạo mutable reference đó và thời điểm sử dụng nó, ta lại cố tạo thêm một
mutable reference khác trong `r2` để mượn cùng dữ liệu với `r1`.

Giới hạn ngăn không cho tồn tại nhiều mutable reference tới cùng một dữ liệu
tại cùng một thời điểm giúp cho việc thay đổi giá trị diễn ra một cách có kiểm
soát chặt chẽ. Đây là điều mà người mới học Rust thường thấy chật vật, vì phần
lớn ngôn ngữ khác cho phép bạn thay đổi giá trị bất cứ lúc nào mình muốn. Lợi
ích của giới hạn này là Rust có thể ngăn chặn *data race* ngay tại thời điểm
biên dịch. Một _data race_ tương tự như race condition và xảy ra khi ba hành vi
sau cùng xuất hiện:

- Hai hoặc nhiều pointer cùng truy cập vào một dữ liệu tại cùng một thời điểm.
- Ít nhất một trong các pointer đó đang được dùng để ghi dữ liệu.
- Không có cơ chế nào được sử dụng để đồng bộ hoá việc truy cập dữ liệu.

Data race gây ra hành vi không xác định (*undefined behavior*) và rất khó chẩn
đoán cũng như sửa chữa khi bạn phải lần tìm chúng tại runtime; Rust ngăn chặn
vấn đề này bằng cách từ chối biên dịch những đoạn code có nguy cơ data race!

Như mọi khi, ta có thể dùng cặp dấu ngoặc nhọn để tạo một scope mới, cho phép
tạo nhiều mutable reference, miễn là chúng không tồn tại _đồng thời_:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-11-muts-in-separate-scopes/src/main.rs:here}}
```

Rust áp dụng một quy tắc tương tự khi kết hợp mutable reference và immutable
reference. Đoạn code sau sẽ gây lỗi:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-12-immutable-and-mutable-not-allowed/src/main.rs:here}}
```

Đây là thông báo lỗi:

```console
{{#include ../listings/ch04-understanding-ownership/no-listing-12-immutable-and-mutable-not-allowed/output.txt}}
```

Chà! Ta _cũng_ không thể có một mutable reference trong khi đang có một
immutable reference tới cùng một giá trị.

Những chỗ đang dùng immutable reference không hề mong đợi giá trị bỗng nhiên bị
thay đổi ngay dưới chân mình! Tuy nhiên, nhiều immutable reference cùng lúc thì
hoàn toàn được phép vì không ai chỉ đọc dữ liệu lại có thể làm ảnh hưởng đến
việc đọc dữ liệu của người khác.

Lưu ý rằng scope của một reference bắt đầu từ nơi nó được khai báo và kéo dài
cho đến lần cuối cùng reference đó được sử dụng. Chẳng hạn, đoạn code sau sẽ
biên dịch thành công vì lần sử dụng cuối cùng của các immutable reference là ở
`println!`, trước khi mutable reference được tạo ra:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-13-reference-scope-ends/src/main.rs:here}}
```

Scope của các immutable reference `r1` và `r2` kết thúc sau lệnh `println!` —
nơi chúng được dùng lần cuối — tức là trước khi mutable reference `r3` được tạo.
Các scope này không chồng lấn lên nhau nên đoạn code được phép biên dịch:
compiler có thể nhận biết rằng reference không còn được dùng nữa tại một điểm
trước khi khối scope kết thúc.

Dù những lỗi về borrowing đôi khi có thể gây khó chịu, hãy nhớ rằng đó là
compiler Rust đang chỉ ra cho bạn một bug tiềm ẩn từ sớm (tại thời điểm biên
dịch thay vì lúc runtime) và chỉ rõ chính xác vấn đề nằm ở đâu. Nhờ thế, bạn
không phải mất công truy tìm vì sao dữ liệu lại khác với những gì bạn nghĩ.

<a id="dangling-references"></a>

### Dangling Reference

Trong các ngôn ngữ có pointer, ta rất dễ vô tình tạo ra một _dangling pointer_
(*con trỏ treo*) — một pointer tham chiếu tới một vùng nhớ có thể đã được cấp
cho đối tượng khác — bằng cách giải phóng vùng nhớ trong khi vẫn giữ lại
pointer trỏ tới vùng nhớ đó. Ngược lại, trong Rust, compiler đảm bảo rằng các
reference sẽ không bao giờ trở thành dangling reference: nếu bạn có một
reference tới dữ liệu nào đó, compiler sẽ đảm bảo dữ liệu đó không ra khỏi
scope trước khi reference trỏ tới nó ra khỏi scope.

Hãy thử cố tình tạo một dangling reference để xem Rust ngăn chặn điều đó bằng
lỗi biên dịch như thế nào:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-14-dangling-reference/src/main.rs}}
```

</Listing>

Đây là lỗi nhận được:

```console
{{#include ../listings/ch04-understanding-ownership/no-listing-14-dangling-reference/output.txt}}
```

Thông báo lỗi này đề cập tới một tính năng mà chúng ta chưa học: *lifetime*.
Chúng ta sẽ thảo luận chi tiết về lifetime ở Chương 10. Tuy nhiên, nếu tạm bỏ
qua những phần nói về lifetime, thông báo lỗi vẫn chứa chìa khoá giải thích vì
sao đoạn code này gặp vấn đề:

```text
this function's return type contains a borrowed value, but there is no value
for it to be borrowed from
```

Hãy xem kỹ hơn chính xác điều gì đang diễn ra ở từng bước trong hàm `dangle`
của chúng ta:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-15-dangling-reference-annotated/src/main.rs:here}}
```

</Listing>

Vì `s` được tạo bên trong `dangle`, khi code của `dangle` kết thúc, `s` sẽ bị
thu hồi bộ nhớ (*deallocated*). Thế nhưng ta lại cố trả về một reference trỏ tới
nó. Điều đó có nghĩa là reference này sẽ trỏ tới một `String` không còn hợp lệ.
Như vậy thì không ổn chút nào! Rust sẽ không cho phép chúng ta làm điều này.

Giải pháp ở đây là trả về trực tiếp `String`:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-16-no-dangle/src/main.rs:here}}
```

Đoạn code này chạy hoàn toàn trơn tru. Ownership được move ra ngoài và không có
gì bị thu hồi bộ nhớ cả.

<a id="the-rules-of-references"></a>

### Các quy tắc của Reference

Hãy tóm tắt lại những gì chúng ta vừa thảo luận về reference:

- Tại bất kỳ thời điểm nào, bạn có thể có _hoặc_ một mutable reference, _hoặc_
  bao nhiêu immutable reference tuỳ thích.
- Reference phải luôn hợp lệ.

Tiếp theo, chúng ta sẽ xem xét một dạng reference khác: *slice*.
