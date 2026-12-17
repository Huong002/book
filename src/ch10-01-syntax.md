<a id="generic-data-types"></a>

## Kiểu dữ liệu Generic

Chúng ta dùng generic để tạo định nghĩa cho các mục như chữ ký hàm hoặc struct,
sau đó có thể sử dụng chúng với nhiều kiểu dữ liệu cụ thể khác nhau. Trước tiên,
hãy xem cách định nghĩa hàm, struct, enum và method bằng generic. Sau đó, chúng
ta sẽ bàn về việc generic ảnh hưởng như thế nào đến hiệu năng của code.

<a id="in-function-definitions"></a>

### Trong định nghĩa hàm

Khi định nghĩa một hàm có sử dụng generic, chúng ta đặt các generic vào chữ ký
của hàm tại nơi thông thường ta chỉ định kiểu dữ liệu của tham số và giá trị trả
về. Làm như vậy giúp code linh hoạt hơn và cung cấp nhiều khả năng hơn cho nơi
gọi hàm, đồng thời tránh trùng lặp code.

Tiếp tục với hàm `largest`, Listing 10-4 minh hoạ hai hàm cùng làm nhiệm vụ tìm
giá trị lớn nhất trong một slice. Sau đó ta sẽ gộp hai hàm này thành một hàm
duy nhất dùng generic.

<Listing number="10-4" file-name="src/main.rs" caption="Hai hàm chỉ khác nhau ở tên và các kiểu trong chữ ký của chúng">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-04/src/main.rs:here}}
```

</Listing>

Hàm `largest_i32` là hàm ta đã tách ra ở Listing 10-3 để tìm giá trị `i32` lớn
nhất trong một slice. Hàm `largest_char` tìm giá trị `char` lớn nhất trong một
slice. Thân của hai hàm có đoạn code giống hệt nhau, vì vậy hãy loại bỏ sự trùng
lặp bằng cách đưa một tham số kiểu generic vào trong một hàm duy nhất.

Để tham số hoá các kiểu trong hàm mới này, chúng ta cần đặt tên cho tham số
kiểu, giống như cách đặt tên cho tham số giá trị của hàm. Bạn có thể dùng bất kỳ
định danh nào làm tên tham số kiểu. Nhưng chúng ta sẽ dùng `T` bởi theo quy ước,
tên tham số kiểu trong Rust thường ngắn, hay chỉ gồm một chữ cái, và quy ước đặt
tên kiểu của Rust là UpperCamelCase. Viết tắt từ _type_, `T` là lựa chọn mặc
định của hầu hết lập trình viên Rust.

Khi sử dụng một tham số trong thân hàm, ta phải khai báo tên tham số đó trong
chữ ký để compiler biết tên đó mang ý nghĩa gì. Tương tự, khi sử dụng tên tham
số kiểu trong chữ ký hàm, ta phải khai báo tên tham số kiểu đó trước khi dùng.
Để định nghĩa hàm `largest` dạng generic, ta đặt các khai báo tên kiểu bên
trong cặp dấu ngoặc nhọn `<>`, nằm giữa tên hàm và danh sách tham số, như sau:

```rust,ignore
fn largest<T>(list: &[T]) -> &T {
```

Ta đọc định nghĩa này là: “Hàm `largest` là generic trên một kiểu `T` nào đó.”
Hàm này có một tham số tên là `list`, là một slice gồm các giá trị kiểu `T`.
Hàm `largest` sẽ trả về một reference tới một giá trị cùng kiểu `T`.

Listing 10-5 cho thấy định nghĩa hàm `largest` đã được gộp lại, sử dụng kiểu dữ
liệu generic trong chữ ký của nó. Đoạn listing cũng minh hoạ cách ta có thể gọi
hàm với một slice chứa giá trị `i32` hoặc giá trị `char`. Lưu ý rằng đoạn code
này chưa biên dịch được.

<Listing number="10-5" file-name="src/main.rs" caption="Hàm `largest` dùng tham số kiểu generic; đoạn code này chưa biên dịch được">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-05/src/main.rs}}
```

</Listing>

Nếu biên dịch đoạn code này ngay bây giờ, ta sẽ nhận được lỗi sau:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-05/output.txt}}
```

Phần gợi ý nhắc tới `std::cmp::PartialOrd`, vốn là một trait, và chúng ta sẽ nói
về trait ở mục tiếp theo. Hiện tại, bạn chỉ cần biết lỗi này nói rằng thân hàm
`largest` không thể hoạt động với mọi kiểu khả dĩ mà `T` có thể đại diện. Vì ta
muốn so sánh các giá trị kiểu `T` trong thân hàm, ta chỉ có thể dùng những kiểu
mà giá trị của chúng sắp xếp thứ tự được. Để hỗ trợ so sánh, thư viện chuẩn có
trait `std::cmp::PartialOrd` mà bạn có thể triển khai trên các kiểu (xem Phụ lục
C để biết thêm về trait này). Để sửa Listing 10-5, ta có thể làm theo gợi ý của
thông báo lỗi và giới hạn các kiểu hợp lệ cho `T` chỉ gồm những kiểu triển khai
`PartialOrd`. Khi đó listing sẽ biên dịch thành công, vì thư viện chuẩn đã triển
khai `PartialOrd` trên cả `i32` lẫn `char`.

<a id="in-struct-definitions"></a>

### Trong định nghĩa Struct

Chúng ta cũng có thể định nghĩa các struct sử dụng tham số kiểu generic ở một
hoặc nhiều trường bằng cú pháp `<>`. Listing 10-6 định nghĩa một struct
`Point<T>` để lưu các giá trị toạ độ `x` và `y` thuộc bất kỳ kiểu nào.

<Listing number="10-6" file-name="src/main.rs" caption="Một struct `Point<T>` lưu các giá trị `x` và `y` có kiểu `T`">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-06/src/main.rs}}
```

</Listing>

Cú pháp dùng generic trong định nghĩa struct tương tự như trong định nghĩa hàm.
Đầu tiên, ta khai báo tên tham số kiểu bên trong dấu ngoặc nhọn ngay sau tên
struct. Sau đó, ta dùng kiểu generic trong định nghĩa struct ở những chỗ lẽ ra
phải chỉ định kiểu dữ liệu cụ thể.

Lưu ý rằng vì ta chỉ dùng một kiểu generic để định nghĩa `Point<T>`, định nghĩa
này nói rằng struct `Point<T>` là generic trên một kiểu `T` nào đó, và hai
trường `x` và `y` đều có _cùng_ kiểu đó, bất kể đó là kiểu gì. Nếu ta tạo một
thể hiện của `Point<T>` với các giá trị khác kiểu nhau, như trong Listing 10-7,
code sẽ không biên dịch được.

<Listing number="10-7" file-name="src/main.rs" caption="Hai trường `x` và `y` phải cùng kiểu vì cả hai đều có chung kiểu dữ liệu generic `T`.">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-07/src/main.rs}}
```

</Listing>

Trong ví dụ này, khi gán giá trị số nguyên `5` cho `x`, ta đã cho compiler biết
rằng kiểu generic `T` sẽ là một kiểu số nguyên đối với thể hiện `Point<T>` này.
Sau đó, khi ta truyền `4.0` cho `y` — trường đã được định nghĩa là có cùng kiểu
với `x` — ta sẽ gặp lỗi không khớp kiểu như sau:

```console
{{#include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-07/output.txt}}
```

Để định nghĩa struct `Point` sao cho `x` và `y` đều là generic nhưng có thể khác
kiểu nhau, ta có thể sử dụng nhiều tham số kiểu generic. Chẳng hạn, trong
Listing 10-8, ta thay đổi định nghĩa của `Point` để trở thành generic trên hai
kiểu `T` và `U`, trong đó `x` có kiểu `T` và `y` có kiểu `U`.

<Listing number="10-8" file-name="src/main.rs" caption="Một `Point<T, U>` generic trên hai kiểu để `x` và `y` có thể nhận các giá trị khác kiểu nhau">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-08/src/main.rs}}
```

</Listing>

Giờ thì tất cả các thể hiện `Point` ở trên đều hợp lệ! Bạn có thể dùng bao nhiêu
tham số kiểu generic tuỳ thích trong một định nghĩa, nhưng dùng quá nhiều sẽ
khiến code khó đọc. Nếu thấy mình cần rất nhiều kiểu generic trong code, đó có
thể là dấu hiệu cho thấy code cần được cấu trúc lại thành các phần nhỏ hơn.

<a id="in-enum-definitions"></a>

### Trong định nghĩa Enum

Giống như với struct, chúng ta có thể định nghĩa enum để chứa các kiểu dữ liệu
generic trong các variant của chúng. Hãy nhìn lại enum `Option<T>` do thư viện
chuẩn cung cấp, thứ mà ta đã sử dụng ở Chương 6:

```rust
enum Option<T> {
    Some(T),
    None,
}
```

Định nghĩa này giờ hẳn đã dễ hiểu hơn nhiều đối với bạn. Như bạn thấy, enum
`Option<T>` là generic trên kiểu `T` và có hai variant: `Some` chứa một giá trị
kiểu `T`, và variant `None` không chứa giá trị nào. Nhờ dùng enum `Option<T>`,
ta có thể diễn đạt khái niệm trừu tượng về một giá trị tuỳ chọn, và vì
`Option<T>` là generic nên ta dùng được lớp trừu tượng này bất kể giá trị tuỳ
chọn đó có kiểu gì.

Enum cũng có thể dùng nhiều kiểu generic. Định nghĩa của enum `Result` mà ta
dùng ở Chương 9 là một ví dụ:

```rust
enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

Enum `Result` là generic trên hai kiểu `T` và `E`, và có hai variant: `Ok` chứa
một giá trị kiểu `T`, và `Err` chứa một giá trị kiểu `E`. Định nghĩa này giúp
việc sử dụng enum `Result` trở nên thuận tiện ở bất cứ đâu có một thao tác có
thể thành công (trả về một giá trị thuộc kiểu `T` nào đó) hoặc thất bại (trả về
một lỗi thuộc kiểu `E` nào đó). Thực tế, đây chính là thứ ta đã dùng để mở một
file trong Listing 9-3, nơi `T` được điền bằng kiểu `std::fs::File` khi mở file
thành công và `E` được điền bằng kiểu `std::io::Error` khi gặp sự cố mở file.

Khi bạn nhận ra những tình huống trong code có nhiều định nghĩa struct hoặc
enum chỉ khác nhau ở kiểu giá trị mà chúng chứa, bạn có thể tránh trùng lặp bằng
cách dùng kiểu generic thay thế.

<a id="in-method-definitions"></a>

### Trong định nghĩa Method

Chúng ta có thể triển khai các method trên struct và enum (như đã làm ở Chương 5)
và sử dụng kiểu generic ngay trong định nghĩa của chúng. Listing 10-9 trình bày
struct `Point<T>` ta đã định nghĩa ở Listing 10-6 cùng với một method tên là `x`
được triển khai trên đó.

<Listing number="10-9" file-name="src/main.rs" caption="Triển khai một method tên là `x` trên struct `Point<T>` để trả về một reference tới trường `x` có kiểu `T`">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-09/src/main.rs}}
```

</Listing>

Ở đây, ta đã định nghĩa một method tên là `x` trên `Point<T>`, trả về một
reference tới dữ liệu trong trường `x`.

Lưu ý rằng ta phải khai báo `T` ngay sau `impl` để có thể dùng `T` nhằm chỉ rõ
rằng ta đang triển khai các method trên kiểu `Point<T>`. Bằng cách khai báo `T`
là một kiểu generic sau `impl`, Rust có thể nhận biết rằng kiểu nằm trong cặp
ngoặc nhọn ở `Point` là một kiểu generic chứ không phải kiểu cụ thể. Ta có thể
chọn một tên khác cho tham số generic này so với tham số generic đã khai báo
trong định nghĩa struct, nhưng việc dùng cùng một tên là thông lệ phổ biến. Nếu
bạn viết một method bên trong một khối `impl` có khai báo kiểu generic, method
đó sẽ được định nghĩa trên mọi thể hiện của kiểu đó, bất kể kiểu cụ thể nào được
thay thế cho kiểu generic.

Chúng ta cũng có thể chỉ định các ràng buộc lên kiểu generic khi định nghĩa
method trên kiểu đó. Ví dụ, ta có thể triển khai các method chỉ dành riêng cho
các thể hiện `Point<f32>` thay vì cho các thể hiện `Point<T>` với bất kỳ kiểu
generic nào. Trong Listing 10-10, ta dùng kiểu cụ thể `f32`, nghĩa là ta không
khai báo kiểu nào sau `impl`.

<Listing number="10-10" file-name="src/main.rs" caption="Một khối `impl` chỉ áp dụng cho struct có một kiểu cụ thể nhất định cho tham số kiểu generic `T`">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-10/src/main.rs:here}}
```

</Listing>

Đoạn code này có nghĩa là kiểu `Point<f32>` sẽ có method `distance_from_origin`;
các thể hiện khác của `Point<T>` mà `T` không phải kiểu `f32` sẽ không được
định nghĩa method này. Method này đo khoảng cách từ điểm của chúng ta tới điểm ở
toạ độ (0.0, 0.0) và dùng các phép toán học chỉ khả dụng cho kiểu số thực dấu
phẩy động.

Các tham số kiểu generic trong định nghĩa struct không phải lúc nào cũng giống
với những tham số kiểu bạn dùng trong chữ ký method của chính struct đó. Listing
10-11 sử dụng các kiểu generic `X1` và `Y1` cho struct `Point` cùng với `X2` và
`Y2` cho chữ ký của method `mixup` để ví dụ được rõ ràng hơn. Method này tạo ra
một thể hiện `Point` mới với giá trị `x` lấy từ `self` `Point` (kiểu `X1`) và
giá trị `y` lấy từ `Point` được truyền vào (kiểu `Y2`).

<Listing number="10-11" file-name="src/main.rs" caption="Một method sử dụng các kiểu generic khác với định nghĩa struct của nó">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-11/src/main.rs}}
```

</Listing>

Trong `main`, ta đã định nghĩa một `Point` có `i32` cho `x` (giá trị `5`) và
`f64` cho `y` (giá trị `10.4`). Biến `p2` là một struct `Point` có một string
slice cho `x` (giá trị `"Hello"`) và một `char` cho `y` (giá trị `c`). Gọi
`mixup` trên `p1` với đối số `p2` trả về `p3`, có kiểu `i32` cho `x` vì `x` đến
từ `p1`. Biến `p3` sẽ có kiểu `char` cho `y` vì `y` đến từ `p2`. Lời gọi macro
`println!` sẽ in ra `p3.x = 5, p3.y = c`.

Mục đích của ví dụ này là minh hoạ tình huống một số tham số generic được khai
báo cùng với `impl` và một số khác được khai báo cùng với định nghĩa method. Ở
đây, các tham số generic `X1` và `Y1` được khai báo sau `impl` vì chúng đi kèm
với định nghĩa struct. Các tham số generic `X2` và `Y2` được khai báo sau
`fn mixup` vì chúng chỉ liên quan tới method này.

<a id="performance-of-code-using-generics"></a>

### Hiệu năng của code sử dụng Generic

Có thể bạn đang tự hỏi liệu việc dùng các tham số kiểu generic có gây tốn chi phí
lúc runtime hay không. Tin vui là việc dùng kiểu generic sẽ không làm chương
trình của bạn chạy chậm hơn chút nào so với khi dùng kiểu cụ thể.

Rust làm được điều này bằng cách thực hiện _monomorphization_ (*đơn hình hoá*)
đối với code dùng generic tại thời điểm biên dịch. _Monomorphization_ là quá
trình biến đổi code generic thành code cụ thể bằng cách điền vào các kiểu cụ thể
được sử dụng khi biên dịch. Trong quá trình này, compiler làm ngược lại các bước
chúng ta đã dùng để tạo hàm generic ở Listing 10-5: compiler xem xét tất cả
những nơi mà code generic được gọi và sinh ra code cho các kiểu cụ thể mà code
generic được gọi cùng.

Hãy xem cách quá trình này hoạt động qua enum `Option<T>` dạng generic của thư
viện chuẩn:

```rust
let integer = Some(5);
let float = Some(5.0);
```

Khi Rust biên dịch đoạn code này, nó thực hiện monomorphization. Trong quá trình
đó, compiler đọc các giá trị đã được dùng trong các thể hiện `Option<T>` và nhận
diện ra hai loại `Option<T>`: một loại là `i32` và loại kia là `f64`. Do đó, nó
mở rộng định nghĩa generic của `Option<T>` thành hai định nghĩa chuyên biệt cho
`i32` và `f64`, qua đó thay thế định nghĩa generic bằng các định nghĩa cụ thể.

Phiên bản đã được monomorphization của đoạn code trông tương tự như sau (compiler
dùng các tên khác với những tên ta dùng ở đây để minh hoạ):

<Listing file-name="src/main.rs">

```rust
enum Option_i32 {
    Some(i32),
    None,
}

enum Option_f64 {
    Some(f64),
    None,
}

fn main() {
    let integer = Option_i32::Some(5);
    let float = Option_f64::Some(5.0);
}
```

</Listing>

`Option<T>` dạng generic được thay thế bằng các định nghĩa cụ thể do compiler
tạo ra. Bởi vì Rust biên dịch code generic thành code chỉ rõ kiểu trong từng
trường hợp, chúng ta không phải trả bất kỳ chi phí runtime nào khi dùng generic.
Khi chạy, code đạt hiệu năng y hệt như khi ta tự tay nhân bản từng định nghĩa.
Quá trình monomorphization giúp generic trong Rust cực kỳ hiệu quả tại runtime.
