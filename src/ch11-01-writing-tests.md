<a id="how-to-write-tests"></a>

## Cách viết test

_Test_ là các hàm Rust dùng để xác minh rằng phần code không phải test đang hoạt
động đúng như kỳ vọng. Phần thân của một hàm test thường thực hiện ba thao tác
sau:

- Thiết lập mọi dữ liệu hoặc trạng thái cần thiết.
- Chạy đoạn code bạn muốn kiểm thử.
- Khẳng định (*assert*) rằng kết quả thu được đúng như mong đợi.

Hãy cùng xem những tính năng mà Rust cung cấp chuyên biệt cho việc viết các bài
test thực hiện ba thao tác này, bao gồm attribute `test`, một số macro, và
attribute `should_panic`.

<!-- Old headings. Do not remove or links may break. -->

<a id="the-anatomy-of-a-test-function"></a>
<a id="structuring-test-functions"></a>

### Cấu trúc của một hàm test

Ở dạng đơn giản nhất, một bài test trong Rust là một hàm được gắn chú thích
attribute `test`. Attribute là các siêu dữ liệu (*metadata*) mô tả thêm cho một
đoạn code Rust; một ví dụ là attribute `derive` mà chúng ta đã dùng với struct
ở Chương 5. Để biến một hàm thành hàm test, hãy thêm `#[test]` vào dòng ngay
trước `fn`. Khi bạn chạy test bằng lệnh `cargo test`, Rust sẽ build một file
binary chạy test (*test runner binary*) để thực thi các hàm được gắn chú thích
và báo cáo từng hàm test đạt hay thất bại.

Mỗi khi chúng ta tạo một dự án library mới bằng Cargo, một module test kèm sẵn
một hàm test bên trong sẽ tự động được sinh ra cho chúng ta. Module này cung
cấp một mẫu có sẵn để viết test nhằm giúp bạn không phải tra cứu lại chính xác
cấu trúc và cú pháp mỗi khi bắt đầu dự án mới. Bạn có thể thêm bao nhiêu hàm
test và bao nhiêu module test tuỳ ý!

Chúng ta sẽ tìm hiểu một số khía cạnh về cách test hoạt động bằng cách thử
nghiệm với bài test mẫu này trước khi thực sự kiểm thử bất kỳ đoạn code nào.
Sau đó, chúng ta sẽ viết một vài bài test thực tế gọi đoạn code tự viết và
khẳng định rằng hành vi của nó là chính xác.

Hãy tạo một dự án library mới tên là `adder` dùng để cộng hai số:

```console
$ cargo new adder --lib
     Created library `adder` project
$ cd adder
```

Nội dung của file _src/lib.rs_ trong library `adder` của bạn sẽ trông giống
như Listing 11-1.

<Listing number="11-1" file-name="src/lib.rs" caption="Đoạn code được `cargo new` tự động sinh ra">

<!-- manual-regeneration
cd listings/ch11-writing-automated-tests
rm -rf listing-11-01
cargo new listing-11-01 --lib --name adder
cd listing-11-01
echo "$ cargo test" > output.txt
RUSTFLAGS="-A unused_variables -A dead_code" RUST_TEST_THREADS=1 cargo test >> output.txt 2>&1
git diff output.txt # commit any relevant changes; discard irrelevant ones
cd ../../..
-->

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-01/src/lib.rs}}
```

</Listing>

File bắt đầu với một hàm `add` ví dụ để chúng ta có thứ để kiểm thử.

Hiện tại, hãy chỉ tập trung vào hàm `it_works`. Lưu ý chú thích `#[test]`:
attribute này chỉ ra rằng đây là một hàm test, nhờ đó trình chạy test biết cần
xử lý hàm này như một bài test. Chúng ta cũng có thể có các hàm không phải test
trong module `tests` nhằm hỗ trợ thiết lập các kịch bản dùng chung hoặc thực
hiện các thao tác phổ biến, nên ta luôn cần chỉ rõ hàm nào là hàm test.

Phần thân của hàm ví dụ sử dụng macro `assert_eq!` để khẳng định rằng `result`
— vốn chứa kết quả của lời gọi `add` với 2 và 2 — bằng 4. Phép khẳng định
(*assertion*) này đóng vai trò như một ví dụ về định dạng của một bài test điển
hình. Hãy chạy thử để xem bài test này đạt kết quả ra sao.

Lệnh `cargo test` sẽ chạy toàn bộ các bài test trong dự án của chúng ta, như
minh hoạ trong Listing 11-2.

<Listing number="11-2" caption="Kết quả đầu ra khi chạy bài test được sinh tự động">

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-01/output.txt}}
```

</Listing>

Cargo đã biên dịch và chạy bài test. Ta thấy dòng `running 1 test`. Dòng tiếp
theo hiển thị tên hàm test được sinh ra, gọi là `tests::it_works`, cùng kết quả
chạy bài test đó là `ok`. Dòng tổng kết `test result: ok.` cho biết tất cả các
bài test đều đạt, và phần `1 passed; 0 failed` thống kê tổng số bài test đạt hay
thất bại.

Ta có thể đánh dấu một bài test là bị bỏ qua (*ignored*) để nó không chạy trong
một số trường hợp cụ thể; chúng ta sẽ tìm hiểu điều đó trong phần [“Bỏ qua các
bài test trừ khi được yêu cầu cụ thể”][ignoring]<!-- ignore --> ở sau trong chương
này. Vì ở đây chưa làm như vậy nên phần tổng kết hiển thị `0 ignored`. Chúng ta
cũng có thể truyền một đối số vào lệnh `cargo test` để chỉ chạy các bài test có
tên khớp với một chuỗi; kỹ thuật này gọi là _lọc_ (_filtering_), và chúng ta sẽ
xem xét nó trong phần [“Chạy một tập con các bài test theo tên”][subset]<!-- ignore -->.
Ở đây ta chưa lọc danh sách test được chạy, nên cuối dòng tổng kết hiển thị `0 filtered out`.

Thống kê `0 measured` dành cho các bài test benchmark để đo hiệu năng. Tại thời
điểm viết sách, benchmark test mới chỉ khả dụng trên nhánh nightly Rust. Xem
[tài liệu về benchmark test][bench] để tìm hiểu thêm.

Phần tiếp theo của kết quả test bắt đầu từ `Doc-tests adder` dành cho kết quả
của các bài test trong tài liệu (*documentation test*). Chúng ta chưa có
documentation test nào, nhưng Rust có thể biên dịch bất kỳ ví dụ code nào xuất
hiện trong phần tài liệu API của bạn. Tính năng này giúp tài liệu và code của
bạn luôn đồng bộ với nhau! Chúng ta sẽ thảo luận về cách viết documentation
test trong phần [“Chú thích tài liệu như bài test”][doc-comments]<!-- ignore -->
ở Chương 14. Hiện tại, chúng ta sẽ bỏ qua phần đầu ra `Doc-tests`.

Hãy bắt đầu tuỳ chỉnh bài test theo nhu cầu của riêng mình. Đầu tiên, đổi tên
hàm `it_works` thành một cái tên khác, chẳng hạn `exploration`, như sau:

<span class="filename">Filename: src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-01-changing-test-name/src/lib.rs}}
```

Sau đó, chạy lại `cargo test`. Đầu ra lúc này hiển thị `exploration` thay vì
`it_works`:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-01-changing-test-name/output.txt}}
```

Bây giờ chúng ta sẽ thêm một bài test nữa, nhưng lần này sẽ tạo một bài test bị
thất bại! Một bài test sẽ thất bại khi có gì đó bên trong hàm test bị panic.
Mỗi bài test được chạy trên một thread (*luồng*) mới, và khi thread chính thấy
một thread test đã chết, bài test đó bị đánh dấu là thất bại. Ở Chương 9, chúng
ta đã nói về cách đơn giản nhất để gây panic là gọi macro `panic!`. Hãy nhập
bài test mới dưới dạng hàm tên `another`, sao cho file _src/lib.rs_ của bạn
giống như Listing 11-3.

<Listing number="11-3" file-name="src/lib.rs" caption="Thêm bài test thứ hai sẽ thất bại vì chúng ta gọi macro `panic!`">

```rust,panics,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-03/src/lib.rs}}
```

</Listing>

Chạy lại các bài test bằng `cargo test`. Kết quả đầu ra sẽ trông giống Listing
11-4, cho thấy bài test `exploration` đạt còn `another` thất bại.

<Listing number="11-4" caption="Kết quả test khi một bài test đạt và một bài test thất bại">

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-03/output.txt}}
```

</Listing>

<!-- manual-regeneration
rg panicked listings/ch11-writing-automated-tests/listing-11-03/output.txt
check the line number of the panic matches the line number in the following paragraph
 -->

Thay vì `ok`, dòng `test tests::another` hiển thị `FAILED`. Hai phần mới xuất
hiện giữa danh sách kết quả từng bài và phần tổng kết: phần thứ nhất hiển thị
nguyên nhân chi tiết cho từng bài test thất bại. Trong trường hợp này, ta nhận
được thông tin chi tiết rằng `tests::another` thất bại vì nó đã panic với thông
báo `Make this test fail` tại dòng 17 trong file _src/lib.rs_. Phần tiếp theo
chỉ liệt kê tên của tất cả các bài test bị thất bại — điều này rất hữu ích khi
có nhiều bài test và rất nhiều thông tin lỗi chi tiết. Chúng ta có thể dùng tên
của một bài test bị lỗi để chạy riêng bài test đó và debug dễ dàng hơn; chúng
ta sẽ bàn kỹ hơn về các cách chạy test trong phần [“Kiểm soát cách chạy
test”][controlling-how-tests-are-run]<!-- ignore -->.

Dòng tổng kết hiển thị ở cuối cùng: nhìn chung, kết quả test của chúng ta là
`FAILED`. Chúng ta có một bài test đạt và một bài test thất bại.

Giờ bạn đã thấy kết quả test trông như thế nào trong các kịch bản khác nhau,
hãy cùng xem xét một số macro khác ngoài `panic!` rất hữu ích khi viết test.

<!-- Old headings. Do not remove or links may break. -->

<a id="checking-results-with-the-assert-macro"></a>
<a id="checking-results-with-assert"></a>

### Kiểm tra kết quả với `assert!`

Macro `assert!` do thư viện chuẩn cung cấp rất hữu ích khi bạn muốn đảm bảo
một điều kiện nào đó trong bài test được định giá là `true`. Chúng ta truyền cho
macro `assert!` một đối số có giá trị thuộc kiểu Boolean. Nếu giá trị là
`true`, không có gì xảy ra và bài test đạt. Nếu giá trị là `false`, macro
`assert!` sẽ gọi `panic!` để làm cho bài test thất bại. Sử dụng macro `assert!`
giúp chúng ta kiểm tra rằng code của mình hoạt động đúng theo cách ta mong muốn.

Trong Chương 5, Listing 5-15, chúng ta đã dùng một struct `Rectangle` và method
`can_hold`, được lặp lại ở đây trong Listing 11-5. Hãy đặt đoạn code này vào
file _src/lib.rs_, rồi viết một số bài test cho nó bằng macro `assert!`.

<Listing number="11-5" file-name="src/lib.rs" caption="Struct `Rectangle` và method `can_hold` của nó từ Chương 5">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-05/src/lib.rs}}
```

</Listing>

Method `can_hold` trả về một giá trị Boolean, tức là đây là trường hợp sử dụng
hoàn hảo cho macro `assert!`. Trong Listing 11-6, chúng ta viết một bài test
kiểm thử method `can_hold` bằng cách tạo một thực thể `Rectangle` có chiều rộng
8 và chiều cao 7, rồi khẳng định rằng nó có thể chứa một thực thể `Rectangle`
khác có chiều rộng 5 và chiều cao 1.

<Listing number="11-6" file-name="src/lib.rs" caption="Một bài test cho `can_hold` kiểm tra xem hình chữ nhật lớn hơn có thực sự chứa được hình chữ nhật nhỏ hơn không">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-06/src/lib.rs:here}}
```

</Listing>

Lưu ý dòng `use super::*;` bên trong module `tests`. Module `tests` là một
module thông thường tuân theo các quy tắc về phạm vi hiển thị (*visibility*) mà
chúng ta đã tìm hiểu ở Chương 7 trong phần [“Đường dẫn để tham chiếu tới một
item trong cây Module”][paths-for-referring-to-an-item-in-the-module-tree]<!-- ignore -->.
Vì module `tests` là một module bên trong, chúng ta cần đưa phần code cần kiểm thử ở module bên ngoài vào scope của module bên trong. Ở đây ta
dùng glob (`*`), nên mọi thứ ta định nghĩa ở module bên ngoài đều có sẵn cho
module `tests` này.

Chúng ta đã đặt tên bài test là `larger_can_hold_smaller`, và tạo hai thực thể
`Rectangle` cần thiết. Sau đó, ta gọi macro `assert!` và truyền vào cho nó kết
quả của lời gọi `larger.can_hold(&smaller)`. Biểu thức này được kỳ vọng trả về
`true`, vì vậy bài test của chúng ta sẽ đạt. Hãy kiểm tra xem sao!

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-06/output.txt}}
```

Nó đạt thật! Hãy thêm một bài test nữa, lần này khẳng định rằng một hình chữ
nhật nhỏ hơn không thể chứa một hình chữ nhật lớn hơn:

<span class="filename">Filename: src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-02-adding-another-rectangle-test/src/lib.rs:here}}
```

Vì kết quả đúng của hàm `can_hold` trong trường hợp này là `false`, chúng ta
cần phủ định kết quả đó trước khi truyền vào macro `assert!`. Nhờ vậy, bài test
sẽ đạt nếu `can_hold` trả về `false`:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-02-adding-another-rectangle-test/output.txt}}
```

Hai bài test đều đạt! Bây giờ hãy xem điều gì xảy ra với kết quả test khi chúng
ta cố tình đưa một bug vào code. Ta sẽ sửa phần cài đặt của method `can_hold`
bằng cách thay dấu lớn hơn (`>`) thành dấu nhỏ hơn (`<`) khi so sánh chiều rộng:

```rust,not_desired_behavior,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-03-introducing-a-bug/src/lib.rs:here}}
```

Chạy các bài test lúc này sẽ cho ra kết quả sau:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-03-introducing-a-bug/output.txt}}
```

Các bài test của chúng ta đã bắt được bug! Vì `larger.width` là `8` còn
`smaller.width` là `5`, phép so sánh chiều rộng trong `can_hold` giờ trả về
`false`: 8 không nhỏ hơn 5.

<!-- Old headings. Do not remove or links may break. -->

<a id="testing-equality-with-the-assert_eq-and-assert_ne-macros"></a>
<a id="testing-equality-with-assert_eq-and-assert_ne"></a>

### Kiểm tra bằng nhau với `assert_eq!` và `assert_ne!`

Một cách phổ biến để xác minh chức năng là kiểm tra xem kết quả của đoạn code
đang kiểm thử có bằng với giá trị mà bạn kỳ vọng hàm trả về hay không. Bạn có
thể làm điều này bằng macro `assert!` và truyền cho nó một biểu thức dùng toán
tử `==`. Tuy nhiên, kiểu kiểm tra này phổ biến đến mức thư viện chuẩn cung cấp
sẵn một cặp macro — `assert_eq!` và `assert_ne!` — để thực hiện việc này thuận
tiện hơn. Hai macro này lần lượt so sánh hai đối số về tính bằng nhau hoặc khác
nhau. Chúng cũng sẽ in ra cả hai giá trị nếu phép khẳng định thất bại, giúp bạn
dễ dàng thấy _vì sao_ bài test thất bại; ngược lại, macro `assert!` chỉ báo rằng
nó nhận được giá trị `false` cho biểu thức `==` mà không in ra các giá trị đã
dẫn tới `false`.

Trong Listing 11-7, chúng ta viết một hàm tên là `add_two` cộng `2` vào tham
số của nó, rồi kiểm thử hàm này bằng macro `assert_eq!`.

<Listing number="11-7" file-name="src/lib.rs" caption="Kiểm thử hàm `add_two` bằng macro `assert_eq!`">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-07/src/lib.rs}}
```

</Listing>

Hãy kiểm tra xem nó có đạt không!

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-07/output.txt}}
```

Chúng ta tạo một biến tên là `result` giữ kết quả của lời gọi `add_two(2)`.
Sau đó, ta truyền `result` và `4` làm đối số cho macro `assert_eq!`. Dòng đầu ra
cho bài test này là `test tests::it_adds_two ... ok`, và chữ `ok` cho biết bài
test đã đạt!

Hãy đưa một bug vào code để xem `assert_eq!` trông như thế nào khi thất bại.
Sửa phần cài đặt của hàm `add_two` thành cộng `3`:

```rust,not_desired_behavior,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-04-bug-in-add-two/src/lib.rs:here}}
```

Chạy lại các bài test:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-04-bug-in-add-two/output.txt}}
```

Bài test đã bắt được bug! Bài test `tests::it_adds_two` thất bại, và thông báo
cho chúng ta biết phép khẳng định bị lỗi là `left == right` cùng với hai giá
trị `left` và `right`. Thông báo này giúp ta bắt đầu debug: đối số `left` — nơi
ta đặt kết quả lời gọi `add_two(2)` — là `5`, nhưng đối số `right` lại là `4`.
Bạn có thể hình dung điều này sẽ đặc biệt hữu ích thế nào khi chúng ta có rất
nhiều bài test cùng lúc.

Lưu ý rằng trong một số ngôn ngữ và test framework khác, các tham số cho hàm
khẳng định bằng nhau được gọi là `expected` và `actual`, và thứ tự truyền đối
số rất quan trọng. Tuy nhiên, trong Rust, chúng được gọi là `left` và `right`,
và thứ tự bạn đặt giá trị kỳ vọng hay giá trị do code sinh ra không quan trọng.
Ta hoàn toàn có thể viết phép khẳng định trong bài test này là
`assert_eq!(4, result)`, và nó vẫn cho ra cùng thông báo lỗi hiển thị
`` assertion `left == right` failed ``.

Macro `assert_ne!` sẽ đạt nếu hai giá trị truyền vào khác nhau và thất bại nếu
chúng bằng nhau. Macro này hữu ích nhất trong những trường hợp ta không chắc một
giá trị _sẽ_ bằng bao nhiêu, nhưng biết chắc giá trị đó _không được phép_ bằng
bao nhiêu. Chẳng hạn, nếu ta đang kiểm thử một hàm được đảm bảo là sẽ thay đổi
đầu vào theo một cách nào đó, nhưng cách thay đổi lại phụ thuộc vào thứ trong
tuần lúc chạy test, thì điều tốt nhất nên khẳng định có thể là đầu ra của hàm
không bằng với đầu vào.

Bên dưới bề mặt, các macro `assert_eq!` và `assert_ne!` lần lượt sử dụng các
toán tử `==` và `!=`. Khi phép khẳng định thất bại, các macro này in đối số ra
bằng định dạng debug, nghĩa là các giá trị được so sánh bắt buộc phải cài đặt
hai trait `PartialEq` và `Debug`. Mọi kiểu nguyên thuỷ và hầu hết các kiểu trong
thư viện chuẩn đều đã cài đặt hai trait này. Đối với các struct và enum do bạn
tự định nghĩa, bạn sẽ cần cài đặt `PartialEq` để có thể khẳng định tính bằng
nhau của các kiểu đó. Bạn cũng cần cài đặt `Debug` để in giá trị ra khi phép
khẳng định thất bại. Vì cả hai trait đều là các trait có thể derive được
(*derivable traits*), như đã nhắc ở Listing 5-12 trong Chương 5, việc này thường
đơn giản chỉ là thêm chú thích `#[derive(PartialEq, Debug)]` vào định nghĩa
struct hoặc enum của bạn. Xem Phụ lục C, [“Các trait có thể
derive”][derivable-traits]<!-- ignore --> để biết thêm chi tiết về những trait
này và các trait có thể derive khác.

<a id="adding-custom-failure-messages"></a>

### Thêm thông báo lỗi tuỳ chỉnh

Bạn cũng có thể thêm một thông báo tuỳ chỉnh để in kèm cùng thông báo thất bại
bằng cách truyền các đối số tuỳ chọn vào các macro `assert!`, `assert_eq!`, và
`assert_ne!`. Mọi đối số được chỉ định sau các đối số bắt buộc sẽ được chuyển
tiếp sang macro `format!` (đã thảo luận ở phần [“Nối chuỗi với `+` hoặc
`format!`”][concatenating]<!--
ignore --> trong Chương 8), nên bạn có thể truyền vào một chuỗi định dạng chứa
các placeholder `{}` cùng các giá trị điền vào những placeholder đó. Thông báo tuỳ chỉnh rất hữu ích để mô tả ý nghĩa của phép
khẳng định; khi một bài test thất bại, bạn sẽ dễ hình dung hơn vấn đề đang nằm
ở đâu trong code.

Ví dụ, giả sử chúng ta có một hàm chào mọi người theo tên và ta muốn kiểm thử
rằng cái tên truyền vào hàm xuất hiện trong chuỗi đầu ra:

<span class="filename">Filename: src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-05-greeter/src/lib.rs}}
```

Yêu cầu cho chương trình này vẫn chưa được chốt, và chúng ta khá chắc phần chữ
`Hello` ở đầu lời chào sẽ thay đổi. Ta quyết định không muốn phải sửa lại bài
test mỗi khi yêu cầu thay đổi, nên thay vì kiểm tra bằng nhau chính xác với giá
trị trả về từ hàm `greeting`, chúng ta chỉ khẳng định rằng đầu ra có chứa phần
chữ của tham số đầu vào.

Bây giờ hãy đưa một bug vào đoạn code này bằng cách sửa `greeting` để loại bỏ
`name`, xem thông báo thất bại mặc định trông ra sao:

```rust,not_desired_behavior,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-06-greeter-with-bug/src/lib.rs:here}}
```

Chạy bài test này cho ra kết quả sau:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-06-greeter-with-bug/output.txt}}
```

Kết quả này chỉ cho biết phép khẳng định đã thất bại và phép khẳng định đó nằm ở
dòng nào. Một thông báo lỗi hữu ích hơn sẽ in ra giá trị trả về từ hàm
`greeting`. Hãy thêm một thông báo thất bại tuỳ chỉnh gồm một chuỗi định dạng
với placeholder được điền bằng giá trị thực tế mà ta nhận được từ hàm
`greeting`:

```rust,ignore
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-07-custom-failure-message/src/lib.rs:here}}
```

Lúc này khi chạy bài test, chúng ta sẽ nhận được một thông báo lỗi giàu thông
tin hơn:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-07-custom-failure-message/output.txt}}
```

Chúng ta có thể thấy giá trị thực tế nhận được trong đầu ra của bài test, giúp
ta debug xem điều gì đã xảy ra thay vì điều ta vốn kỳ vọng.

<a id="checking-for-panics-with-should_panic"></a>

### Kiểm tra panic với `should_panic`

Bên cạnh việc kiểm tra giá trị trả về, việc kiểm tra xem code có xử lý các điều
kiện lỗi đúng như kỳ vọng hay không cũng rất quan trọng. Chẳng hạn, hãy xét
kiểu `Guess` mà chúng ta đã tạo ở Chương 9, Listing 9-13. Các đoạn code khác
dùng `Guess` phụ thuộc vào đảm bảo rằng thực thể `Guess` sẽ chỉ chứa các giá
trị từ 1 đến 100. Chúng ta có thể viết một bài test đảm bảo rằng việc cố tạo
một thực thể `Guess` với giá trị nằm ngoài khoảng đó sẽ gây panic.

Chúng ta làm điều này bằng cách thêm attribute `should_panic` vào hàm test. Bài
test sẽ đạt nếu đoạn code bên trong hàm xảy ra panic; bài test sẽ thất bại nếu
đoạn code bên trong hàm không panic.

Listing 11-8 trình bày một bài test kiểm tra rằng các điều kiện lỗi của
`Guess::new` xảy ra đúng lúc ta kỳ vọng.

<Listing number="11-8" file-name="src/lib.rs" caption="Kiểm thử rằng một điều kiện sẽ gây ra `panic!`">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-08/src/lib.rs}}
```

</Listing>

Chúng ta đặt attribute `#[should_panic]` ngay sau attribute `#[test]` và trước
hàm test mà nó áp dụng. Hãy xem kết quả khi bài test này đạt:

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-08/output.txt}}
```

Trông ổn rồi! Bây giờ hãy đưa một bug vào code bằng cách xoá đi điều kiện làm
hàm `new` panic nếu giá trị lớn hơn 100:

```rust,not_desired_behavior,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-08-guess-with-bug/src/lib.rs:here}}
```

Khi chạy bài test trong Listing 11-8, nó sẽ thất bại:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-08-guess-with-bug/output.txt}}
```

Trong trường hợp này ta không nhận được một thông báo thật sự chi tiết, nhưng
khi nhìn vào hàm test, ta thấy nó được gắn chú thích `#[should_panic]`. Lỗi mà
ta nhận được nghĩa là đoạn code trong hàm test đã không gây ra panic.

Các bài test dùng `should_panic` có thể thiếu chính xác. Một bài test
`should_panic` sẽ vẫn đạt ngay cả khi bài test bị panic vì một lý do khác với
lý do chúng ta đang kỳ vọng. Để làm các bài test `should_panic` chính xác hơn,
chúng ta có thể thêm một tham số tuỳ chọn `expected` vào attribute
`should_panic`. Bộ khung kiểm thử (*test harness*) sẽ đảm bảo rằng thông báo
lỗi có chứa đoạn văn bản được cung cấp. Ví dụ, hãy xét đoạn code đã chỉnh sửa
cho `Guess` trong Listing 11-9, trong đó hàm `new` panic với các thông báo khác
nhau tuỳ thuộc vào việc giá trị quá nhỏ hay quá lớn.

<Listing number="11-9" file-name="src/lib.rs" caption="Kiểm thử `panic!` với thông báo panic chứa một chuỗi con được chỉ định">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-09/src/lib.rs:here}}
```

</Listing>

Bài test này sẽ đạt vì giá trị ta đặt trong tham số `expected` của attribute
`should_panic` là một chuỗi con của thông báo mà hàm `Guess::new` dùng khi
panic. Ta cũng có thể chỉ định toàn bộ thông báo panic kỳ vọng, trong trường
hợp này là `Guess value must be less than or equal to 100, got 200`. Việc bạn
chọn chỉ định phần nào phụ thuộc vào mức độ đặc trưng hoặc tính động của thông
báo panic và mức độ chính xác bạn muốn cho bài test. Trong trường hợp này, một
chuỗi con của thông báo panic đã đủ để đảm bảo đoạn code trong hàm test đi vào
nhánh `else if value > 100`.

Để xem điều gì xảy ra khi một bài test `should_panic` có thông báo `expected`
bị thất bại, hãy tiếp tục đưa một bug vào code bằng cách hoán đổi phần thân của
hai khối `if value < 1` và `else if value > 100`:

```rust,ignore,not_desired_behavior
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-09-guess-with-panic-msg-bug/src/lib.rs:here}}
```

Lần này khi chạy bài test `should_panic`, nó sẽ thất bại:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-09-guess-with-panic-msg-bug/output.txt}}
```

Thông báo lỗi cho thấy bài test này thực sự đã panic đúng như kỳ vọng, nhưng
thông báo panic không chứa chuỗi kỳ vọng `less than or equal to 100`. Thông báo
panic thực tế mà ta nhận được trong trường hợp này là `Guess value must be
greater than or equal to 1, got 200`. Giờ ta có thể bắt đầu tìm xem bug đang nằm
ở đâu!

<a id="using-resultt-e-in-tests"></a>

### Sử dụng `Result<T, E>` trong test

Tất cả các bài test của chúng ta từ đầu đến giờ đều panic khi thất bại. Chúng ta
cũng có thể viết các bài test sử dụng `Result<T, E>`! Đây là bài test trong
Listing 11-1 được viết lại để dùng `Result<T, E>` và trả về `Err` thay vì panic:

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-10-result-in-tests/src/lib.rs:here}}
```

Hàm `it_works` lúc này có kiểu trả về là `Result<(), String>`. Trong phần thân
hàm, thay vì gọi macro `assert_eq!`, chúng ta trả về `Ok(())` khi bài test đạt
và một `Err` chứa `String` bên trong khi bài test thất bại.

Viết bài test theo hướng trả về `Result<T, E>` cho phép bạn sử dụng toán tử dấu
chấm hỏi (`?`) trong phần thân bài test — một cách rất tiện lợi để viết những
bài test cần thất bại nếu bất kỳ thao tác nào bên trong chúng trả về variant
`Err`.

Bạn không thể dùng chú thích `#[should_panic]` trên các bài test sử dụng
`Result<T, E>`. Để khẳng định rằng một thao tác trả về variant `Err`, _đừng_
dùng toán tử dấu chấm hỏi trên giá trị `Result<T, E>`. Thay vào đó, hãy dùng
`assert!(value.is_err())`.

Giờ bạn đã biết một số cách để viết test, hãy cùng xem điều gì đang diễn ra khi
chúng ta chạy test và khám phá các tuỳ chọn khác nhau có thể dùng với `cargo
test`.

[concatenating]: ch08-02-strings.html#concatenating-with--or-format
[bench]: ../unstable-book/library-features/test.html
[ignoring]: ch11-02-running-tests.html#ignoring-tests-unless-specifically-requested
[subset]: ch11-02-running-tests.html#running-a-subset-of-tests-by-name
[controlling-how-tests-are-run]: ch11-02-running-tests.html#controlling-how-tests-are-run
[derivable-traits]: appendix-03-derivable-traits.html
[doc-comments]: ch14-02-publishing-to-crates-io.html#documentation-comments-as-tests
[paths-for-referring-to-an-item-in-the-module-tree]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html
