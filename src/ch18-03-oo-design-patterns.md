<a id="implementing-an-object-oriented-design-pattern"></a>

## Triển khai một Design Pattern hướng đối tượng

_State pattern_ (*mẫu thiết kế trạng thái*) là một design pattern hướng đối
tượng. Cốt lõi của mẫu thiết kế này là chúng ta định nghĩa một tập hợp các
trạng thái mà một giá trị có thể mang ở bên trong. Các trạng thái này được đại
diện bởi một tập các _đối tượng trạng thái_ (*state object*), và hành vi của
giá trị sẽ thay đổi dựa trên trạng thái hiện tại của nó. Chúng ta sẽ cùng thực
hành qua một ví dụ về struct bài viết blog có một trường dùng để giữ trạng thái
của nó — là một đối tượng trạng thái thuộc tập “draft” (nháp), “review” (chờ
duyệt), hoặc “published” (đã xuất bản).

Các đối tượng trạng thái chia sẻ chung một số chức năng: tất nhiên trong Rust,
ta sẽ dùng struct và trait thay vì đối tượng và tính kế thừa. Mỗi đối tượng
trạng thái tự chịu trách nhiệm cho hành vi của chính nó và quyết định khi nào
nên chuyển sang trạng thái khác. Giá trị nắm giữ đối tượng trạng thái không
hề biết gì về hành vi khác nhau giữa các trạng thái hay khi nào cần chuyển đổi
giữa các trạng thái.

Ưu điểm của việc sử dụng state pattern là khi yêu cầu nghiệp vụ của chương
trình thay đổi, ta không cần sửa code của giá trị nắm giữ trạng thái hay phần
code sử dụng giá trị đó. Ta chỉ cần cập nhật code bên trong một trong các đối
tượng trạng thái để thay đổi quy tắc của nó, hoặc có thể thêm các đối tượng
trạng thái mới.

Đầu tiên, chúng ta sẽ triển khai state pattern theo cách hướng đối tượng
truyền thống hơn. Sau đó, ta sẽ dùng một cách tiếp cận tự nhiên hơn trong Rust.
Hãy bắt tay vào triển khai từng bước quy trình xử lý bài viết blog bằng state
pattern.

Chức năng cuối cùng sẽ hoạt động như sau:

1. Một bài viết blog bắt đầu ở trạng thái bản nháp rỗng.
1. Khi bản nháp hoàn tất, một yêu cầu duyệt bài viết sẽ được gửi đi.
1. Khi bài viết được phê duyệt, nó sẽ được xuất bản.
1. Chỉ những bài viết đã xuất bản mới trả về nội dung để in ra, nhằm tránh việc
   các bài viết chưa được duyệt vô tình bị xuất bản.

Mọi thay đổi khác cố gắng thực hiện trên bài viết sẽ không có tác dụng gì. Chẳng
hạn, nếu ta thử phê duyệt một bài viết nháp trước khi yêu cầu duyệt bài, bài
viết vẫn phải giữ nguyên ở trạng thái bản nháp chưa xuất bản.

<!-- Old headings. Do not remove or links may break. -->

<a id="a-traditional-object-oriented-attempt"></a>
<a id="attempting-traditional-object-oriented-style"></a>

### Thử tiếp cận theo phong cách hướng đối tượng truyền thống

Có vô số cách tổ chức code để giải quyết cùng một bài toán, mỗi cách đi kèm
những đánh đổi khác nhau. Phần triển khai trong mục này mang phong cách hướng
đối tượng truyền thống hơn — hoàn toàn viết được trong Rust, nhưng chưa tận
dụng được một số thế mạnh của Rust. Về sau, chúng ta sẽ trình bày một giải
pháp khác vẫn thuộc design pattern hướng đối tượng nhưng được cấu trúc theo
cách có thể ít quen thuộc hơn với các lập trình viên có kinh nghiệm OOP. Ta sẽ
so sánh hai giải pháp này để cảm nhận rõ sự đánh đổi khi thiết kế code Rust
khác với các ngôn ngữ khác.

Listing 18-11 minh hoạ quy trình này dưới dạng code: đây là ví dụ về cách sử
dụng API mà chúng ta sẽ triển khai trong một library crate tên là `blog`. Đoạn
code này chưa thể biên dịch ngay vì ta chưa triển khai crate `blog`.

<Listing number="18-11" file-name="src/main.rs" caption="Đoạn code minh hoạ hành vi mong muốn của crate `blog`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch18-oop/listing-18-11/src/main.rs:all}}
```

</Listing>

Chúng ta muốn cho phép người dùng tạo một bài viết blog nháp mới bằng
`Post::new`. Ta muốn cho phép thêm văn bản vào bài viết. Nếu thử lấy nội dung
bài viết ngay lập tức trước khi được duyệt, ta không nên nhận được đoạn văn bản
nào vì bài viết vẫn đang là bản nháp. Ta đã thêm `assert_eq!` vào code để minh
hoạ. Một unit test hợp lý cho trường hợp này sẽ kiểm tra xem một bài viết nháp
có trả về chuỗi rỗng từ method `content` hay không, nhưng ở ví dụ này ta sẽ
không viết test.

Tiếp theo, ta muốn hỗ trợ việc gửi yêu cầu duyệt bài viết, và muốn `content`
vẫn trả về chuỗi rỗng trong khi chờ duyệt. Khi bài viết nhận được sự phê duyệt,
nó sẽ được xuất bản, nghĩa là đoạn văn bản của bài viết sẽ được trả về khi gọi
`content`.

Lưu ý rằng kiểu duy nhất mà chúng ta tương tác từ crate này là kiểu `Post`.
Kiểu này sẽ dùng state pattern và nắm giữ một giá trị là một trong ba đối
tượng trạng thái đại diện cho các trạng thái khác nhau mà một bài viết có thể
mang — nháp, chờ duyệt hoặc đã xuất bản. Việc chuyển đổi từ trạng thái này sang
trạng thái khác sẽ được quản lý nội bộ bên trong kiểu `Post`. Các trạng thái
thay đổi nhằm đáp ứng những method mà người dùng thư viện gọi trên instance
`Post`, nhưng họ không phải tự quản lý quá trình chuyển đổi trạng thái một cách
trực tiếp. Đồng thời, người dùng cũng không thể mắc sai lầm với trạng thái, như
việc xuất bản bài viết trước khi nó được duyệt.

<!-- Old headings. Do not remove or links may break. -->

<a id="defining-post-and-creating-a-new-instance-in-the-draft-state"></a>
<a id="defining-post-and-creating-a-new-instance"></a>

#### Định nghĩa `Post` và tạo một instance mới

Hãy bắt đầu triển khai thư viện! Ta biết mình cần một struct `Post` công khai để
lưu trữ nội dung, vì vậy ta sẽ bắt đầu với định nghĩa của struct đó cùng một
hàm liên kết công khai `new` để tạo một instance `Post`, như minh hoạ ở Listing
18-12. Ta cũng sẽ tạo một trait riêng tư `State` định nghĩa hành vi mà mọi đối
tượng trạng thái của `Post` phải có.

Sau đó, `Post` sẽ nắm giữ một trait object `Box<dyn State>` bên trong một
`Option<T>` ở trường riêng tư tên là `state` để lưu đối tượng trạng thái. Bạn sẽ
thấy lý do vì sao `Option<T>` là cần thiết ngay sau đây.

<Listing number="18-12" file-name="src/lib.rs" caption="Định nghĩa struct `Post` và hàm `new` tạo một instance `Post` mới, trait `State` và struct `Draft`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-12/src/lib.rs}}
```

</Listing>

Trait `State` định nghĩa hành vi dùng chung giữa các trạng thái khác nhau của
bài viết. Các đối tượng trạng thái gồm `Draft`, `PendingReview` và `Published`,
và tất cả đều sẽ implement trait `State`. Hiện tại, trait này chưa có method
nào, và ta sẽ bắt đầu bằng việc chỉ định nghĩa trạng thái `Draft` vì đó là
trạng thái khởi đầu mong muốn của một bài viết.

Khi tạo một `Post` mới, ta gán cho trường `state` của nó một giá trị `Some`
chứa một `Box`. `Box` này trỏ tới một instance mới của struct `Draft`. Điều này
đảm bảo rằng mỗi khi ta tạo một instance mới của `Post`, nó luôn bắt đầu ở
trạng thái nháp. Vì trường `state` của `Post` là private, không có cách nào tạo
ra một `Post` ở bất kỳ trạng thái nào khác! Trong hàm `Post::new`, ta khởi tạo
trường `content` là một `String` mới rỗng.

<a id="storing-the-text-of-the-post-content"></a>

#### Lưu trữ văn bản nội dung bài viết

Trong Listing 18-11, ta thấy mình muốn gọi được một method tên là `add_text` và
truyền vào một `&str` để thêm vào làm nội dung văn bản cho bài viết blog. Ta
triển khai việc này dưới dạng một method thay vì công khai trường `content` bằng
`pub`, để về sau ta có thể triển khai một method khác kiểm soát cách đọc dữ
liệu của trường `content`. Method `add_text` khá đơn giản, hãy thêm phần triển
khai ở Listing 18-13 vào khối `impl Post`.

<Listing number="18-13" file-name="src/lib.rs" caption="Triển khai method `add_text` để thêm văn bản vào `content` của bài viết">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-13/src/lib.rs:here}}
```

</Listing>

Method `add_text` nhận một mutable reference tới `self` vì ta đang thay đổi
instance `Post` mà mình gọi `add_text` trên đó. Sau đó, ta gọi `push_str` trên
`String` trong `content` và truyền vào đối số `text` để nối thêm vào phần
`content` đã lưu. Hành vi này không phụ thuộc vào trạng thái hiện tại của bài
viết nên không thuộc về state pattern. Method `add_text` không hề tương tác với
trường `state`, nhưng nó là một phần hành vi mà ta muốn hỗ trợ.

<!-- Old headings. Do not remove or links may break. -->

<a id="ensuring-the-content-of-a-draft-post-is-empty"></a>
<a id="ensuring-that-the-content-of-a-draft-post-is-empty"></a>

#### Đảm bảo nội dung của bài viết nháp là rỗng

Ngay cả sau khi đã gọi `add_text` và thêm một số nội dung vào bài viết, ta vẫn
muốn method `content` trả về một string slice rỗng vì bài viết vẫn đang ở trạng
thái nháp, như thể hiện qua lệnh `assert_eq!` đầu tiên trong Listing 18-11. Hiện
tại, hãy triển khai method `content` theo cách đơn giản nhất để đáp ứng yêu cầu
này: luôn trả về một string slice rỗng. Ta sẽ sửa lại phần này sau khi triển
khai xong khả năng thay đổi trạng thái của bài viết để có thể xuất bản. Cho tới
lúc này, bài viết chỉ có thể ở trạng thái nháp, nên nội dung bài viết phải luôn
rỗng. Listing 18-14 minh hoạ phần triển khai tạm thời này.

<Listing number="18-14" file-name="src/lib.rs" caption="Thêm phần triển khai tạm thời cho method `content` trên `Post` luôn trả về một string slice rỗng">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-14/src/lib.rs:here}}
```

</Listing>

Với method `content` vừa thêm, mọi thứ trong Listing 18-11 cho tới lệnh
`assert_eq!` đầu tiên đều hoạt động đúng như mong đợi.

<!-- Old headings. Do not remove or links may break. -->

<a id="requesting-a-review-of-the-post-changes-its-state"></a>
<a id="requesting-a-review-changes-the-posts-state"></a>
<a id="requesting-a-review-which-changes-the-posts-state"></a>

#### Yêu cầu duyệt bài để thay đổi trạng thái của bài viết

Tiếp theo, ta cần thêm chức năng yêu cầu duyệt bài viết, giúp chuyển trạng thái
của bài từ `Draft` sang `PendingReview`. Listing 18-15 minh hoạ đoạn code này.

<Listing number="18-15" file-name="src/lib.rs" caption="Triển khai các method `request_review` trên `Post` và trait `State`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-15/src/lib.rs:here}}
```

</Listing>

Ta tạo cho `Post` một public method tên là `request_review` nhận vào một
mutable reference tới `self`. Sau đó, ta gọi một method nội bộ `request_review`
trên trạng thái hiện tại của `Post`, và method `request_review` thứ hai này sẽ
tiêu thụ (*consume*) trạng thái hiện tại rồi trả về một trạng thái mới.

Ta thêm method `request_review` vào trait `State`; mọi kiểu implement trait này
bây giờ đều phải implement method `request_review`. Lưu ý rằng thay vì dùng
`self`, `&self` hay `&mut self` làm tham số đầu tiên của method, ta lại dùng
`self: Box<Self>`. Cú pháp này có nghĩa là method chỉ hợp lệ khi được gọi trên
một `Box` đang chứa kiểu đó. Cú pháp này lấy ownership của `Box<Self>`, làm
mất hiệu lực trạng thái cũ để giá trị trạng thái của `Post` có thể chuyển đổi
sang trạng thái mới.

Để tiêu thụ trạng thái cũ, method `request_review` cần lấy ownership của giá trị
trạng thái. Đây chính là lúc `Option` ở trường `state` của `Post` phát huy tác
dụng: ta gọi method `take` để lấy giá trị `Some` ra khỏi trường `state` và để
lại một `None` thế chỗ vì Rust không cho phép có trường chưa được gán giá trị
trong struct. Nhờ đó, ta có thể di chuyển (*move*) giá trị `state` ra khỏi
`Post` thay vì chỉ mượn nó. Sau đó, ta sẽ gán lại giá trị `state` của bài viết
bằng kết quả của thao tác này.

Ta cần tạm thời đặt `state` thành `None` thay vì gán trực tiếp bằng đoạn code
kiểu như `self.state = self.state.request_review();` để có thể lấy ownership của
giá trị `state`. Điều này đảm bảo rằng `Post` không thể sử dụng lại giá trị
`state` cũ sau khi chúng ta đã chuyển đổi nó sang trạng thái mới.

Method `request_review` trên `Draft` trả về một instance mới được bọc trong
`Box` của một struct mới là `PendingReview`, đại diện cho trạng thái khi bài
viết đang chờ được duyệt. Struct `PendingReview` cũng implement method
`request_review` nhưng không thực hiện bất kỳ chuyển đổi nào. Thay vào đó, nó
trả về chính bản thân nó, bởi vì khi ta yêu cầu duyệt một bài viết vốn đã ở
trạng thái `PendingReview`, nó cần tiếp tục giữ nguyên trạng thái
`PendingReview`.

Giờ ta đã bắt đầu thấy ưu điểm của state pattern: method `request_review` trên
`Post` luôn giống nhau bất kể giá trị `state` của nó là gì. Mỗi trạng thái tự
chịu trách nhiệm cho quy tắc của riêng mình.

Ta sẽ giữ nguyên method `content` trên `Post` như cũ, vẫn trả về một string
slice rỗng. Bây giờ ta đã có thể có một `Post` ở trạng thái `PendingReview`
cũng như ở trạng thái `Draft`, nhưng ta vẫn muốn hành vi ở trạng thái
`PendingReview` giống như vậy. Lúc này, Listing 18-11 đã hoạt động tốt cho tới
lệnh `assert_eq!` thứ hai!

<!-- Old headings. Do not remove or links may break. -->

<a id="adding-the-approve-method-that-changes-the-behavior-of-content"></a>
<a id="adding-approve-to-change-the-behavior-of-content"></a>
<a id="adding-approve-to-change-contents-behavior"></a>

#### Thêm `approve` để thay đổi hành vi của `content`

Method `approve` sẽ tương tự như method `request_review`: nó sẽ gán `state`
thành giá trị mà trạng thái hiện tại quy định khi trạng thái đó được phê duyệt,
như minh hoạ ở Listing 18-16.

<Listing number="18-16" file-name="src/lib.rs" caption="Triển khai method `approve` trên `Post` và trait `State`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-16/src/lib.rs:here}}
```

</Listing>

Ta thêm method `approve` vào trait `State` và thêm một struct mới implement
`State`, đó là trạng thái `Published`.

Tương tự cách `request_review` hoạt động trên `PendingReview`, nếu ta gọi
method `approve` trên `Draft`, nó sẽ không có tác dụng gì vì `approve` sẽ trả
về `self`. Khi ta gọi `approve` trên `PendingReview`, nó trả về một instance
mới được bọc trong `Box` của struct `Published`. Struct `Published` implement
trait `State`, và với cả hai method `request_review` lẫn `approve`, nó đều trả
về chính mình vì bài viết vẫn phải giữ nguyên ở trạng thái `Published` trong
những trường hợp đó.

Giờ ta cần cập nhật method `content` trên `Post`. Ta muốn giá trị trả về từ
`content` phụ thuộc vào trạng thái hiện tại của `Post`, vì vậy ta sẽ để `Post`
uỷ quyền cho một method `content` được định nghĩa trên `state` của nó, như
minh hoạ ở Listing 18-17.

<Listing number="18-17" file-name="src/lib.rs" caption="Cập nhật method `content` trên `Post` để uỷ quyền cho method `content` trên `State`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch18-oop/listing-18-17/src/lib.rs:here}}
```

</Listing>

Vì mục tiêu là giữ toàn bộ các quy tắc này bên trong những struct implement
`State`, ta gọi method `content` trên giá trị nằm trong `state` và truyền
instance bài viết (tức là `self`) làm đối số. Sau đó, ta trả về giá trị nhận
được từ việc gọi method `content` trên giá trị `state`.

Ta gọi method `as_ref` trên `Option` vì ta muốn có một reference tới giá trị
bên trong `Option` thay vì lấy ownership của giá trị đó. Vì `state` có kiểu
`Option<Box<dyn State>>`, khi gọi `as_ref`, một giá trị `Option<&Box<dyn
State>>` sẽ được trả về. Nếu không gọi `as_ref`, ta sẽ gặp lỗi vì không thể di
chuyển `state` ra khỏi tham số `&self` đang được mượn của hàm.

Sau đó ta gọi method `unwrap`, mà ta biết chắc chắn sẽ không bao giờ panic vì
các method trên `Post` đảm bảo rằng `state` sẽ luôn chứa một giá trị `Some` sau
khi các method đó chạy xong. Đây là một trong những trường hợp ta đã nhắc tới ở
mục [“Khi bạn có nhiều thông tin hơn compiler”][more-info-than-rustc]<!-- ignore -->
trong Chương 9, khi ta biết giá trị `None` không bao giờ có thể xảy ra dù
compiler không thể tự suy luận được điều đó.

Tại điểm này, khi ta gọi `content` trên `&Box<dyn State>`, cơ chế deref coercion
sẽ tự động áp dụng lên `&` và `Box` để method `content` cuối cùng được gọi
trên kiểu implement trait `State`. Điều đó có nghĩa là ta cần thêm `content` vào
định nghĩa của trait `State`, và đó cũng là nơi ta đặt logic quyết định xem nội
dung nào sẽ được trả về tuỳ theo trạng thái hiện tại, như minh hoạ ở Listing
18-18.

<Listing number="18-18" file-name="src/lib.rs" caption="Thêm method `content` vào trait `State`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-18/src/lib.rs:here}}
```

</Listing>

Ta thêm một phần triển khai mặc định cho method `content` trả về một string
slice rỗng. Nhờ vậy, ta không cần phải implement `content` trên các struct
`Draft` và `PendingReview`. Struct `Published` sẽ ghi đè method `content` và
trả về giá trị trong `post.content`. Tuy tiện lợi, việc để method `content`
trên `State` quyết định nội dung của `Post` làm mờ đi ranh giới giữa trách
nhiệm của `State` và trách nhiệm của `Post`.

Lưu ý rằng ta cần các lifetime annotation trên method này, như đã thảo luận ở
Chương 10. Ta đang nhận vào một reference tới `post` làm đối số và trả về một
reference tới một phần của `post` đó, nên lifetime của reference trả về có liên
quan đến lifetime của đối số `post`.

Và thế là xong — toàn bộ Listing 18-11 giờ đã chạy được! Chúng ta đã triển khai
xong state pattern với đầy đủ các quy tắc của quy trình xử lý bài viết blog.
Logic liên quan đến các quy tắc nằm gọn trong các đối tượng trạng thái thay vì
bị phân tán khắp `Post`.

<a id="why-not-an-enum"></a>

> ### Tại sao không dùng Enum?
>
> Có thể bạn đang tự hỏi tại sao chúng ta không dùng một enum với các trạng thái
> khả dĩ khác nhau của bài viết làm các variant. Đó chắc chắn là một giải pháp
> khả thi; hãy thử viết theo cách đó và so sánh kết quả cuối cùng xem bạn thích
> cách nào hơn! Một nhược điểm của việc dùng enum là mọi nơi kiểm tra giá trị
> của enum đều sẽ cần một biểu thức `match` hoặc cấu trúc tương tự để xử lý mọi
> variant có thể có. Điều này có thể trở nên lặp đi lặp lại nhiều hơn so với
> giải pháp dùng trait object này.

<!-- Old headings. Do not remove or links may break. -->

<a id="trade-offs-of-the-state-pattern"></a>
<a id="evaluating-the-state-pattern"></a>

#### Đánh giá State Pattern

Chúng ta đã thấy Rust hoàn toàn có khả năng triển khai state pattern hướng đối
tượng để đóng gói các hành vi khác nhau mà một bài viết cần có ở từng trạng
thái. Các method trên `Post` không hề biết gì về các hành vi khác nhau đó. Nhờ
cách tổ chức code như vậy, ta chỉ cần nhìn vào một nơi duy nhất để biết một bài
viết đã xuất bản sẽ hành xử ra sao: phần triển khai trait `State` trên struct
`Published`.

Nếu chúng ta tạo một giải pháp thay thế không dùng state pattern, ta có thể sẽ
phải dùng các biểu thức `match` bên trong các method của `Post` hoặc thậm chí
ngay trong phần code `main` để kiểm tra trạng thái bài viết và thay đổi hành vi
tại những nơi đó. Điều này đồng nghĩa với việc ta sẽ phải xem xét nhiều nơi mới
hiểu hết được mọi hệ quả khi một bài viết ở trạng thái đã xuất bản.

Với state pattern, các method của `Post` và những nơi sử dụng `Post` không cần
biểu thức `match`, và để thêm một trạng thái mới, ta chỉ cần thêm một struct
mới rồi implement các method của trait trên duy nhất struct đó tại một chỗ.

Phần triển khai dùng state pattern rất dễ mở rộng để thêm tính năng mới. Để
cảm nhận sự đơn giản khi bảo trì code sử dụng state pattern, hãy thử thực hiện
vài gợi ý sau:

- Thêm một method `reject` để chuyển trạng thái bài viết từ `PendingReview` quay
  trở lại `Draft`.
- Yêu cầu gọi `approve` hai lần trước khi trạng thái có thể chuyển sang
  `Published`.
- Chỉ cho phép người dùng thêm nội dung văn bản khi bài viết đang ở trạng thái
  `Draft`. Gợi ý: để đối tượng trạng thái chịu trách nhiệm về những gì có thể
  thay đổi đối với nội dung, nhưng không trực tiếp chịu trách nhiệm chỉnh sửa
  `Post`.

Một nhược điểm của state pattern là vì các trạng thái tự triển khai việc chuyển
đổi giữa các trạng thái với nhau, một số trạng thái bị phụ thuộc chặt vào nhau.
Nếu ta thêm một trạng thái nữa giữa `PendingReview` và `Published`, chẳng hạn
như `Scheduled`, ta sẽ phải sửa code trong `PendingReview` để nó chuyển sang
`Scheduled` thay vì `Published`. Sẽ đỡ tốn công hơn nếu `PendingReview` không
cần thay đổi khi có thêm trạng thái mới, nhưng điều đó đòi hỏi phải chuyển sang
một design pattern khác.

Một nhược điểm khác là chúng ta đã bị lặp lại một phần logic. Để loại bỏ bớt sự
lặp lại này, ta có thể thử tạo phần triển khai mặc định cho các method
`request_review` và `approve` trên trait `State` để trả về `self`. Tuy nhiên,
cách này sẽ không hoạt động: khi dùng `State` dưới dạng một trait object, trait
không biết kiểu cụ thể của `self` sẽ là gì, nên kiểu trả về không thể xác định
tại thời điểm biên dịch. (Đây là một trong những quy tắc về tính tương thích với
`dyn` đã được nhắc tới ở trên.)

Sự trùng lặp khác nằm ở phần triển khai khá giống nhau của hai method
`request_review` và `approve` trên `Post`. Cả hai method đều dùng `Option::take`
với trường `state` của `Post`, và nếu `state` là `Some`, chúng uỷ quyền cho
phần triển khai method cùng tên trên giá trị được bọc bên trong rồi gán giá trị
mới cho trường `state` bằng kết quả trả về. Nếu có rất nhiều method trên `Post`
lặp lại mẫu này, ta có thể cân nhắc định nghĩa một macro để loại bỏ sự trùng lặp
(xem mục [“Macro”][macros]<!-- ignore --> ở Chương 20).

Bằng việc triển khai state pattern y hệt như cách nó được định nghĩa cho các
ngôn ngữ hướng đối tượng, chúng ta chưa tận dụng hết các thế mạnh của Rust như
lẽ ra có thể làm. Hãy xem một số thay đổi chúng ta có thể áp dụng cho crate
`blog` để biến các trạng thái và chuyển đổi trạng thái không hợp lệ thành lỗi
tại thời điểm biên dịch.

<a id="encoding-states-and-behavior-as-types"></a>

### Mã hoá trạng thái và hành vi dưới dạng kiểu

Chúng ta sẽ chỉ cho bạn cách tư duy lại về state pattern để có được một tập hợp
các đánh đổi khác. Thay vì đóng gói hoàn toàn các trạng thái và bước chuyển đổi
sao cho code bên ngoài không biết gì về chúng, ta sẽ mã hoá các trạng thái
thành những kiểu khác nhau. Nhờ đó, hệ thống kiểm tra kiểu của Rust sẽ ngăn chặn
mọi nỗ lực dùng bài viết nháp ở những nơi chỉ cho phép bài viết đã xuất bản bằng
cách báo lỗi ngay từ compiler.

Hãy xem xét phần đầu của hàm `main` trong Listing 18-11:

<Listing file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch18-oop/listing-18-11/src/main.rs:here}}
```

</Listing>

Ta vẫn cho phép tạo bài viết mới ở trạng thái nháp bằng `Post::new` và cho phép
thêm văn bản vào nội dung bài viết. Nhưng thay vì để bài viết nháp có method
`content` trả về một chuỗi rỗng, ta sẽ thiết kế sao cho bài viết nháp không có
method `content` nào cả. Bằng cách đó, nếu cố gắng lấy nội dung của một bài
viết nháp, ta sẽ gặp lỗi compiler báo rằng method đó không tồn tại. Kết quả
là ta sẽ không thể nào vô tình hiển thị nội dung bài viết nháp trên môi trường
thực tế được, vì đoạn code đó thậm chí còn không thể biên dịch. Listing 18-19
trình bày định nghĩa của struct `Post` và struct `DraftPost`, cùng các method
trên từng struct.

<Listing number="18-19" file-name="src/lib.rs" caption="Một `Post` có method `content` và một `DraftPost` không có method `content`">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-19/src/lib.rs}}
```

</Listing>

Cả hai struct `Post` và `DraftPost` đều có một trường private `content` lưu trữ
văn bản của bài viết blog. Các struct này không còn trường `state` nữa vì chúng
ta đang chuyển việc mã hoá trạng thái sang chính kiểu của các struct. Struct
`Post` sẽ đại diện cho một bài viết đã xuất bản, và nó có method `content` trả
về `content`.

Ta vẫn giữ hàm `Post::new`, nhưng thay vì trả về một instance `Post`, nó trả về
một instance `DraftPost`. Vì `content` là private và hiện không có hàm nào trả
về `Post`, nên lúc này không thể tạo ra một instance `Post` được.

Struct `DraftPost` có method `add_text`, nên ta có thể thêm văn bản vào `content`
như trước, nhưng hãy chú ý rằng `DraftPost` không hề định nghĩa method
`content`! Vì vậy, chương trình bây giờ đảm bảo mọi bài viết đều bắt đầu dưới
dạng bài viết nháp, và bài viết nháp không cho phép hiển thị nội dung. Mọi nỗ
lực phá vỡ các ràng buộc này đều sẽ dẫn đến lỗi compiler.

<!-- Old headings. Do not remove or links may break. -->

<a id="implementing-transitions-as-transformations-into-different-types"></a>

Vậy làm thế nào để ta có được một bài viết đã xuất bản? Ta muốn áp đặt quy tắc
rằng một bài viết nháp phải được duyệt và phê duyệt trước khi có thể xuất bản.
Một bài viết đang ở trạng thái chờ duyệt vẫn không được phép hiển thị bất kỳ nội
dung nào. Hãy triển khai các ràng buộc này bằng cách thêm một struct khác là
`PendingReviewPost`, định nghĩa method `request_review` trên `DraftPost` để trả
về `PendingReviewPost`, và định nghĩa method `approve` trên `PendingReviewPost`
để trả về `Post`, như minh hoạ ở Listing 18-20.

<Listing number="18-20" file-name="src/lib.rs" caption="`PendingReviewPost` được tạo ra khi gọi `request_review` trên `DraftPost` và method `approve` biến `PendingReviewPost` thành một `Post` đã xuất bản">

```rust,noplayground
{{#rustdoc_include ../listings/ch18-oop/listing-18-20/src/lib.rs:here}}
```

</Listing>

Hai method `request_review` và `approve` đều lấy ownership của `self`, qua đó
tiêu thụ các instance `DraftPost` và `PendingReviewPost` rồi biến đổi chúng
lần lượt thành `PendingReviewPost` và `Post` đã xuất bản. Bằng cách này, ta sẽ
không còn bất kỳ instance `DraftPost` nào sót lại sau khi đã gọi
`request_review` trên nó, và tương tự cho các bước tiếp theo. Struct
`PendingReviewPost` không định nghĩa method `content`, nên việc cố đọc nội dung
của nó sẽ dẫn đến lỗi compiler, giống như với `DraftPost`. Vì cách duy nhất để
có được một instance `Post` đã xuất bản (có định nghĩa method `content`) là gọi
method `approve` trên một `PendingReviewPost`, và cách duy nhất để có được một
`PendingReviewPost` là gọi method `request_review` trên một `DraftPost`, nên
chúng ta đã mã hoá được toàn bộ quy trình xử lý bài viết blog vào trong hệ
thống kiểu.

Tuy nhiên, chúng ta cũng phải thực hiện một vài thay đổi nhỏ trong `main`. Các
method `request_review` và `approve` trả về những instance mới thay vì chỉnh
sửa trực tiếp struct mà chúng được gọi trên đó, nên ta cần thêm các phép gán
shadowing `let post =` để lưu lại những instance được trả về. Ta cũng không thể
giữ các lệnh kiểm tra rằng nội dung bài viết nháp và chờ duyệt là chuỗi rỗng,
mà cũng không còn cần đến chúng nữa: chúng ta thậm chí không thể biên dịch đoạn
code cố gắng dùng nội dung của các bài viết ở những trạng thái đó. Phần code
được cập nhật trong `main` được trình bày ở Listing 18-21.

<Listing number="18-21" file-name="src/main.rs" caption="Các chỉnh sửa trong `main` để sử dụng phần triển khai mới của quy trình xử lý bài viết blog">

```rust,ignore
{{#rustdoc_include ../listings/ch18-oop/listing-18-21/src/main.rs}}
```

</Listing>

Những thay đổi mà ta cần thực hiện trong `main` để gán lại `post` đồng nghĩa với
việc phần triển khai này không còn tuân theo đúng state pattern hướng đối tượng
nữa: các bước chuyển đổi giữa các trạng thái không còn được đóng gói hoàn toàn
bên trong phần triển khai của `Post`. Tuy nhiên, lợi ích mà chúng ta thu được
là các trạng thái không hợp lệ giờ đây trở nên bất khả thi nhờ hệ thống kiểu và
quá trình kiểm tra kiểu diễn ra tại thời điểm biên dịch! Điều này đảm bảo rằng
những bug nhất định, chẳng hạn như hiển thị nội dung của một bài viết chưa xuất
bản, sẽ bị phát hiện trước khi chúng kịp lọt vào môi trường thực tế.

Hãy thử làm các bài tập gợi ý ở đầu mục này trên crate `blog` theo phiên bản
sau Listing 18-21 để xem bạn đánh giá thế nào về thiết kế của phiên bản code
này. Lưu ý rằng một số yêu cầu trong đó có thể đã được đáp ứng sẵn trong thiết
kế này rồi.

Chúng ta đã thấy rằng dù Rust hoàn toàn có thể triển khai các design pattern
hướng đối tượng, những mẫu thiết kế khác — như mã hoá trạng thái vào hệ thống
kiểu — cũng sẵn có trong Rust. Các mẫu thiết kế này mang lại những đánh đổi
khác nhau. Dù có thể bạn đã rất quen thuộc với các pattern hướng đối tượng, việc
tư duy lại bài toán để tận dụng các tính năng của Rust có thể mang lại nhiều
lợi ích, chẳng hạn như ngăn chặn một số bug ngay tại thời điểm biên dịch. Các
pattern hướng đối tượng không phải lúc nào cũng là giải pháp tối ưu trong Rust
bởi những tính năng đặc thù như ownership mà các ngôn ngữ hướng đối tượng khác
không có.

<a id="summary"></a>

## Tổng kết

Bất kể sau khi đọc xong chương này bạn có coi Rust là một ngôn ngữ hướng đối
tượng hay không, giờ bạn đã biết rằng mình có thể sử dụng trait object để có
được một số tính năng hướng đối tượng trong Rust. Dynamic dispatch có thể mang
lại cho code của bạn sự linh hoạt, đổi lấy một chút chi phí hiệu năng tại
runtime. Bạn có thể tận dụng sự linh hoạt này để triển khai các pattern hướng
đối tượng giúp tăng khả năng bảo trì của code. Rust cũng sở hữu những tính năng
khác mà các ngôn ngữ hướng đối tượng không có, như ownership. Một pattern
hướng đối tượng không phải lúc nào cũng là cách tốt nhất để phát huy thế mạnh
của Rust, nhưng nó luôn là một lựa chọn sẵn sàng để bạn sử dụng.

Tiếp theo, chúng ta sẽ tìm hiểu về pattern — một tính năng khác của Rust mang
lại rất nhiều sự linh hoạt. Chúng ta đã lướt qua chúng vài lần trong cuốn sách
nhưng chưa thực sự khám phá hết sức mạnh của chúng. Nào, cùng đi tiếp thôi!

[more-info-than-rustc]: ch09-03-to-panic-or-not-to-panic.html#cases-in-which-you-have-more-information-than-the-compiler
[macros]: ch20-05-macros.html#macros
