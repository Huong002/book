<a id="control-flow"></a>

## Luồng điều khiển

Khả năng chạy một đoạn mã tuỳ thuộc vào việc một điều kiện có đúng (`true`) hay không và khả năng chạy lặp đi lặp lại một đoạn mã khi một điều kiện còn là `true` là những khối xây dựng cơ bản trong hầu hết các ngôn ngữ lập trình. Các cấu trúc phổ biến nhất giúp bạn kiểm soát luồng thực thi (*control flow*) của mã Rust là biểu thức `if` và vòng lặp (*loop*).

<a id="if-expressions"></a>

### Biểu thức `if`

Biểu thức `if` cho phép bạn rẽ nhánh mã nguồn dựa trên các điều kiện. Bạn đưa ra một điều kiện rồi chỉ định: “Nếu điều kiện này thoả mãn, hãy chạy khối mã này. Nếu điều kiện không thoả mãn, đừng chạy khối mã này.”

Hãy tạo một dự án mới tên là _branches_ trong thư mục _projects_ của bạn để khám phá biểu thức `if`. Trong file _src/main.rs_, hãy nhập đoạn mã sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-26-if-true/src/main.rs}}
```

Mọi biểu thức `if` đều bắt đầu bằng từ khoá `if`, theo sau bởi một điều kiện. Trong trường hợp này, điều kiện kiểm tra xem biến `number` có giá trị nhỏ hơn 5 hay không. Chúng ta đặt khối mã cần thực thi khi điều kiện là `true` ngay sau điều kiện, bên trong cặp dấu ngoặc nhọn. Các khối mã gắn với điều kiện trong biểu thức `if` đôi khi được gọi là _nhánh_ (_arm_), giống như các nhánh trong biểu thức `match` mà chúng ta đã thảo luận ở mục [“So sánh số đoán với số bí mật”][comparing-the-guess-to-the-secret-number]<!--
ignore --> của Chương 2.

Một cách tuỳ chọn, ta cũng có thể thêm biểu thức `else` như đã làm ở đây, nhằm cung cấp cho chương trình một khối mã thay thế để thực thi nếu điều kiện ước lượng ra `false`. Nếu bạn không cung cấp biểu thức `else` và điều kiện là `false`, chương trình sẽ chỉ bỏ qua khối `if` và chuyển tiếp sang phần mã tiếp theo.

Hãy thử chạy đoạn mã này; bạn sẽ thấy kết quả đầu ra sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-26-if-true/output.txt}}
```

Hãy thử đổi giá trị của `number` thành một giá trị làm cho điều kiện trở thành `false` để xem chuyện gì xảy ra:

```rust,ignore
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-27-if-false/src/main.rs:here}}
```

Chạy lại chương trình và quan sát kết quả:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-27-if-false/output.txt}}
```

Cũng cần lưu ý rằng điều kiện trong đoạn mã này _bắt buộc_ phải có kiểu `bool`. Nếu điều kiện không phải là `bool`, chúng ta sẽ gặp lỗi. Chẳng hạn, hãy thử chạy đoạn mã sau:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-28-if-condition-must-be-bool/src/main.rs}}
```

Lần này, điều kiện `if` ước lượng ra giá trị `3`, và Rust báo lỗi:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-28-if-condition-must-be-bool/output.txt}}
```

Thông báo lỗi cho biết Rust kỳ vọng một `bool` nhưng lại nhận được một số nguyên. Khác với các ngôn ngữ như Ruby và JavaScript, Rust sẽ không tự động thử chuyển đổi các kiểu không phải Boolean sang Boolean. Bạn phải viết tường minh và luôn cung cấp cho `if` một giá trị Boolean làm điều kiện. Ví dụ, nếu ta chỉ muốn khối mã `if` chạy khi một số khác `0`, ta có thể đổi biểu thức `if` thành như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-29-if-not-equal-0/src/main.rs}}
```

Chạy đoạn mã này sẽ in ra `number was something other than zero`.

<a id="handling-multiple-conditions-with-else-if"></a>

#### Xử lý nhiều điều kiện với `else if`

Bạn có thể sử dụng nhiều điều kiện bằng cách kết hợp `if` và `else` trong một biểu thức `else if`. Ví dụ:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-30-else-if/src/main.rs}}
```

Chương trình này có bốn nhánh thực thi khả dĩ. Sau khi chạy nó, bạn sẽ thấy kết quả đầu ra sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-30-else-if/output.txt}}
```

Khi chương trình thực thi, nó kiểm tra lần lượt từng biểu thức `if` và thực thi phần thân đầu tiên có điều kiện ước lượng ra `true`. Lưu ý rằng mặc dù 6 chia hết cho 2, chúng ta không thấy dòng `number is divisible by 2`, cũng không thấy dòng `number is not divisible by 4, 3, or 2` từ khối `else`. Đó là vì Rust chỉ thực thi khối mã cho điều kiện `true` đầu tiên, và một khi đã tìm thấy một điều kiện đúng, nó thậm chí không kiểm tra những điều kiện còn lại nữa.

Việc dùng quá nhiều biểu thức `else if` có thể làm mã nguồn rối rắm, vì vậy nếu có nhiều hơn một `else if`, bạn có thể muốn tái cấu trúc (*refactor*) mã nguồn của mình. Chương 6 sẽ mô tả một cấu trúc rẽ nhánh mạnh mẽ của Rust gọi là `match` dành cho các trường hợp này.

<a id="using-if-in-a-let-statement"></a>

#### Sử dụng `if` trong câu lệnh `let`

Vì `if` là một biểu thức, ta có thể dùng nó ở vế phải của câu lệnh `let` để gán kết quả cho một biến, như trong Listing 3-2.

<Listing number="3-2" file-name="src/main.rs" caption="Gán kết quả của một biểu thức `if` cho một biến">

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/listing-03-02/src/main.rs}}
```

</Listing>

Biến `number` sẽ được gắn với một giá trị dựa trên kết quả của biểu thức `if`. Hãy chạy đoạn mã này để xem chuyện gì xảy ra:

```console
{{#include ../listings/ch03-common-programming-concepts/listing-03-02/output.txt}}
```

Hãy nhớ rằng các khối mã ước lượng ra biểu thức cuối cùng bên trong chúng, và bản thân các con số cũng là biểu thức. Trong trường hợp này, giá trị của toàn bộ biểu thức `if` phụ thuộc vào việc khối mã nào được thực thi. Điều này có nghĩa là các giá trị có khả năng trở thành kết quả từ mỗi nhánh của `if` phải có cùng kiểu dữ liệu; trong Listing 3-2, kết quả của cả nhánh `if` và nhánh `else` đều là số nguyên `i32`. Nếu các kiểu dữ liệu không khớp nhau, như trong ví dụ sau, chúng ta sẽ gặp lỗi:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-31-arms-must-return-same-type/src/main.rs}}
```

Khi cố biên dịch đoạn mã này, chúng ta sẽ nhận được lỗi. Nhánh `if` và nhánh `else` có kiểu giá trị không tương thích, và Rust chỉ ra chính xác vị trí vấn đề trong chương trình:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-31-arms-must-return-same-type/output.txt}}
```

Biểu thức trong khối `if` ước lượng ra một số nguyên, còn biểu thức trong khối `else` ước lượng ra một chuỗi. Cách viết này không hợp lệ, vì biến chỉ có thể mang một kiểu dữ liệu duy nhất, và Rust cần biết chắc chắn tại thời điểm biên dịch xem biến `number` có kiểu gì. Việc biết kiểu của `number` giúp compiler kiểm chứng kiểu đó hợp lệ ở mọi nơi chúng ta sử dụng `number`. Rust sẽ không thể làm được điều đó nếu kiểu của `number` chỉ được xác định tại runtime; compiler sẽ trở nên phức tạp hơn và đưa ra ít đảm bảo hơn về mã nguồn nếu nó phải theo dõi nhiều kiểu giả định khác nhau cho bất kỳ biến nào.

<a id="repetition-with-loops"></a>

### Lặp lại với vòng lặp

Thông thường ta sẽ cần thực thi một khối mã nhiều hơn một lần. Cho tác vụ này, Rust cung cấp nhiều loại _vòng lặp_ (_loop_), giúp chạy hết đoạn mã bên trong thân vòng lặp đến cuối rồi quay lại bắt đầu ngay từ đầu. Để thử nghiệm với vòng lặp, hãy tạo một dự án mới tên là _loops_.

Rust có ba loại vòng lặp: `loop`, `while` và `for`. Hãy thử từng loại một.

<a id="repeating-code-with-loop"></a>

#### Lặp lại mã nguồn với `loop`

Từ khoá `loop` bảo Rust thực thi một khối mã lặp đi lặp lại mãi mãi hoặc cho đến khi bạn ra lệnh dừng một cách tường minh.

Làm ví dụ, hãy sửa file _src/main.rs_ trong thư mục _loops_ của bạn thành như sau:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-32-loop/src/main.rs}}
```

Khi chạy chương trình này, ta sẽ thấy `again!` được in ra liên tục không ngừng cho đến khi ta tự tay dừng chương trình. Hầu hết các terminal hỗ trợ tổ hợp phím <kbd>ctrl</kbd>-<kbd>C</kbd> để ngắt một chương trình đang kẹt trong vòng lặp liên tục. Hãy thử xem:

<!-- manual-regeneration
cd listings/ch03-common-programming-concepts/no-listing-32-loop
cargo run
CTRL-C
-->

```console
$ cargo run
   Compiling loops v0.1.0 (file:///projects/loops)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.08s
     Running `target/debug/loops`
again!
again!
again!
again!
^Cagain!
```

Ký hiệu `^C` biểu thị thời điểm bạn nhấn <kbd>ctrl</kbd>-<kbd>C</kbd>.

Bạn có thể thấy hoặc không thấy từ `again!` được in ra sau `^C`, tuỳ thuộc vào việc mã lệnh đang ở vị trí nào trong vòng lặp khi nhận tín hiệu ngắt.

May mắn thay, Rust cũng cung cấp cách thoát khỏi vòng lặp ngay trong mã nguồn. Bạn có thể đặt từ khoá `break` bên trong vòng lặp để báo cho chương trình biết khi nào cần dừng thực thi vòng lặp. Hãy nhớ lại rằng chúng ta đã làm điều này trong trò chơi đoán số ở mục [“Thoát sau khi đoán đúng”][quitting-after-a-correct-guess]<!--
ignore --> của Chương 2 để thoát chương trình khi người chơi thắng bằng cách đoán đúng con số.

Chúng ta cũng đã dùng `continue` trong trò chơi đoán số; bên trong vòng lặp, từ khoá này bảo chương trình bỏ qua mọi mã còn lại trong lần lặp hiện tại và chuyển sang lần lặp kế tiếp.

<a id="returning-values-from-loops"></a>

#### Trả về giá trị từ vòng lặp

Một trong những công dụng của `loop` là thử lại một thao tác mà bạn biết có thể thất bại, chẳng hạn như kiểm tra xem một thread (*luồng*) đã hoàn thành công việc của nó hay chưa. Bạn cũng có thể cần truyền kết quả của thao tác đó ra khỏi vòng lặp cho phần mã còn lại. Để làm việc này, bạn có thể thêm giá trị muốn trả về ngay sau biểu thức `break` dùng để dừng vòng lặp; giá trị đó sẽ được trả ra khỏi vòng lặp để bạn sử dụng, như minh hoạ dưới đây:

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-33-return-value-from-loop/src/main.rs}}
```

Trước vòng lặp, chúng ta khai báo một biến tên là `counter` và khởi tạo bằng `0`. Sau đó, ta khai báo một biến tên là `result` để giữ giá trị trả về từ vòng lặp. Ở mỗi lần lặp, ta cộng `1` vào biến `counter`, rồi kiểm tra xem `counter` có bằng `10` hay không. Khi điều kiện đúng, ta dùng từ khoá `break` kèm theo giá trị `counter * 2`. Sau vòng lặp, ta dùng dấu chấm phẩy để kết thúc câu lệnh gán giá trị cho `result`. Cuối cùng, ta in ra giá trị trong `result`, trong trường hợp này là `20`.

Bạn cũng có thể dùng `return` từ bên trong vòng lặp. Trong khi `break` chỉ thoát khỏi vòng lặp hiện tại, `return` luôn thoát khỏi hàm hiện tại.

<!-- Old headings. Do not remove or links may break. -->
<a id="loop-labels-to-disambiguate-between-multiple-loops"></a>
<a id="disambiguating-with-loop-labels"></a>

#### Phân biệt bằng nhãn vòng lặp

Nếu bạn có các vòng lặp lồng nhau, `break` và `continue` sẽ áp dụng cho vòng lặp nằm trong cùng tại vị trí đó. Bạn có thể tuỳ chọn gán một _nhãn vòng lặp_ (_loop label_) cho một vòng lặp, rồi dùng nhãn đó với `break` hoặc `continue` để chỉ định rằng các từ khoá này áp dụng cho vòng lặp được gắn nhãn thay vì vòng lặp trong cùng. Nhãn vòng lặp phải bắt đầu bằng một dấu nháy đơn. Dưới đây là ví dụ với hai vòng lặp lồng nhau:

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-32-5-loop-labels/src/main.rs}}
```

Vòng lặp ngoài có nhãn `'counting_up`, và nó sẽ đếm tăng từ 0 đến 2. Vòng lặp trong không có nhãn đếm giảm từ 10 xuống 9. Câu lệnh `break` đầu tiên không chỉ định nhãn sẽ chỉ thoát khỏi vòng lặp bên trong. Câu lệnh `break 'counting_up;` sẽ thoát khỏi vòng lặp bên ngoài. Đoạn mã này in ra:

```console
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-32-5-loop-labels/output.txt}}
```

<!-- Old headings. Do not remove or links may break. -->
<a id="conditional-loops-with-while"></a>
<a id="streamlining-conditional-loops-with-while"></a>

#### Tinh gọn vòng lặp có điều kiện với `while`

Một chương trình thường xuyên cần đánh giá một điều kiện bên trong vòng lặp. Trong khi điều kiện còn là `true`, vòng lặp tiếp tục chạy. Khi điều kiện không còn là `true`, chương trình gọi `break` để dừng vòng lặp. Bạn hoàn toàn có thể cài đặt hành vi như vậy bằng cách kết hợp `loop`, `if`, `else` và `break`; nếu muốn, bạn có thể thử viết ngay trong một chương trình. Tuy nhiên, kiểu lặp này phổ biến đến mức Rust có sẵn một cấu trúc ngôn ngữ dành riêng cho nó, gọi là vòng lặp `while`. Trong Listing 3-3, chúng ta dùng `while` để lặp chương trình ba lần, mỗi lần đếm ngược một số, rồi sau vòng lặp sẽ in ra một thông điệp và thoát.

<Listing number="3-3" file-name="src/main.rs" caption="Sử dụng vòng lặp `while` để chạy mã khi một điều kiện ước lượng ra `true`">

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/listing-03-03/src/main.rs}}
```

</Listing>

Cấu trúc này loại bỏ rất nhiều đoạn mã lồng nhau vốn sẽ cần thiết nếu bạn dùng `loop`, `if`, `else` và `break`, đồng thời giúp mã rõ ràng hơn. Trong khi điều kiện ước lượng ra `true`, đoạn mã sẽ chạy; ngược lại, nó thoát khỏi vòng lặp.

<a id="looping-through-a-collection-with-for"></a>

#### Duyệt qua một tập hợp bằng `for`

Bạn có thể chọn dùng cấu trúc `while` để lặp qua các phần tử của một tập hợp (*collection*), chẳng hạn như array. Ví dụ, vòng lặp trong Listing 3-4 in ra từng phần tử trong array `a`.

<Listing number="3-4" file-name="src/main.rs" caption="Duyệt qua từng phần tử của một tập hợp bằng vòng lặp `while`">

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/listing-03-04/src/main.rs}}
```

</Listing>

Ở đây, đoạn mã đếm tăng qua các phần tử trong array. Nó bắt đầu tại chỉ số `0` rồi lặp cho đến khi chạm tới chỉ số cuối cùng trong array (tức là khi `index < 5` không còn là `true` nữa). Chạy đoạn mã này sẽ in ra mọi phần tử trong array:

```console
{{#include ../listings/ch03-common-programming-concepts/listing-03-04/output.txt}}
```

Cả năm giá trị của array đều xuất hiện trong terminal như mong đợi. Mặc dù tại một thời điểm `index` sẽ đạt tới giá trị `5`, vòng lặp dừng thực thi trước khi cố lấy giá trị thứ sáu từ array.

Tuy nhiên, cách tiếp cận này rất dễ phát sinh lỗi; chúng ta có thể khiến chương trình bị panic nếu giá trị chỉ số hoặc điều kiện kiểm tra không chính xác. Ví dụ, nếu bạn thay đổi định nghĩa của array `a` thành có bốn phần tử nhưng quên cập nhật điều kiện thành `while index < 4`, đoạn mã sẽ panic. Ngoài ra cách này cũng chậm, vì compiler phải thêm mã kiểm tra tại runtime để xem chỉ số có nằm trong giới hạn của array hay không ở mọi lần lặp qua vòng lặp.

Như một giải pháp thay thế ngắn gọn hơn, bạn có thể dùng vòng lặp `for` để thực thi một đoạn mã cho từng phần tử trong tập hợp. Vòng lặp `for` trông giống như đoạn mã trong Listing 3-5.

<Listing number="3-5" file-name="src/main.rs" caption="Duyệt qua từng phần tử của một tập hợp bằng vòng lặp `for`">

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/listing-03-05/src/main.rs}}
```

</Listing>

Khi chạy đoạn mã này, chúng ta sẽ thấy kết quả đầu ra giống hệt Listing 3-4. Quan trọng hơn, giờ đây chúng ta đã tăng độ an toàn cho mã nguồn và loại bỏ nguy cơ xuất hiện các bug có thể xảy ra do đi vượt quá cuối array hoặc đi chưa đủ xa và bỏ sót một số phần tử. Mã máy được sinh ra từ vòng lặp `for` cũng có thể hiệu quả hơn vì chỉ số không cần phải so sánh với độ dài array ở mỗi lần lặp.

Khi dùng vòng lặp `for`, bạn sẽ không cần nhớ phải sửa thêm đoạn mã nào khác nếu bạn thay đổi số lượng giá trị trong array, như bạn phải làm với phương pháp ở Listing 3-4.

Tính an toàn và sự súc tích của vòng lặp `for` khiến nó trở thành cấu trúc vòng lặp được sử dụng phổ biến nhất trong Rust. Ngay cả trong những tình huống bạn muốn chạy một đoạn mã với số lần nhất định, như ví dụ đếm ngược dùng vòng lặp `while` ở Listing 3-3, hầu hết Rustacean cũng sẽ dùng vòng lặp `for`. Cách để làm điều đó là sử dụng một `Range`, được thư viện chuẩn cung cấp, giúp sinh ra tất cả các số liên tiếp bắt đầu từ một số và kết thúc trước một số khác.

Dưới đây là cách viết đoạn đếm ngược bằng vòng lặp `for` cùng một method khác mà ta chưa nhắc tới, `rev`, để đảo ngược dải số (*range*):

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-34-for-range/src/main.rs}}
```

Đoạn mã này trông gọn đẹp hơn hẳn, phải không?

<a id="summary"></a>

## Tổng kết

Bạn đã hoàn thành chương này rồi! Đây là một chương khá dài: bạn đã tìm hiểu về biến, kiểu dữ liệu scalar và compound, hàm, chú thích, biểu thức `if` và vòng lặp! Để thực hành những khái niệm đã thảo luận trong chương này, hãy thử xây dựng các chương trình thực hiện những việc sau:

- Chuyển đổi nhiệt độ giữa độ F (Fahrenheit) và độ C (Celsius).
- Tạo số Fibonacci thứ *n*.
- In lời bài hát Giáng sinh “The Twelve Days of Christmas”, tận dụng tính lặp lại trong bài hát.

Khi bạn đã sẵn sàng đi tiếp, chúng ta sẽ nói về một khái niệm trong Rust vốn _không_ thường tồn tại trong các ngôn ngữ lập trình khác: ownership.

[comparing-the-guess-to-the-secret-number]: ch02-00-guessing-game-tutorial.html#comparing-the-guess-to-the-secret-number
[quitting-after-a-correct-guess]: ch02-00-guessing-game-tutorial.html#quitting-after-a-correct-guess
