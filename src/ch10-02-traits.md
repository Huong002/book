<!-- Old headings. Do not remove or links may break. -->

<a id="traits-defining-shared-behavior"></a>

## Định nghĩa hành vi dùng chung với Trait

Một _trait_ định nghĩa những chức năng mà một kiểu cụ thể sở hữu và có thể chia
sẻ với các kiểu khác. Chúng ta có thể dùng trait để định nghĩa hành vi dùng chung
một cách trừu tượng. Chúng ta có thể dùng _trait bound_ để chỉ định rằng một
kiểu generic có thể là bất kỳ kiểu nào sở hữu hành vi nhất định nào đó.

> Note: Trait tương tự như một tính năng thường được gọi là _interface_ ở các
> ngôn ngữ khác, dù có một vài điểm khác biệt.

<a id="defining-a-trait"></a>

### Định nghĩa một Trait

Hành vi của một kiểu bao gồm các method mà ta có thể gọi trên kiểu đó. Các kiểu
khác nhau chia sẻ cùng một hành vi nếu ta có thể gọi cùng những method giống nhau
trên tất cả các kiểu đó. Định nghĩa trait là một cách để nhóm các chữ ký method
lại với nhau nhằm xác định một tập hành vi cần thiết để hoàn thành một mục đích
nào đó.

Ví dụ, giả sử chúng ta có nhiều struct lưu trữ các loại và lượng văn bản khác
nhau: struct `NewsArticle` lưu một bản tin được viết tại một địa điểm cụ thể và
`SocialPost` có thể chứa tối đa 280 ký tự kèm metadata cho biết đó là bài đăng
mới, bài đăng lại hay bài trả lời cho một bài đăng khác.

Chúng ta muốn tạo một library crate tổng hợp tin tức tên là `aggregator` có thể
hiển thị phần tóm tắt của dữ liệu được lưu trong một thể hiện `NewsArticle` hoặc
`SocialPost`. Để làm điều này, ta cần một bản tóm tắt từ mỗi kiểu, và ta sẽ yêu
cầu bản tóm tắt đó bằng cách gọi method `summarize` trên một thể hiện. Listing
10-12 trình bày định nghĩa của một trait công khai `Summary` thể hiện hành vi
này.

<Listing number="10-12" file-name="src/lib.rs" caption="Một trait `Summary` bao gồm hành vi được cung cấp bởi method `summarize`">

```rust,noplayground
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-12/src/lib.rs}}
```

</Listing>

Ở đây, ta khai báo một trait bằng từ khoá `trait` rồi đến tên của trait, trong
trường hợp này là `Summary`. Ta cũng khai báo trait là `pub` để các crate phụ
thuộc vào crate này cũng có thể sử dụng được trait này, như ta sẽ thấy ở vài ví
dụ sau. Bên trong cặp dấu ngoặc nhọn, ta khai báo các chữ ký method mô tả hành
vi của những kiểu triển khai trait này, ở đây là `fn summarize(&self) -> String`.

Sau chữ ký method, thay vì cung cấp phần triển khai bên trong cặp dấu ngoặc
nhọn, ta dùng dấu chấm phẩy. Mỗi kiểu triển khai trait này phải tự cung cấp hành
vi riêng cho phần thân của method. Compiler sẽ cưỡng chế rằng bất kỳ kiểu nào có
trait `Summary` đều phải có method `summarize` được định nghĩa với chữ ký chính
xác như vậy.

Một trait có thể có nhiều method trong phần thân của nó: các chữ ký method được
liệt kê mỗi dòng một chữ ký, và mỗi dòng kết thúc bằng dấu chấm phẩy.

<a id="implementing-a-trait-on-a-type"></a>

### Triển khai một Trait trên một kiểu

Giờ khi đã định nghĩa các chữ ký mong muốn cho những method của trait `Summary`,
chúng ta có thể triển khai nó trên các kiểu trong bộ tổng hợp tin tức của mình.
Listing 10-13 minh hoạ cách triển khai trait `Summary` trên struct
`NewsArticle`, sử dụng tiêu đề, tác giả và địa điểm để tạo giá trị trả về cho
`summarize`. Với struct `SocialPost`, ta định nghĩa `summarize` là tên người
dùng theo sau bởi toàn bộ nội dung bài đăng, với giả định rằng nội dung bài đăng
đã được giới hạn tối đa 280 ký tự.

<Listing number="10-13" file-name="src/lib.rs" caption="Triển khai trait `Summary` trên các kiểu `NewsArticle` và `SocialPost`">

```rust,noplayground
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-13/src/lib.rs:here}}
```

</Listing>

Việc triển khai một trait trên một kiểu tương tự như việc triển khai các method
thông thường. Điểm khác biệt là sau `impl`, ta đặt tên trait muốn triển khai,
rồi dùng từ khoá `for`, sau đó chỉ định tên kiểu mà ta muốn triển khai trait cho
nó. Bên trong khối `impl`, ta đặt các chữ ký method mà định nghĩa trait đã quy
định. Thay vì thêm dấu chấm phẩy sau mỗi chữ ký, ta dùng cặp dấu ngoặc nhọn và
điền phần thân method với hành vi cụ thể mà ta muốn các method của trait thực
hiện cho kiểu đó.

Giờ khi thư viện đã triển khai trait `Summary` trên `NewsArticle` và
`SocialPost`, người dùng của crate có thể gọi các method của trait trên thể hiện
`NewsArticle` và `SocialPost` y hệt như cách gọi method thông thường. Điểm khác
biệt duy nhất là người dùng phải đưa cả trait vào scope cùng với các kiểu. Dưới
đây là ví dụ về cách một binary crate sử dụng library crate `aggregator` của
chúng ta:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-01-calling-trait-method/src/main.rs}}
```

Đoạn code này in ra `1 new post: horse_ebooks: of course, as you probably already
know, people`.

Các crate khác phụ thuộc vào crate `aggregator` cũng có thể đưa trait `Summary`
vào scope để triển khai `Summary` trên các kiểu riêng của chúng. Có một hạn chế
cần lưu ý là chúng ta chỉ có thể triển khai một trait trên một kiểu nếu trait
hoặc kiểu đó, hoặc cả hai, là cục bộ đối với crate của mình. Ví dụ, ta có thể
triển khai các trait của thư viện chuẩn như `Display` trên một kiểu tự định nghĩa
như `SocialPost` trong crate `aggregator`, vì kiểu `SocialPost` là cục bộ đối
với crate `aggregator`. Ta cũng có thể triển khai `Summary` trên `Vec<T>` trong
crate `aggregator`, vì trait `Summary` là cục bộ đối với crate `aggregator`.

Nhưng ta không thể triển khai các trait bên ngoài trên các kiểu bên ngoài. Ví
dụ, ta không thể triển khai trait `Display` trên `Vec<T>` bên trong crate
`aggregator`, vì cả `Display` và `Vec<T>` đều được định nghĩa trong thư viện
chuẩn và không phải cục bộ đối với crate `aggregator`. Hạn chế này là một phần
của tính chất được gọi là _coherence_ (*tính nhất quán*), và cụ thể hơn là _orphan
rule_ (*quy tắc mồ côi*), được đặt tên như vậy vì kiểu cha không hiện diện tại
đó. Quy tắc này đảm bảo code của người khác không thể làm hỏng code của bạn và
ngược lại. Nếu không có quy tắc này, hai crate có thể cùng triển khai một trait
cho cùng một kiểu, và Rust sẽ không biết phải dùng bản triển khai nào.

<!-- Old headings. Do not remove or links may break. -->

<a id="default-implementations"></a>

### Sử dụng triển khai mặc định

Đôi khi sẽ rất hữu ích nếu có sẵn hành vi mặc định cho một số hoặc toàn bộ các
method trong một trait, thay vì bắt buộc phải triển khai mọi method trên từng
kiểu. Khi đó, lúc triển khai trait trên một kiểu cụ thể, ta có thể giữ nguyên
hoặc ghi đè hành vi mặc định của từng method.

Trong Listing 10-14, ta chỉ định một chuỗi mặc định cho method `summarize` của
trait `Summary` thay vì chỉ định nghĩa mỗi chữ ký method như đã làm ở Listing
10-12.

<Listing number="10-14" file-name="src/lib.rs" caption="Định nghĩa trait `Summary` với phần triển khai mặc định cho method `summarize`">

```rust,noplayground
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-14/src/lib.rs:here}}
```

</Listing>

Để sử dụng triển khai mặc định nhằm tóm tắt các thể hiện `NewsArticle`, ta chỉ
định một khối `impl` rỗng bằng `impl Summary for NewsArticle {}`.

Mặc dù không còn định nghĩa trực tiếp method `summarize` trên `NewsArticle`, ta
đã cung cấp một triển khai mặc định và chỉ rõ rằng `NewsArticle` triển khai
trait `Summary`. Nhờ vậy, ta vẫn có thể gọi method `summarize` trên một thể hiện
`NewsArticle`, như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-02-calling-default-impl/src/main.rs:here}}
```

Đoạn code này in ra `New article available! (Read more...)`.

Việc tạo triển khai mặc định không đòi hỏi chúng ta phải sửa đổi bất cứ gì ở
phần triển khai `Summary` trên `SocialPost` trong Listing 10-13. Lý do là cú pháp
để ghi đè một triển khai mặc định giống hệt cú pháp để triển khai một trait
method không có triển khai mặc định.

Các triển khai mặc định có thể gọi các method khác trong cùng trait, ngay cả khi
những method khác đó không có triển khai mặc định. Nhờ vậy, một trait có thể
cung cấp rất nhiều chức năng hữu ích mà chỉ yêu cầu nơi triển khai phải viết một
phần nhỏ trong đó. Ví dụ, ta có thể định nghĩa trait `Summary` có một method
`summarize_author` bắt buộc phải triển khai, rồi định nghĩa method `summarize`
có triển khai mặc định gọi tới method `summarize_author`:

```rust,noplayground
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-03-default-impl-calls-other-methods/src/lib.rs:here}}
```

Để sử dụng phiên bản `Summary` này, ta chỉ cần định nghĩa `summarize_author` khi
triển khai trait trên một kiểu:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-03-default-impl-calls-other-methods/src/lib.rs:impl}}
```

Sau khi định nghĩa `summarize_author`, ta có thể gọi `summarize` trên các thể
hiện của struct `SocialPost`, và triển khai mặc định của `summarize` sẽ gọi
định nghĩa `summarize_author` mà ta đã cung cấp. Vì đã triển khai
`summarize_author`, trait `Summary` đã mang lại cho ta hành vi của method
`summarize` mà không bắt ta phải viết thêm code nào nữa. Đoạn code trông như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-03-default-impl-calls-other-methods/src/main.rs:here}}
```

Đoạn code này in ra `1 new post: (Read more from @horse_ebooks...)`.

Lưu ý rằng không thể gọi triển khai mặc định từ bên trong một triển khai ghi đè
của chính method đó.

<!-- Old headings. Do not remove or links may break. -->

<a id="traits-as-parameters"></a>

### Sử dụng Trait làm tham số

Giờ bạn đã biết cách định nghĩa và triển khai trait, chúng ta có thể khám phá
cách dùng trait để định nghĩa các hàm chấp nhận nhiều kiểu khác nhau. Ta sẽ dùng
trait `Summary` đã triển khai trên các kiểu `NewsArticle` và `SocialPost` ở
Listing 10-13 để định nghĩa hàm `notify` gọi method `summarize` trên tham số
`item` của nó — tham số này có kiểu bất kỳ miễn là triển khai trait `Summary`.
Để làm vậy, ta dùng cú pháp `impl Trait` như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-04-traits-as-parameters/src/lib.rs:here}}
```

Thay vì dùng một kiểu cụ thể cho tham số `item`, ta chỉ định từ khoá `impl` và
tên trait. Tham số này chấp nhận mọi kiểu triển khai trait được chỉ định. Trong
thân hàm `notify`, ta có thể gọi bất kỳ method nào trên `item` thuộc về trait
`Summary`, chẳng hạn như `summarize`. Ta có thể gọi `notify` và truyền vào bất
kỳ thể hiện nào của `NewsArticle` hoặc `SocialPost`. Đoạn code gọi hàm này với
bất kỳ kiểu nào khác, như `String` hay `i32`, sẽ không biên dịch được vì các
kiểu đó không triển khai `Summary`.

<!-- Old headings. Do not remove or links may break. -->

<a id="fixing-the-largest-function-with-trait-bounds"></a>

#### Cú pháp Trait Bound

Cú pháp `impl Trait` hoạt động tốt cho các trường hợp đơn giản nhưng thực chất
chỉ là cách viết rút gọn (*syntax sugar*) cho một dạng đầy đủ hơn gọi là _trait
bound_; dạng đó trông như sau:

```rust,ignore
pub fn notify<T: Summary>(item: &T) {
    println!("Breaking news! {}", item.summarize());
}
```

Dạng đầy đủ này tương đương với ví dụ ở mục trước nhưng dài dòng hơn. Ta đặt các
trait bound cùng với phần khai báo tham số kiểu generic, sau dấu hai chấm và bên
trong cặp dấu ngoặc nhọn.

Cú pháp `impl Trait` tiện lợi và giúp code gọn hơn trong những trường hợp đơn
giản, còn cú pháp trait bound đầy đủ có thể diễn đạt những tình huống phức tạp
hơn. Chẳng hạn, ta có thể có hai tham số cùng triển khai `Summary`. Viết điều đó
bằng cú pháp `impl Trait` trông như sau:

```rust,ignore
pub fn notify(item1: &impl Summary, item2: &impl Summary) {
```

Dùng `impl Trait` là phù hợp nếu ta muốn hàm này cho phép `item1` và `item2` có
các kiểu khác nhau (miễn là cả hai kiểu đều triển khai `Summary`). Tuy nhiên,
nếu muốn bắt buộc cả hai tham số phải có cùng một kiểu, ta phải dùng trait
bound như sau:

```rust,ignore
pub fn notify<T: Summary>(item1: &T, item2: &T) {
```

Kiểu generic `T` được chỉ định làm kiểu của cả hai tham số `item1` và `item2` sẽ
ràng buộc hàm sao cho kiểu cụ thể của giá trị truyền vào cho `item1` và `item2`
phải giống nhau.

<!-- Old headings. Do not remove or links may break. -->

<a id="specifying-multiple-trait-bounds-with-the--syntax"></a>

#### Nhiều Trait Bound với cú pháp `+`

Chúng ta cũng có thể chỉ định nhiều hơn một trait bound. Giả sử ta muốn `notify`
vừa dùng định dạng hiển thị (*display formatting*) vừa gọi `summarize` trên
`item`: ta chỉ định trong định nghĩa của `notify` rằng `item` phải triển khai cả
`Display` lẫn `Summary`. Ta làm điều đó bằng cú pháp `+`:

```rust,ignore
pub fn notify(item: &(impl Summary + Display)) {
```

Cú pháp `+` cũng hợp lệ với trait bound trên kiểu generic:

```rust,ignore
pub fn notify<T: Summary + Display>(item: &T) {
```

Khi đã chỉ định hai trait bound này, thân hàm `notify` có thể gọi `summarize` và
dùng `{}` để định dạng `item`.

<a id="clearer-trait-bounds-with-where-clauses"></a>

#### Làm rõ Trait Bound với mệnh đề `where`

Dùng quá nhiều trait bound cũng có nhược điểm. Mỗi generic có trait bound riêng,
nên các hàm có nhiều tham số kiểu generic có thể chứa rất nhiều thông tin trait
bound nằm giữa tên hàm và danh sách tham số, khiến chữ ký hàm khó đọc. Vì lý do
đó, Rust có cú pháp thay thế để chỉ định trait bound bên trong một mệnh đề
`where` đặt sau chữ ký hàm. Thay vì viết như thế này:

```rust,ignore
fn some_function<T: Display + Clone, U: Clone + Debug>(t: &T, u: &U) -> i32 {
```

ta có thể dùng mệnh đề `where`, như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-07-where-clause/src/lib.rs:here}}
```

Chữ ký của hàm này đỡ rối hơn hẳn: tên hàm, danh sách tham số và kiểu trả về nằm
gần nhau, tương tự như một hàm không có nhiều trait bound.

<a id="returning-types-that-implement-traits"></a>

### Trả về các kiểu triển khai Trait

Chúng ta cũng có thể dùng cú pháp `impl Trait` ở vị trí kiểu trả về để trả về một
giá trị thuộc một kiểu nào đó có triển khai một trait, như dưới đây:

```rust,ignore
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-05-returning-impl-trait/src/lib.rs:here}}
```

Bằng cách dùng `impl Summary` làm kiểu trả về, ta chỉ rõ rằng hàm
`returns_summarizable` trả về một kiểu nào đó triển khai trait `Summary` mà
không cần nêu tên kiểu cụ thể. Trong trường hợp này, `returns_summarizable` trả
về một `SocialPost`, nhưng đoạn code gọi hàm này không cần phải biết điều đó.

Khả năng chỉ định kiểu trả về chỉ thông qua trait mà nó triển khai đặc biệt hữu
ích trong ngữ cảnh của closure và iterator, những chủ đề chúng ta sẽ học ở
Chương 13. Closure và iterator tạo ra những kiểu mà chỉ compiler mới biết hoặc
những kiểu cực kỳ dài để viết ra. Cú pháp `impl Trait` giúp bạn chỉ định ngắn
gọn rằng một hàm trả về một kiểu nào đó triển khai trait `Iterator` mà không
cần viết ra một kiểu rất dài.

Tuy nhiên, bạn chỉ có thể dùng `impl Trait` nếu bạn chỉ trả về duy nhất một
kiểu. Ví dụ, đoạn code sau đây trả về hoặc một `NewsArticle` hoặc một
`SocialPost` với kiểu trả về được ghi là `impl Summary` sẽ không hoạt động:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/no-listing-06-impl-trait-returns-one-type/src/lib.rs:here}}
```

Việc trả về hoặc `NewsArticle` hoặc `SocialPost` không được phép do các giới hạn
liên quan đến cách cú pháp `impl Trait` được triển khai trong compiler. Chúng ta
sẽ bàn về cách viết một hàm có hành vi như vậy trong mục [“Sử dụng Trait Object
để trừu tượng hoá hành vi dùng chung”][trait-objects]<!-- ignore --> ở Chương 18.

<a id="using-trait-bounds-to-conditionally-implement-methods"></a>

### Sử dụng Trait Bound để triển khai Method có điều kiện

Bằng cách dùng trait bound với một khối `impl` có tham số kiểu generic, chúng ta
có thể triển khai method có điều kiện cho những kiểu triển khai các trait được
chỉ định. Ví dụ, kiểu `Pair<T>` trong Listing 10-15 luôn triển khai hàm `new` để
trả về một thể hiện mới của `Pair<T>` (nhớ lại từ mục [“Cú pháp
Method”][methods]<!-- ignore --> ở Chương 5 rằng `Self` là một bí danh kiểu cho
kiểu của khối `impl`, trong trường hợp này là `Pair<T>`). Nhưng ở khối `impl`
tiếp theo, `Pair<T>` chỉ triển khai method `cmp_display` nếu kiểu bên trong `T`
của nó triển khai trait `PartialOrd` cho phép so sánh _và_ trait `Display` cho
phép in ra màn hình.

<Listing number="10-15" file-name="src/lib.rs" caption="Triển khai method có điều kiện trên một kiểu generic phụ thuộc vào trait bound">

```rust,noplayground
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-15/src/lib.rs}}
```

</Listing>

Chúng ta cũng có thể triển khai có điều kiện một trait cho bất kỳ kiểu nào triển
khai một trait khác. Các bản triển khai của một trait trên mọi kiểu thoả mãn
trait bound được gọi là _blanket implementation_ và được sử dụng rộng rãi trong
thư viện chuẩn của Rust. Chẳng hạn, thư viện chuẩn triển khai trait `ToString`
trên mọi kiểu triển khai trait `Display`. Khối `impl` trong thư viện chuẩn trông
tương tự như đoạn code sau:

```rust,ignore
impl<T: Display> ToString for T {
    // --snip--
}
```

Vì thư viện chuẩn có blanket implementation này, ta có thể gọi method `to_string`
do trait `ToString` định nghĩa trên bất kỳ kiểu nào triển khai trait `Display`.
Ví dụ, ta có thể chuyển số nguyên thành các giá trị `String` tương ứng như thế
này vì số nguyên triển khai `Display`:

```rust
let s = 3.to_string();
```

Các blanket implementation xuất hiện trong tài liệu của trait ở mục
“Implementors”.

Trait và trait bound giúp chúng ta viết code sử dụng tham số kiểu generic để
giảm trùng lặp, đồng thời chỉ rõ cho compiler biết ta muốn kiểu generic có hành
vi cụ thể nào. Compiler sau đó có thể dùng thông tin trait bound để kiểm tra xem
tất cả các kiểu cụ thể được dùng với code của ta có cung cấp đúng hành vi đó hay
không. Trong các ngôn ngữ định kiểu động, ta sẽ gặp lỗi lúc runtime nếu gọi một
method trên một kiểu không định nghĩa method đó. Nhưng Rust chuyển các lỗi này
lên thời điểm biên dịch để buộc ta phải sửa vấn đề trước khi code kịp chạy. Ngoài
ra, ta cũng không phải viết code kiểm tra hành vi lúc runtime vì ta đã kiểm tra
xong tại thời điểm biên dịch rồi. Làm như vậy giúp cải thiện hiệu năng mà vẫn
giữ nguyên sự linh hoạt của generic.

[trait-objects]: ch18-02-trait-objects.html#using-trait-objects-to-abstract-over-shared-behavior
[methods]: ch05-03-method-syntax.html#method-syntax
