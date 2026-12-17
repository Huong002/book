<!-- Old headings. Do not remove or links may break. -->

<a id="the-match-control-flow-operator"></a>

<a id="the-match-control-flow-construct"></a>

## Cấu trúc luồng điều khiển `match`

Rust có một cấu trúc luồng điều khiển cực kỳ mạnh mẽ gọi là `match`, cho phép bạn so sánh một giá trị với một loạt các pattern rồi thực thi code dựa trên pattern nào khớp. Pattern có thể được tạo từ các giá trị literal, tên biến, ký tự đại diện (*wildcard*), và nhiều thứ khác nữa; [Chương 19][ch19-00-patterns]<!-- ignore --> trình bày chi tiết tất cả các loại pattern khác nhau và công dụng của chúng. Sức mạnh của `match` đến từ khả năng diễn đạt phong phú của các pattern và việc compiler xác nhận rằng mọi trường hợp có thể xảy ra đều đã được xử lý.

Hãy hình dung biểu thức `match` giống như một chiếc máy phân loại tiền xu: các đồng xu trượt xuống một đường rãnh có nhiều lỗ với kích thước khác nhau dọc theo đường đi, và mỗi đồng xu sẽ rơi qua chiếc lỗ đầu tiên mà nó lọt vừa. Tương tự như vậy, giá trị sẽ đi qua từng pattern trong `match`, và ở pattern đầu tiên mà giá trị “lọt vừa”, nó sẽ rơi vào khối code tương ứng để được thực thi.

Nhắc đến tiền xu, hãy dùng chúng làm ví dụ với `match` nhé! Chúng ta có thể viết một hàm nhận vào một đồng xu Mỹ chưa rõ loại và, tương tự như chiếc máy đếm xu, xác định xem đó là đồng xu nào rồi trả về giá trị của nó tính theo xu (cent), như trong Listing 6-3.

<Listing number="6-3" caption="Một enum và một biểu thức `match` sử dụng các variant của enum làm pattern">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-03/src/main.rs:here}}
```

</Listing>

Hãy phân tích `match` trong hàm `value_in_cents`. Đầu tiên, ta viết từ khoá `match` theo sau là một biểu thức, trong trường hợp này là giá trị `coin`. Cách viết này trông rất giống biểu thức điều kiện dùng với `if`, nhưng có một khác biệt lớn: với `if`, điều kiện cần đánh giá ra một giá trị Boolean, còn ở đây biểu thức có thể mang bất kỳ kiểu nào. Kiểu của `coin` trong ví dụ này là enum `Coin` mà chúng ta đã định nghĩa ở dòng đầu tiên.

Tiếp theo là các nhánh `match` (*match arm*). Mỗi nhánh gồm hai phần: một pattern và một đoạn code. Nhánh đầu tiên ở đây có pattern là giá trị `Coin::Penny`, tiếp đến là toán tử `=>` ngăn cách giữa pattern và đoạn code sẽ chạy. Đoạn code trong trường hợp này chỉ là giá trị `1`. Các nhánh được phân cách với nhau bằng dấu phẩy.

Khi biểu thức `match` thực thi, nó sẽ so sánh giá trị kết quả với pattern của từng nhánh theo đúng thứ tự. Nếu một pattern khớp với giá trị, đoạn code gắn với pattern đó sẽ được thực thi. Nếu pattern đó không khớp với giá trị, luồng thực thi sẽ tiếp tục sang nhánh kế tiếp, hệt như trong chiếc máy phân loại tiền xu. Chúng ta có thể có bao nhiêu nhánh tuỳ thích: trong Listing 6-3, `match` của chúng ta có bốn nhánh.

Đoạn code gắn với mỗi nhánh là một biểu thức (*expression*), và giá trị kết quả của biểu thức trong nhánh khớp sẽ là giá trị được trả về cho toàn bộ biểu thức `match`.

Chúng ta thường không dùng dấu ngoặc nhọn nếu code của nhánh `match` ngắn, như trong Listing 6-3 khi mỗi nhánh chỉ trả về một giá trị. Nếu muốn chạy nhiều dòng code trong một nhánh `match`, bạn bắt buộc phải dùng dấu ngoặc nhọn, và dấu phẩy theo sau nhánh đó khi ấy là tuỳ chọn. Ví dụ, đoạn code sau sẽ in ra “Lucky penny!” mỗi khi hàm được gọi với `Coin::Penny`, nhưng vẫn trả về giá trị cuối cùng của khối là `1`:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-08-match-arm-multiple-lines/src/main.rs:here}}
```

<a id="patterns-that-bind-to-values"></a>

### Pattern gắn kết với giá trị

Một tính năng hữu ích khác của các nhánh `match` là chúng có thể gắn kết (*bind*) vào những phần của giá trị khớp với pattern. Đây là cách chúng ta trích xuất giá trị ra khỏi các variant của enum.

Làm ví dụ, hãy sửa một trong các variant của enum để lưu thêm dữ liệu bên trong. Từ năm 1999 đến 2008, Hoa Kỳ đúc các đồng quarter (25 xu) với thiết kế khác nhau cho từng bang trong số 50 bang ở một mặt. Không có đồng xu nào khác có thiết kế theo bang, nên chỉ đồng quarter mới có giá trị bổ sung này. Chúng ta có thể thêm thông tin đó vào `enum` của mình bằng cách sửa variant `Quarter` để lưu kèm một giá trị `UsState` bên trong, như đã làm trong Listing 6-4.

<Listing number="6-4" caption="Enum `Coin` trong đó variant `Quarter` còn giữ thêm một giá trị `UsState`">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-04/src/main.rs:here}}
```

</Listing>

Hãy tưởng tượng có một người bạn đang cố sưu tập đủ cả 50 đồng quarter của các bang. Trong lúc phân loại tiền lẻ theo từng loại xu, chúng ta cũng sẽ đọc to tên bang gắn với mỗi đồng quarter để nếu đó là đồng mà người bạn chưa có, họ có thể thêm vào bộ sưu tập của mình.

Trong biểu thức `match` cho đoạn code này, chúng ta thêm một biến tên là `state` vào pattern dùng để khớp các giá trị của variant `Coin::Quarter`. Khi một giá trị `Coin::Quarter` khớp, biến `state` sẽ gắn kết với giá trị bang của đồng quarter đó. Sau đó, ta có thể dùng `state` trong đoạn code của nhánh ấy, như sau:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-09-variable-in-pattern/src/main.rs:here}}
```

Nếu chúng ta gọi `value_in_cents(Coin::Quarter(UsState::Alaska))`, biến `coin` sẽ có giá trị `Coin::Quarter(UsState::Alaska)`. Khi so sánh giá trị đó với từng nhánh `match`, không nhánh nào khớp cho tới khi gặp `Coin::Quarter(state)`. Tại điểm đó, biến gắn kết `state` sẽ mang giá trị `UsState::Alaska`. Khi ấy ta có thể dùng biến gắn kết đó trong biểu thức `println!`, qua đó lấy được giá trị `state` bên trong variant `Quarter` của enum `Coin`.

<!-- Old headings. Do not remove or links may break. -->

<a id="matching-with-optiont"></a>

<a id="the-optiont-match-pattern"></a>

### Pattern `match` với `Option<T>`

Ở mục trước, chúng ta muốn lấy giá trị `T` bên trong trường hợp `Some` khi dùng `Option<T>`; ta cũng có thể xử lý `Option<T>` bằng `match`, giống như đã làm với enum `Coin`! Thay vì so sánh các đồng xu, ta sẽ so sánh các variant của `Option<T>`, nhưng cách biểu thức `match` hoạt động vẫn hoàn toàn tương tự.

Giả sử chúng ta muốn viết một hàm nhận vào một `Option<i32>` và, nếu bên trong có giá trị, sẽ cộng thêm 1 vào giá trị đó. Nếu bên trong không có giá trị, hàm sẽ trả về giá trị `None` và không cố thực hiện phép toán nào.

Hàm này rất dễ viết nhờ có `match`, và sẽ trông giống như Listing 6-5.

<Listing number="6-5" caption="Một hàm sử dụng biểu thức `match` trên giá trị `Option<i32>`">

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-05/src/main.rs:here}}
```

</Listing>

Hãy xem xét chi tiết hơn lần thực thi đầu tiên của `plus_one`. Khi gọi `plus_one(five)`, biến `x` trong thân hàm `plus_one` sẽ có giá trị `Some(5)`. Sau đó ta so sánh giá trị này với từng nhánh `match`:

```rust,ignore
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-05/src/main.rs:first_arm}}
```

Giá trị `Some(5)` không khớp với pattern `None`, nên chúng ta đi tiếp sang nhánh kế tiếp:

```rust,ignore
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-05/src/main.rs:second_arm}}
```

`Some(5)` có khớp với `Some(i)` không? Có! Chúng ta có cùng variant. Biến `i` gắn kết với giá trị chứa bên trong `Some`, nên `i` nhận giá trị `5`. Đoạn code trong nhánh `match` sau đó được thực thi, nên ta cộng 1 vào giá trị của `i` và tạo ra một giá trị `Some` mới chứa tổng `6` bên trong.

Bây giờ hãy xét lời gọi thứ hai của `plus_one` trong Listing 6-5, nơi `x` là `None`. Chúng ta đi vào `match` và so sánh với nhánh đầu tiên:

```rust,ignore
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/listing-06-05/src/main.rs:first_arm}}
```

Khớp rồi! Không có giá trị nào để cộng thêm, nên chương trình dừng lại và trả về giá trị `None` ở phía bên phải của `=>`. Vì nhánh đầu tiên đã khớp, không có nhánh nào khác được so sánh nữa.

Kết hợp `match` và enum rất hữu ích trong nhiều tình huống. Bạn sẽ gặp kiểu viết này rất nhiều trong code Rust: dùng `match` trên một enum, gắn kết một biến vào dữ liệu bên trong, rồi thực thi code dựa trên dữ liệu đó. Ban đầu có thể hơi lạ, nhưng một khi đã quen, bạn sẽ ước ngôn ngữ nào cũng có tính năng này. Đây luôn là một trong những tính năng được người dùng Rust yêu thích nhất.

<a id="matches-are-exhaustive"></a>

### `match` mang tính vét cạn

Có một khía cạnh khác của `match` mà chúng ta cần bàn tới: các pattern của các nhánh phải bao phủ toàn bộ mọi khả năng có thể xảy ra. Hãy xét phiên bản sau của hàm `plus_one`, vốn có một bug và sẽ không biên dịch được:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-10-non-exhaustive-match/src/main.rs:here}}
```

Chúng ta đã không xử lý trường hợp `None`, nên đoạn code này sẽ gây ra một bug. May mắn là đây là loại bug mà Rust biết cách phát hiện. Nếu thử biên dịch đoạn code này, ta sẽ nhận được lỗi sau:

```console
{{#include ../listings/ch06-enums-and-pattern-matching/no-listing-10-non-exhaustive-match/output.txt}}
```

Rust biết rằng chúng ta chưa bao phủ hết mọi trường hợp có thể xảy ra và thậm chí còn biết chính xác ta đã quên mất pattern nào! Các biểu thức `match` trong Rust mang tính _vét cạn_ (*exhaustive*): chúng ta phải liệt kê cạn kiệt mọi khả năng cuối cùng thì code mới hợp lệ. Đặc biệt trong trường hợp của `Option<T>`, khi Rust ngăn không cho chúng ta quên xử lý tường minh trường hợp `None`, nó bảo vệ ta khỏi việc ngộ nhận rằng mình đang có một giá trị trong khi thực tế có thể là null—nhờ đó khiến sai lầm tỷ đô vừa nhắc tới trước đó trở nên bất khả thi.

<a id="catch-all-patterns-and-the-_-placeholder"></a>

### Pattern gom tất cả và placeholder `_`

Khi dùng enum, chúng ta cũng có thể thực hiện những hành động đặc biệt cho một vài giá trị cụ thể, còn với tất cả các giá trị khác thì thực hiện một hành động mặc định. Hãy tưởng tượng chúng ta đang xây dựng một trò chơi mà nếu tung xúc xắc ra số 3, nhân vật của bạn không di chuyển mà thay vào đó nhận được một chiếc mũ xịn mới. Nếu tung ra số 7, nhân vật sẽ mất một chiếc mũ xịn. Với tất cả các giá trị khác, nhân vật sẽ di chuyển đúng số ô tương ứng trên bàn cờ. Dưới đây là một biểu thức `match` cài đặt logic đó, với kết quả tung xúc xắc được gán cứng thay vì sinh ngẫu nhiên, và toàn bộ logic khác được biểu diễn bằng các hàm rỗng vì việc cài đặt chi tiết chúng nằm ngoài phạm vi ví dụ này:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-15-binding-catchall/src/main.rs:here}}
```

Với hai nhánh đầu tiên, các pattern là các giá trị literal `3` và `7`. Với nhánh cuối cùng bao phủ mọi giá trị khác có thể xảy ra, pattern là biến mà chúng ta chọn đặt tên là `other`. Đoạn code chạy cho nhánh `other` sử dụng biến này bằng cách truyền nó vào hàm `move_player`.

Đoạn code này biên dịch thành công, dù chúng ta chưa kể ra hết toàn bộ các giá trị mà một `u8` có thể mang, bởi pattern cuối cùng sẽ khớp với mọi giá trị chưa được chỉ định riêng. Pattern gom tất cả (*catch-all*) này đáp ứng yêu cầu rằng `match` phải mang tính vét cạn. Lưu ý rằng chúng ta phải đặt nhánh gom tất cả ở cuối cùng vì các pattern được đánh giá theo thứ tự. Nếu đặt nhánh gom tất cả lên trước, các nhánh phía sau sẽ không bao giờ chạy, nên Rust sẽ cảnh báo nếu ta thêm các nhánh sau một nhánh gom tất cả!

Rust cũng có một pattern khác khi chúng ta muốn gom tất cả nhưng không muốn _sử dụng_ giá trị trong pattern đó: `_` là một pattern đặc biệt khớp với mọi giá trị và không gắn kết vào giá trị đó. Điều này báo cho Rust biết rằng chúng ta sẽ không dùng giá trị ấy, nhờ vậy Rust sẽ không cảnh báo về biến không được sử dụng.

Hãy thay đổi luật chơi: giờ đây, nếu tung ra bất kỳ số nào khác 3 hoặc 7, bạn phải tung lại. Chúng ta không còn cần dùng giá trị gom được nữa, nên có thể sửa code sang dùng `_` thay cho biến tên `other`:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-16-underscore-catchall/src/main.rs:here}}
```

Ví dụ này cũng đáp ứng yêu cầu vét cạn vì chúng ta đang chủ động bỏ qua mọi giá trị khác ở nhánh cuối cùng; ta không hề bỏ sót trường hợp nào.

Cuối cùng, chúng ta sẽ đổi luật chơi thêm một lần nữa để không có gì khác xảy ra trong lượt của bạn nếu bạn tung ra bất kỳ số nào khác 3 hoặc 7. Ta có thể biểu diễn điều đó bằng cách dùng giá trị unit (kiểu tuple rỗng mà chúng ta đã đề cập trong mục [“Kiểu Tuple”][tuples]<!-- ignore -->) làm đoạn code đi kèm nhánh `_`:

```rust
{{#rustdoc_include ../listings/ch06-enums-and-pattern-matching/no-listing-17-underscore-unit/src/main.rs:here}}
```

Ở đây, chúng ta đang nói tường minh với Rust rằng ta sẽ không sử dụng bất kỳ giá trị nào không khớp với các pattern ở các nhánh trước, và ta cũng không muốn chạy đoạn code nào trong trường hợp đó.

Còn nhiều điều khác về pattern và pattern matching mà chúng ta sẽ tìm hiểu ở [Chương 19][ch19-00-patterns]<!-- ignore -->. Còn bây giờ, chúng ta sẽ chuyển sang cú pháp `if let`, vốn rất hữu ích trong những tình huống biểu thức `match` tỏ ra hơi dài dòng.

[tuples]: ch03-02-data-types.html#the-tuple-type
[ch19-00-patterns]: ch19-00-patterns.html
