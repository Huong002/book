<a id="defining-an-enum"></a>

## Định nghĩa Enum

Trong khi struct giúp bạn nhóm các trường và dữ liệu liên quan lại với nhau, chẳng hạn như `Rectangle` với `width` và `height`, thì enum cho phép bạn biểu diễn rằng một giá trị là một trong tập hợp các giá trị có thể xảy ra. Ví dụ, chúng ta có thể muốn nói rằng `Rectangle` chỉ là một trong tập các hình khối khả dĩ vốn còn bao gồm `Circle` và `Triangle`. Để làm được điều đó, Rust cho phép chúng ta mã hoá các khả năng này dưới dạng một enum.

Hãy xem một tình huống mà ta muốn biểu diễn trong code để thấy vì sao enum lại hữu ích và phù hợp hơn struct trong trường hợp này. Giả sử chúng ta cần làm việc với địa chỉ IP. Hiện nay có hai chuẩn chính được dùng cho địa chỉ IP: phiên bản bốn và phiên bản sáu. Vì đây là hai khả năng duy nhất của một địa chỉ IP mà chương trình của chúng ta sẽ gặp phải, chúng ta có thể _liệt kê_ (*enumerate*) toàn bộ các variant có thể có—đó cũng là nguồn gốc của tên gọi enumeration.

Mỗi địa chỉ IP chỉ có thể là địa chỉ phiên bản bốn hoặc địa chỉ phiên bản sáu, chứ không thể đồng thời là cả hai. Tính chất đó của địa chỉ IP khiến cấu trúc dữ liệu enum trở nên phù hợp, bởi một giá trị enum chỉ có thể mang đúng một trong các variant của nó. Về bản chất, cả địa chỉ phiên bản bốn và phiên bản sáu đều là địa chỉ IP, vì vậy chúng cần được xử lý như cùng một kiểu dữ liệu khi code giải quyết những tình huống áp dụng chung cho mọi loại địa chỉ IP.

Chúng ta có thể biểu diễn khái niệm này trong code bằng cách định nghĩa một enum `IpAddrKind` và chỉ rõ các loại địa chỉ IP có thể có là `V4` và `V6`. Đây là các variant của enum:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-01-defining-enums/src/main.rs:def}}
```

Giờ đây `IpAddrKind` đã trở thành một kiểu dữ liệu tuỳ chỉnh mà chúng ta có thể dùng ở những chỗ khác trong code.

<a id="enum-values"></a>

### Giá trị của Enum

Chúng ta có thể tạo các instance của từng variant trong hai variant của `IpAddrKind` như sau:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-01-defining-enums/src/main.rs:instance}}
```

Lưu ý rằng các variant của enum được đặt trong namespace dưới tên định danh của enum đó, và chúng ta dùng dấu hai chấm kép (`::`) để ngăn cách hai phần. Điều này rất hữu ích vì giờ đây cả hai giá trị `IpAddrKind::V4` và `IpAddrKind::V6` đều có cùng một kiểu: `IpAddrKind`. Chẳng hạn, chúng ta có thể định nghĩa một hàm nhận vào bất kỳ `IpAddrKind` nào:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-01-defining-enums/src/main.rs:fn}}
```

Và chúng ta có thể gọi hàm này với một trong hai variant:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-01-defining-enums/src/main.rs:fn_call}}
```

Việc sử dụng enum còn mang lại nhiều lợi ích hơn nữa. Nếu nghĩ kỹ hơn về kiểu địa chỉ IP của chúng ta, hiện tại ta chưa có cách nào lưu _dữ liệu_ thực tế của địa chỉ IP; ta mới chỉ biết nó thuộc _loại_ nào. Vì vừa học về struct ở Chương 5, có thể bạn sẽ nghĩ ngay đến việc giải quyết bài toán này bằng struct như trong Listing 6-1.

<Listing number="6-1" caption="Lưu trữ dữ liệu và variant `IpAddrKind` của một địa chỉ IP bằng `struct`">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-01/src/main.rs:here}}
```

</Listing>

Ở đây, chúng ta đã định nghĩa struct `IpAddr` gồm hai trường: trường `kind` có kiểu `IpAddrKind` (enum chúng ta vừa định nghĩa trước đó) và trường `address` có kiểu `String`. Ta có hai instance của struct này. Instance thứ nhất là `home`, mang giá trị `IpAddrKind::V4` cho trường `kind` cùng dữ liệu địa chỉ đi kèm là `127.0.0.1`. Instance thứ hai là `loopback`. Nó mang variant còn lại của `IpAddrKind` là `V6` cho giá trị `kind` và có địa chỉ `::1` đi kèm. Chúng ta đã dùng một struct để gom hai giá trị `kind` và `address` lại với nhau, nhờ đó variant giờ đã gắn liền với giá trị.

Tuy nhiên, biểu diễn cùng ý tưởng này chỉ bằng một enum sẽ gọn gàng hơn nhiều: thay vì đặt enum bên trong struct, chúng ta có thể đưa dữ liệu trực tiếp vào từng variant của enum. Định nghĩa mới của enum `IpAddr` dưới đây quy định rằng cả hai variant `V4` và `V6` đều sẽ có giá trị `String` đi kèm:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-02-enum-with-data/src/main.rs:here}}
```

Chúng ta gắn dữ liệu trực tiếp vào từng variant của enum nên không cần đến struct phụ nữa. Ở đây cũng dễ thấy thêm một chi tiết về cách enum hoạt động: tên của mỗi variant mà chúng ta định nghĩa đồng thời trở thành một hàm khởi tạo ra một instance của enum đó. Tức là `IpAddr::V4()` là một lời gọi hàm nhận đối số `String` và trả về một instance thuộc kiểu `IpAddr`. Chúng ta tự động có sẵn hàm khởi tạo này ngay khi định nghĩa enum.

Còn một lợi thế khác khi dùng enum thay cho struct: mỗi variant có thể có kiểu dữ liệu và số lượng dữ liệu đi kèm khác nhau. Địa chỉ IP phiên bản bốn luôn có bốn thành phần số với giá trị từ 0 đến 255. Nếu muốn lưu địa chỉ `V4` dưới dạng bốn giá trị `u8` nhưng vẫn biểu diễn địa chỉ `V6` bằng một giá trị `String`, ta sẽ không thể làm điều đó với một struct. Enum xử lý trường hợp này một cách dễ dàng:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-03-variants-with-different-data/src/main.rs:here}}
```

Chúng ta đã xem qua một vài cách khác nhau để định nghĩa cấu trúc dữ liệu lưu địa chỉ IP phiên bản bốn và phiên bản sáu. Tuy nhiên, hoá ra nhu cầu lưu trữ địa chỉ IP và mã hoá loại địa chỉ phổ biến đến mức [thư viện chuẩn đã có sẵn một định nghĩa để chúng ta sử dụng!][IpAddr]<!-- ignore --> Hãy xem cách thư viện chuẩn định nghĩa `IpAddr`. Nó có đúng enum và các variant như chúng ta đã định nghĩa và sử dụng, nhưng lồng dữ liệu địa chỉ vào bên trong mỗi variant dưới dạng hai struct khác nhau, được định nghĩa riêng cho từng variant:

```rust
struct Ipv4Addr {
    // --snip--
}

struct Ipv6Addr {
    // --snip--
}

enum IpAddr {
    V4(Ipv4Addr),
    V6(Ipv6Addr),
}
```

Đoạn code này cho thấy bạn có thể đặt bất kỳ loại dữ liệu nào vào bên trong một variant của enum: ví dụ như chuỗi, kiểu số, hay struct. Bạn thậm chí có thể lồng cả một enum khác vào bên trong! Ngoài ra, các kiểu trong thư viện chuẩn thường cũng không phức tạp hơn nhiều so với những gì bạn tự nghĩ ra.

Lưu ý rằng dù thư viện chuẩn có sẵn định nghĩa cho `IpAddr`, chúng ta vẫn có thể tạo và dùng định nghĩa của riêng mình mà không gặp xung đột, bởi chúng ta chưa đưa định nghĩa của thư viện chuẩn vào scope của mình. Chúng ta sẽ nói kỹ hơn về việc đưa các kiểu vào scope ở Chương 7.

Hãy xem thêm một ví dụ khác về enum trong Listing 6-2: enum này chứa nhiều kiểu dữ liệu rất đa dạng được lồng trong các variant của nó.

<Listing number="6-2" caption="Enum `Message` với các variant lưu trữ số lượng và kiểu giá trị khác nhau">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-02/src/main.rs:here}}
```

</Listing>

Enum này có bốn variant với các kiểu khác nhau:

- `Quit`: Hoàn toàn không có dữ liệu đi kèm
- `Move`: Có các trường được đặt tên, giống như một struct
- `Write`: Chứa một `String` duy nhất
- `ChangeColor`: Chứa ba giá trị `i32`

Định nghĩa một enum với các variant như trong Listing 6-2 cũng tương tự như định nghĩa các kiểu struct khác nhau, ngoại trừ việc enum không dùng từ khoá `struct` và tất cả các variant đều được gom chung dưới kiểu `Message`. Các struct sau đây có thể lưu cùng dữ liệu như những gì các variant của enum ở trên đang lưu:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-04-structs-similar-to-message-enum/src/main.rs:here}}
```

Nhưng nếu dùng các struct khác nhau đó, mỗi struct lại có kiểu riêng, nên ta sẽ không thể dễ dàng định nghĩa một hàm nhận bất kỳ loại thông điệp nào trong số này như với enum `Message` đã định nghĩa ở Listing 6-2—vốn là một kiểu duy nhất.

Còn một điểm tương đồng nữa giữa enum và struct: giống như chúng ta có thể định nghĩa method trên struct bằng `impl`, chúng ta cũng có thể định nghĩa method trên enum. Dưới đây là một method tên `call` mà ta có thể định nghĩa trên enum `Message`:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-05-methods-on-enums/src/main.rs:here}}
```

Phần thân của method sẽ dùng `self` để lấy giá trị mà ta vừa gọi method trên đó. Trong ví dụ này, chúng ta đã tạo biến `m` mang giá trị `Message::Write(String::from("hello"))`, và đó chính là giá trị của `self` bên trong thân method `call` khi `m.call()` chạy.

Hãy xem một enum khác trong thư viện chuẩn rất phổ biến và hữu ích: `Option`.

<!-- Old headings. Do not remove or links may break. -->

<a id="the-option-enum-and-its-advantages-over-null-values"></a>

<a id="the-option-enum"></a>

### Enum `Option`

Mục này tìm hiểu một ví dụ điển hình là `Option`, một enum khác do thư viện chuẩn định nghĩa. Kiểu `Option` mã hoá tình huống rất phổ biến trong đó một giá trị có thể là một thứ gì đó, hoặc không có gì cả.

Chẳng hạn, nếu bạn yêu cầu phần tử đầu tiên trong một danh sách không rỗng, bạn sẽ nhận được một giá trị. Nếu bạn yêu cầu phần tử đầu tiên trong một danh sách rỗng, bạn sẽ không nhận được gì. Khi biểu diễn khái niệm này bằng hệ thống kiểu, compiler (*trình biên dịch*) có thể kiểm tra xem bạn đã xử lý hết mọi trường hợp cần xử lý hay chưa; cơ chế này có thể ngăn chặn những bug cực kỳ phổ biến trong các ngôn ngữ lập trình khác.

Khi bàn về thiết kế ngôn ngữ lập trình, người ta thường nghĩ đến những tính năng được thêm vào, nhưng những tính năng bị loại bỏ cũng quan trọng không kém. Rust không có tính năng null như nhiều ngôn ngữ khác. _Null_ là một giá trị mang nghĩa không có giá trị nào ở đó. Trong các ngôn ngữ có null, biến luôn có thể ở một trong hai trạng thái: null hoặc không null.

Trong bài thuyết trình năm 2009 mang tên “Null References: The Billion Dollar Mistake” (*Tham chiếu Null: Sai lầm tỷ đô*), Tony Hoare—người phát minh ra null—đã nói như sau:

> Tôi gọi đó là sai lầm tỷ đô của mình. Khi ấy, tôi đang thiết kế hệ thống kiểu toàn diện đầu tiên cho reference trong một ngôn ngữ hướng đối tượng. Mục tiêu của tôi là đảm bảo mọi thao tác dùng reference đều phải tuyệt đối an toàn, với việc kiểm tra được compiler thực hiện tự động. Nhưng tôi đã không cưỡng lại được cám dỗ đưa một reference null vào, đơn giản vì nó quá dễ cài đặt. Điều đó đã dẫn đến vô số lỗi, lỗ hổng bảo mật và sự cố sập hệ thống—những thứ có lẽ đã gây ra thiệt hại và đau đầu trị giá cả tỷ đô la trong suốt bốn mươi năm qua.

Vấn đề với các giá trị null là nếu bạn cố dùng một giá trị null như thể nó là một giá trị không phải null, bạn sẽ gặp một dạng lỗi nào đó. Vì tính chất có thể là null hoặc không null này hiện diện ở khắp mọi nơi, nên rất dễ mắc phải loại lỗi đó.

Tuy nhiên, khái niệm mà null muốn diễn đạt vẫn rất hữu ích: null là một giá trị hiện đang không hợp lệ hoặc vắng mặt vì một lý do nào đó.

Vấn đề thực sự không nằm ở khái niệm mà nằm ở cách cài đặt cụ thể của nó. Vì thế, Rust không có null, nhưng lại có một enum dùng để mã hoá khái niệm một giá trị hiện diện hay vắng mặt. Enum đó là `Option<T>`, và nó được [thư viện chuẩn định nghĩa][option]<!-- ignore --> như sau:

```rust
enum Option<T> {
    None,
    Some(T),
}
```

Enum `Option<T>` hữu ích đến mức nó được đưa sẵn vào prelude; bạn không cần phải đưa nó vào scope một cách tường minh. Các variant của nó cũng được đưa vào prelude: bạn có thể dùng trực tiếp `Some` và `None` mà không cần tiền tố `Option::`. Enum `Option<T>` vẫn chỉ là một enum thông thường, và `Some(T)` cùng `None` vẫn là các variant thuộc kiểu `Option<T>`.

Cú pháp `<T>` là một tính năng của Rust mà chúng ta chưa nói tới. Đó là một tham số kiểu generic, và chúng ta sẽ tìm hiểu chi tiết hơn về generic ở Chương 10. Hiện tại, tất cả những gì bạn cần biết là `<T>` có nghĩa là variant `Some` của enum `Option` có thể chứa một dữ liệu thuộc bất kỳ kiểu nào, và mỗi kiểu cụ thể được dùng thay cho `T` sẽ làm cho kiểu `Option<T>` tổng thể trở thành một kiểu khác nhau. Dưới đây là một vài ví dụ dùng các giá trị `Option` để lưu kiểu số và kiểu `char`:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-06-option-examples/src/main.rs:here}}
```

Kiểu của `some_number` là `Option<i32>`. Kiểu của `some_char` là `Option<char>`, vốn là một kiểu khác. Rust có thể suy luận các kiểu này vì chúng ta đã chỉ định một giá trị bên trong variant `Some`. Còn với `absent_number`, Rust yêu cầu chúng ta chú thích kiểu tổng thể cho `Option`: compiler không thể suy luận kiểu mà variant `Some` tương ứng sẽ chứa nếu chỉ nhìn vào giá trị `None`. Ở đây, chúng ta cho Rust biết rằng mình muốn `absent_number` có kiểu `Option<i32>`.

Khi có một giá trị `Some`, ta biết rằng một giá trị đang hiện diện, và giá trị đó được giữ bên trong `Some`. Khi có một giá trị `None`, theo một nghĩa nào đó nó mang ý nghĩa tương tự như null: ta không có giá trị hợp lệ nào. Vậy tại sao có `Option<T>` lại tốt hơn bất kỳ chút nào so với có null?

Nói ngắn gọn, vì `Option<T>` và `T` (trong đó `T` có thể là bất kỳ kiểu nào) là các kiểu khác nhau, nên compiler sẽ không cho phép chúng ta sử dụng một giá trị `Option<T>` như thể nó chắc chắn là một giá trị hợp lệ. Chẳng hạn, đoạn code sau sẽ không biên dịch được, vì nó đang cố cộng một `i8` vào một `Option<i8>`:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-07-cant-use-option-directly/src/main.rs:here}}
```

Nếu chạy đoạn code này, ta sẽ nhận được thông báo lỗi như sau:

```console
{{#include ../listings/ch06-enums-and-pattern-matching/no-listing-07-cant-use-option-directly/output.txt}}
```

Khá gắt đấy! Thực chất, thông báo lỗi này có nghĩa là Rust không hiểu cách cộng một `i8` với một `Option<i8>`, bởi chúng là hai kiểu khác nhau. Khi có một giá trị thuộc kiểu như `i8` trong Rust, compiler sẽ đảm bảo rằng ta luôn có một giá trị hợp lệ. Ta có thể tự tin tiếp tục xử lý mà không cần kiểm tra null trước khi sử dụng giá trị đó. Chỉ khi ta có một `Option<i8>` (hoặc bất kỳ kiểu giá trị nào đang làm việc), ta mới phải lo đến khả năng không có giá trị, và compiler sẽ đảm bảo ta xử lý trường hợp đó trước khi dùng giá trị.

Nói cách khác, bạn phải chuyển đổi `Option<T>` thành `T` trước khi có thể thực hiện các phép toán của `T` với nó. Nhìn chung, điều này giúp bắt được một trong những lỗi phổ biến nhất với null: giả định rằng thứ gì đó không phải null trong khi thực tế nó lại là null.

Loại bỏ rủi ro giả định sai rằng một giá trị không phải null giúp bạn tự tin hơn với code của mình. Để có được một giá trị có thể mang nghĩa null, bạn phải chủ động lựa chọn bằng cách đặt kiểu của giá trị đó là `Option<T>`. Sau đó, khi sử dụng giá trị đó, bạn bắt buộc phải xử lý tường minh trường hợp khi giá trị là null. Ở bất kỳ nơi nào một giá trị có kiểu không phải `Option<T>`, bạn _có thể_ yên tâm giả định rằng giá trị đó không phải null. Đây là một quyết định thiết kế có chủ đích của Rust nhằm hạn chế sự phổ biến của null và tăng tính an toàn cho code Rust.

Vậy làm thế nào để bạn lấy giá trị `T` ra khỏi variant `Some` khi có một giá trị kiểu `Option<T>` để có thể dùng giá trị đó? Enum `Option<T>` có rất nhiều method hữu ích trong đa dạng tình huống; bạn có thể xem thêm trong [tài liệu của nó][docs]<!-- ignore -->. Việc làm quen với các method trên `Option<T>` sẽ cực kỳ hữu ích trong hành trình của bạn với Rust.

Nhìn chung, để sử dụng một giá trị `Option<T>`, bạn sẽ muốn có code xử lý từng variant. Bạn muốn một đoạn code chỉ chạy khi có giá trị `Some(T)`, và đoạn code này được phép dùng `T` bên trong. Bạn muốn một đoạn code khác chỉ chạy nếu có giá trị `None`, và đoạn code đó không có giá trị `T` nào khả dụng. Biểu thức `match` là một cấu trúc luồng điều khiển làm chính xác điều này khi dùng với enum: nó sẽ chạy những đoạn code khác nhau tuỳ thuộc vào variant nào của enum mà nó nhận được, và đoạn code đó có thể sử dụng dữ liệu bên trong giá trị khớp được.

[IpAddr]: ../std/net/enum.IpAddr.html
[option]: ../std/option/enum.Option.html
[docs]: ../std/option/enum.Option.html
