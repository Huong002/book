<a id="functions"></a>

## Hàm

Hàm (*function*) xuất hiện rất phổ biến trong mã nguồn Rust. Bạn đã gặp một trong những hàm quan trọng nhất của ngôn ngữ này: hàm `main`, điểm bắt đầu thực thi của nhiều chương trình. Bạn cũng đã thấy từ khoá `fn`, cho phép bạn khai báo các hàm mới.

Mã nguồn Rust sử dụng kiểu đặt tên _snake case_ làm quy ước cho tên hàm và tên biến, theo đó mọi chữ cái đều viết thường và dấu gạch dưới được dùng để ngăn cách các từ. Dưới đây là một chương trình có chứa ví dụ về định nghĩa hàm:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-16-functions/src/main.rs}}
```

Chúng ta định nghĩa một hàm trong Rust bằng cách viết `fn`, theo sau bởi tên hàm và một cặp dấu ngoặc tròn. Cặp dấu ngoặc nhọn cho compiler biết phần thân hàm bắt đầu và kết thúc ở đâu.

Ta có thể gọi bất kỳ hàm nào đã định nghĩa bằng cách viết tên hàm theo sau bởi cặp dấu ngoặc tròn. Vì `another_function` được định nghĩa trong chương trình, nó có thể được gọi từ bên trong hàm `main`. Lưu ý rằng chúng ta đã định nghĩa `another_function` ở _phía sau_ hàm `main` trong mã nguồn; ta cũng hoàn toàn có thể định nghĩa nó ở phía trước. Rust không quan tâm bạn định nghĩa hàm ở đâu, miễn là chúng được định nghĩa ở đâu đó trong một scope mà nơi gọi có thể nhìn thấy.

Hãy tạo một dự án binary mới tên là _functions_ để tìm hiểu sâu hơn về hàm. Đặt ví dụ `another_function` vào file _src/main.rs_ và chạy nó. Bạn sẽ thấy kết quả đầu ra sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-16-functions/output.txt}}
```

Các dòng mã thực thi theo đúng thứ tự xuất hiện trong hàm `main`. Đầu tiên dòng chữ “Hello, world!” được in ra, sau đó `another_function` được gọi và thông điệp của nó được in tiếp theo.

<a id="parameters"></a>

### Tham số

Chúng ta có thể định nghĩa các hàm có _tham số_ (*parameter*), là những biến đặc biệt nằm trong chữ ký của hàm (*function signature*). Khi một hàm có tham số, bạn có thể truyền cho nó các giá trị cụ thể tương ứng với những tham số đó. Về mặt kỹ thuật, các giá trị cụ thể được truyền vào gọi là _đối số_ (*argument*), nhưng trong giao tiếp thông thường, mọi người hay dùng lẫn lộn hai từ _parameter_ và _argument_ cho cả biến trong phần định nghĩa hàm lẫn giá trị cụ thể được truyền vào khi gọi hàm.

Trong phiên bản `another_function` này, chúng ta thêm vào một tham số:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-17-functions-with-parameters/src/main.rs}}
```

Hãy thử chạy chương trình này; bạn sẽ thu được kết quả sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-17-functions-with-parameters/output.txt}}
```

Phần khai báo của `another_function` có một tham số tên là `x`. Kiểu của `x` được chỉ định là `i32`. Khi chúng ta truyền `5` vào `another_function`, macro `println!` sẽ đặt `5` vào vị trí của cặp dấu ngoặc nhọn chứa `x` trong chuỗi định dạng (*format string*).

Trong chữ ký hàm, bạn _bắt buộc_ phải khai báo kiểu dữ liệu cho từng tham số. Đây là một quyết định có chủ đích trong thiết kế của Rust: việc bắt buộc chú thích kiểu trong phần định nghĩa hàm giúp compiler hầu như không bao giờ cần bạn phải chú thích kiểu ở những chỗ khác trong mã nguồn để suy ra bạn đang muốn dùng kiểu gì. Compiler cũng có thể đưa ra các thông báo lỗi hữu ích hơn khi biết rõ hàm kỳ vọng những kiểu dữ liệu nào.

Khi định nghĩa nhiều tham số, hãy ngăn cách các khai báo tham số bằng dấu phẩy, như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-18-functions-with-multiple-parameters/src/main.rs}}
```

Ví dụ này tạo một hàm tên là `print_labeled_measurement` với hai tham số. Tham số đầu tiên tên là `value` và có kiểu `i32`. Tham số thứ hai tên là `unit_label` và có kiểu `char`. Sau đó hàm in ra đoạn văn bản chứa cả `value` lẫn `unit_label`.

Hãy thử chạy đoạn mã này. Thay thế chương trình hiện tại trong file _src/main.rs_ của dự án _functions_ bằng ví dụ trên và chạy bằng `cargo run`:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-18-functions-with-multiple-parameters/output.txt}}
```

Vì chúng ta đã gọi hàm với `5` làm giá trị cho `value` và `'h'` làm giá trị cho `unit_label`, đầu ra của chương trình chứa hai giá trị đó.

<a id="statements-and-expressions"></a>

### Câu lệnh và Biểu thức

Thân hàm được cấu thành từ một chuỗi các *câu lệnh* (*statement*) và có thể kết thúc bằng một *biểu thức* (*expression*). Cho đến nay, các hàm ta đã xem xét chưa có biểu thức kết thúc, nhưng bạn đã thấy một biểu thức nằm bên trong một câu lệnh. Vì Rust là ngôn ngữ dựa trên biểu thức (*expression-based language*), đây là một điểm phân biệt quan trọng cần nắm vững. Nhiều ngôn ngữ khác không có sự phân biệt tương tự, nên hãy cùng xem câu lệnh và biểu thức là gì, cũng như sự khác biệt giữa chúng ảnh hưởng thế nào đến phần thân hàm.

- _Câu lệnh_ (*statement*) là những chỉ thị thực hiện một hành động nào đó và không trả về giá trị.
- _Biểu thức_ (*expression*) ước lượng để tạo ra một giá trị kết quả.

Hãy cùng xem qua một vài ví dụ.

Thực ra chúng ta đã sử dụng câu lệnh và biểu thức rồi. Việc tạo một biến và gán giá trị cho nó bằng từ khoá `let` là một câu lệnh. Trong Listing 3-1, `let y = 6;` là một câu lệnh.

<Listing number="3-1" file-name="src/main.rs" caption="Khai báo hàm `main` chứa một câu lệnh">

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/listing-03-01/src/main.rs}}
```

</Listing>

Định nghĩa hàm cũng là câu lệnh; toàn bộ ví dụ ở trên tự bản thân nó là một câu lệnh. (Tuy nhiên, như chúng ta sẽ thấy ngay sau đây, việc gọi hàm thì không phải là câu lệnh.)

Câu lệnh không trả về giá trị. Do đó, bạn không thể gán một câu lệnh `let` cho một biến khác như đoạn mã dưới đây cố thực hiện; bạn sẽ gặp lỗi:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-19-statements-vs-expressions/src/main.rs}}
```

Khi chạy chương trình này, lỗi bạn nhận được sẽ trông như sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-19-statements-vs-expressions/output.txt}}
```

Câu lệnh `let y = 6` không trả về giá trị, nên chẳng có gì để gán cho `x` cả. Điều này khác với những gì diễn ra trong các ngôn ngữ khác như C và Ruby, nơi phép gán trả về chính giá trị được gán. Trong những ngôn ngữ đó, bạn có thể viết `x = y = 6` để cả `x` và `y` đều mang giá trị `6`; trong Rust thì không như vậy.

Biểu thức ước lượng ra một giá trị và cấu thành phần lớn mã nguồn còn lại mà bạn sẽ viết trong Rust. Hãy xét một phép toán như `5 + 6`, đây là một biểu thức ước lượng ra giá trị `11`. Biểu thức có thể là một phần của câu lệnh: trong Listing 3-1, số `6` trong câu lệnh `let y = 6;` là một biểu thức ước lượng ra giá trị `6`. Gọi một hàm là một biểu thức. Gọi một macro là một biểu thức. Một khối scope mới được tạo bằng cặp dấu ngoặc nhọn cũng là một biểu thức, ví dụ:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-20-blocks-are-expressions/src/main.rs}}
```

Biểu thức này:

```rust,ignore
{
    let x = 3;
    x + 1
}
```

là một khối (*block*) mà trong trường hợp này ước lượng ra giá trị `4`. Giá trị đó được gắn cho `y` như một phần của câu lệnh `let`. Hãy chú ý dòng `x + 1` không có dấu chấm phẩy ở cuối, khác với hầu hết các dòng mã bạn thấy nãy giờ. Biểu thức không bao gồm dấu chấm phẩy kết thúc. Nếu bạn thêm dấu chấm phẩy vào cuối một biểu thức, bạn biến nó thành một câu lệnh, và khi đó nó sẽ không trả về giá trị nữa. Hãy ghi nhớ điều này khi chúng ta tìm hiểu về giá trị trả về của hàm và biểu thức ngay sau đây.

<a id="functions-with-return-values"></a>

### Hàm có giá trị trả về

Hàm có thể trả về giá trị cho đoạn mã gọi nó. Chúng ta không đặt tên cho giá trị trả về, nhưng bắt buộc phải khai báo kiểu của nó sau dấu mũi tên (`->`). Trong Rust, giá trị trả về của hàm đồng nghĩa với giá trị của biểu thức cuối cùng trong khối thân hàm. Bạn có thể trả về sớm khỏi một hàm bằng cách dùng từ khoá `return` kèm theo một giá trị, nhưng hầu hết các hàm đều trả về biểu thức cuối cùng một cách ngầm định. Dưới đây là ví dụ về một hàm trả về giá trị:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-21-function-return-values/src/main.rs}}
```

Không hề có lời gọi hàm, macro, hay thậm chí câu lệnh `let` nào bên trong hàm `five`—chỉ có duy nhất con số `5`. Đó là một hàm hoàn toàn hợp lệ trong Rust. Lưu ý rằng kiểu trả về của hàm cũng được chỉ định là `-> i32`. Hãy thử chạy đoạn mã này; kết quả đầu ra sẽ như sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-21-function-return-values/output.txt}}
```

Số `5` trong `five` là giá trị trả về của hàm, đó là lý do kiểu trả về là `i32`. Hãy xem kỹ hơn một chút. Có hai điểm quan trọng ở đây: Thứ nhất, dòng `let x = five();` cho thấy chúng ta đang dùng giá trị trả về của một hàm để khởi tạo một biến. Vì hàm `five` trả về `5`, dòng mã đó tương đương với dòng sau:

```rust
let x = 5;
```

Thứ hai, hàm `five` không có tham số và có định nghĩa kiểu của giá trị trả về, còn phần thân hàm chỉ có một con số `5` đơn lẻ không có dấu chấm phẩy vì nó là một biểu thức mà ta muốn trả về giá trị của nó.

Hãy xem một ví dụ khác:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-22-function-parameter-and-return/src/main.rs}}
```

Chạy đoạn mã này sẽ in ra `The value of x is: 6`. Nhưng điều gì xảy ra nếu ta đặt dấu chấm phẩy vào cuối dòng chứa `x + 1`, biến nó từ một biểu thức thành một câu lệnh?

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-23-statements-dont-return-values/src/main.rs}}
```

Biên dịch đoạn mã này sẽ sinh ra lỗi như sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-23-statements-dont-return-values/output.txt}}
```

Thông báo lỗi chính, `mismatched types`, chỉ ra vấn đề cốt lõi của đoạn mã này. Định nghĩa của hàm `plus_one` nói rằng nó sẽ trả về một `i32`, nhưng câu lệnh không ước lượng ra giá trị, điều này được biểu thị bằng `()`, tức kiểu unit. Do đó, không có gì được trả về cả, mâu thuẫn với định nghĩa hàm và dẫn đến lỗi. Trong kết quả đầu ra này, Rust cung cấp một thông điệp giúp khắc phục vấn đề: trình biên dịch gợi ý xoá dấu chấm phẩy đi, làm vậy sẽ sửa được lỗi.
