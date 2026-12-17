<a id="validating-references-with-lifetimes"></a>

## Kiểm chứng Reference với Lifetime

Lifetime là một dạng generic khác mà chúng ta thực chất đã sử dụng từ trước đến
nay. Thay vì đảm bảo một kiểu có hành vi ta mong muốn, lifetime đảm bảo rằng các
reference luôn hợp lệ lâu chừng nào ta còn cần đến chúng.

Một chi tiết chúng ta chưa bàn đến trong mục [“Reference và
Borrowing”][references-and-borrowing]<!-- ignore --> ở Chương 4 là mọi
reference trong Rust đều có một lifetime, tức là scope mà trong đó reference đó
hợp lệ. Phần lớn thời gian, lifetime được ẩn và tự động suy luận, giống như phần
lớn thời gian kiểu dữ liệu được tự động suy luận. Ta chỉ bắt buộc phải chú thích
kiểu khi có nhiều kiểu khả dĩ. Tương tự, ta phải chú thích lifetime khi lifetime
của các reference có thể liên hệ với nhau theo một vài cách khác nhau. Rust yêu
cầu ta chú thích các mối quan hệ đó bằng tham số lifetime generic để đảm bảo
rằng các reference thực tế được dùng lúc runtime chắc chắn sẽ hợp lệ.

Việc chú thích lifetime thậm chí còn không phải là khái niệm tồn tại ở hầu hết
các ngôn ngữ lập trình khác, nên điều này sẽ hơi lạ lẫm. Dù không bao phủ toàn
bộ về lifetime trong chương này, chúng ta sẽ thảo luận những cách phổ biến bạn
có thể gặp cú pháp lifetime để bạn làm quen với khái niệm này.

<!-- Old headings. Do not remove or links may break. -->

<a id="preventing-dangling-references-with-lifetimes"></a>

### Dangling Reference

Mục đích chính của lifetime là ngăn chặn _dangling reference_ (*tham chiếu
treo*), thứ mà nếu được phép tồn tại sẽ khiến chương trình tham chiếu tới dữ liệu
khác với dữ liệu mà nó dự định tham chiếu. Hãy xét chương trình ở Listing 10-16,
trong đó có một scope bên ngoài và một scope bên trong.

<Listing number="10-16" caption="Nỗ lực sử dụng một reference mà giá trị của nó đã ra khỏi scope">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-16/src/main.rs}}
```

</Listing>

> Note: Các ví dụ ở Listing 10-16, 10-17 và 10-23 khai báo biến mà không gán giá
> trị khởi tạo, vì vậy tên biến tồn tại ở scope bên ngoài. Thoạt nhìn, điều này
> có vẻ mâu thuẫn với việc Rust không có giá trị null. Tuy nhiên, nếu cố dùng
> biến trước khi gán giá trị cho nó, ta sẽ nhận được lỗi lúc biên dịch, chứng tỏ
> rằng Rust quả thực không cho phép giá trị null.

Scope bên ngoài khai báo một biến tên `r` chưa có giá trị khởi tạo, còn scope
bên trong khai báo một biến tên `x` với giá trị khởi tạo là `5`. Bên trong
scope trong, ta cố gán giá trị cho `r` là một reference tới `x`. Sau đó, scope
bên trong kết thúc, và ta cố in giá trị trong `r`. Đoạn code này sẽ không biên
dịch được, vì giá trị mà `r` đang tham chiếu tới đã ra khỏi scope trước khi ta
kịp dùng nó. Đây là thông báo lỗi:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-16/output.txt}}
```

Thông báo lỗi nói rằng biến `x` “does not live long enough” (*không tồn tại đủ
lâu*). Lý do là `x` sẽ ra khỏi scope khi scope bên trong kết thúc ở dòng 7. Nhưng
`r` vẫn hợp lệ cho tới hết scope bên ngoài; vì scope của nó lớn hơn, ta nói rằng
nó “tồn tại lâu hơn” (*lives longer*). Nếu Rust cho phép đoạn code này chạy, `r`
sẽ tham chiếu tới vùng nhớ đã bị giải phóng khi `x` ra khỏi scope, và mọi thứ
chúng ta cố làm với `r` đều sẽ không hoạt động đúng. Vậy làm thế nào Rust xác
định được đoạn code này không hợp lệ? Nó sử dụng borrow checker.

<a id="the-borrow-checker"></a>

### Borrow Checker

Compiler của Rust có một _borrow checker_ chuyên so sánh các scope để xác định
xem tất cả các lượt mượn có hợp lệ hay không. Listing 10-17 minh hoạ cùng đoạn
code như Listing 10-16 nhưng kèm theo chú thích thể hiện lifetime của các biến.

<Listing number="10-17" caption="Chú thích lifetime của `r` và `x`, lần lượt được đặt tên là `'a` và `'b`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-17/src/main.rs}}
```

</Listing>

Ở đây, ta đã chú thích lifetime của `r` là `'a` và lifetime của `x` là `'b`. Như
bạn thấy, khối `'b` bên trong nhỏ hơn nhiều so với khối lifetime `'a` bên ngoài.
Tại thời điểm biên dịch, Rust so sánh độ lớn của hai lifetime này và thấy rằng
`r` có lifetime là `'a` nhưng lại tham chiếu tới vùng nhớ có lifetime là `'b`.
Chương trình bị từ chối vì `'b` ngắn hơn `'a`: đối tượng được tham chiếu không
tồn tại lâu bằng chính reference đó.

Listing 10-18 sửa lại đoạn code sao cho không còn dangling reference và biên dịch
mà không gặp lỗi nào.

<Listing number="10-18" caption="Một reference hợp lệ vì dữ liệu có lifetime dài hơn chính reference đó">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-18/src/main.rs}}
```

</Listing>

Ở đây, `x` có lifetime `'b`, và trong trường hợp này nó lớn hơn `'a`. Điều này
có nghĩa `r` có thể tham chiếu tới `x` vì Rust biết rằng reference trong `r` sẽ
luôn hợp lệ trong khi `x` còn hợp lệ.

Giờ khi bạn đã biết lifetime của reference nằm ở đâu và cách Rust phân tích
lifetime để đảm bảo các reference luôn hợp lệ, hãy khám phá lifetime generic
trong tham số và giá trị trả về của hàm.

<a id="generic-lifetimes-in-functions"></a>

### Lifetime Generic trong hàm

Chúng ta sẽ viết một hàm trả về string slice dài hơn trong hai string slice.
Hàm này nhận vào hai string slice và trả về một string slice. Sau khi ta triển
khai hàm `longest`, đoạn code ở Listing 10-19 sẽ in ra `The longest string is
abcd`.

<Listing number="10-19" file-name="src/main.rs" caption="Hàm `main` gọi hàm `longest` để tìm string slice dài hơn trong hai string slice">

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-19/src/main.rs}}
```

</Listing>

Lưu ý rằng ta muốn hàm nhận vào các string slice — vốn là reference — thay vì
chuỗi, vì ta không muốn hàm `longest` lấy ownership của các tham số. Hãy xem lại
mục [“String Slice làm tham số”][string-slices-as-parameters]<!-- ignore --> ở
Chương 4 để đọc thêm thảo luận về lý do các tham số ta dùng trong Listing 10-19
lại là thứ ta mong muốn.

Nếu thử triển khai hàm `longest` như trong Listing 10-20, code sẽ không biên
dịch được.

<Listing number="10-20" file-name="src/main.rs" caption="Một cách triển khai hàm `longest` trả về string slice dài hơn nhưng chưa biên dịch được">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-20/src/main.rs:here}}
```

</Listing>

Thay vào đó, ta nhận được lỗi sau nói về lifetime:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-20/output.txt}}
```

Phần gợi ý cho thấy kiểu trả về cần có một tham số lifetime generic trên đó vì
Rust không thể biết liệu reference được trả về là trỏ tới `x` hay `y`. Thực ra,
chính chúng ta cũng không biết, vì khối `if` trong thân hàm này trả về reference
tới `x` còn khối `else` lại trả về reference tới `y`!

Khi đang định nghĩa hàm này, ta không biết các giá trị cụ thể sẽ được truyền vào
hàm, nên cũng không biết nhánh `if` hay nhánh `else` sẽ thực thi. Ta cũng không
biết các lifetime cụ thể của những reference sẽ được truyền vào, nên không thể
nhìn vào các scope như đã làm ở Listing 10-17 và 10-18 để xác định xem reference
trả về có luôn hợp lệ hay không. Borrow checker cũng không thể xác định được
điều này, vì nó không biết lifetime của `x` và `y` liên hệ với lifetime của giá
trị trả về như thế nào. Để sửa lỗi này, ta sẽ thêm các tham số lifetime generic
nhằm định nghĩa mối quan hệ giữa các reference để borrow checker có thể thực hiện
phân tích.

<a id="lifetime-annotation-syntax"></a>

### Cú pháp chú thích Lifetime

Chú thích lifetime không làm thay đổi thời gian tồn tại của bất kỳ reference
nào. Thay vào đó, chúng mô tả mối quan hệ giữa lifetime của nhiều reference với
nhau mà không làm ảnh hưởng đến các lifetime ấy. Cũng giống như hàm có thể chấp
nhận mọi kiểu khi chữ ký chỉ định một tham số kiểu generic, hàm có thể chấp
nhận reference với mọi lifetime bằng cách chỉ định một tham số lifetime generic.

Chú thích lifetime có cú pháp hơi khác thường: tên của tham số lifetime phải bắt
đầu bằng dấu nháy đơn (`'`) và thường viết thường toàn bộ cũng như rất ngắn,
giống kiểu generic. Hầu hết mọi người dùng tên `'a` cho chú thích lifetime đầu
tiên. Ta đặt chú thích tham số lifetime ngay sau dấu `&` của reference, dùng một
dấu cách để tách phần chú thích khỏi kiểu của reference.

Dưới đây là một vài ví dụ — một reference tới `i32` không có tham số lifetime,
một reference tới `i32` có tham số lifetime tên `'a`, và một mutable reference
tới `i32` cũng có lifetime `'a`:

```rust,ignore
&i32        // a reference
&'a i32     // a reference with an explicit lifetime
&'a mut i32 // a mutable reference with an explicit lifetime
```

Một chú thích lifetime đứng một mình không mang nhiều ý nghĩa, vì các chú thích
này dùng để cho Rust biết tham số lifetime generic của nhiều reference liên hệ
với nhau ra sao. Hãy xem xét các chú thích lifetime liên hệ với nhau như thế nào
trong ngữ cảnh của hàm `longest`.

<!-- Old headings. Do not remove or links may break. -->

<a id="lifetime-annotations-in-function-signatures"></a>

### Trong chữ ký hàm

Để dùng chú thích lifetime trong chữ ký hàm, chúng ta cần khai báo các tham số
lifetime generic bên trong cặp dấu ngoặc nhọn nằm giữa tên hàm và danh sách tham
số, hệt như cách ta đã làm với tham số kiểu generic.

Chúng ta muốn chữ ký diễn đạt ràng buộc sau: reference trả về sẽ hợp lệ lâu
bằng cả hai tham số cùng hợp lệ. Đây chính là mối quan hệ giữa lifetime của các
tham số và giá trị trả về. Ta sẽ đặt tên lifetime là `'a` rồi thêm nó vào mỗi
reference, như minh hoạ ở Listing 10-21.

<Listing number="10-21" file-name="src/main.rs" caption="Định nghĩa hàm `longest` chỉ rõ tất cả các reference trong chữ ký phải có cùng lifetime `'a`">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-21/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ biên dịch được và cho ra kết quả mong muốn khi ta dùng nó cùng
hàm `main` ở Listing 10-19.

Chữ ký hàm giờ đây báo cho Rust biết rằng với một lifetime `'a` nào đó, hàm
nhận hai tham số, cả hai đều là string slice tồn tại ít nhất bằng lifetime `'a`.
Chữ ký hàm cũng cho Rust biết rằng string slice được trả về từ hàm sẽ tồn tại ít
nhất bằng lifetime `'a`. Trên thực tế, điều này có nghĩa là lifetime của
reference do hàm `longest` trả về bằng với lifetime nhỏ hơn trong số lifetime
của các giá trị mà đối số hàm tham chiếu tới. Những mối quan hệ này chính là
thứ ta muốn Rust sử dụng khi phân tích đoạn code này.

Hãy nhớ rằng, khi chỉ định các tham số lifetime trong chữ ký hàm này, ta không
làm thay đổi lifetime của bất kỳ giá trị nào được truyền vào hay trả về. Thay
vào đó, ta đang chỉ định rằng borrow checker phải từ chối mọi giá trị không
tuân thủ các ràng buộc này. Lưu ý rằng hàm `longest` không cần biết chính xác
`x` và `y` sẽ tồn tại bao lâu, chỉ cần tồn tại một scope nào đó có thể thay thế
cho `'a` và thoả mãn chữ ký này.

Khi chú thích lifetime trong hàm, các chú thích nằm ở chữ ký hàm chứ không nằm
trong thân hàm. Các chú thích lifetime trở thành một phần của giao kèo hàm,
giống như các kiểu trong chữ ký vậy. Việc đặt giao kèo lifetime trong chữ ký
hàm giúp phép phân tích của compiler Rust trở nên đơn giản hơn. Nếu có vấn đề
với cách một hàm được chú thích hoặc cách nó được gọi, thông báo lỗi của
compiler có thể chỉ ra chính xác hơn phần code và các ràng buộc liên quan. Ngược
lại, nếu compiler Rust tự suy luận nhiều hơn về mối quan hệ lifetime mà ta dự
định, compiler có thể chỉ chỉ ra được chỗ sử dụng code cách nguyên nhân gốc rễ
rất nhiều bước.

Khi ta truyền các reference cụ thể vào `longest`, lifetime cụ thể được thay thế
cho `'a` là phần giao nhau giữa scope của `x` và scope của `y`. Nói cách khác,
lifetime generic `'a` sẽ nhận lifetime cụ thể bằng với lifetime nhỏ hơn trong
hai lifetime của `x` và `y`. Vì ta đã chú thích reference trả về với cùng tham
số lifetime `'a`, reference trả về cũng sẽ hợp lệ trong khoảng thời gian bằng
lifetime nhỏ hơn của `x` và `y`.

Hãy xem các chú thích lifetime ràng buộc hàm `longest` như thế nào khi truyền
vào những reference có lifetime cụ thể khác nhau. Listing 10-22 là một ví dụ
trực quan.

<Listing number="10-22" file-name="src/main.rs" caption="Sử dụng hàm `longest` với các reference tới những giá trị `String` có lifetime cụ thể khác nhau">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-22/src/main.rs:here}}
```

</Listing>

Trong ví dụ này, `string1` hợp lệ cho đến hết scope bên ngoài, `string2` hợp lệ
cho đến hết scope bên trong, và `result` tham chiếu tới thứ hợp lệ cho đến hết
scope bên trong. Chạy đoạn code này và bạn sẽ thấy borrow checker chấp thuận; nó
sẽ biên dịch và in ra `The longest string is long string is long`.

Tiếp theo, hãy thử một ví dụ cho thấy lifetime của reference trong `result` bắt
buộc phải là lifetime nhỏ hơn của hai đối số. Ta sẽ dời phần khai báo biến
`result` ra ngoài scope bên trong nhưng giữ nguyên việc gán giá trị cho biến
`result` ở bên trong scope cùng với `string2`. Sau đó, ta chuyển `println!` có
dùng `result` ra ngoài scope bên trong, sau khi scope bên trong đã kết thúc.
Đoạn code ở Listing 10-23 sẽ không biên dịch được.

<Listing number="10-23" file-name="src/main.rs" caption="Cố sử dụng `result` sau khi `string2` đã ra khỏi scope">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-23/src/main.rs:here}}
```

</Listing>

Khi thử biên dịch đoạn code này, ta nhận được lỗi sau:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-23/output.txt}}
```

Lỗi này cho thấy để `result` hợp lệ cho câu lệnh `println!`, `string2` cần phải
hợp lệ cho đến hết scope bên ngoài. Rust biết điều này vì ta đã chú thích
lifetime của các tham số hàm và giá trị trả về bằng cùng một tham số lifetime
`'a`.

Với tư cách con người, ta có thể nhìn vào đoạn code này và thấy rằng `string1`
dài hơn `string2`, và do đó `result` sẽ chứa một reference tới `string1`. Vì
`string1` chưa ra khỏi scope, một reference tới `string1` vẫn sẽ hợp lệ tại câu
lệnh `println!`. Tuy nhiên, compiler không thể nhìn thấy rằng reference này hợp
lệ trong trường hợp đó. Ta đã nói với Rust rằng lifetime của reference do hàm
`longest` trả về bằng với lifetime nhỏ hơn trong số các reference truyền vào. Vì
vậy, borrow checker từ chối đoạn code ở Listing 10-23 vì có khả năng tạo ra một
reference không hợp lệ.

Hãy thử tự thiết kế thêm nhiều thử nghiệm thay đổi giá trị và lifetime của các
reference truyền vào hàm `longest` cũng như cách sử dụng reference trả về. Đặt
giả thuyết xem các thử nghiệm của bạn có qua được borrow checker trước khi biên
dịch hay không; sau đó kiểm tra xem bạn đoán đúng không!

<!-- Old headings. Do not remove or links may break. -->

<a id="thinking-in-terms-of-lifetimes"></a>

### Mối quan hệ giữa các Lifetime

Cách bạn cần chỉ định tham số lifetime phụ thuộc vào việc hàm của bạn đang làm
gì. Ví dụ, nếu ta thay đổi phần triển khai của hàm `longest` để luôn trả về tham
số đầu tiên thay vì string slice dài hơn, ta sẽ không cần chỉ định lifetime trên
tham số `y`. Đoạn code sau đây sẽ biên dịch được:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-08-only-one-reference-with-lifetime/src/main.rs:here}}
```

</Listing>

Ta đã chỉ định tham số lifetime `'a` cho tham số `x` và kiểu trả về, nhưng
không chỉ định cho tham số `y`, vì lifetime của `y` chẳng có mối quan hệ nào
với lifetime của `x` hay giá trị trả về.

Khi trả về một reference từ một hàm, tham số lifetime của kiểu trả về cần khớp
với tham số lifetime của một trong các tham số đầu vào. Nếu reference được trả
về _không_ trỏ tới bất kỳ tham số nào, nó hẳn phải trỏ tới một giá trị được tạo
ra bên trong chính hàm đó. Tuy nhiên, đây sẽ là một dangling reference vì giá
trị ấy sẽ ra khỏi scope khi hàm kết thúc. Hãy xét thử nghiệm triển khai hàm
`longest` dưới đây vốn sẽ không biên dịch được:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-09-unrelated-lifetime/src/main.rs:here}}
```

</Listing>

Ở đây, dù đã chỉ định tham số lifetime `'a` cho kiểu trả về, bản triển khai này
vẫn thất bại khi biên dịch vì lifetime của giá trị trả về hoàn toàn không liên
quan gì tới lifetime của các tham số. Đây là thông báo lỗi ta nhận được:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-09-unrelated-lifetime/output.txt}}
```

Vấn đề là `result` ra khỏi scope và bị dọn dẹp khi hàm `longest` kết thúc. Ta
lại cố trả về một reference tới `result` từ hàm đó. Không có cách nào chỉ định
tham số lifetime để thay đổi được bản chất dangling reference này, và Rust sẽ
không cho phép ta tạo ra dangling reference. Trong trường hợp này, cách sửa tốt
nhất là trả về một kiểu dữ liệu có ownership thay vì một reference để hàm gọi tự
chịu trách nhiệm dọn dẹp giá trị đó.

Rốt cuộc, cú pháp lifetime là để kết nối lifetime của các tham số khác nhau và
giá trị trả về của hàm. Một khi chúng đã được kết nối, Rust có đủ thông tin để
cho phép các thao tác an toàn bộ nhớ và ngăn chặn các thao tác có thể tạo ra
dangling pointer hoặc vi phạm an toàn bộ nhớ theo cách khác.

<!-- Old headings. Do not remove or links may break. -->

<a id="lifetime-annotations-in-struct-definitions"></a>

### Trong định nghĩa Struct

Cho đến giờ, các struct mà ta đã định nghĩa đều chỉ chứa các kiểu có ownership.
Ta có thể định nghĩa struct chứa các reference, nhưng trong trường hợp đó, ta
cần thêm chú thích lifetime lên mọi reference trong định nghĩa struct. Listing
10-24 có một struct tên `ImportantExcerpt` chứa một string slice.

<Listing number="10-24" file-name="src/main.rs" caption="Một struct chứa một reference, đòi hỏi phải có chú thích lifetime">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-24/src/main.rs}}
```

</Listing>

Struct này có một trường duy nhất là `part` chứa một string slice — tức là một
reference. Giống như với kiểu dữ liệu generic, ta khai báo tên tham số lifetime
generic bên trong cặp dấu ngoặc nhọn sau tên struct để có thể dùng tham số
lifetime đó trong thân định nghĩa struct. Chú thích này có nghĩa là một thể
hiện của `ImportantExcerpt` không thể tồn tại lâu hơn reference mà nó nắm giữ
trong trường `part`.

Hàm `main` ở đây tạo một thể hiện của struct `ImportantExcerpt` giữ một
reference tới câu đầu tiên của `String` thuộc sở hữu của biến `novel`. Dữ liệu
trong `novel` tồn tại từ trước khi thể hiện `ImportantExcerpt` được tạo. Ngoài
ra, `novel` không ra khỏi scope cho đến tận sau khi `ImportantExcerpt` đã ra
khỏi scope, nên reference bên trong thể hiện `ImportantExcerpt` là hợp lệ.

<a id="lifetime-elision"></a>

### Lược bỏ Lifetime (Lifetime Elision)

Bạn đã học rằng mọi reference đều có một lifetime và bạn cần chỉ định các tham
số lifetime cho hàm hoặc struct có dùng reference. Tuy nhiên, chúng ta từng có
một hàm ở Listing 4-9, được hiển thị lại trong Listing 10-25, đã biên dịch mà
không cần chú thích lifetime nào.

<Listing number="10-25" file-name="src/lib.rs" caption="Một hàm ta đã định nghĩa ở Listing 4-9 biên dịch được mà không cần chú thích lifetime, dù tham số và kiểu trả về đều là reference">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-25/src/main.rs:here}}
```

</Listing>

Lý do hàm này biên dịch được mà không cần chú thích lifetime mang tính lịch sử:
ở các phiên bản sớm (trước 1.0) của Rust, đoạn code này sẽ không biên dịch được,
vì mọi reference đều cần một lifetime tường minh. Khi đó, chữ ký hàm hẳn phải
viết như thế này:

```rust,ignore
fn first_word<'a>(s: &'a str) -> &'a str {
```

Sau khi viết rất nhiều code Rust, đội ngũ Rust nhận thấy các lập trình viên Rust
cứ phải nhập đi nhập lại cùng những chú thích lifetime giống hệt nhau trong một
số tình huống nhất định. Những tình huống này có thể dự đoán trước và tuân theo
vài khuôn mẫu tất định. Các nhà phát triển đã lập trình sẵn những khuôn mẫu này
vào code của compiler để borrow checker có thể suy luận các lifetime trong những
tình huống đó mà không cần chú thích tường minh.

Mảnh lịch sử này của Rust đáng chú ý vì hoàn toàn có thể trong tương lai sẽ xuất
hiện thêm những khuôn mẫu tất định khác và được đưa vào compiler. Sau này, có
lẽ ta sẽ cần viết ít chú thích lifetime hơn nữa.

Những khuôn mẫu được lập trình sẵn vào bộ phân tích reference của Rust được gọi
là các _quy tắc lược bỏ lifetime_ (_lifetime elision rules_). Đây không phải là
quy tắc bắt lập trình viên phải tuân theo; chúng là tập hợp các trường hợp cụ
thể mà compiler sẽ xem xét, và nếu code của bạn khớp với các trường hợp đó, bạn
không cần viết lifetime một cách tường minh.

Các quy tắc lược bỏ không cung cấp khả năng suy luận toàn phần. Nếu vẫn còn sự
mơ hồ về lifetime của các reference sau khi Rust đã áp dụng các quy tắc,
compiler sẽ không đoán mò lifetime của các reference còn lại. Thay vì đoán,
compiler sẽ báo lỗi để bạn tự giải quyết bằng cách thêm chú thích lifetime.

Lifetime trên các tham số của hàm hoặc method được gọi là _input lifetime_, còn
lifetime trên các giá trị trả về được gọi là _output lifetime_.

Compiler sử dụng ba quy tắc để tìm ra lifetime của các reference khi không có
chú thích tường minh. Quy tắc thứ nhất áp dụng cho input lifetime, còn quy tắc
thứ hai và thứ ba áp dụng cho output lifetime. Nếu compiler đi hết cả ba quy
tắc mà vẫn còn những reference chưa xác định được lifetime, compiler sẽ dừng lại
và báo lỗi. Những quy tắc này áp dụng cho cả định nghĩa `fn` lẫn các khối `impl`.

Quy tắc thứ nhất là compiler gán một tham số lifetime cho mỗi tham số là
reference. Nói cách khác, một hàm có một tham số nhận một tham số lifetime:
`fn foo<'a>(x: &'a i32)`; một hàm có hai tham số nhận hai tham số lifetime riêng
biệt: `fn foo<'a, 'b>(x: &'a i32, y: &'b i32)`; và cứ thế.

Quy tắc thứ hai là nếu chỉ có đúng một tham số input lifetime, lifetime đó được
gán cho toàn bộ các tham số output lifetime: `fn foo<'a>(x: &'a i32) -> &'a i32`.

Quy tắc thứ ba là nếu có nhiều tham số input lifetime, nhưng một trong số chúng
là `&self` hoặc `&mut self` vì đây là một method, thì lifetime của `self` được
gán cho toàn bộ các tham số output lifetime. Quy tắc thứ ba này giúp các method
dễ đọc và dễ viết hơn nhiều vì cần ít ký hiệu hơn.

Hãy thử đóng vai compiler. Chúng ta sẽ áp dụng các quy tắc này để tìm ra
lifetime của các reference trong chữ ký của hàm `first_word` ở Listing 10-25.
Chữ ký ban đầu chưa có lifetime nào gắn với các reference:

```rust,ignore
fn first_word(s: &str) -> &str {
```

Sau đó, compiler áp dụng quy tắc thứ nhất, quy định rằng mỗi tham số nhận một
lifetime riêng. Như thường lệ ta gọi nó là `'a`, nên chữ ký giờ trở thành:

```rust,ignore
fn first_word<'a>(s: &'a str) -> &str {
```

Quy tắc thứ hai được áp dụng vì có đúng một input lifetime. Quy tắc thứ hai quy
định rằng lifetime của tham số đầu vào duy nhất đó được gán cho output
lifetime, nên chữ ký bây giờ là:

```rust,ignore
fn first_word<'a>(s: &'a str) -> &'a str {
```

Giờ thì tất cả các reference trong chữ ký hàm này đều đã có lifetime, và
compiler có thể tiếp tục phân tích mà không cần lập trình viên phải chú thích
lifetime trong chữ ký hàm này.

Hãy xem một ví dụ khác, lần này dùng hàm `longest` vốn chưa có tham số lifetime
nào khi ta mới bắt đầu làm việc với nó ở Listing 10-20:

```rust,ignore
fn longest(x: &str, y: &str) -> &str {
```

Hãy áp dụng quy tắc thứ nhất: mỗi tham số nhận một lifetime riêng. Lần này ta có
hai tham số thay vì một, nên ta có hai lifetime:

```rust,ignore
fn longest<'a, 'b>(x: &'a str, y: &'b str) -> &str {
```

Bạn có thể thấy quy tắc thứ hai không áp dụng được, vì có nhiều hơn một input
lifetime. Quy tắc thứ ba cũng không áp dụng được, vì `longest` là một hàm chứ
không phải method, nên không có tham số nào là `self`. Sau khi chạy qua cả ba
quy tắc, ta vẫn chưa xác định được lifetime của kiểu trả về là gì. Đây là lý do
chúng ta gặp lỗi khi cố biên dịch đoạn code ở Listing 10-20: compiler đã chạy
qua các quy tắc lược bỏ lifetime nhưng vẫn không thể xác định hết lifetime của
tất cả các reference trong chữ ký.

Vì quy tắc thứ ba thực chất chỉ áp dụng trong chữ ký method, tiếp theo chúng ta
sẽ xem xét lifetime trong ngữ cảnh đó để hiểu vì sao quy tắc thứ ba giúp ta rất
ít khi phải chú thích lifetime trong chữ ký method.

<!-- Old headings. Do not remove or links may break. -->

<a id="lifetime-annotations-in-method-definitions"></a>

### Trong định nghĩa Method

Khi triển khai các method trên một struct có lifetime, chúng ta dùng cùng cú
pháp như với tham số kiểu generic, như đã thấy ở Listing 10-11. Nơi ta khai báo
và sử dụng các tham số lifetime phụ thuộc vào việc chúng liên quan tới các
trường của struct hay tới tham số và giá trị trả về của method.

Tên lifetime cho các trường của struct luôn phải được khai báo sau từ khoá
`impl` và sau đó được dùng tiếp sau tên struct, bởi vì những lifetime đó là một
phần thuộc về kiểu của struct.

Trong chữ ký method bên trong khối `impl`, các reference có thể gắn với lifetime
của các reference trong trường của struct, hoặc có thể độc lập. Ngoài ra, các
quy tắc lược bỏ lifetime thường giúp ta không cần chú thích lifetime trong chữ
ký method. Hãy xem vài ví dụ sử dụng struct tên `ImportantExcerpt` mà ta đã định
nghĩa ở Listing 10-24.

Đầu tiên, ta sẽ dùng một method tên `level` có tham số duy nhất là một
reference tới `self` và giá trị trả về là một `i32`, vốn không phải reference
tới bất cứ thứ gì:

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-10-lifetimes-on-methods/src/main.rs:1st}}
```

Phần khai báo tham số lifetime sau `impl` và việc sử dụng nó sau tên kiểu là bắt
buộc, nhưng nhờ quy tắc lược bỏ thứ nhất, ta không cần phải chú thích lifetime
cho reference tới `self`.

Đây là một ví dụ nơi quy tắc lược bỏ lifetime thứ ba được áp dụng:

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-10-lifetimes-on-methods/src/main.rs:3rd}}
```

Có hai input lifetime, nên Rust áp dụng quy tắc lược bỏ lifetime thứ nhất và cấp
cho cả `&self` lẫn `announcement` các lifetime riêng của chúng. Sau đó, vì một
trong các tham số là `&self`, kiểu trả về nhận lifetime của `&self`, và mọi
lifetime đều đã được xác định đầy đủ.

<a id="the-static-lifetime"></a>

### Static Lifetime

Một lifetime đặc biệt chúng ta cần bàn tới là `'static`, biểu thị rằng
reference chịu tác động _có thể_ tồn tại trong toàn bộ thời gian chạy của chương
trình. Tất cả các string literal đều có lifetime `'static`, mà ta có thể chú
thích như sau:

```rust
let s: &'static str = "I have a static lifetime.";
```

Văn bản của chuỗi này được lưu trực tiếp trong file nhị phân của chương trình,
vốn luôn sẵn sàng. Do đó, lifetime của mọi string literal là `'static`.

Bạn có thể bắt gặp gợi ý trong các thông báo lỗi khuyên dùng lifetime `'static`.
Nhưng trước khi chỉ định `'static` làm lifetime cho một reference, hãy nghĩ kỹ
xem reference bạn đang có có thực sự tồn tại suốt toàn bộ thời gian chạy của
chương trình hay không, và bạn có muốn điều đó không. Phần lớn thời gian, thông
báo lỗi gợi ý lifetime `'static` xuất phát từ việc bạn đang cố tạo một dangling
reference hoặc có sự không khớp giữa các lifetime hiện có. Trong những trường
hợp như vậy, giải pháp là sửa các vấn đề đó chứ không phải chỉ định lifetime
`'static`.

<!-- Old headings. Do not remove or links may break. -->

<a id="generic-type-parameters-trait-bounds-and-lifetimes-together"></a>

## Tham số kiểu Generic, Trait Bound và Lifetime

Hãy xem nhanh cú pháp chỉ định đồng thời tham số kiểu generic, trait bound và
lifetime ngay trong cùng một hàm!

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-11-generics-traits-and-lifetimes/src/main.rs:here}}
```

Đây là hàm `longest` từ Listing 10-21 trả về string slice dài hơn trong hai
string slice. Nhưng giờ nó có thêm một tham số tên `ann` thuộc kiểu generic `T`,
có thể được điền vào bởi bất kỳ kiểu nào triển khai trait `Display` như đã chỉ
định trong mệnh đề `where`. Tham số thêm vào này sẽ được in ra bằng `{}`, đó là
lý do trait bound `Display` là cần thiết. Vì lifetime là một dạng generic, phần
khai báo tham số lifetime `'a` và tham số kiểu generic `T` nằm chung trong cùng
danh sách bên trong cặp dấu ngoặc nhọn sau tên hàm.

<a id="summary"></a>

## Tổng kết

Chúng ta đã đi qua rất nhiều nội dung trong chương này! Giờ khi bạn đã biết về
tham số kiểu generic, trait và trait bound, cũng như tham số lifetime generic,
bạn đã sẵn sàng viết code không bị lặp lại và hoạt động trong nhiều tình huống
khác nhau. Tham số kiểu generic cho phép bạn áp dụng đoạn code cho các kiểu khác
nhau. Trait và trait bound đảm bảo rằng dù các kiểu có tính generic, chúng vẫn
sở hữu hành vi mà code cần. Bạn đã học cách dùng chú thích lifetime để đảm bảo
đoạn code linh hoạt này không chứa bất kỳ dangling reference nào. Và toàn bộ
phép phân tích này đều diễn ra tại thời điểm biên dịch, không làm ảnh hưởng đến
hiệu năng lúc runtime!

Dù bạn có tin hay không, vẫn còn rất nhiều điều để học về các chủ đề chúng ta đã
thảo luận trong chương này: Chương 18 bàn về trait object, một cách khác để sử
dụng trait. Ngoài ra còn có những kịch bản phức tạp hơn liên quan đến chú thích
lifetime mà bạn sẽ chỉ cần tới trong các tình huống rất nâng cao; đối với những
trường hợp đó, bạn nên đọc tài liệu [Rust Reference][reference]. Nhưng tiếp theo,
bạn sẽ học cách viết test trong Rust để chắc chắn rằng code của bạn đang hoạt
động đúng như mong muốn.

[references-and-borrowing]: ch04-02-references-and-borrowing.html#references-and-borrowing
[string-slices-as-parameters]: ch04-03-slices.html#string-slices-as-parameters
[reference]: ../reference/trait-bounds.html
