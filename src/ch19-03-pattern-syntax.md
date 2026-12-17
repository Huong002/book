<a id="pattern-syntax"></a>

## Cú pháp Pattern

Trong mục này, chúng ta tổng hợp toàn bộ cú pháp hợp lệ trong pattern và bàn về lý do cũng như thời điểm bạn nên dùng từng loại.

<a id="matching-literals"></a>

### So khớp giá trị Literal

Như bạn đã thấy ở Chương 6, bạn có thể so khớp pattern trực tiếp với các giá trị literal. Đoạn code sau đưa ra vài ví dụ:

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/no-listing-01-literals/src/main.rs:here}}
```

Đoạn code này in ra `one` vì giá trị trong `x` là `1`. Cú pháp này hữu ích khi bạn muốn chương trình thực hiện một hành động nếu nhận được một giá trị cụ thể nào đó.

<a id="matching-named-variables"></a>

### So khớp biến có tên

Các biến có tên là những pattern irrefutable khớp với mọi giá trị, và chúng ta đã dùng chúng rất nhiều lần trong cuốn sách này. Tuy nhiên, có một điểm rắc rối khi bạn dùng biến có tên trong các biểu thức `match`, `if let`, hoặc `while let`. Vì mỗi loại biểu thức này mở ra một scope mới, các biến được khai báo như một phần của pattern bên trong biểu thức đó sẽ che khuất (*shadow*) các biến cùng tên bên ngoài cấu trúc đó, giống như mọi biến thông thường khác. Trong Listing 19-11, chúng ta khai báo biến `x` với giá trị `Some(5)` và biến `y` với giá trị `10`. Sau đó, ta tạo một biểu thức `match` trên giá trị `x`. Hãy nhìn các pattern trong các nhánh `match` và câu lệnh `println!` ở cuối, rồi thử đoán xem chương trình sẽ in ra gì trước khi chạy code hoặc đọc tiếp.

<Listing number="19-11" file-name="src/main.rs" caption="Một biểu thức `match` có nhánh tạo biến mới che khuất biến `y` sẵn có">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-11/src/main.rs:here}}
```

</Listing>

Hãy đi từng bước xem chuyện gì xảy ra khi biểu thức `match` chạy. Pattern ở nhánh `match` đầu tiên không khớp với giá trị hiện tại của `x`, nên chương trình đi tiếp.

Pattern ở nhánh `match` thứ hai tạo ra một biến mới tên là `y` sẽ khớp với bất kỳ giá trị nào nằm bên trong một giá trị `Some`. Vì chúng ta đang ở trong một scope mới bên trong biểu thức `match`, đây là một biến `y` mới, chứ không phải biến `y` ta đã khai báo ở đầu với giá trị `10`. Biến gắn kết `y` mới này sẽ khớp với mọi giá trị bên trong `Some`, và đó chính là những gì `x` đang chứa. Do đó, biến `y` mới này gắn kết với giá trị bên trong `Some` của `x`. Giá trị đó là `5`, nên biểu thức của nhánh đó thực thi và in ra `Matched, y = 5`.

Nếu `x` mang giá trị `None` thay vì `Some(5)`, các pattern ở hai nhánh đầu sẽ không khớp, nên giá trị sẽ khớp vào dấu gạch dưới `_`. Chúng ta không tạo biến `x` trong pattern của nhánh dấu gạch dưới, nên `x` trong biểu thức vẫn là `x` ở bên ngoài chưa hề bị shadowing. Trong trường hợp giả định này, `match` sẽ in ra `Default case, x = None`.

Khi biểu thức `match` kết thúc, scope của nó cũng kết thúc, và scope của biến `y` bên trong cũng vậy. Lệnh `println!` cuối cùng sẽ in ra `at the end: x = Some(5), y = 10`.

Để tạo ra một biểu thức `match` so sánh giá trị của `x` và `y` ở bên ngoài, thay vì tạo một biến mới che khuất biến `y` sẵn có, chúng ta sẽ cần dùng điều kiện match guard. Chúng ta sẽ nói về match guard ở mục [“Thêm điều kiện với Match Guard”](#adding-conditionals-with-match-guards)<!-- ignore --> ngay sau đây.

<!-- Old headings. Do not remove or links may break. -->
<a id="multiple-patterns"></a>

<a id="matching-multiple-patterns"></a>

### So khớp nhiều Pattern

Trong biểu thức `match`, bạn có thể so khớp nhiều pattern bằng cú pháp `|`, đây là toán tử _hoặc_ (*or*) của pattern. Ví dụ, trong đoạn code dưới đây, ta so khớp giá trị của `x` với các nhánh `match`, trong đó nhánh đầu tiên có lựa chọn _hoặc_, nghĩa là nếu giá trị của `x` khớp với bất kỳ giá trị nào trong nhánh đó thì code của nhánh đó sẽ chạy:


```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/no-listing-02-multiple-patterns/src/main.rs:here}}
```

Đoạn code này in ra `one or two`.

<a id="matching-ranges-of-values-with-"></a>

### So khớp khoảng giá trị với `..=`

Cú pháp `..=` cho phép chúng ta so khớp với một khoảng giá trị bao gồm cả hai đầu mút (*inclusive range*). Trong đoạn code sau, khi một pattern khớp với bất kỳ giá trị nào nằm trong khoảng đã cho, nhánh đó sẽ thực thi:

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/no-listing-03-ranges/src/main.rs:here}}
```

Nếu `x` là `1`, `2`, `3`, `4`, hoặc `5`, nhánh đầu tiên sẽ khớp. Cú pháp này tiện hơn nhiều cho việc so khớp nhiều giá trị so với việc dùng toán tử `|` để diễn đạt cùng một ý; nếu dùng `|`, ta phải viết rõ `1 | 2 | 3 | 4 | 5`. Chỉ định một khoảng ngắn gọn hơn hẳn, nhất là khi ta muốn khớp chẳng hạn mọi số từ 1 đến 1.000!

Compiler sẽ kiểm tra để đảm bảo khoảng giá trị không bị rỗng tại thời điểm biên dịch, và vì những kiểu duy nhất mà Rust có thể xác định được liệu một khoảng có rỗng hay không là `char` và các kiểu số, nên khoảng giá trị chỉ được phép dùng với giá trị số hoặc `char`.

Dưới đây là một ví dụ sử dụng khoảng giá trị `char`:

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/no-listing-04-ranges-of-char/src/main.rs:here}}
```

Rust nhận biết được `'c'` nằm trong khoảng của pattern đầu tiên và in ra `early ASCII letter`.

<a id="destructuring-to-break-apart-values"></a>

### Phân rã để tách nhỏ giá trị

Chúng ta cũng có thể dùng pattern để phân rã struct, enum, và tuple nhằm sử dụng riêng từng phần của các giá trị này. Hãy cùng xem qua từng kiểu giá trị.

<!-- Old headings. Do not remove or links may break. -->

<a id="destructuring-structs"></a>

<a id="structs"></a>

#### Struct

Listing 19-12 minh hoạ một struct `Point` có hai trường `x` và `y` mà ta có thể tách nhỏ bằng một pattern trong câu lệnh `let`.

<Listing number="19-12" file-name="src/main.rs" caption="Phân rã các trường của struct thành những biến riêng biệt">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-12/src/main.rs}}
```

</Listing>

Đoạn code này tạo ra các biến `a` và `b` khớp với giá trị của các trường `x` và `y` trong struct `p`. Ví dụ này cho thấy tên các biến trong pattern không bắt buộc phải trùng với tên trường của struct. Tuy nhiên, thông thường người ta đặt tên biến trùng với tên trường để dễ nhớ biến nào xuất phát từ trường nào. Chính vì thói quen phổ biến đó, và vì viết `let Point { x: x, y: y } = p;` bị lặp lại khá nhiều, Rust có cú pháp viết tắt cho pattern khớp với trường struct: bạn chỉ cần liệt kê tên trường của struct, và các biến được tạo ra từ pattern sẽ mang đúng tên đó. Listing 19-13 hoạt động giống hệt đoạn code trong Listing 19-12, nhưng các biến được tạo trong pattern `let` là `x` và `y` thay vì `a` và `b`.

<Listing number="19-13" file-name="src/main.rs" caption="Phân rã các trường của struct bằng cú pháp viết tắt trường struct">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-13/src/main.rs}}
```

</Listing>

Đoạn code này tạo ra các biến `x` và `y` khớp với các trường `x` và `y` của biến `p`. Kết quả là các biến `x` và `y` chứa các giá trị từ struct `p`.

Chúng ta cũng có thể phân rã kết hợp với các giá trị literal ngay trong pattern của struct thay vì tạo biến cho tất cả các trường. Cách làm này cho phép ta kiểm tra một số trường có mang giá trị cụ thể hay không trong khi vẫn tạo biến để phân rã các trường còn lại.

Trong Listing 19-14, chúng ta có một biểu thức `match` chia các giá trị `Point` thành ba trường hợp: các điểm nằm ngay trên trục `x` (đúng khi `y = 0`), nằm trên trục `y` (`x = 0`), hoặc không nằm trên trục nào.

<Listing number="19-14" file-name="src/main.rs" caption="Phân rã và so khớp giá trị literal trong cùng một pattern">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-14/src/main.rs:here}}
```

</Listing>

Nhánh đầu tiên sẽ khớp với mọi điểm nằm trên trục `x` bằng cách chỉ định rằng trường `y` khớp nếu giá trị của nó khớp với literal `0`. Pattern này vẫn tạo ra biến `x` để chúng ta dùng trong code của nhánh này.

Tương tự, nhánh thứ hai khớp với mọi điểm trên trục `y` bằng cách chỉ định trường `x` khớp nếu giá trị của nó là `0` và tạo ra biến `y` cho giá trị của trường `y`. Nhánh thứ ba không chỉ định literal nào cả, nên nó khớp với mọi `Point` còn lại và tạo ra biến cho cả hai trường `x` và `y`.

Trong ví dụ này, giá trị `p` khớp với nhánh thứ hai vì `x` chứa `0`, nên đoạn code này sẽ in ra `On the y axis at 7`.

Hãy nhớ rằng biểu thức `match` sẽ dừng kiểm tra các nhánh ngay khi tìm thấy pattern khớp đầu tiên, nên dù `Point { x: 0, y: 0 }` nằm trên cả trục `x` lẫn trục `y`, đoạn code này sẽ chỉ in ra `On the x axis at 0`.

<!-- Old headings. Do not remove or links may break. -->

<a id="destructuring-enums"></a>

<a id="enums"></a>

#### Enum

Chúng ta đã từng phân rã enum trong cuốn sách này (ví dụ như Listing 6-5 ở Chương 6), nhưng ta chưa bàn trực tiếp về việc pattern dùng để phân rã một enum tương ứng trực tiếp với cách dữ liệu lưu bên trong enum đó được định nghĩa. Làm ví dụ, trong Listing 19-15, chúng ta dùng enum `Message` từ Listing 6-2 và viết một `match` với các pattern phân rã từng giá trị bên trong.

<Listing number="19-15" file-name="src/main.rs" caption="Phân rã các variant của enum chứa các kiểu giá trị khác nhau">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-15/src/main.rs}}
```

</Listing>

Đoạn code này sẽ in ra `Change color to red 0, green 160, and blue 255`. Hãy thử đổi giá trị của `msg` để xem code ở các nhánh khác chạy ra sao.

Đối với các variant của enum không có dữ liệu đi kèm, như `Message::Quit`, ta không thể phân rã giá trị sâu hơn nữa. Ta chỉ có thể so khớp với giá trị `Message::Quit` cụ thể, và không có biến nào trong pattern đó.

Đối với các variant kiểu struct của enum, chẳng hạn như `Message::Move`, ta có thể dùng pattern tương tự như pattern chỉ định để khớp struct. Sau tên variant, ta đặt cặp dấu ngoặc nhọn rồi liệt kê các trường kèm tên biến để tách các phần dữ liệu ra dùng trong code của nhánh này. Ở đây ta dùng dạng viết tắt giống như trong Listing 19-13.

Đối với các variant kiểu tuple của enum, như `Message::Write` giữ một tuple một phần tử và `Message::ChangeColor` giữ một tuple ba phần tử, pattern sẽ tương tự như pattern dùng để khớp tuple. Số lượng biến trong pattern phải khớp với số lượng phần tử trong variant mà ta đang so khớp.

<!-- Old headings. Do not remove or links may break. -->

<a id="destructuring-nested-structs-and-enums"></a>

<a id="nested-structs-and-enums"></a>

#### Struct và Enum lồng nhau

Cho đến giờ, tất cả các ví dụ của chúng ta mới chỉ so khớp struct hoặc enum sâu một cấp, nhưng pattern matching còn hoạt động được trên các phần tử lồng nhau nữa! Ví dụ, ta có thể tái cấu trúc (*refactor*) đoạn code trong Listing 19-15 để hỗ trợ cả màu RGB và HSV trong thông điệp `ChangeColor`, như minh hoạ trong Listing 19-16.

<Listing number="19-16" caption="So khớp trên các enum lồng nhau">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-16/src/main.rs}}
```

</Listing>

Pattern của nhánh đầu tiên trong biểu thức `match` khớp với một variant `Message::ChangeColor` chứa bên trong một variant `Color::Rgb`; sau đó, pattern gắn kết với ba giá trị `i32` bên trong. Pattern của nhánh thứ hai cũng khớp với một variant `Message::ChangeColor`, nhưng enum bên trong lại khớp với `Color::Hsv`. Chúng ta có thể chỉ định các điều kiện phức tạp này trong một biểu thức `match` duy nhất, ngay cả khi có tới hai enum cùng tham gia.

<!-- Old headings. Do not remove or links may break. -->

<a id="destructuring-structs-and-tuples"></a>

<a id="structs-and-tuples"></a>

#### Struct và Tuple

Chúng ta có thể pha trộn, kết hợp, và lồng các pattern phân rã theo những cách còn phức tạp hơn nữa. Ví dụ sau trình bày một phép phân rã phức tạp, trong đó ta lồng các struct và tuple vào bên trong một tuple rồi phân rã toàn bộ các giá trị nguyên thuỷ (*primitive*) ra ngoài:

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/no-listing-05-destructuring-structs-and-tuples/src/main.rs:here}}
```

Đoạn code này cho phép chúng ta tách các kiểu phức tạp thành những phần cấu thành để dùng riêng các giá trị mà ta quan tâm.

Phân rã bằng pattern là một cách tiện lợi để sử dụng tách biệt từng mảnh của giá trị, chẳng hạn như giá trị của từng trường trong một struct.

<a id="ignoring-values-in-a-pattern"></a>

### Bỏ qua giá trị trong Pattern

Bạn đã thấy rằng đôi khi bỏ qua giá trị trong một pattern rất hữu ích, chẳng hạn như ở nhánh cuối cùng của một `match` để tạo một nhánh hứng mọi trường hợp không thực sự làm gì nhưng vẫn bao phủ hết mọi giá trị có thể còn lại. Có một vài cách để bỏ qua toàn bộ giá trị hoặc từng phần của giá trị trong một pattern: dùng pattern `_` (mà bạn đã thấy), dùng pattern `_` bên trong một pattern khác, dùng một cái tên bắt đầu bằng dấu gạch dưới, hoặc dùng `..` để bỏ qua những phần còn lại của giá trị. Hãy cùng khám phá cách dùng và lý do sử dụng từng loại pattern này.

<!-- Old headings. Do not remove or links may break. -->

<a id="ignoring-an-entire-value-with-_"></a>

<a id="an-entire-value-with-_"></a>

#### Bỏ qua toàn bộ giá trị với `_`

Chúng ta đã dùng dấu gạch dưới như một pattern đại diện (*wildcard*) khớp với mọi giá trị nhưng không gắn kết với giá trị đó. Cách này đặc biệt hữu ích ở nhánh cuối cùng của một biểu thức `match`, nhưng ta cũng có thể dùng nó trong bất kỳ pattern nào, kể cả tham số hàm, như minh hoạ trong Listing 19-17.

<Listing number="19-17" file-name="src/main.rs" caption="Sử dụng `_` trong chữ ký hàm">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-17/src/main.rs}}
```

</Listing>

Đoạn code này sẽ bỏ qua hoàn toàn giá trị `3` truyền vào làm đối số đầu tiên, và sẽ in ra `This code only uses the y parameter: 4`.

Trong phần lớn trường hợp khi bạn không còn cần một tham số hàm nào đó nữa, bạn sẽ sửa chữ ký hàm để bỏ hẳn tham số không dùng đi. Việc bỏ qua một tham số hàm đặc biệt hữu ích trong những tình huống chẳng hạn khi bạn đang implement một trait và cần giữ một chữ ký kiểu nhất định, nhưng thân hàm trong phần cài đặt của bạn lại không cần đến một trong các tham số đó. Khi ấy, bạn tránh được cảnh báo của compiler về tham số hàm không sử dụng, điều mà bạn sẽ gặp nếu đặt một tên biến thay thế.

<!-- Old headings. Do not remove or links may break. -->

<a id="ignoring-parts-of-a-value-with-a-nested-_"></a>

<a id="parts-of-a-value-with-a-nested-_"></a>

#### Bỏ qua từng phần của giá trị với `_` lồng bên trong

Chúng ta cũng có thể dùng `_` bên trong một pattern khác để chỉ bỏ qua một phần của giá trị, ví dụ khi ta chỉ muốn kiểm tra một phần nào đó của giá trị mà không cần dùng đến các phần khác trong đoạn code tương ứng muốn chạy. Listing 19-18 minh hoạ đoạn code quản lý giá trị của một thiết lập (*setting*). Yêu cầu nghiệp vụ là không cho phép người dùng ghi đè lên một tuỳ chỉnh đã tồn tại của thiết lập, nhưng có thể xoá thiết lập đó và gán giá trị mới cho nó nếu hiện tại nó chưa được thiết lập.

<Listing number="19-18" caption="Sử dụng dấu gạch dưới bên trong các pattern khớp variant `Some` khi ta không cần dùng giá trị bên trong `Some`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-18/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ in ra `Can't overwrite an existing customized value` và sau đó là `setting is Some(5)`. Ở nhánh `match` đầu tiên, chúng ta không cần so khớp hay dùng các giá trị bên trong hai variant `Some`, nhưng chúng ta cần kiểm tra trường hợp khi cả `setting_value` và `new_setting_value` đều là variant `Some`. Trong trường hợp đó, ta in ra lý do không đổi `setting_value`, và giá trị của nó không bị thay đổi.

Trong mọi trường hợp khác (nếu `setting_value` hoặc `new_setting_value` là `None`) được biểu diễn bằng pattern `_` ở nhánh thứ hai, ta muốn cho phép `new_setting_value` trở thành `setting_value`.

Chúng ta cũng có thể dùng dấu gạch dưới ở nhiều vị trí trong cùng một pattern để bỏ qua những giá trị cụ thể. Listing 19-19 trình bày một ví dụ bỏ qua giá trị thứ hai và thứ tư trong một tuple gồm năm phần tử.

<Listing number="19-19" caption="Bỏ qua nhiều phần của một tuple">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-19/src/main.rs:here}}
```

</Listing>

Đoạn code này sẽ in ra `Some numbers: 2, 8, 32`, còn các giá trị `4` và `16` sẽ bị bỏ qua.

<!-- Old headings. Do not remove or links may break. -->

<a id="ignoring-an-unused-variable-by-starting-its-name-with-_"></a>

<a id="an-unused-variable-by-starting-its-name-with-_"></a>

#### Bỏ qua biến không dùng bằng cách bắt đầu tên với `_`

Nếu bạn tạo một biến nhưng không dùng nó ở đâu cả, Rust thường sẽ phát ra cảnh báo vì một biến không dùng đến có thể là một bug. Tuy nhiên, đôi khi việc tạo trước một biến chưa dùng tới lại hữu ích, chẳng hạn khi bạn đang làm bản thử nghiệm (*prototyping*) hoặc mới bắt đầu một dự án. Trong tình huống này, bạn có thể bảo Rust đừng cảnh báo về biến chưa dùng bằng cách bắt đầu tên biến với một dấu gạch dưới. Trong Listing 19-20, chúng ta tạo hai biến không dùng đến, nhưng khi biên dịch đoạn code này, ta sẽ chỉ nhận được cảnh báo về một trong hai biến đó.

<Listing number="19-20" file-name="src/main.rs" caption="Bắt đầu tên biến bằng dấu gạch dưới để tránh cảnh báo biến không dùng">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-20/src/main.rs}}
```

</Listing>

Ở đây, chúng ta nhận được cảnh báo về việc không dùng biến `y`, nhưng không nhận cảnh báo về việc không dùng `_x`.

Lưu ý rằng có một sự khác biệt tinh tế giữa việc chỉ dùng `_` và việc dùng một cái tên bắt đầu bằng dấu gạch dưới. Cú pháp `_x` vẫn gắn kết giá trị vào biến đó, trong khi `_` hoàn toàn không gắn kết gì cả. Để thấy một trường hợp mà sự khác biệt này trở nên quan trọng, Listing 19-21 sẽ cho chúng ta thấy một lỗi biên dịch.

<Listing number="19-21" caption="Một biến không dùng bắt đầu bằng dấu gạch dưới vẫn gắn kết với giá trị, có thể lấy mất ownership của giá trị đó.">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-21/src/main.rs:here}}
```

</Listing>

Chúng ta sẽ nhận được lỗi bởi vì giá trị `s` vẫn sẽ bị move vào `_s`, điều này ngăn chúng ta dùng lại `s` ở sau. Tuy nhiên, chỉ dùng một mình dấu gạch dưới `_` thì không bao giờ gắn kết vào giá trị. Listing 19-22 sẽ biên dịch thành công mà không có lỗi nào vì `s` không bị move vào `_`.

<Listing number="19-22" caption="Sử dụng dấu gạch dưới không gắn kết với giá trị.">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-22/src/main.rs:here}}
```

</Listing>

Đoạn code này chạy hoàn toàn ổn vì ta không hề gắn kết `s` vào bất cứ thứ gì; nó không bị move.

<a id="ignoring-remaining-parts-of-a-value-with-"></a>

<a id="remaining-parts-of-a-value-with-"></a>

#### Bỏ qua phần còn lại của giá trị với `..`

Với những giá trị có nhiều phần, ta có thể dùng cú pháp `..` để lấy ra các phần cụ thể và bỏ qua phần còn lại, tránh phải liệt kê từng dấu gạch dưới cho mỗi giá trị bị bỏ qua. Pattern `..` bỏ qua mọi phần của giá trị mà ta chưa khớp tường minh trong phần còn lại của pattern. Trong Listing 19-23, ta có một struct `Point` lưu toạ độ trong không gian ba chiều. Trong biểu thức `match`, ta chỉ muốn thao tác trên toạ độ `x` và bỏ qua các giá trị ở hai trường `y` và `z`.

<Listing number="19-23" caption="Bỏ qua tất cả các trường của `Point` trừ `x` bằng cách dùng `..`">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-23/src/main.rs:here}}
```

</Listing>

Ta liệt kê giá trị `x` rồi chỉ cần thêm pattern `..` vào sau. Cách này nhanh hơn nhiều so với việc phải viết `y: _` và `z: _`, đặc biệt khi làm việc với các struct có rất nhiều trường trong những tình huống mà chỉ một hoặc hai trường là liên quan.

Cú pháp `..` sẽ tự mở rộng ra bao nhiêu giá trị tuỳ cần thiết. Listing 19-24 minh hoạ cách dùng `..` với một tuple.

<Listing number="19-24" file-name="src/main.rs" caption="Chỉ khớp giá trị đầu tiên và cuối cùng trong một tuple và bỏ qua mọi giá trị khác">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-24/src/main.rs}}
```

</Listing>

Trong đoạn code này, giá trị đầu tiên và cuối cùng được khớp với `first` và `last`. Dấu `..` sẽ khớp và bỏ qua toàn bộ mọi thứ ở giữa.

Tuy nhiên, việc sử dụng `..` phải rõ ràng, không nhập nhằng. Nếu không rõ những giá trị nào dùng để khớp và những giá trị nào cần bỏ qua, Rust sẽ báo lỗi cho chúng ta. Listing 19-25 minh hoạ một ví dụ dùng `..` một cách nhập nhằng, nên nó sẽ không biên dịch được.

<Listing number="19-25" file-name="src/main.rs" caption="Thử sử dụng `..` theo cách nhập nhằng">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-25/src/main.rs}}
```

</Listing>

Khi biên dịch ví dụ này, chúng ta nhận được lỗi sau:

```console
{{#include ../listings/ch19-patterns-and-matching/listing-19-25/output.txt}}
```

Rust không thể nào xác định được cần bỏ qua bao nhiêu giá trị trong tuple trước khi khớp một giá trị vào `second`, rồi sau đó bỏ qua tiếp bao nhiêu giá trị nữa. Đoạn code này có thể mang nghĩa ta muốn bỏ qua `2`, gắn kết `second` với `4`, rồi bỏ qua `8`, `16`, và `32`; hoặc bỏ qua `2` và `4`, gắn kết `second` với `8`, rồi bỏ qua `16` và `32`; v.v. Tên biến `second` không mang ý nghĩa đặc biệt gì đối với Rust, nên ta nhận được lỗi compiler vì dùng `..` ở hai chỗ như vậy là nhập nhằng.

<!-- Old headings. Do not remove or links may break. -->

<a id="extra-conditionals-with-match-guards"></a>

<a id="adding-conditionals-with-match-guards"></a>

### Thêm điều kiện với Match Guard

Một _match guard_ là một điều kiện `if` bổ sung, được viết ngay sau pattern trong một nhánh `match`, và điều kiện này cũng phải đúng thì nhánh đó mới được chọn. Match guard rất hữu ích để diễn đạt những ý tưởng phức tạp hơn mức một mình pattern có thể làm được. Tuy nhiên, lưu ý rằng chúng chỉ khả dụng trong biểu thức `match`, chứ không dùng được trong `if let` hoặc `while let`.

Điều kiện này có thể dùng các biến được tạo ra trong pattern. Listing 19-26 cho thấy một `match` trong đó nhánh đầu tiên có pattern `Some(x)` kèm theo một match guard là `if x % 2 == 0` (sẽ là `true` nếu số đó là số chẵn).

<Listing number="19-26" caption="Thêm một match guard vào pattern">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-26/src/main.rs:here}}
```

</Listing>

Ví dụ này sẽ in ra `The number 4 is even`. Khi `num` được so sánh với pattern ở nhánh đầu tiên, nó khớp vì `Some(4)` khớp với `Some(x)`. Sau đó, match guard kiểm tra xem phần dư của `x` chia cho 2 có bằng 0 không, và vì đúng như vậy nên nhánh đầu tiên được chọn.

Nếu `num` là `Some(5)`, match guard ở nhánh đầu tiên sẽ trả về `false` vì phần dư của 5 chia 2 là 1, không bằng 0. Rust sẽ chuyển sang nhánh thứ hai, và nhánh này khớp vì nhánh thứ hai không có match guard nên khớp với mọi variant `Some`.

Không có cách nào diễn đạt điều kiện `if x % 2 == 0` ngay bên trong một pattern, nên match guard cho chúng ta khả năng thể hiện logic này. Mặt trái của khả năng biểu đạt thêm này là compiler không kiểm tra tính vét cạn khi có sự tham gia của biểu thức match guard.

Khi thảo luận Listing 19-11, chúng ta đã nhắc đến việc có thể dùng match guard để giải quyết vấn đề shadowing trong pattern. Hãy nhớ lại rằng ta đã tạo một biến mới bên trong pattern của biểu thức `match` thay vì dùng biến bên ngoài `match`. Biến mới đó khiến ta không thể kiểm tra với giá trị của biến bên ngoài. Listing 19-27 cho thấy cách chúng ta có thể dùng match guard để giải quyết vấn đề này.

<Listing number="19-27" file-name="src/main.rs" caption="Sử dụng match guard để kiểm tra bằng với một biến bên ngoài">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-27/src/main.rs}}
```

</Listing>

Đoạn code này giờ đây sẽ in ra `Default case, x = Some(5)`. Pattern trong nhánh `match` thứ hai không tạo biến `y` mới để che khuất biến `y` bên ngoài, nghĩa là ta có thể dùng `y` bên ngoài ngay trong match guard. Thay vì viết pattern là `Some(y)`—điều sẽ làm shadowing biến `y` bên ngoài—chúng ta viết `Some(n)`. Cách này tạo một biến mới `n` không che khuất biến nào cả vì không có biến `n` nào ở bên ngoài `match`.

Match guard `if n == y` không phải là một pattern nên nó không tạo thêm biến mới. Biến `y` này _chính là_ biến `y` bên ngoài chứ không phải một `y` mới che khuất nó, và ta có thể tìm giá trị bằng với `y` bên ngoài bằng cách so sánh `n` với `y`.

Bạn cũng có thể dùng toán tử _hoặc_ `|` trong một nhánh có match guard để chỉ định nhiều pattern; điều kiện match guard sẽ áp dụng cho toàn bộ các pattern đó. Listing 19-28 minh hoạ thứ tự ưu tiên khi kết hợp một pattern dùng `|` với một match guard. Điểm quan trọng của ví dụ này là match guard `if y` áp dụng cho cả `4`, `5`, _và_ `6`, dù thoạt nhìn có vẻ như `if y` chỉ áp dụng cho `6`.

<Listing number="19-28" caption="Kết hợp nhiều pattern với một match guard">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-28/src/main.rs:here}}
```

</Listing>

Điều kiện khớp phát biểu rằng nhánh này chỉ khớp nếu giá trị của `x` bằng `4`, `5`, hoặc `6` _và_ nếu `y` là `true`. Khi đoạn code này chạy, pattern ở nhánh đầu tiên khớp vì `x` bằng `4`, nhưng match guard `if y` lại là `false`, nên nhánh đầu tiên không được chọn. Chương trình đi tiếp sang nhánh thứ hai, nhánh này khớp, và chương trình in ra `no`. Lý do là điều kiện `if` áp dụng cho cả pattern `4 | 5 | 6`, chứ không chỉ cho giá trị cuối cùng `6`. Nói cách khác, thứ tự ưu tiên của match guard đối với pattern hoạt động như thế này:

```text
(4 | 5 | 6) if y => ...
```

chứ không phải thế này:

```text
4 | 5 | (6 if y) => ...
```

Sau khi chạy đoạn code, hành vi về thứ tự ưu tiên trở nên rất rõ ràng: nếu match guard chỉ áp dụng cho giá trị cuối cùng trong danh sách các giá trị chỉ định bằng toán tử `|`, nhánh đó đã khớp rồi và chương trình đã in ra `yes`.

<!-- Old headings. Do not remove or links may break. -->

<a id="-bindings"></a>

<a id="using--bindings"></a>

### Sử dụng gắn kết `@`

Toán tử _at_ `@` cho phép chúng ta tạo một biến giữ giá trị ngay tại thời điểm chúng ta đang kiểm tra giá trị đó để so khớp pattern. Trong Listing 19-29, chúng ta muốn kiểm tra xem trường `id` của `Message::Hello` có nằm trong khoảng `3..=7` hay không. Chúng ta cũng muốn gắn kết giá trị đó vào biến `id` để có thể dùng nó trong đoạn code gắn với nhánh này.

<Listing number="19-29" caption="Sử dụng `@` để gắn kết vào một giá trị trong pattern đồng thời kiểm tra nó">

```rust
{{#rustdoc_include ../listings/ch19-patterns-and-matching/listing-19-29/src/main.rs:here}}
```

</Listing>

Ví dụ này sẽ in ra `Found an id in range: 5`. Bằng cách đặt `id @` trước khoảng `3..=7`, chúng ta đang bắt lấy bất kỳ giá trị nào khớp với khoảng đó vào biến tên là `id` đồng thời kiểm tra rằng giá trị đó khớp với pattern khoảng.

Ở nhánh thứ hai, nơi ta chỉ ghi một khoảng trong pattern, đoạn code gắn với nhánh đó không có biến nào chứa giá trị thực tế của trường `id`. Giá trị của trường `id` có thể là 10, 11, hoặc 12, nhưng đoạn code đi với pattern đó không biết nó là số nào. Đoạn code của nhánh này không thể dùng giá trị từ trường `id` vì ta chưa lưu giá trị `id` vào một biến.

Ở nhánh cuối cùng, nơi ta chỉ định một biến mà không kèm khoảng, ta có sẵn giá trị để dùng trong code của nhánh thông qua biến tên là `id`. Lý do là ta đã dùng cú pháp viết tắt trường struct. Nhưng ở nhánh này, ta lại không áp dụng phép kiểm tra nào lên giá trị của trường `id` như đã làm ở hai nhánh đầu: mọi giá trị đều sẽ khớp với pattern này.

Việc dùng `@` cho phép ta vừa kiểm tra một giá trị vừa lưu nó vào biến ngay trong một pattern duy nhất.

<a id="summary"></a>

## Tổng kết

Các pattern của Rust rất hữu ích trong việc phân biệt giữa các loại dữ liệu khác nhau. Khi được dùng trong biểu thức `match`, Rust đảm bảo các pattern của bạn bao phủ mọi giá trị có thể có, nếu không chương trình sẽ không biên dịch. Pattern trong câu lệnh `let` và tham số hàm khiến các cấu trúc đó hữu dụng hơn, cho phép phân rã giá trị thành các phần nhỏ hơn và gán các phần đó vào biến. Chúng ta có thể tạo các pattern đơn giản hoặc phức tạp tuỳ theo nhu cầu.

Tiếp theo, ở chương áp chót của cuốn sách, chúng ta sẽ tìm hiểu một số khía cạnh nâng cao của nhiều tính năng khác nhau trong Rust.
