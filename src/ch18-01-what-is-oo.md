<a id="characteristics-of-object-oriented-languages"></a>

## Đặc trưng của các ngôn ngữ hướng đối tượng

Trong cộng đồng lập trình vẫn chưa có sự đồng thuận tuyệt đối về việc một ngôn
ngữ cần có những tính năng nào để được coi là hướng đối tượng. Rust chịu ảnh
hưởng từ nhiều mô hình lập trình khác nhau, bao gồm cả OOP; chẳng hạn, chúng ta
đã khám phá các tính năng đến từ lập trình hàm ở Chương 13. Có thể nói, các
ngôn ngữ OOP chia sẻ một số đặc trưng phổ biến — cụ thể là đối tượng (*object*),
tính đóng gói (*encapsulation*) và tính kế thừa (*inheritance*). Hãy cùng xem ý
nghĩa của từng đặc trưng này và liệu Rust có hỗ trợ chúng hay không.

<a id="objects-contain-data-and-behavior"></a>

### Đối tượng chứa dữ liệu và hành vi

Cuốn sách _Design Patterns: Elements of Reusable Object-Oriented Software_ của
Erich Gamma, Richard Helm, Ralph Johnson và John Vlissides (Addison-Wesley,
1994), thường được gọi thân mật là sách _Gang of Four_, là một danh mục các
design pattern hướng đối tượng. Cuốn sách này định nghĩa OOP như sau:

> Các chương trình hướng đối tượng được tạo nên từ các đối tượng. Một **đối
> tượng** (*object*) đóng gói cả dữ liệu lẫn các thủ tục thao tác trên dữ liệu
> đó. Các thủ tục này thường được gọi là **method** (*phương thức*) hoặc
> **operation** (*thao tác*).

Theo định nghĩa này, Rust là ngôn ngữ hướng đối tượng: struct và enum chứa dữ
liệu, còn các khối `impl` cung cấp các method trên struct và enum. Dù struct và
enum có method không được _gọi_ là đối tượng, chúng vẫn mang lại chức năng tương
đương theo định nghĩa đối tượng của Gang of Four.

<a id="encapsulation-that-hides-implementation-details"></a>

### Tính đóng gói che giấu chi tiết triển khai

Một khía cạnh khác thường gắn liền với OOP là ý tưởng về _tính đóng gói_
(_encapsulation_), nghĩa là các chi tiết triển khai của một đối tượng không thể
bị truy cập bởi phần code sử dụng đối tượng đó. Vì vậy, cách duy nhất để tương
tác với một đối tượng là thông qua API công khai của nó; code bên ngoài không
thể thò tay vào bên trong đối tượng để thay đổi trực tiếp dữ liệu hay hành vi.
Điều này cho phép lập trình viên thay đổi và tái cấu trúc phần bên trong của đối
tượng mà không cần sửa code đang sử dụng nó.

Chúng ta đã thảo luận về cách kiểm soát tính đóng gói ở Chương 7: ta có thể dùng
từ khoá `pub` để quyết định những module, kiểu, hàm và method nào trong code sẽ
được công khai, còn mặc định mọi thứ khác đều là riêng tư (*private*). Ví dụ,
chúng ta có thể định nghĩa một struct `AveragedCollection` có một trường chứa
vector gồm các giá trị `i32`. Struct này cũng có thể có một trường lưu giá trị
trung bình của các phần tử trong vector, nhờ đó không phải tính lại giá trị
trung bình mỗi khi có ai đó cần đến. Nói cách khác, `AveragedCollection` sẽ lưu
đệm (*cache*) giá trị trung bình đã tính sẵn cho chúng ta. Listing 18-1 trình
bày định nghĩa của struct `AveragedCollection`.

<Listing number="18-1" file-name="src/lib.rs" caption="Struct `AveragedCollection` lưu trữ một danh sách các số nguyên cùng giá trị trung bình của các phần tử trong collection">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-01/src/lib.rs}}
```

</Listing>

Struct này được đánh dấu `pub` để phần code khác có thể sử dụng, nhưng các trường
bên trong struct vẫn giữ ở trạng thái private. Điều này rất quan trọng trong
trường hợp này vì chúng ta muốn đảm bảo mỗi khi có giá trị được thêm vào hoặc
xoá khỏi danh sách, giá trị trung bình cũng được cập nhật theo. Ta thực hiện
điều này bằng cách implement các method `add`, `remove` và `average` trên
struct, như minh hoạ ở Listing 18-2.

<Listing number="18-2" file-name="src/lib.rs" caption="Phần triển khai các public method `add`, `remove` và `average` trên `AveragedCollection`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-02/src/lib.rs:here}}
```

</Listing>

Các public method `add`, `remove` và `average` là những cách duy nhất để truy
cập hoặc chỉnh sửa dữ liệu trong một instance của `AveragedCollection`. Khi một
phần tử được thêm vào `list` bằng method `add` hoặc bị xoá bằng method `remove`,
phần triển khai của mỗi method đều gọi tới private method `update_average` để
cập nhật luôn cả trường `average`.

Chúng ta giữ hai trường `list` và `average` ở trạng thái private để không có
cách nào cho code bên ngoài thêm hay xoá trực tiếp các phần tử của trường `list`;
nếu không, trường `average` có thể bị lệch pha khi `list` thay đổi. Method
`average` trả về giá trị trong trường `average`, cho phép code bên ngoài đọc
`average` nhưng không thể sửa đổi nó.

Vì đã đóng gói các chi tiết triển khai của struct `AveragedCollection`, chúng ta
có thể dễ dàng thay đổi một số khía cạnh — chẳng hạn như cấu trúc dữ liệu bên
trong — trong tương lai. Ví dụ, ta có thể dùng `HashSet<i32>` thay cho `Vec<i32>`
ở trường `list`. Miễn là chữ ký của các public method `add`, `remove` và
`average` giữ nguyên, code sử dụng `AveragedCollection` sẽ không cần phải thay
đổi gì. Ngược lại, nếu ta để `list` là `pub`, điều này chưa chắc đã đúng:
`HashSet<i32>` và `Vec<i32>` có các method thêm và xoá phần tử khác nhau, nên
code bên ngoài nhiều khả năng sẽ phải sửa theo nếu nó đang chỉnh sửa trực tiếp
`list`.

Nếu tính đóng gói là điều kiện bắt buộc để một ngôn ngữ được coi là hướng đối
tượng, thì Rust đáp ứng yêu cầu đó. Khả năng chọn dùng hoặc không dùng `pub` cho
các phần khác nhau của code cho phép đóng gói các chi tiết triển khai.

<a id="inheritance-as-a-type-system-and-as-code-sharing"></a>

### Tính kế thừa như một hệ thống kiểu và cách chia sẻ code

_Tính kế thừa_ (_inheritance_) là cơ chế cho phép một đối tượng kế thừa các thành
phần từ định nghĩa của một đối tượng khác, qua đó nhận được dữ liệu và hành vi
của đối tượng cha mà bạn không cần phải định nghĩa lại chúng.

Nếu một ngôn ngữ bắt buộc phải có tính kế thừa mới được xem là hướng đối tượng,
thì Rust không phải ngôn ngữ như vậy. Không có cách nào để định nghĩa một
struct kế thừa các trường và phần triển khai method của một struct cha mà không
dùng đến macro.

Tuy nhiên, nếu bạn đã quen có tính kế thừa trong bộ công cụ lập trình của mình,
bạn vẫn có thể dùng các giải pháp thay thế trong Rust, tuỳ thuộc vào lý do ban
đầu khiến bạn tìm đến tính kế thừa.

Thông thường có hai lý do chính để chọn tính kế thừa. Lý do thứ nhất là để tái
sử dụng code: bạn có thể triển khai một hành vi cụ thể cho một kiểu, và tính kế
thừa cho phép bạn tái sử dụng phần triển khai đó cho một kiểu khác. Bạn có thể
làm điều này ở một mức độ nhất định trong code Rust thông qua các phần triển khai
method mặc định của trait (*default trait method implementation*), như bạn đã
thấy ở Listing 10-14 khi chúng ta thêm phần triển khai mặc định cho method
`summarize` trên trait `Summary`. Bất kỳ kiểu nào implement trait `Summary` đều
sẽ có sẵn method `summarize` mà không cần viết thêm code. Điều này tương tự như
một class cha có sẵn phần triển khai của một method và class con kế thừa từ nó
cũng có phần triển khai đó. Chúng ta cũng có thể ghi đè (*override*) phần triển
khai mặc định của method `summarize` khi implement trait `Summary`, tương tự như
cách một class con ghi đè phần triển khai của một method kế thừa từ class cha.

Lý do thứ hai để dùng tính kế thừa liên quan đến hệ thống kiểu: cho phép một kiểu
con được sử dụng ở cùng những nơi như kiểu cha. Điều này còn được gọi là _tính
đa hình_ (_polymorphism_), nghĩa là bạn có thể thay thế nhiều đối tượng cho
nhau tại runtime nếu chúng chia sẻ những đặc tính nhất định.

<a id="polymorphism"></a>

> ### Tính đa hình
>
> Với nhiều người, tính đa hình đồng nghĩa với tính kế thừa. Nhưng thực chất
> đây là một khái niệm tổng quát hơn, dùng để chỉ phần code có thể làm việc với
> dữ liệu thuộc nhiều kiểu khác nhau. Đối với tính kế thừa, những kiểu đó thường
> là các subclass.
>
> Thay vào đó, Rust sử dụng generic để trừu tượng hoá trên nhiều kiểu khả dĩ
> khác nhau và sử dụng trait bound để áp đặt các ràng buộc lên những gì các kiểu
> đó phải cung cấp. Cách này đôi khi được gọi là _tính đa hình tham số có ràng
> buộc_ (_bounded parametric polymorphism_).

Rust đã lựa chọn một tập hợp các đánh đổi khác bằng việc không cung cấp tính kế
thừa. Tính kế thừa thường có nguy cơ chia sẻ nhiều code hơn mức cần thiết. Các
subclass không phải lúc nào cũng nên chia sẻ toàn bộ đặc tính của class cha,
nhưng với tính kế thừa thì chúng buộc phải làm vậy. Điều này có thể khiến thiết
kế chương trình kém linh hoạt hơn. Nó cũng làm nảy sinh khả năng gọi phải các
method trên subclass mà không có ý nghĩa gì hoặc gây lỗi vì những method đó
không phù hợp với subclass. Thêm vào đó, một số ngôn ngữ chỉ cho phép _đơn kế
thừa_ (_single inheritance_ — nghĩa là một subclass chỉ có thể kế thừa từ một
class duy nhất), càng làm hạn chế tính linh hoạt trong thiết kế chương trình.

Vì những lý do này, Rust chọn hướng tiếp cận khác là sử dụng trait object thay
cho tính kế thừa để đạt được tính đa hình tại runtime. Hãy cùng xem cách trait
object hoạt động.
