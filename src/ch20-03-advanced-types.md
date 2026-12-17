<a id="advanced-types"></a>

## Kiểu dữ liệu nâng cao

Hệ thống kiểu của Rust có một số tính năng mà từ đầu đến giờ chúng ta mới chỉ nhắc qua chứ chưa bàn sâu. Ta sẽ bắt đầu bằng việc tìm hiểu tổng quan về newtype để xem vì sao chúng hữu ích dưới góc độ kiểu dữ liệu. Tiếp đó, ta sẽ chuyển sang type alias—một tính năng tương đồng với newtype nhưng có ngữ nghĩa hơi khác. Chúng ta cũng sẽ bàn về kiểu `!` và các kiểu có kích thước động (*dynamically sized types*).

<!-- Old headings. Do not remove or links may break. -->

<a id="using-the-newtype-pattern-for-type-safety-and-abstraction"></a>

<a id="type-safety-and-abstraction-with-the-newtype-pattern"></a>

### An toàn kiểu và trừu tượng hoá với Newtype Pattern

Mục này giả định rằng bạn đã đọc phần [“Triển khai Trait bên ngoài với Newtype Pattern”][newtype]<!-- ignore --> trước đó. Newtype pattern cũng rất hữu ích cho những việc vượt ra ngoài phạm vi chúng ta đã bàn, bao gồm việc đảm bảo một cách tĩnh rằng các giá trị không bao giờ bị nhầm lẫn với nhau và thể hiện rõ đơn vị đo của giá trị. Bạn đã thấy một ví dụ về việc dùng newtype để biểu diễn đơn vị trong Listing 20-16: nhớ lại rằng các struct `Millimeters` và `Meters` bọc các giá trị `u32` bên trong một newtype. Nếu ta viết một hàm có tham số kiểu `Millimeters`, ta sẽ không thể biên dịch chương trình nếu vô tình truyền vào hàm đó một giá trị kiểu `Meters` hoặc một số `u32` thuần tuý.

Ta cũng có thể dùng newtype pattern để trừu tượng hoá một số chi tiết triển khai của một kiểu: kiểu mới có thể phơi bày một API công khai khác hẳn với API của kiểu riêng tư nằm bên trong.

Newtype còn có thể che giấu phần triển khai nội bộ. Chẳng hạn, ta có thể cung cấp một kiểu `People` bọc lấy `HashMap<i32, String>` lưu ID của từng người gắn với tên của họ. Đoạn code sử dụng `People` sẽ chỉ tương tác với API công khai mà ta cung cấp, như một method để thêm chuỗi tên vào tập hợp `People`; đoạn code đó không cần biết rằng bên trong ta tự gán một ID kiểu `i32` cho mỗi cái tên. Newtype pattern là một cách gọn nhẹ để đạt được tính đóng gói nhằm che giấu chi tiết triển khai, điều chúng ta đã thảo luận ở mục [“Tính đóng gói che giấu chi tiết triển khai”][encapsulation-that-hides-implementation-details]<!-- ignore --> trong Chương 18.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-type-synonyms-with-type-aliases"></a>

<a id="type-synonyms-and-type-aliases"></a>

### Tên đồng nghĩa và Type Alias

Rust cho phép khai báo một _type alias_ (*bí danh kiểu*) để đặt cho một kiểu sẵn có một cái tên khác. Để làm vậy, ta dùng từ khoá `type`. Ví dụ, ta có thể tạo bí danh `Kilometers` cho `i32` như sau:

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-04-kilometers-alias/src/main.rs:here}}
```

Giờ đây bí danh `Kilometers` là một _tên đồng nghĩa_ (*synonym*) cho `i32`; không giống hai kiểu `Millimeters` và `Meters` ta tạo trong Listing 20-16, `Kilometers` không phải là một kiểu mới tách biệt. Các giá trị có kiểu `Kilometers` sẽ được đối xử hệt như các giá trị kiểu `i32`:

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-04-kilometers-alias/src/main.rs:there}}
```

Vì `Kilometers` và `i32` thực chất là cùng một kiểu, ta có thể cộng giá trị của cả hai với nhau và có thể truyền giá trị `Kilometers` vào các hàm nhận tham số `i32`. Tuy nhiên, dùng cách này ta không có được lợi ích kiểm tra kiểu như ở newtype pattern vừa thảo luận. Nói cách khác, nếu lỡ lẫn lộn giá trị `Kilometers` và `i32` ở đâu đó, compiler sẽ không báo lỗi.

Công dụng chính của tên đồng nghĩa cho kiểu là giảm bớt sự lặp lại. Ví dụ, giả sử ta có một kiểu dài dòng như thế này:

```rust,ignore
Box<dyn Fn() + Send + 'static>
```

Việc viết đi viết lại kiểu dài dòng này trong chữ ký hàm và các chú thích kiểu khắp nơi trong code vừa mệt mỏi vừa dễ sai sót. Hãy tưởng tượng một dự án đầy rẫy những đoạn code như Listing 20-25.

<Listing number="20-25" caption="Sử dụng một kiểu dữ liệu dài ở nhiều nơi">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-25/src/main.rs:here}}
```

</Listing>

Một type alias giúp đoạn code này dễ quản lý hơn nhiều nhờ cắt giảm sự lặp lại. Trong Listing 20-26, ta đưa vào một bí danh tên `Thunk` cho kiểu dài dòng kia và thay toàn bộ chỗ dùng kiểu đó bằng bí danh ngắn gọn `Thunk`.

<Listing number="20-26" caption="Đưa vào type alias `Thunk` để giảm bớt sự lặp lại">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-26/src/main.rs:here}}
```

</Listing>

Đoạn code này dễ đọc và dễ viết hơn hẳn! Chọn một cái tên giàu ý nghĩa cho type alias còn giúp truyền đạt rõ ý đồ của bạn nữa (_thunk_ là thuật ngữ chỉ đoạn code sẽ được thực thi ở một thời điểm sau đó, nên rất hợp để đặt tên cho một closure được lưu trữ lại).

Type alias cũng rất hay được dùng với kiểu `Result<T, E>` nhằm giảm lặp lại. Hãy xét module `std::io` trong thư viện chuẩn. Các thao tác I/O thường trả về `Result<T, E>` để xử lý tình huống thao tác thất bại. Thư viện này có struct `std::io::Error` đại diện cho mọi lỗi I/O có thể xảy ra. Nhiều hàm trong `std::io` sẽ trả về `Result<T, E>` với `E` là `std::io::Error`, chẳng hạn như các hàm sau trong trait `Write`:

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-05-write-trait/src/lib.rs}}
```

Cụm `Result<..., Error>` bị lặp lại rất nhiều lần. Vì vậy, `std::io` có khai báo type alias sau:

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-06-result-alias/src/lib.rs:here}}
```

Vì khai báo này nằm trong module `std::io`, ta có thể dùng bí danh đầy đủ `std::io::Result<T>`; tức là một `Result<T, E>` có sẵn `E` được điền là `std::io::Error`. Chữ ký các hàm của trait `Write` khi đó sẽ gọn thành như sau:

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-06-result-alias/src/lib.rs:there}}
```

Type alias giúp ích theo hai hướng: nó giúp viết code nhàn hơn _và_ mang lại một giao diện nhất quán xuyên suốt `std::io`. Bởi vì đó chỉ là một bí danh, thực chất nó vẫn là `Result<T, E>`, nghĩa là ta có thể dùng bất kỳ method nào hoạt động trên `Result<T, E>` cùng với nó, cũng như các cú pháp đặc biệt như toán tử `?`.

<a id="the-never-type-that-never-returns"></a>

### Kiểu Never không bao giờ trả về

Rust có một kiểu đặc biệt mang tên `!`, trong ngôn ngữ của lý thuyết kiểu (*type theory*) còn gọi là _kiểu rỗng_ (*empty type*) vì nó không có giá trị nào cả. Chúng ta thích gọi nó là _never type_ (*kiểu never*) vì nó đứng ở vị trí kiểu trả về khi một hàm sẽ không bao giờ trả về kết quả. Đây là một ví dụ:

```rust,noplayground
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-07-never-type/src/lib.rs:here}}
```

Đoạn code này được đọc là “hàm `bar` trả về never.” Những hàm không bao giờ trả về gọi là _hàm phân kỳ_ (*diverging functions*). Ta không thể tạo ra giá trị nào thuộc kiểu `!`, nên `bar` không bao giờ có thể trả về.

Nhưng một kiểu mà bạn chẳng bao giờ tạo được giá trị cho nó thì có tác dụng gì? Hãy nhớ lại đoạn code từ Listing 2-5 trong trò chơi đoán số; chúng ta đã trích lại một phần của nó ở Listing 20-27.

<Listing number="20-27" caption="Một biểu thức `match` có một nhánh kết thúc bằng `continue`">

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-05/src/main.rs:ch19}}
```

</Listing>

Lúc đó, ta đã bỏ qua một vài chi tiết trong đoạn code này. Ở mục [“Cấu trúc luồng điều khiển `match`”][the-match-control-flow-construct]<!-- ignore --> trong Chương 6, ta đã bàn rằng tất cả các nhánh của `match` đều phải trả về cùng một kiểu. Vì vậy, chẳng hạn đoạn code dưới đây sẽ không hoạt động:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-08-match-arms-different-types/src/main.rs:here}}
```

Kiểu của `guess` trong đoạn code này sẽ vừa phải là số nguyên _lẫn_ chuỗi, trong khi Rust bắt buộc `guess` chỉ được có một kiểu duy nhất. Vậy thì `continue` trả về cái gì? Tại sao ở Listing 20-27 ta lại được phép trả về `u32` từ một nhánh trong khi nhánh kia kết thúc bằng `continue`?

Như bạn có thể đoán ra, `continue` mang giá trị kiểu `!`. Nghĩa là khi Rust tính toán kiểu cho `guess`, nó nhìn vào cả hai nhánh `match`: nhánh đầu cho giá trị kiểu `u32`, còn nhánh sau mang giá trị kiểu `!`. Vì `!` không bao giờ có giá trị nào, Rust quyết định kiểu của `guess` là `u32`.

Cách diễn đạt chặt chẽ hơn cho hành vi này là: các biểu thức kiểu `!` có thể được ép kiểu ngầm (*coerce*) thành bất kỳ kiểu nào khác. Ta được phép kết thúc nhánh `match` này bằng `continue` vì `continue` không trả về giá trị; thay vào đó, nó chuyển luồng điều khiển ngược lên đầu vòng lặp, nên trong trường hợp `Err`, ta không bao giờ gán giá trị cho `guess`.

Never type cũng rất hữu dụng với macro `panic!`. Hãy nhớ lại hàm `unwrap` mà ta gọi trên các giá trị `Option<T>` để lấy ra giá trị hoặc panic với định nghĩa sau:

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-09-unwrap-definition/src/lib.rs:here}}
```

Trong đoạn code này, cơ chế tương tự như `match` ở Listing 20-27 xảy ra: Rust thấy `val` có kiểu `T` còn `panic!` có kiểu `!`, nên kết quả của cả biểu thức `match` là `T`. Đoạn code hoạt động được vì `panic!` không tạo ra giá trị; nó kết thúc chương trình. Trong trường hợp `None`, ta sẽ không trả về giá trị từ `unwrap`, nên đoạn code hoàn toàn hợp lệ.

Một biểu thức cuối cùng cũng có kiểu `!` là vòng lặp `loop`:

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-10-loop-returns-never/src/main.rs:here}}
```

Ở đây, vòng lặp không bao giờ kết thúc, nên `!` là kiểu của biểu thức. Tuy nhiên, điều này sẽ không còn đúng nếu ta thêm một lệnh `break`, vì khi đó vòng lặp sẽ dừng lại khi chạm tới `break`.

<a id="dynamically-sized-types-and-the-sized-trait"></a>

### Các kiểu có kích thước động và Trait `Sized`

Rust cần biết một số chi tiết về các kiểu dữ liệu của mình, chẳng hạn như cần cấp phát bao nhiêu không gian bộ nhớ cho một giá trị thuộc một kiểu cụ thể. Điều này tạo ra một góc khá dễ gây bối rối lúc mới tiếp xúc trong hệ thống kiểu của Rust: khái niệm _các kiểu có kích thước động_ (*dynamically sized types*). Đôi khi được gọi là _DST_ hoặc _unsized types_, những kiểu này cho phép ta viết code sử dụng các giá trị mà kích thước của chúng chỉ có thể biết được tại runtime.

Hãy đi sâu vào chi tiết của một kiểu có kích thước động mang tên `str`, kiểu mà chúng ta đã dùng xuyên suốt cuốn sách. Đúng vậy—không phải `&str`, mà chính bản thân `str` mới là một DST. Trong nhiều trường hợp, chẳng hạn khi lưu văn bản do người dùng nhập vào, ta không thể biết chuỗi dài bao nhiêu cho tới tận runtime. Điều đó có nghĩa là ta không thể tạo một biến kiểu `str`, cũng không thể nhận một tham số kiểu `str`. Hãy xem đoạn code sau, đoạn này không biên dịch được:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-11-cant-create-str/src/main.rs:here}}
```

Rust cần biết phải cấp phát bao nhiêu bộ nhớ cho bất kỳ giá trị nào thuộc một kiểu cụ thể, và mọi giá trị của cùng một kiểu phải chiếm lượng bộ nhớ bằng nhau. Nếu Rust cho phép viết đoạn code trên, hai giá trị `str` này sẽ phải chiếm cùng một kích thước bộ nhớ. Thế nhưng chúng lại có độ dài khác nhau: `s1` cần 12 byte lưu trữ còn `s2` cần 15 byte. Đây chính là lý do không thể tạo một biến lưu trực tiếp một kiểu có kích thước động.

Vậy ta làm thế nào? Trong trường hợp này, bạn đã biết câu trả lời rồi: ta đặt kiểu của `s1` và `s2` là string slice (`&str`) thay vì `str`. Nhớ lại từ mục [“String Slice”][string-slices]<!-- ignore --> ở Chương 4 rằng cấu trúc dữ liệu slice chỉ lưu vị trí bắt đầu và độ dài của slice. Vì vậy, dù `&T` là một giá trị đơn lẻ chỉ lưu địa chỉ bộ nhớ nơi `T` nằm, một string slice lại gồm _hai_ giá trị: địa chỉ của `str` và độ dài của nó. Nhờ thế, ta có thể biết kích thước của một giá trị string slice ngay tại thời điểm biên dịch: nó bằng hai lần kích thước của một `usize`. Tức là ta luôn biết kích thước của một string slice, bất kể chuỗi mà nó trỏ tới dài bao nhiêu. Tổng quát hơn, đây chính là cách các kiểu có kích thước động được dùng trong Rust: chúng có thêm một phần metadata để lưu kích thước của thông tin động đó. Nguyên tắc vàng của các kiểu có kích thước động là chúng ta luôn phải đặt giá trị của kiểu có kích thước động đằng sau một pointer nào đó.

Ta có thể kết hợp `str` với đủ loại pointer: ví dụ `Box<str>` hoặc `Rc<str>`. Thực ra bạn đã từng thấy điều này trước đây nhưng với một kiểu có kích thước động khác: trait. Mọi trait đều là một kiểu có kích thước động mà ta có thể nhắc tới thông qua tên của trait đó. Ở mục [“Sử dụng Trait Object để trừu tượng hoá hành vi dùng chung”][using-trait-objects-to-abstract-over-shared-behavior]<!--
ignore --> trong Chương 18, chúng ta đã đề cập rằng để dùng trait làm trait object, ta phải đặt chúng đằng sau một pointer, chẳng hạn `&dyn Trait` hoặc `Box<dyn Trait>` (`Rc<dyn Trait>` cũng được).

Để làm việc với DST, Rust cung cấp trait `Sized` nhằm xác định xem kích thước của một kiểu có được biết tại thời điểm biên dịch hay không. Trait này được tự động triển khai cho mọi thứ có kích thước xác định tại thời điểm biên dịch. Ngoài ra, Rust ngầm thêm một ràng buộc trên `Sized` vào mọi hàm generic. Nghĩa là một định nghĩa hàm generic như thế này:

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-12-generic-fn-definition/src/lib.rs}}
```

thực chất được xử lý như thể ta đã viết như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-13-generic-implicit-sized-bound/src/lib.rs}}
```

Theo mặc định, các hàm generic sẽ chỉ làm việc với những kiểu có kích thước xác định tại thời điểm biên dịch. Tuy nhiên, bạn có thể dùng cú pháp đặc biệt sau để nới lỏng hạn chế này:

```rust,ignore
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-14-generic-maybe-sized/src/lib.rs}}
```

Một trait bound trên `?Sized` có nghĩa là “`T` có thể là `Sized` hoặc không phải `Sized`”, và ký hiệu này ghi đè quy tắc mặc định rằng các kiểu generic phải có kích thước xác định tại thời điểm biên dịch. Cú pháp `?Trait` với ý nghĩa như vậy chỉ áp dụng được cho `Sized`, không dùng được cho bất kỳ trait nào khác.

Cũng hãy lưu ý rằng ta đã đổi kiểu của tham số `t` từ `T` sang `&T`. Vì kiểu đó có thể không phải `Sized`, ta cần dùng nó thông qua một loại pointer nào đó. Trong trường hợp này, ta đã chọn dùng reference.

Tiếp theo, chúng ta sẽ nói về hàm và closure!

[encapsulation-that-hides-implementation-details]: ch18-01-what-is-oo.html#encapsulation-that-hides-implementation-details
[string-slices]: ch04-03-slices.html#string-slices
[the-match-control-flow-construct]: ch06-02-match.html#the-match-control-flow-construct
[using-trait-objects-to-abstract-over-shared-behavior]: ch18-02-trait-objects.html#using-trait-objects-to-abstract-over-shared-behavior
[newtype]: ch20-02-advanced-traits.html#implementing-external-traits-with-the-newtype-pattern
