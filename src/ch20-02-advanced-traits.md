<a id="advanced-traits"></a>

## Trait nâng cao

Chúng ta lần đầu làm quen với trait trong mục [“Định nghĩa hành vi dùng chung với Trait”][traits]<!-- ignore --> ở Chương 10, nhưng khi đó chưa đi sâu vào các chi tiết nâng cao. Giờ bạn đã có nhiều kiến thức hơn về Rust, chúng ta có thể đào sâu vào những phần tinh tế hơn này.

<!-- Old headings. Do not remove or links may break. -->

<a id="specifying-placeholder-types-in-trait-definitions-with-associated-types"></a>
<a id="associated-types"></a>

<a id="defining-traits-with-associated-types"></a>

### Định nghĩa Trait với Associated Type

_Associated type_ (*kiểu liên kết*) gắn một kiểu giữ chỗ (*type placeholder*) với một trait sao cho phần định nghĩa method của trait có thể dùng các kiểu giữ chỗ đó ngay trong chữ ký của chúng. Bên triển khai trait sẽ chỉ định kiểu cụ thể thay thế cho kiểu giữ chỗ đó đối với từng phần triển khai riêng. Nhờ vậy, ta có thể định nghĩa một trait sử dụng một số kiểu mà chưa cần biết chính xác chúng là kiểu nào cho đến khi trait được triển khai.

Chúng ta đã mô tả phần lớn các tính năng nâng cao trong chương này là hiếm khi cần dùng. Associated type nằm ở khoảng giữa: chúng ít gặp hơn các tính năng được giải thích ở phần còn lại của cuốn sách, nhưng lại phổ biến hơn nhiều so với đa số các tính năng khác trong chương này.

Một ví dụ về trait có associated type là trait `Iterator` do thư viện chuẩn cung cấp. Associated type của nó tên là `Item` và đại diện cho kiểu của các giá trị mà kiểu triển khai trait `Iterator` đang duyệt qua. Định nghĩa của trait `Iterator` được trình bày trong Listing 20-13.

<Listing number="20-13" caption="Định nghĩa của trait `Iterator` có associated type `Item`">

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-13/src/lib.rs}}
```

</Listing>

Kiểu `Item` là một placeholder, và định nghĩa của method `next` cho thấy nó sẽ trả về các giá trị có kiểu `Option<Self::Item>`. Những kiểu triển khai trait `Iterator` sẽ chỉ định kiểu cụ thể cho `Item`, và method `next` sẽ trả về một `Option` chứa giá trị thuộc kiểu cụ thể đó.

Associated type thoạt nhìn có vẻ giống với generic, ở chỗ generic cũng cho phép ta định nghĩa một hàm mà không cần chỉ định trước các kiểu mà hàm có thể xử lý. Để thấy rõ sự khác biệt giữa hai khái niệm, hãy xem phần triển khai trait `Iterator` trên một kiểu tên là `Counter`, trong đó chỉ định kiểu `Item` là `u32`:

<Listing file-name="src/lib.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-22-iterator-on-counter/src/lib.rs:ch19}}
```

</Listing>

Cú pháp này trông khá tương đồng với generic. Vậy tại sao không định nghĩa luôn trait `Iterator` bằng generic, như trong Listing 20-14?

<Listing number="20-14" caption="Một định nghĩa giả định của trait `Iterator` sử dụng generic">

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-14/src/lib.rs}}
```

</Listing>

Khác biệt nằm ở chỗ khi dùng generic như trong Listing 20-14, ta phải chú thích kiểu ở mỗi lần triển khai; bởi vì ta hoàn toàn có thể triển khai thêm `Iterator<String> for Counter` hoặc bất kỳ kiểu nào khác, tức là có thể có nhiều phần triển khai `Iterator` cho cùng một kiểu `Counter`. Nói cách khác, khi một trait có tham số generic, nó có thể được triển khai cho một kiểu nhiều lần, mỗi lần thay đổi các kiểu cụ thể của tham số kiểu generic đó. Khi dùng method `next` trên `Counter`, ta sẽ phải cung cấp chú thích kiểu để chỉ rõ mình muốn dùng phần triển khai `Iterator` nào.

Với associated type, ta không cần chú thích kiểu như vậy, vì ta không thể triển khai cùng một trait cho một kiểu nhiều lần. Ở Listing 20-13 với định nghĩa dùng associated type, ta chỉ có thể chọn kiểu cho `Item` đúng một lần bởi chỉ tồn tại duy nhất một `impl Iterator for Counter`. Ta không phải lặp lại việc chỉ định rằng mình muốn một iterator các giá trị `u32` ở mọi nơi gọi `next` trên `Counter`.

Associated type cũng trở thành một phần trong giao ước (*contract*) của trait: bên triển khai trait bắt buộc phải cung cấp một kiểu thay thế cho placeholder của associated type đó. Associated type thường được đặt tên mô tả cách kiểu sẽ được sử dụng, và việc ghi tài liệu cho associated type trong tài liệu API là một thói quen tốt.

<!-- Old headings. Do not remove or links may break. -->

<a id="default-generic-type-parameters-and-operator-overloading"></a>

<a id="using-default-generic-parameters-and-operator-overloading"></a>

### Sử dụng tham số Generic mặc định và nạp chồng toán tử

Khi dùng tham số kiểu generic, ta có thể chỉ định một kiểu cụ thể mặc định cho kiểu generic đó. Việc này giúp bên triển khai trait không cần phải chỉ định kiểu cụ thể nếu kiểu mặc định đã phù hợp. Bạn khai báo kiểu mặc định cho một kiểu generic bằng cú pháp `<PlaceholderType=ConcreteType>`.

Một ví dụ tuyệt vời cho tình huống kỹ thuật này phát huy tác dụng là _nạp chồng toán tử_ (*operator overloading*), trong đó bạn tuỳ chỉnh hành vi của một toán tử (như `+`) trong những ngữ cảnh cụ thể.

Rust không cho phép bạn tự tạo toán tử mới hay nạp chồng tuỳ ý mọi toán tử. Tuy nhiên, bạn có thể nạp chồng các phép toán và trait tương ứng được liệt kê trong `std::ops` bằng cách triển khai những trait gắn với toán tử đó. Chẳng hạn, trong Listing 20-15, ta nạp chồng toán tử `+` để cộng hai instance `Point` lại với nhau. Ta làm điều này bằng cách triển khai trait `Add` trên struct `Point`.

<Listing number="20-15" file-name="src/main.rs" caption="Triển khai trait `Add` để nạp chồng toán tử `+` cho các instance `Point`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-15/src/main.rs}}
```

</Listing>

Method `add` cộng các giá trị `x` của hai instance `Point` và các giá trị `y` của hai instance `Point` để tạo ra một `Point` mới. Trait `Add` có một associated type tên `Output` dùng để xác định kiểu trả về từ method `add`.

Kiểu generic mặc định trong đoạn code này nằm ở phần định nghĩa của trait `Add`. Đây là định nghĩa của nó:

```rust
trait Add<Rhs=Self> {
    type Output;

    fn add(self, rhs: Rhs) -> Self::Output;
}
```

Đoạn code này trông hẳn rất quen thuộc: một trait với một method và một associated type. Điểm mới là `Rhs=Self`: cú pháp này gọi là _tham số kiểu mặc định_ (*default type parameters*). Tham số kiểu generic `Rhs` (viết tắt của “right-hand side”, tức vế phải) xác định kiểu của tham số `rhs` trong method `add`. Nếu ta không chỉ định kiểu cụ thể cho `Rhs` khi triển khai trait `Add`, kiểu của `Rhs` sẽ mặc định là `Self`, chính là kiểu mà ta đang triển khai `Add` lên đó.

Khi triển khai `Add` cho `Point`, ta đã dùng giá trị mặc định cho `Rhs` vì ta muốn cộng hai instance `Point`. Hãy xem một ví dụ triển khai trait `Add` khác khi ta muốn tuỳ chỉnh kiểu `Rhs` thay vì dùng mặc định.

Giả sử ta có hai struct `Millimeters` và `Meters` lưu giá trị theo hai đơn vị khác nhau. Cách bọc mỏng một kiểu sẵn có bên trong một struct khác như thế này được gọi là _newtype pattern_, thứ mà ta sẽ mô tả kỹ hơn ở mục [“Triển khai Trait bên ngoài với Newtype Pattern”][newtype]<!-- ignore -->. Ta muốn cộng các giá trị milimet với các giá trị mét và để phần triển khai `Add` tự thực hiện phép quy đổi cho đúng. Ta có thể triển khai `Add` cho `Millimeters` với `Meters` làm `Rhs`, như trong Listing 20-16.

<Listing number="20-16" file-name="src/lib.rs" caption="Triển khai trait `Add` trên `Millimeters` để cộng `Millimeters` và `Meters`">

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-16/src/lib.rs}}
```

</Listing>

Để cộng `Millimeters` và `Meters`, ta chỉ định `impl Add<Meters>` nhằm thiết lập giá trị cho tham số kiểu `Rhs` thay vì dùng mặc định `Self`.

Bạn sẽ dùng tham số kiểu mặc định theo hai cách chính:

1. Để mở rộng một kiểu mà không làm hỏng code hiện có
2. Để cho phép tuỳ chỉnh trong những trường hợp đặc thù mà đa số người dùng không cần đến

Trait `Add` trong thư viện chuẩn là ví dụ cho mục đích thứ hai: thông thường, bạn sẽ cộng hai kiểu giống nhau, nhưng trait `Add` vẫn cung cấp khả năng tuỳ chỉnh vượt ra ngoài phạm vi đó. Dùng tham số kiểu mặc định trong định nghĩa trait `Add` đồng nghĩa với việc hầu hết thời gian bạn không cần phải chỉ định thêm tham số. Nói cách khác, giảm bớt được một phần code khuôn mẫu khi triển khai, giúp việc dùng trait dễ dàng hơn.

Mục đích thứ nhất tương tự mục đích thứ hai nhưng theo chiều ngược lại: nếu bạn muốn thêm một tham số kiểu vào một trait đã tồn tại, bạn có thể gán cho nó một kiểu mặc định để mở rộng tính năng của trait mà không phá vỡ code triển khai sẵn có.

<!-- Old headings. Do not remove or links may break. -->

<a id="fully-qualified-syntax-for-disambiguation-calling-methods-with-the-same-name"></a>
<a id="disambiguating-between-methods-with-the-same-name"></a>

<a id="disambiguating-between-identically-named-methods"></a>

### Phân biệt giữa các Method trùng tên

Rust không hề ngăn cản một trait có method trùng tên với method của trait khác, cũng không cấm bạn triển khai cả hai trait đó trên cùng một kiểu. Thậm chí bạn còn có thể triển khai trực tiếp trên chính kiểu đó một method trùng tên với các method từ trait.

Khi gọi các method có cùng tên như vậy, bạn sẽ cần nói rõ cho Rust biết bạn muốn gọi method nào. Hãy xét đoạn code trong Listing 20-17, nơi ta định nghĩa hai trait `Pilot` và `Wizard` đều có method tên `fly`. Sau đó ta triển khai cả hai trait lên kiểu `Human`, kiểu mà vốn đã có một method tên `fly` được triển khai trực tiếp trên nó. Mỗi method `fly` thực hiện một hành động khác nhau.

<Listing number="20-17" file-name="src/main.rs" caption="Hai trait đều định nghĩa method `fly` và được triển khai trên kiểu `Human`, đồng thời `Human` cũng có method `fly` triển khai trực tiếp.">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-17/src/main.rs:here}}
```

</Listing>

Khi gọi `fly` trên một instance của `Human`, compiler mặc định sẽ gọi method được triển khai trực tiếp trên kiểu đó, như minh hoạ ở Listing 20-18.

<Listing number="20-18" file-name="src/main.rs" caption="Gọi `fly` trên một instance của `Human`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-18/src/main.rs:here}}
```

</Listing>

Chạy đoạn code này sẽ in ra `*waving arms furiously*`, cho thấy Rust đã gọi method `fly` được triển khai trực tiếp trên `Human`.

Để gọi các method `fly` từ trait `Pilot` hoặc trait `Wizard`, ta cần dùng cú pháp tường minh hơn nhằm chỉ rõ mình muốn gọi method `fly` nào. Listing 20-19 minh hoạ cú pháp này.

<Listing number="20-19" file-name="src/main.rs" caption="Chỉ định rõ muốn gọi method `fly` của trait nào">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-19/src/main.rs:here}}
```

</Listing>

Việc ghi rõ tên trait trước tên method giúp Rust hiểu chính xác ta muốn gọi phần triển khai `fly` nào. Ta cũng có thể viết `Human::fly(&person)`, tương đương với `person.fly()` đã dùng ở Listing 20-19, nhưng viết vậy sẽ hơi dài dòng nếu không cần phân biệt trùng tên.

Chạy đoạn code này sẽ in ra kết quả sau:

```console
{{#include ../listings/ch20-advanced-features/listing-20-19/output.txt}}
```

Bởi vì method `fly` có nhận tham số `self`, nên nếu ta có hai _kiểu_ cùng triển khai một _trait_, Rust vẫn có thể tự suy ra cần dùng phần triển khai nào của trait dựa trên kiểu của `self`.

Tuy nhiên, các associated function không phải method lại không có tham số `self`. Khi có nhiều kiểu hoặc nhiều trait cùng định nghĩa các hàm không phải method mang tên giống nhau, Rust không phải lúc nào cũng biết bạn muốn nhắm tới kiểu nào, trừ phi bạn sử dụng cú pháp đầy đủ (*fully qualified syntax*). Chẳng hạn, trong Listing 20-20, ta tạo một trait cho một trại cứu hộ động vật muốn đặt tên mọi chú chó con là Spot. Ta tạo trait `Animal` với associated function không phải method là `baby_name`. Trait `Animal` được triển khai cho struct `Dog`, và trên `Dog` ta cũng cung cấp trực tiếp một associated function không phải method tên là `baby_name`.

<Listing number="20-20" file-name="src/main.rs" caption="Một trait có associated function và một kiểu có associated function trùng tên đồng thời triển khai trait đó">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-20/src/main.rs}}
```

</Listing>

Ta viết phần code đặt tên mọi chú chó con là Spot trong associated function `baby_name` định nghĩa trực tiếp trên `Dog`. Kiểu `Dog` cũng triển khai trait `Animal`, trait mô tả những đặc trưng chung của mọi loài động vật. Chó con trong tiếng Anh được gọi là puppy, và điều đó được thể hiện trong phần triển khai trait `Animal` trên `Dog` ở hàm `baby_name` gắn với trait `Animal`.

Trong `main`, ta gọi hàm `Dog::baby_name`, lệnh này gọi trực tiếp associated function định nghĩa trên `Dog`. Đoạn code in ra kết quả sau:

```console
{{#include ../listings/ch20-advanced-features/listing-20-20/output.txt}}
```

Kết quả này không phải thứ ta muốn. Ta muốn gọi hàm `baby_name` thuộc trait `Animal` đã triển khai trên `Dog` để chương trình in ra `A baby dog is called a puppy`. Kỹ thuật ghi rõ tên trait như ta đã dùng ở Listing 20-19 không giúp ích được ở đây; nếu đổi `main` thành đoạn code trong Listing 20-21, ta sẽ gặp lỗi biên dịch.

<Listing number="20-21" file-name="src/main.rs" caption="Thử gọi hàm `baby_name` từ trait `Animal`, nhưng Rust không biết phải dùng phần triển khai nào">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-21/src/main.rs:here}}
```

</Listing>

Vì `Animal::baby_name` không có tham số `self`, và có thể có nhiều kiểu khác cũng triển khai trait `Animal`, Rust không thể đoán được ta muốn gọi phần triển khai `Animal::baby_name` nào. Ta sẽ nhận được lỗi compiler sau:

```console
{{#include ../listings/ch20-advanced-features/listing-20-21/output.txt}}
```

Để phân biệt rạch ròi và chỉ cho Rust biết ta muốn dùng phần triển khai `Animal` cho `Dog` thay vì phần triển khai `Animal` cho một kiểu nào khác, ta cần dùng cú pháp đầy đủ. Listing 20-22 minh hoạ cách dùng cú pháp đầy đủ.

<Listing number="20-22" file-name="src/main.rs" caption="Dùng cú pháp đầy đủ để chỉ rõ muốn gọi hàm `baby_name` từ trait `Animal` được triển khai trên `Dog`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-22/src/main.rs:here}}
```

</Listing>

Ta cung cấp cho Rust một chú thích kiểu nằm trong cặp ngoặc nhọn, qua đó báo rằng ta muốn gọi method `baby_name` từ trait `Animal` triển khai trên `Dog` bằng cách xem kiểu `Dog` như một `Animal` cho lời gọi hàm này. Đoạn code giờ sẽ in ra đúng kết quả mong muốn:

```console
{{#include ../listings/ch20-advanced-features/listing-20-22/output.txt}}
```

Nhìn chung, cú pháp đầy đủ có dạng như sau:

```rust,ignore
<Type as Trait>::function(receiver_if_method, next_arg, ...);
```

Đối với các associated function không phải method, sẽ không có `receiver`: chỉ có danh sách các đối số còn lại. Bạn có thể dùng cú pháp đầy đủ ở bất cứ đâu bạn gọi hàm hoặc method. Tuy nhiên, bạn được phép lược bỏ bất kỳ phần nào của cú pháp này mà Rust có thể tự suy ra từ các thông tin khác trong chương trình. Bạn chỉ cần dùng đến cú pháp dài dòng này trong những trường hợp có nhiều phần triển khai trùng tên và Rust cần được trợ giúp để xác định chính xác phần triển khai bạn muốn gọi.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-supertraits-to-require-one-traits-functionality-within-another-trait"></a>

<a id="using-supertraits"></a>

### Sử dụng Supertrait

Đôi khi bạn viết một định nghĩa trait mà lại phụ thuộc vào một trait khác: để một kiểu triển khai được trait thứ nhất, bạn muốn yêu cầu kiểu đó cũng phải triển khai trait thứ hai. Bạn làm vậy để phần định nghĩa trait của mình có thể sử dụng các item liên kết của trait thứ hai. Trait mà định nghĩa trait của bạn dựa vào được gọi là _supertrait_ của trait đó.

Ví dụ, giả sử ta muốn tạo trait `OutlinePrint` có method `outline_print` giúp in một giá trị ra màn hình được đóng khung bằng các dấu hoa thị. Nghĩa là với một struct `Point` triển khai trait `Display` của thư viện chuẩn để hiển thị dạng `(x, y)`, khi ta gọi `outline_print` trên một instance `Point` có `x` là `1` và `y` là `3`, nó sẽ in ra như sau:

```text
**********
*        *
* (1, 3) *
*        *
**********
```

Trong phần triển khai method `outline_print`, ta muốn dùng chức năng của trait `Display`. Do đó, ta cần quy định rằng trait `OutlinePrint` chỉ hoạt động với những kiểu cũng triển khai `Display` và cung cấp tính năng mà `OutlinePrint` cần. Ta có thể làm điều đó ngay trong định nghĩa trait bằng cách viết `OutlinePrint: Display`. Kỹ thuật này tương tự như thêm một trait bound vào cho chính trait đó. Listing 20-23 trình bày phần triển khai của trait `OutlinePrint`.

<Listing number="20-23" file-name="src/main.rs" caption="Triển khai trait `OutlinePrint` có yêu cầu chức năng từ `Display`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-23/src/main.rs:here}}
```

</Listing>

Vì đã chỉ định rằng `OutlinePrint` đòi hỏi trait `Display`, ta có thể dùng hàm `to_string` vốn được tự động triển khai cho mọi kiểu có triển khai `Display`. Nếu ta thử dùng `to_string` mà không thêm dấu hai chấm và tên trait `Display` sau tên trait, ta sẽ gặp lỗi báo rằng không tìm thấy method nào tên `to_string` cho kiểu `&Self` trong scope hiện tại.

Hãy xem chuyện gì xảy ra khi ta thử triển khai `OutlinePrint` trên một kiểu chưa triển khai `Display`, chẳng hạn struct `Point`:

<Listing file-name="src/main.rs">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-02-impl-outlineprint-for-point/src/main.rs:here}}
```

</Listing>

Ta nhận được lỗi báo rằng `Display` là bắt buộc nhưng chưa được triển khai:

```console
{{#include ../listings/ch20-advanced-features/no-listing-02-impl-outlineprint-for-point/output.txt}}
```

Để khắc phục, ta triển khai `Display` cho `Point` nhằm đáp ứng ràng buộc mà `OutlinePrint` đòi hỏi, như sau:

<Listing file-name="src/main.rs">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-03-impl-display-for-point/src/main.rs:here}}
```

</Listing>

Khi đó, việc triển khai trait `OutlinePrint` cho `Point` sẽ biên dịch thành công, và ta có thể gọi `outline_print` trên một instance `Point` để hiển thị nó bên trong khung viền dấu hoa thị.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-the-newtype-pattern-to-implement-external-traits-on-external-types"></a>
<a id="using-the-newtype-pattern-to-implement-external-traits"></a>

<a id="implementing-external-traits-with-the-newtype-pattern"></a>

### Triển khai Trait bên ngoài với Newtype Pattern

Ở mục [“Triển khai một Trait trên một kiểu”][implementing-a-trait-on-a-type]<!--
ignore --> trong Chương 10, chúng ta đã nhắc tới quy tắc mồ côi (*orphan rule*) quy định rằng ta chỉ được phép triển khai một trait cho một kiểu nếu ít nhất trait đó hoặc kiểu đó, hoặc cả hai, nằm cục bộ trong crate của ta. Có thể đi vòng qua hạn chế này bằng cách dùng newtype pattern—tức tạo một kiểu mới thông qua tuple struct. (Chúng ta đã học về tuple struct ở mục [“Tạo các kiểu khác nhau với Tuple Struct”][tuple-structs]<!-- ignore --> trong Chương 5.) Tuple struct này sẽ có một trường duy nhất và đóng vai trò như một lớp vỏ bọc mỏng quanh kiểu mà ta muốn triển khai trait cho nó. Khi đó, kiểu vỏ bọc là cục bộ trong crate của ta, nên ta có thể triển khai trait lên lớp vỏ bọc đó. _Newtype_ là một thuật ngữ bắt nguồn từ ngôn ngữ lập trình Haskell. Không hề có chi phí hiệu năng nào tại runtime khi dùng pattern này, và kiểu vỏ bọc sẽ bị lược bỏ tại thời điểm biên dịch.

Ví dụ, giả sử ta muốn triển khai `Display` cho `Vec<T>`, điều mà orphan rule ngăn không cho làm trực tiếp vì cả trait `Display` lẫn kiểu `Vec<T>` đều được định nghĩa bên ngoài crate của ta. Ta có thể tạo một struct `Wrapper` chứa một instance của `Vec<T>`; sau đó, ta triển khai `Display` cho `Wrapper` và dùng giá trị `Vec<T>` bên trong, như minh hoạ ở Listing 20-24.

<Listing number="20-24" file-name="src/main.rs" caption="Tạo kiểu `Wrapper` bọc quanh `Vec<String>` để triển khai `Display`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-24/src/main.rs}}
```

</Listing>

Phần triển khai `Display` sử dụng `self.0` để truy cập `Vec<T>` bên trong vì `Wrapper` là một tuple struct và `Vec<T>` nằm ở chỉ mục 0 của tuple. Sau đó, ta có thể dùng chức năng của trait `Display` trên `Wrapper`.

Nhược điểm của kỹ thuật này là `Wrapper` là một kiểu mới, nên nó không có sẵn các method của giá trị mà nó đang bọc. Ta sẽ phải tự triển khai trực tiếp trên `Wrapper` tất cả các method của `Vec<T>` sao cho chúng uỷ quyền xử lý sang `self.0`, nhờ vậy mới có thể dùng `Wrapper` hệt như một `Vec<T>`. Nếu muốn kiểu mới có mọi method của kiểu bên trong, triển khai trait `Deref` trên `Wrapper` để trả về kiểu bên trong sẽ là một giải pháp (ta đã thảo luận việc triển khai trait `Deref` ở mục [“Đối xử với Smart Pointer như Reference thông thường”][smart-pointer-deref]<!-- ignore --> trong Chương 15). Còn nếu không muốn kiểu `Wrapper` sở hữu toàn bộ method của kiểu bên trong—chẳng hạn để giới hạn hành vi của `Wrapper`—thì ta chỉ cần triển khai thủ công đúng những method mình muốn.

Newtype pattern này cũng rất hữu ích ngay cả khi không liên quan tới trait. Hãy chuyển sang mục tiếp theo để xem một số cách tương tác nâng cao với hệ thống kiểu của Rust.

[newtype]: ch20-02-advanced-traits.html#implementing-external-traits-with-the-newtype-pattern
[implementing-a-trait-on-a-type]: ch10-02-traits.html#implementing-a-trait-on-a-type
[traits]: ch10-02-traits.html
[smart-pointer-deref]: ch15-02-deref.html#treating-smart-pointers-like-regular-references
[tuple-structs]: ch05-01-defining-structs.html#creating-different-types-with-tuple-structs
