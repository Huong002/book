<a id="recoverable-errors-with-result"></a>

## Lỗi có thể phục hồi với `Result`

Phần lớn lỗi đều không nghiêm trọng đến mức buộc chương trình phải dừng hoàn toàn. Đôi khi một hàm thất bại vì lý do mà bạn có thể dễ dàng diễn giải và phản hồi lại. Chẳng hạn, nếu bạn cố mở một file và thao tác đó thất bại vì file chưa tồn tại, có thể bạn muốn tạo file mới thay vì chấm dứt tiến trình.

Hãy nhớ lại từ mục [“Xử lý lỗi tiềm ẩn với `Result`”][handle_failure]<!--
ignore --> ở Chương 2 rằng enum `Result` được định nghĩa với hai variant là `Ok` và `Err` như sau:

```rust
enum Result<T, E> {
    Ok(T),
    Err(E),
}
```

`T` và `E` là các tham số kiểu generic: chúng ta sẽ thảo luận chi tiết hơn về generic trong Chương 10. Điều bạn cần biết ngay lúc này là `T` đại diện cho kiểu của giá trị sẽ được trả về trong trường hợp thành công bên trong variant `Ok`, còn `E` đại diện cho kiểu của lỗi sẽ được trả về trong trường hợp thất bại bên trong variant `Err`. Vì `Result` có các tham số kiểu generic này, chúng ta có thể sử dụng kiểu `Result` và các hàm được định nghĩa trên nó trong nhiều tình huống khác nhau, nơi giá trị thành công và giá trị lỗi cần trả về có thể khác nhau.

Hãy thử gọi một hàm trả về giá trị `Result` vì hàm đó có thể thất bại. Trong Listing 9-3, chúng ta thử mở một file.

<Listing number="9-3" file-name="src/main.rs" caption="Mở một file">

```rust
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-03/src/main.rs}}
```

</Listing>

Kiểu trả về của `File::open` là một `Result<T, E>`. Tham số generic `T` đã được phần triển khai của `File::open` điền bằng kiểu của giá trị thành công là `std::fs::File`, tức một file handle. Kiểu của `E` dùng trong giá trị lỗi là `std::io::Error`. Kiểu trả về này cho biết lời gọi `File::open` có thể thành công và trả về một file handle để ta đọc hoặc ghi. Lời gọi hàm này cũng có thể thất bại: ví dụ, file có thể không tồn tại, hoặc ta không có quyền truy cập file. Hàm `File::open` cần một cách để báo cho chúng ta biết nó đã thành công hay thất bại, đồng thời trả về hoặc là file handle hoặc là thông tin lỗi. Thông tin đó chính là những gì enum `Result` truyền tải.

Trong trường hợp `File::open` thành công, giá trị trong biến `greeting_file_result` sẽ là một thực thể của `Ok` chứa file handle. Trong trường hợp thất bại, giá trị trong `greeting_file_result` sẽ là một thực thể của `Err` chứa thêm thông tin về loại lỗi đã xảy ra.

Chúng ta cần bổ sung thêm vào mã nguồn ở Listing 9-3 để thực hiện các hành động khác nhau tuỳ thuộc vào giá trị mà `File::open` trả về. Listing 9-4 minh hoạ một cách xử lý `Result` bằng một công cụ cơ bản: biểu thức `match` mà chúng ta đã thảo luận ở Chương 6.

<Listing number="9-4" file-name="src/main.rs" caption="Sử dụng biểu thức `match` để xử lý các variant của `Result` có thể được trả về">

```rust,should_panic
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-04/src/main.rs}}
```

</Listing>

Lưu ý rằng giống như enum `Option`, enum `Result` và các variant của nó đã được prelude đưa sẵn vào scope, nên chúng ta không cần viết `Result::` trước các variant `Ok` và `Err` trong các nhánh `match`.

Khi kết quả là `Ok`, đoạn mã này sẽ trả ra giá trị `file` bên trong variant `Ok`, và sau đó ta gán giá trị file handle đó cho biến `greeting_file`. Sau khối `match`, chúng ta có thể dùng file handle này để đọc hoặc ghi.

Nhánh còn lại của `match` xử lý trường hợp ta nhận được giá trị `Err` từ `File::open`. Trong ví dụ này, chúng ta chọn gọi macro `panic!`. Nếu không có file nào tên _hello.txt_ trong thư mục hiện tại và chúng ta chạy đoạn mã này, ta sẽ thấy thông báo lỗi sau từ macro `panic!`:

```console
{{#include ../listings/ch09-error-handling/listing-09-04/output.txt}}
```

Như thường lệ, kết quả này cho chúng ta biết chính xác sự cố gì đã xảy ra.

<a id="matching-on-different-errors"></a>

### Dùng `match` cho các lỗi khác nhau

Đoạn mã trong Listing 9-4 sẽ `panic!` bất kể lý do `File::open` thất bại là gì. Tuy nhiên, chúng ta muốn thực hiện các hành động khác nhau ứng với những nguyên nhân thất bại khác nhau. Nếu `File::open` thất bại vì file không tồn tại, ta muốn tạo file đó và trả về handle tới file mới. Nếu `File::open` thất bại vì bất kỳ lý do nào khác — chẳng hạn vì ta không có quyền mở file — ta vẫn muốn chương trình `panic!` giống như trong Listing 9-4. Để làm điều này, chúng ta thêm một biểu thức `match` lồng bên trong, như minh hoạ ở Listing 9-5.

<Listing number="9-5" file-name="src/main.rs" caption="Xử lý các loại lỗi khác nhau theo những cách khác nhau">

<!-- ignore this test because otherwise it creates hello.txt which causes other
tests to fail lol -->

```rust,ignore
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-05/src/main.rs}}
```

</Listing>

Kiểu của giá trị mà `File::open` trả về bên trong variant `Err` là `io::Error`, một struct do thư viện chuẩn cung cấp. Struct này có method `kind` mà chúng ta có thể gọi để lấy giá trị `io::ErrorKind`. Enum `io::ErrorKind` cũng do thư viện chuẩn cung cấp và có các variant đại diện cho nhiều loại lỗi khác nhau có thể phát sinh từ một thao tác `io`. Variant chúng ta muốn dùng là `ErrorKind::NotFound`, biểu thị rằng file ta đang cố mở chưa tồn tại. Do đó, chúng ta dùng `match` trên `greeting_file_result`, đồng thời lồng thêm một `match` bên trong trên `error.kind()`.

Điều kiện ta muốn kiểm tra trong `match` bên trong là liệu giá trị do `error.kind()` trả về có phải variant `NotFound` của enum `ErrorKind` hay không. Nếu đúng, ta thử tạo file bằng `File::create`. Tuy nhiên, vì `File::create` cũng có thể thất bại, ta cần một nhánh thứ hai trong biểu thức `match` bên trong. Khi không thể tạo file, một thông báo lỗi khác sẽ được in ra. Nhánh thứ hai của `match` bên ngoài vẫn giữ nguyên, nên chương trình sẽ panic với bất kỳ lỗi nào khác ngoài lỗi thiếu file.

<a id="alternatives-to-using-match-with-resultt-e"></a>

> #### Các cách thay thế cho việc dùng `match` với `Result<T, E>`
>
> Thật nhiều `match`! Biểu thức `match` rất hữu ích nhưng cũng mang tính nguyên thuỷ khá thấp. Ở Chương 13, bạn sẽ học về closure, thứ được dùng cùng với nhiều method định nghĩa trên `Result<T, E>`. Những method này có thể giúp mã nguồn ngắn gọn hơn so với dùng `match` khi xử lý các giá trị `Result<T, E>`.
>
> Ví dụ, dưới đây là một cách khác để viết cùng logic như trong Listing 9-5, lần này sử dụng closure và method `unwrap_or_else`:
>
> <!-- CAN'T EXTRACT SEE https://github.com/rust-lang/mdBook/issues/1127 -->
>
> ```rust,ignore
> use std::fs::File;
> use std::io::ErrorKind;
>
> fn main() {
>     let greeting_file = File::open("hello.txt").unwrap_or_else(|error| {
>         if error.kind() == ErrorKind::NotFound {
>             File::create("hello.txt").unwrap_or_else(|error| {
>                 panic!("Problem creating the file: {error:?}");
>             })
>         } else {
>             panic!("Problem opening the file: {error:?}");
>         }
>     });
> }
> ```
>
> Dù đoạn mã này có hành vi y hệt Listing 9-5, nó không chứa bất kỳ biểu thức `match` nào và dễ đọc hơn nhiều. Hãy quay lại ví dụ này sau khi bạn đọc xong Chương 13 và tra cứu method `unwrap_or_else` trong tài liệu thư viện chuẩn. Còn rất nhiều method tương tự khác có thể dọn gọn những biểu thức `match` lồng nhau đồ sộ khi bạn làm việc với lỗi.

<!-- Old headings. Do not remove or links may break. -->

<a id="shortcuts-for-panic-on-error-unwrap-and-expect"></a>
<a id="shortcuts-for-panic-on-error"></a>

#### Các lối tắt để panic khi gặp lỗi

Dùng `match` hoạt động khá ổn, nhưng có thể hơi dài dòng và không phải lúc nào cũng thể hiện rõ ý định. Kiểu `Result<T, E>` có nhiều method hỗ trợ được định nghĩa trên nó để thực hiện những tác vụ cụ thể hơn. Method `unwrap` là một method rút gọn được triển khai y hệt biểu thức `match` mà chúng ta đã viết ở Listing 9-4. Nếu giá trị `Result` là variant `Ok`, `unwrap` sẽ trả về giá trị bên trong `Ok`. Nếu `Result` là variant `Err`, `unwrap` sẽ tự động gọi macro `panic!` giúp ta. Dưới đây là ví dụ về `unwrap` trong thực tế:

<Listing file-name="src/main.rs">

```rust,should_panic
{{#rustdoc_include ../listings/ch09-error-handling/no-listing-04-unwrap/src/main.rs}}
```

</Listing>

Nếu chạy đoạn mã này khi chưa có file _hello.txt_, ta sẽ thấy thông báo lỗi từ lời gọi `panic!` mà method `unwrap` thực hiện:

<!-- manual-regeneration
cd listings/ch09-error-handling/no-listing-04-unwrap
cargo run
copy and paste relevant text
-->

```text
thread 'main' panicked at src/main.rs:4:49:
called `Result::unwrap()` on an `Err` value: Os { code: 2, kind: NotFound, message: "No such file or directory" }
```

Tương tự, method `expect` còn cho phép chúng ta tự chọn thông báo lỗi cho `panic!`. Sử dụng `expect` thay cho `unwrap` và cung cấp thông báo lỗi rõ ràng có thể truyền đạt đúng ý định của bạn, đồng thời giúp việc truy tìm nguồn gốc của một panic trở nên dễ dàng hơn. Cú pháp của `expect` trông như sau:

<Listing file-name="src/main.rs">

```rust,should_panic
{{#rustdoc_include ../listings/ch09-error-handling/no-listing-05-expect/src/main.rs}}
```

</Listing>

Chúng ta dùng `expect` theo cách giống như `unwrap`: để trả về file handle hoặc gọi macro `panic!`. Thông báo lỗi mà `expect` dùng trong lời gọi `panic!` sẽ là tham số mà ta truyền vào `expect`, thay vì thông báo `panic!` mặc định của `unwrap`. Kết quả trông như sau:

<!-- manual-regeneration
cd listings/ch09-error-handling/no-listing-05-expect
cargo run
copy and paste relevant text
-->

```text
thread 'main' panicked at src/main.rs:5:10:
hello.txt should be included in this project: Os { code: 2, kind: NotFound, message: "No such file or directory" }
```

Trong mã nguồn chuẩn production, hầu hết các Rustacean chọn `expect` thay vì `unwrap` và cung cấp thêm ngữ cảnh giải thích tại sao thao tác đó được kỳ vọng sẽ luôn thành công. Bằng cách đó, nếu giả định của bạn có lúc bị chứng minh là sai, bạn sẽ có nhiều thông tin hơn để phục vụ việc debug.

<a id="propagating-errors"></a>

### Lan truyền lỗi

Khi phần triển khai của một hàm gọi tới thứ gì đó có thể thất bại, thay vì tự xử lý lỗi ngay bên trong hàm, bạn có thể trả lỗi đó về cho đoạn mã đã gọi hàm để nó tự quyết định phải làm gì. Kỹ thuật này được gọi là _lan truyền_ (_propagating_) lỗi và trao nhiều quyền kiểm soát hơn cho đoạn mã gọi hàm — nơi có thể có thêm thông tin hoặc logic quyết định cách xử lý lỗi phù hợp hơn những gì bạn có sẵn trong ngữ cảnh của hàm hiện tại.

Ví dụ, Listing 9-6 trình bày một hàm đọc tên người dùng từ một file. Nếu file không tồn tại hoặc không thể đọc, hàm này sẽ trả các lỗi đó về cho đoạn mã đã gọi nó.

<Listing number="9-6" file-name="src/main.rs" caption="Một hàm trả lỗi về cho đoạn mã gọi nó bằng `match`">

<!-- Deliberately not using rustdoc_include here; the `main` function in the
file panics. We do want to include it for reader experimentation purposes, but
don't want to include it for rustdoc testing purposes. -->

```rust
{{#include ../listings/ch09-error-handling/listing-09-06/src/main.rs:here}}
```

</Listing>

Hàm này có thể được viết ngắn gọn hơn nhiều, nhưng ta sẽ bắt đầu bằng việc tự viết thủ công phần lớn mọi thứ để khám phá cơ chế xử lý lỗi; ở phần cuối, chúng ta sẽ xem cách viết ngắn hơn. Trước tiên, hãy nhìn vào kiểu trả về của hàm: `Result<String, io::Error>`. Điều này có nghĩa là hàm đang trả về một giá trị thuộc kiểu `Result<T, E>`, trong đó tham số generic `T` được điền bằng kiểu cụ thể `String` và tham số generic `E` được điền bằng kiểu cụ thể `io::Error`.

Nếu hàm này thành công mà không gặp vấn đề gì, đoạn mã gọi hàm sẽ nhận được một giá trị `Ok` chứa một `String` — chính là `username` mà hàm đã đọc từ file. Nếu hàm gặp bất kỳ trục trặc nào, đoạn mã gọi hàm sẽ nhận được một giá trị `Err` chứa một thực thể `io::Error` cung cấp thêm thông tin về lỗi đã xảy ra. Chúng ta chọn `io::Error` làm kiểu lỗi trả về của hàm này vì đó tình cờ cũng là kiểu giá trị lỗi được trả về từ cả hai thao tác có thể thất bại mà ta gọi trong thân hàm: hàm `File::open` và method `read_to_string`.

Thân hàm bắt đầu bằng việc gọi hàm `File::open`. Sau đó, ta xử lý giá trị `Result` bằng một khối `match` tương tự như `match` ở Listing 9-4. Nếu `File::open` thành công, file handle trong biến pattern `file` sẽ trở thành giá trị của biến mutable `username_file` và hàm tiếp tục chạy. Trong trường hợp `Err`, thay vì gọi `panic!`, chúng ta dùng từ khoá `return` để thoát sớm khỏi toàn bộ hàm và truyền giá trị lỗi từ `File::open` — lúc này nằm trong biến pattern `e` — trả lại cho đoạn mã gọi hàm làm giá trị lỗi của hàm này.

Như vậy, nếu có được file handle trong `username_file`, hàm sẽ tạo một `String` mới trong biến `username` và gọi method `read_to_string` trên file handle ở `username_file` để đọc nội dung file vào `username`. Method `read_to_string` cũng trả về một `Result` vì nó có thể thất bại, ngay cả khi `File::open` đã thành công. Vì thế, ta cần một `match` khác để xử lý `Result` đó: nếu `read_to_string` thành công thì hàm của chúng ta đã thành công, và ta trả về tên người dùng từ file hiện nằm trong `username` được bọc trong `Ok`. Nếu `read_to_string` thất bại, ta trả về giá trị lỗi theo đúng cách ta đã trả về giá trị lỗi trong `match` xử lý kết quả của `File::open`. Tuy nhiên, chúng ta không cần viết tường minh từ khoá `return`, bởi đây là biểu thức cuối cùng trong hàm.

Đoạn mã gọi hàm này sau đó sẽ xử lý việc nhận về hoặc một giá trị `Ok` chứa tên người dùng, hoặc một giá trị `Err` chứa `io::Error`. Quyền quyết định phải làm gì với các giá trị đó hoàn toàn thuộc về đoạn mã gọi hàm. Chẳng hạn, nếu nhận được giá trị `Err`, nó có thể gọi `panic!` và làm chương trình crash, dùng một tên người dùng mặc định, hoặc tìm tên người dùng từ một nguồn khác không phải file. Chúng ta không có đủ thông tin về việc đoạn mã gọi hàm thực sự đang muốn làm gì, nên ta lan truyền toàn bộ thông tin thành công hoặc lỗi lên trên để nó tự xử lý cho phù hợp.

Pattern lan truyền lỗi này phổ biến trong Rust đến mức ngôn ngữ cung cấp sẵn toán tử dấu chấm hỏi `?` để việc này trở nên dễ dàng hơn.

<!-- Old headings. Do not remove or links may break. -->

<a id="a-shortcut-for-propagating-errors-the--operator"></a>
<a id="the--operator-shortcut"></a>

#### Lối tắt với toán tử `?`

Listing 9-7 minh hoạ một cách triển khai `read_username_from_file` có chức năng y hệt Listing 9-6, nhưng sử dụng toán tử `?`.

<Listing number="9-7" file-name="src/main.rs" caption="Một hàm trả lỗi về cho đoạn mã gọi nó bằng toán tử `?`">

<!-- Deliberately not using rustdoc_include here; the `main` function in the
file panics. We do want to include it for reader experimentation purposes, but
don't want to include it for rustdoc testing purposes. -->

```rust
{{#include ../listings/ch09-error-handling/listing-09-07/src/main.rs:here}}
```

</Listing>

Toán tử `?` đặt sau một giá trị `Result` được định nghĩa để hoạt động gần giống hệt các biểu thức `match` mà ta đã viết nhằm xử lý các giá trị `Result` trong Listing 9-6. Nếu giá trị của `Result` là `Ok`, giá trị bên trong `Ok` sẽ được trả ra từ biểu thức này, và chương trình tiếp tục chạy. Nếu giá trị là `Err`, thì `Err` sẽ được trả về từ toàn bộ hàm như thể ta đã dùng từ khoá `return`, nhờ đó giá trị lỗi được lan truyền ra cho đoạn mã gọi hàm.

Có một điểm khác biệt giữa những gì biểu thức `match` ở Listing 9-6 làm và những gì toán tử `?` làm: các giá trị lỗi được áp dụng toán tử `?` sẽ đi qua hàm `from`, vốn được định nghĩa trong trait `From` thuộc thư viện chuẩn để chuyển đổi giá trị từ kiểu này sang kiểu khác. Khi toán tử `?` gọi hàm `from`, kiểu lỗi nhận được sẽ được chuyển đổi thành kiểu lỗi được khai báo trong kiểu trả về của hàm hiện tại. Điều này rất hữu ích khi một hàm trả về một kiểu lỗi duy nhất để đại diện cho mọi khả năng thất bại, ngay cả khi từng phần bên trong có thể thất bại vì nhiều nguyên nhân khác nhau.

Ví dụ, ta có thể sửa hàm `read_username_from_file` trong Listing 9-7 để trả về một kiểu lỗi tự định nghĩa tên là `OurError`. Nếu ta cũng định nghĩa `impl From<io::Error> for OurError` nhằm tạo một thực thể `OurError` từ `io::Error`, thì các toán tử `?` trong thân hàm `read_username_from_file` sẽ tự động gọi `from` và chuyển đổi kiểu lỗi mà ta không cần viết thêm bất kỳ dòng mã nào trong hàm.

Trong ngữ cảnh của Listing 9-7, dấu `?` ở cuối lời gọi `File::open` sẽ trả về giá trị bên trong `Ok` cho biến `username_file`. Nếu lỗi xảy ra, toán tử `?` sẽ thoát sớm khỏi toàn bộ hàm và trả bất kỳ giá trị `Err` nào về cho đoạn mã gọi hàm. Cơ chế tương tự cũng áp dụng cho dấu `?` ở cuối lời gọi `read_to_string`.

Toán tử `?` loại bỏ rất nhiều mã rập khuôn (*boilerplate*) và giúp phần triển khai hàm trở nên đơn giản hơn. Chúng ta thậm chí có thể rút gọn đoạn mã này hơn nữa bằng cách gọi chuỗi các method ngay sau dấu `?`, như trong Listing 9-8.

<Listing number="9-8" file-name="src/main.rs" caption="Gọi nối tiếp các method ngay sau toán tử `?`">

<!-- Deliberately not using rustdoc_include here; the `main` function in the
file panics. We do want to include it for reader experimentation purposes, but
don't want to include it for rustdoc testing purposes. -->

```rust
{{#include ../listings/ch09-error-handling/listing-09-08/src/main.rs:here}}
```

</Listing>

Chúng ta đã dời việc tạo `String` mới trong `username` lên đầu hàm; phần đó không đổi. Thay vì tạo biến `username_file`, ta gọi nối tiếp `read_to_string` trực tiếp lên kết quả của `File::open("hello.txt")?`. Chúng ta vẫn đặt dấu `?` ở cuối lời gọi `read_to_string`, và vẫn trả về một giá trị `Ok` chứa `username` khi cả `File::open` lẫn `read_to_string` đều thành công thay vì trả về lỗi. Chức năng một lần nữa vẫn giống hệt Listing 9-6 và Listing 9-7; đây chỉ là một cách viết khác tiện dụng và gọn gàng hơn.

Listing 9-9 chỉ ra một cách làm đoạn mã này ngắn hơn nữa bằng `fs::read_to_string`.

<Listing number="9-9" file-name="src/main.rs" caption="Dùng `fs::read_to_string` thay cho việc tự mở rồi đọc file">

<!-- Deliberately not using rustdoc_include here; the `main` function in the
file panics. We do want to include it for reader experimentation purposes, but
don't want to include it for rustdoc testing purposes. -->

```rust
{{#include ../listings/ch09-error-handling/listing-09-09/src/main.rs:here}}
```

</Listing>

Đọc toàn bộ file vào một chuỗi là thao tác khá phổ biến, nên thư viện chuẩn cung cấp sẵn hàm tiện lợi `fs::read_to_string` thực hiện trọn gói việc mở file, tạo một `String` mới, đọc nội dung file, đưa nội dung vào `String` đó rồi trả về. Dĩ nhiên, dùng `fs::read_to_string` sẽ không cho chúng ta cơ hội giải thích toàn bộ cơ chế xử lý lỗi, nên ta mới đi theo cách dài dòng hơn trước.

<!-- Old headings. Do not remove or links may break. -->

<a id="where-the--operator-can-be-used"></a>
<a id="where-to-use-the--operator"></a>

#### Có thể dùng toán tử `?` ở đâu

Toán tử `?` chỉ có thể được sử dụng trong những hàm có kiểu trả về tương thích với giá trị mà `?` được áp dụng lên. Lý do là toán tử `?` được định nghĩa để thực hiện trả về sớm một giá trị ra khỏi hàm, theo đúng cách mà biểu thức `match` ở Listing 9-6 đã làm. Trong Listing 9-6, `match` thao tác trên một giá trị `Result`, và nhánh thoát sớm trả về một giá trị `Err(e)`. Kiểu trả về của hàm bắt buộc phải là `Result` để tương thích với lệnh `return` đó.

Trong Listing 9-10, hãy xem lỗi biên dịch chúng ta gặp phải nếu dùng toán tử `?` bên trong một hàm `main` có kiểu trả về không tương thích với kiểu của giá trị ta gắn `?`.

<Listing number="9-10" file-name="src/main.rs" caption="Cố dùng `?` trong hàm `main` trả về `()` sẽ không thể biên dịch.">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-10/src/main.rs}}
```

</Listing>

Đoạn mã này mở một file, một thao tác có thể thất bại. Toán tử `?` đi theo sau giá trị `Result` do `File::open` trả về, nhưng hàm `main` này lại có kiểu trả về là `()`, chứ không phải `Result`. Khi biên dịch đoạn mã trên, chúng ta nhận được thông báo lỗi sau:

```console
{{#include ../listings/ch09-error-handling/listing-09-10/output.txt}}
```

Lỗi này chỉ ra rằng chúng ta chỉ được phép dùng toán tử `?` trong một hàm trả về `Result`, `Option`, hoặc một kiểu khác triển khai `FromResidual`.

Để sửa lỗi này, bạn có hai lựa chọn. Lựa chọn thứ nhất là đổi kiểu trả về của hàm sao cho tương thích với giá trị mà bạn đang áp dụng toán tử `?`, miễn là bạn không bị ràng buộc nào ngăn cản việc đó. Lựa chọn thứ hai là dùng `match` hoặc một trong các method của `Result<T, E>` để xử lý `Result<T, E>` theo cách phù hợp.

Thông báo lỗi trên cũng nhắc đến việc `?` có thể dùng với các giá trị `Option<T>`. Tương tự như khi dùng `?` trên `Result`, bạn chỉ có thể dùng `?` trên `Option` trong một hàm trả về `Option`. Hành vi của toán tử `?` khi gọi trên `Option<T>` cũng tương tự hành vi khi gọi trên `Result<T, E>`: nếu giá trị là `None`, `None` sẽ được trả về sớm khỏi hàm ngay tại điểm đó; nếu giá trị là `Some`, giá trị bên trong `Some` chính là kết quả của biểu thức và hàm tiếp tục chạy. Listing 9-11 là một ví dụ về hàm tìm ký tự cuối cùng của dòng đầu tiên trong đoạn văn bản cho trước.

<Listing number="9-11" caption="Sử dụng toán tử `?` trên một giá trị `Option<T>`">

```rust
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-11/src/main.rs:here}}
```

</Listing>

Hàm này trả về `Option<char>` vì có thể có ký tự ở vị trí đó, nhưng cũng có thể không có. Đoạn mã nhận đối số là string slice `text` và gọi method `lines` trên đó, trả về một iterator duyệt qua các dòng trong chuỗi. Vì muốn kiểm tra dòng đầu tiên, hàm gọi `next` trên iterator để lấy phần tử đầu tiên. Nếu `text` là chuỗi rỗng, lời gọi `next` này sẽ trả về `None`, khi đó chúng ta dùng `?` để dừng lại và trả về `None` từ `last_char_of_first_line`. Nếu `text` không phải chuỗi rỗng, `next` sẽ trả về một giá trị `Some` chứa string slice của dòng đầu tiên trong `text`.

Toán tử `?` trích xuất string slice đó, và ta có thể gọi `chars` trên string slice này để lấy iterator gồm các ký tự của nó. Chúng ta đang quan tâm đến ký tự cuối cùng của dòng đầu tiên, nên ta gọi `last` để trả về phần tử cuối cùng trong iterator. Kết quả này là một `Option` vì dòng đầu tiên vẫn có khả năng là chuỗi rỗng — ví dụ, nếu `text` bắt đầu bằng một dòng trống rồi mới có ký tự ở các dòng sau, như `"\nhi"`. Tuy nhiên, nếu dòng đầu tiên có ký tự cuối cùng, nó sẽ được trả về bên trong variant `Some`. Toán tử `?` ở giữa mang lại cách diễn đạt logic súc tích, cho phép ta triển khai hàm chỉ trên một dòng. Nếu không thể dùng toán tử `?` trên `Option`, chúng ta sẽ phải viết logic này bằng nhiều lời gọi method hơn hoặc bằng một biểu thức `match`.

Lưu ý rằng bạn có thể dùng toán tử `?` trên `Result` trong một hàm trả về `Result`, và có thể dùng toán tử `?` trên `Option` trong một hàm trả về `Option`, nhưng bạn không thể trộn lẫn hai loại này với nhau. Toán tử `?` sẽ không tự động chuyển đổi `Result` thành `Option` hay ngược lại; trong những trường hợp đó, bạn có thể dùng các method như `ok` trên `Result` hoặc `ok_or` trên `Option` để thực hiện việc chuyển đổi một cách tường minh.

Cho đến giờ, mọi hàm `main` chúng ta từng dùng đều trả về `()`. Hàm `main` rất đặc biệt vì nó là điểm vào và điểm thoát của một chương trình thực thi, nên có những quy định nhất định về kiểu trả về để chương trình vận hành đúng như kỳ vọng.

May mắn là `main` cũng có thể trả về một `Result<(), E>`. Listing 9-12 lấy lại đoạn mã từ Listing 9-10, nhưng chúng ta đã đổi kiểu trả về của `main` thành `Result<(), Box<dyn Error>>` và thêm giá trị trả về `Ok(())` ở cuối. Đoạn mã này giờ đây sẽ biên dịch được.

<Listing number="9-12" file-name="src/main.rs" caption="Đổi `main` sang trả về `Result<(), E>` cho phép sử dụng toán tử `?` trên các giá trị `Result`.">

```rust,ignore
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-12/src/main.rs}}
```

</Listing>

Kiểu `Box<dyn Error>` là một trait object, mà chúng ta sẽ nói đến trong mục [“Sử dụng Trait Object để trừu tượng hoá hành vi dùng chung”][trait-objects]<!-- ignore --> ở Chương 18. Hiện tại, bạn có thể hiểu `Box<dyn Error>` nghĩa là “bất kỳ loại lỗi nào”. Việc dùng `?` trên giá trị `Result` trong một hàm `main` có kiểu lỗi `Box<dyn Error>` là hợp lệ vì nó cho phép bất kỳ giá trị `Err` nào được trả về sớm. Dù thân hàm `main` này chỉ trả về lỗi thuộc kiểu `std::io::Error`, nhưng nhờ khai báo `Box<dyn Error>`, chữ ký hàm sẽ tiếp tục đúng ngay cả khi ta bổ sung thêm các đoạn mã khác có thể trả về những kiểu lỗi khác vào thân `main`.

Khi một hàm `main` trả về `Result<(), E>`, chương trình thực thi sẽ thoát với mã giá trị `0` nếu `main` trả về `Ok(())` và thoát với một giá trị khác 0 nếu `main` trả về giá trị `Err`. Các chương trình thực thi viết bằng C trả về số nguyên khi kết thúc: chương trình thoát thành công trả về số nguyên `0`, còn chương trình gặp lỗi trả về một số nguyên khác `0`. Rust cũng trả về số nguyên từ các chương trình thực thi để tương thích với quy ước này.

Hàm `main` có thể trả về bất kỳ kiểu nào triển khai [trait `std::process::Termination`][termination]<!-- ignore -->, vốn chứa một hàm `report` trả về `ExitCode`. Hãy tham khảo tài liệu thư viện chuẩn để biết thêm thông tin về cách triển khai trait `Termination` cho các kiểu dữ liệu của riêng bạn.

Sau khi đã thảo luận chi tiết về việc gọi `panic!` hay trả về `Result`, hãy quay lại chủ đề làm thế nào để quyết định cách nào phù hợp trong từng tình huống cụ thể.

[handle_failure]: ch02-00-guessing-game-tutorial.html#handling-potential-failure-with-result
[trait-objects]: ch18-02-trait-objects.html#using-trait-objects-to-abstract-over-shared-behavior
[termination]: ../std/process/trait.Termination.html
