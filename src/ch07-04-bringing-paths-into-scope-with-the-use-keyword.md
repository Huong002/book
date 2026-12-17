<a id="bringing-paths-into-scope-with-the-use-keyword"></a>

## Đưa đường dẫn vào Scope bằng từ khoá `use`

Việc phải viết đầy đủ cả đường dẫn mỗi khi gọi hàm có thể tạo cảm giác bất
tiện và lặp lại nhàm chán. Trong Listing 7-7, dù chúng ta chọn đường dẫn tuyệt
đối hay đường dẫn tương đối tới hàm `add_to_waitlist`, cứ mỗi lần muốn gọi
`add_to_waitlist` là ta lại phải ghi cả `front_of_house` lẫn `hosting`. May mắn
là có một cách giúp đơn giản hoá việc này: ta có thể tạo một lối tắt tới đường
dẫn bằng từ khoá `use` một lần rồi sử dụng tên ngắn gọn hơn ở mọi nơi khác
trong scope đó.

Trong Listing 7-11, chúng ta đưa module `crate::front_of_house::hosting` vào
scope của hàm `eat_at_restaurant` để chỉ cần ghi `hosting::add_to_waitlist` là
gọi được hàm `add_to_waitlist` trong `eat_at_restaurant`.

<Listing number="7-11" file-name="src/lib.rs" caption="Đưa một module vào scope bằng `use`">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-11/src/lib.rs}}
```

</Listing>

Việc thêm `use` kèm một đường dẫn vào một scope cũng tương tự như tạo một
symbolic link trong hệ thống file. Bằng cách thêm `use
crate::front_of_house::hosting` ở crate root, `hosting` giờ trở thành một tên
hợp lệ trong scope đó, hệt như thể module `hosting` đã được định nghĩa ngay tại
crate root. Các đường dẫn được đưa vào scope bằng `use` cũng phải tuân thủ kiểm
tra privacy như mọi đường dẫn khác.

Lưu ý rằng `use` chỉ tạo ra lối tắt cho riêng scope nơi câu lệnh `use` xuất
hiện. Listing 7-12 di chuyển hàm `eat_at_restaurant` vào một module con mới tên
là `customer`, vốn là một scope khác với câu lệnh `use`, nên phần thân hàm sẽ
không biên dịch được.

<Listing number="7-12" file-name="src/lib.rs" caption="Câu lệnh `use` chỉ có hiệu lực trong scope chứa nó.">

```rust,noplayground,test_harness,does_not_compile,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-12/src/lib.rs}}
```

</Listing>

Lỗi từ compiler cho thấy lối tắt này không còn hiệu lực bên trong module
`customer`:

```console
{{#include ../listings/ch07-managing-growing-projects/listing-07-12/output.txt}}
```

Hãy để ý rằng còn có cả một cảnh báo cho biết `use` không còn được sử dụng
trong scope của nó nữa! Để sửa vấn đề này, hãy chuyển `use` vào bên trong
module `customer`, hoặc tham chiếu tới lối tắt ở module cha bằng
`super::hosting` từ bên trong module con `customer`.

<a id="creating-idiomatic-use-paths"></a>

### Tạo đường dẫn `use` theo chuẩn mực Rust

Trong Listing 7-11, có thể bạn thắc mắc vì sao chúng ta viết `use
crate::front_of_house::hosting` rồi mới gọi `hosting::add_to_waitlist` trong
`eat_at_restaurant`, thay vì chỉ định đường dẫn `use` trỏ thẳng đến hàm
`add_to_waitlist` để đạt cùng kết quả, như trong Listing 7-13.

<Listing number="7-13" file-name="src/lib.rs" caption="Đưa trực tiếp hàm `add_to_waitlist` vào scope bằng `use` là cách viết không chuẩn mực">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-13/src/lib.rs}}
```

</Listing>

Mặc dù cả Listing 7-11 và Listing 7-13 đều thực hiện cùng một việc, Listing
7-11 là cách viết chuẩn mực (*idiomatic*) để đưa một hàm vào scope bằng `use`.
Đưa module cha của hàm vào scope bằng `use` đồng nghĩa với việc ta phải ghi kèm
tên module cha khi gọi hàm. Việc ghi rõ module cha lúc gọi hàm giúp người đọc
thấy ngay hàm này không được định nghĩa cục bộ, đồng thời vẫn giảm thiểu việc
lặp lại đường dẫn đầy đủ. Trong khi đó, đoạn code ở Listing 7-13 lại không làm
rõ được hàm `add_to_waitlist` được định nghĩa ở đâu.

Ngược lại, khi đưa struct, enum và các item khác vào bằng `use`, cách viết chuẩn
mực là chỉ định đường dẫn đầy đủ. Listing 7-14 minh hoạ cách viết chuẩn mực để
đưa struct `HashMap` của thư viện chuẩn vào scope của một binary crate.

<Listing number="7-14" file-name="src/main.rs" caption="Đưa `HashMap` vào scope theo cách chuẩn mực">

```rust
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-14/src/main.rs}}
```

</Listing>

Không có lý do bắt buộc nào đằng sau quy ước này: đó chỉ là thói quen đã hình
thành trong cộng đồng, và mọi người đều quen đọc và viết code Rust theo cách
này.

Ngoại lệ của quy ước này là khi ta đưa hai item trùng tên vào cùng một scope
bằng các câu lệnh `use`, vì Rust không cho phép điều đó. Listing 7-15 minh hoạ
cách đưa hai kiểu `Result` cùng tên nhưng khác module cha vào scope, và cách
tham chiếu đến từng kiểu.

<Listing number="7-15" file-name="src/lib.rs" caption="Đưa hai kiểu trùng tên vào cùng một scope đòi hỏi phải dùng kèm module cha của chúng.">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-15/src/lib.rs:here}}
```

</Listing>

Như bạn thấy, việc dùng tên module cha giúp phân biệt hai kiểu `Result` với
nhau. Nếu thay vào đó ta viết `use std::fmt::Result` và `use std::io::Result`,
chúng ta sẽ có hai kiểu `Result` trong cùng một scope, và Rust sẽ không biết ta
muốn dùng kiểu nào khi ta viết `Result`.

<a id="providing-new-names-with-the-as-keyword"></a>

### Đặt tên mới bằng từ khoá `as`

Có một giải pháp khác cho vấn đề đưa hai kiểu trùng tên vào cùng một scope bằng
`use`: ngay sau đường dẫn, ta có thể chỉ định `as` kèm một tên cục bộ mới, hay
còn gọi là _bí danh_ (*alias*), cho kiểu dữ liệu đó. Listing 7-16 cho thấy một
cách viết khác cho đoạn code ở Listing 7-15 bằng cách đổi tên một trong hai kiểu
`Result` thông qua `as`.

<Listing number="7-16" file-name="src/lib.rs" caption="Đổi tên một kiểu khi đưa nó vào scope bằng từ khoá `as`">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-16/src/lib.rs:here}}
```

</Listing>

Ở câu lệnh `use` thứ hai, chúng ta chọn tên mới là `IoResult` cho kiểu
`std::io::Result`, tên này sẽ không xung đột với kiểu `Result` từ `std::fmt`
mà ta cũng đã đưa vào scope. Cả Listing 7-15 và Listing 7-16 đều được coi là
chuẩn mực, nên bạn có thể chọn cách nào mình thích!

<a id="re-exporting-names-with-pub-use"></a>

### Tái xuất tên bằng `pub use`

Khi chúng ta đưa một tên vào scope bằng từ khoá `use`, cái tên đó là private
đối với scope nơi chúng ta nhập vào. Để cho phép code bên ngoài scope đó tham
chiếu tới cái tên này như thể nó đã được định nghĩa ngay trong scope đó, chúng
ta có thể kết hợp `pub` và `use`. Kỹ thuật này được gọi là _re-exporting_ (*tái
xuất*) vì chúng ta vừa đưa một item vào scope vừa mở item đó ra cho những nơi
khác đưa vào scope của họ.

Listing 7-17 cho thấy đoạn code ở Listing 7-11 sau khi đổi `use` trong module
gốc thành `pub use`.

<Listing number="7-17" file-name="src/lib.rs" caption="Giúp bất kỳ đoạn code nào cũng dùng được một tên từ scope mới bằng `pub use`">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-17/src/lib.rs}}
```

</Listing>

Trước khi có thay đổi này, code bên ngoài phải gọi hàm `add_to_waitlist` bằng
đường dẫn `restaurant::front_of_house::hosting::add_to_waitlist()`, điều đó
cũng đòi hỏi module `front_of_house` phải được đánh dấu `pub`. Nay khi câu lệnh
`pub use` này đã tái xuất module `hosting` từ module gốc, code bên ngoài có thể
dùng đường dẫn `restaurant::hosting::add_to_waitlist()` thay thế.

Re-exporting rất hữu ích khi cấu trúc nội bộ trong code của bạn khác với cách
các lập trình viên gọi code của bạn hình dung về bài toán. Ví dụ, trong phép ẩn
dụ nhà hàng này, những người điều hành nhà hàng nghĩ theo “front of house” và
“back of house”. Nhưng khách hàng đến ăn ở nhà hàng có lẽ sẽ không hình dung
các khu vực của nhà hàng theo những thuật ngữ đó. Với `pub use`, ta có thể viết
code theo một cấu trúc nhưng lại phơi bày ra bên ngoài một cấu trúc khác. Làm
như vậy giúp thư viện của chúng ta vừa gọn gàng cho người phát triển thư viện,
vừa thuận tiện cho người gọi thư viện. Chúng ta sẽ xem một ví dụ khác về `pub
use` và tác động của nó lên tài liệu của crate trong phần [“Xuất ra một Public
API thuận tiện”][ch14-pub-use]<!-- ignore --> ở Chương 14.

<a id="using-external-packages"></a>

### Sử dụng các Package bên ngoài

Ở Chương 2, chúng ta đã lập trình một dự án trò chơi đoán số sử dụng một
package bên ngoài tên là `rand` để sinh số ngẫu nhiên. Để dùng `rand` trong dự
án, ta đã thêm dòng sau vào _Cargo.toml_:

<!-- When updating the version of `rand` used, also update the version of
`rand` used in these files so they all match:

* ch01-01-installation.md
* ch02-00-guessing-game-tutorial.md
* ch14-03-cargo-workspaces.md
-->

<Listing file-name="Cargo.toml">

```toml
{{#include ../listings/ch02-guessing-game-tutorial/listing-02-02/Cargo.toml:9:}}
```

</Listing>

Việc thêm `rand` làm dependency trong _Cargo.toml_ bảo Cargo tải package `rand`
cùng mọi dependency của nó từ [crates.io](https://crates.io/) về và cung cấp
`rand` cho dự án của chúng ta.

Sau đó, để đưa các định nghĩa của `rand` vào scope của package, ta thêm một
dòng `use` bắt đầu bằng tên của crate là `rand`, rồi liệt kê các item mình muốn
đưa vào scope. Hãy nhớ lại trong phần [“Sinh số ngẫu nhiên”][rand]<!-- ignore -->
ở Chương 2, ta đã đưa các item trong module `rand::prelude` vào scope và
gọi hàm `rand::rng`:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-03/src/main.rs:ch07-04}}
```

Các thành viên trong cộng đồng Rust đã chia sẻ rất nhiều package tại
[crates.io](https://crates.io/), và việc kéo bất kỳ package nào trong số đó vào
package của bạn đều trải qua những bước tương tự: khai báo chúng trong file
_Cargo.toml_ của package và dùng `use` để đưa các item từ crate của chúng vào
scope.

Lưu ý rằng thư viện chuẩn `std` cũng là một crate nằm bên ngoài package của
chúng ta. Vì thư viện chuẩn được đóng gói sẵn cùng ngôn ngữ Rust, ta không cần
sửa _Cargo.toml_ để khai báo `std`. Nhưng ta vẫn cần tham chiếu tới nó bằng
`use` để đưa các item từ đó vào scope của package. Chẳng hạn, với `HashMap`, ta
sẽ dùng dòng sau:

```rust
use std::collections::HashMap;
```

Đây là một đường dẫn tuyệt đối bắt đầu bằng `std`, tên của crate thư viện chuẩn.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-nested-paths-to-clean-up-large-use-lists"></a>
<a id="using-nested-paths-to-clean-up-use-lists"></a>

### Dùng đường dẫn lồng nhau để làm gọn danh sách `use`

Nếu ta sử dụng nhiều item được định nghĩa trong cùng một crate hoặc cùng một
module, việc liệt kê mỗi item trên một dòng riêng có thể chiếm rất nhiều chiều
dọc trong file. Ví dụ, hai câu lệnh `use` sau trong trò chơi đoán số ở Listing
2-4 đưa các item từ `std` vào scope:

<Listing file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/no-listing-01-use-std-unnested/src/main.rs:here}}
```

</Listing>

Thay vào đó, ta có thể dùng đường dẫn lồng nhau (*nested path*) để đưa các item
đó vào scope chỉ trên một dòng. Ta làm việc này bằng cách ghi phần chung của
đường dẫn, theo sau là dấu hai chấm kép, rồi đặt danh sách những phần khác nhau
của các đường dẫn bên trong cặp ngoặc nhọn, như minh hoạ trong Listing 7-18.

<Listing number="7-18" file-name="src/main.rs" caption="Chỉ định một đường dẫn lồng nhau để đưa nhiều item có cùng tiền tố vào scope">

```rust,ignore
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-18/src/main.rs:here}}
```

</Listing>

Trong những chương trình lớn hơn, việc đưa nhiều item từ cùng một crate hoặc
module vào scope bằng đường dẫn lồng nhau giúp giảm đáng kể số lượng câu lệnh
`use` riêng lẻ!

Chúng ta có thể dùng đường dẫn lồng nhau ở bất kỳ cấp nào trong đường dẫn, điều
này rất hữu ích khi gộp hai câu lệnh `use` có chung một đường dẫn con. Ví dụ,
Listing 7-19 trình bày hai câu lệnh `use`: một câu lệnh đưa `std::io` vào scope
và một câu lệnh đưa `std::io::Write` vào scope.

<Listing number="7-19" file-name="src/lib.rs" caption="Hai câu lệnh `use` trong đó một đường dẫn là phần con của đường dẫn kia">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-19/src/lib.rs}}
```

</Listing>

Phần chung của hai đường dẫn này là `std::io`, và đó cũng là toàn bộ đường dẫn
thứ nhất. Để gộp hai đường dẫn này thành một câu lệnh `use`, ta có thể dùng
`self` trong đường dẫn lồng nhau, như trong Listing 7-20.

<Listing number="7-20" file-name="src/lib.rs" caption="Gộp các đường dẫn ở Listing 7-19 thành một câu lệnh `use`">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-20/src/lib.rs}}
```

</Listing>

Dòng này đưa cả `std::io` và `std::io::Write` vào scope.

<!-- Old headings. Do not remove or links may break. -->

<a id="the-glob-operator"></a>
<a id="importing-items-with-the-glob-operator"></a>

### Đưa các item vào Scope bằng toán tử Glob

Nếu muốn đưa _toàn bộ_ các item public được định nghĩa trong một đường dẫn vào
scope, ta có thể chỉ định đường dẫn đó theo sau bởi toán tử glob `*`:

```rust
use std::collections::*;
```

Câu lệnh `use` này đưa mọi item public được định nghĩa trong `std::collections`
vào scope hiện tại. Hãy cẩn thận khi dùng toán tử glob! Glob có thể khiến bạn
khó nhận ra những tên nào đang có trong scope và một tên đang dùng trong chương
trình được định nghĩa ở đâu. Ngoài ra, nếu dependency thay đổi các định nghĩa
của nó, những gì bạn nhập vào cũng thay đổi theo; điều này có thể dẫn tới lỗi
biên dịch khi bạn nâng cấp dependency, chẳng hạn nếu dependency đó thêm một
định nghĩa trùng tên với một định nghĩa của bạn trong cùng scope.

Toán tử glob thường được dùng khi viết test để đưa mọi thứ cần kiểm thử vào
module `tests`; chúng ta sẽ nói về điều đó trong phần [“Cách viết
Test”][writing-tests]<!-- ignore --> ở Chương 11. Toán tử glob đôi khi cũng
được dùng như một phần của pattern prelude: xem [tài liệu thư viện
chuẩn](../std/prelude/index.html#other-preludes)<!-- ignore --> để biết thêm
thông tin về pattern đó.

[ch14-pub-use]: ch14-02-publishing-to-crates-io.html#exporting-a-convenient-public-api
[rand]: ch02-00-guessing-game-tutorial.html#generating-a-random-number
[writing-tests]: ch11-01-writing-tests.html#how-to-write-tests
