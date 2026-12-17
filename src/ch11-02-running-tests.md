<a id="controlling-how-tests-are-run"></a>

## Kiểm soát cách chạy test

Cũng giống như `cargo run` biên dịch code rồi chạy file binary kết quả, `cargo
test` biên dịch code ở chế độ test và chạy file binary test kết quả. Hành vi mặc
định của file binary do `cargo test` tạo ra là chạy tất cả các bài test song
song (*in parallel*) và thu giữ toàn bộ đầu ra sinh ra trong quá trình chạy
test, ngăn không cho đầu ra đó hiển thị nhằm giúp kết quả kiểm thử dễ đọc hơn.
Tuy nhiên, bạn có thể chỉ định các tuỳ chọn dòng lệnh để thay đổi hành vi mặc
định này.

Một số tuỳ chọn dòng lệnh được truyền cho `cargo test`, và một số tuỳ chọn khác
được truyền cho file binary test kết quả. Để tách biệt hai loại đối số này, bạn
liệt kê các đối số dành cho `cargo test`, tiếp theo là dấu phân tách `--`, rồi
đến các đối số dành cho file binary test. Chạy `cargo test --help` sẽ hiển thị
các tuỳ chọn bạn có thể dùng với `cargo test`, còn chạy `cargo test -- --help`
sẽ hiển thị các tuỳ chọn bạn có thể dùng sau dấu phân tách. Những tuỳ chọn này
cũng được ghi tài liệu trong [phần “Tests” trong _The `rustc` Book_][tests].

[tests]: https://doc.rust-lang.org/rustc/tests/index.html

<a id="running-tests-in-parallel-or-consecutively"></a>

### Chạy test song song hoặc tuần tự

Khi bạn chạy nhiều bài test, theo mặc định chúng sẽ chạy song song bằng các
thread (*luồng*), giúp hoàn thành nhanh hơn và bạn nhận được phản hồi sớm hơn.
Vì các bài test chạy cùng một lúc, bạn phải đảm bảo các bài test của mình không
phụ thuộc lẫn nhau hoặc phụ thuộc vào bất kỳ trạng thái dùng chung nào, kể cả
môi trường dùng chung như thư mục làm việc hiện tại hay các biến môi trường.

Ví dụ, giả sử mỗi bài test của bạn chạy một đoạn code tạo ra một file trên ổ
đĩa tên là _test-output.txt_ và ghi dữ liệu vào file đó. Sau đó, mỗi bài test
đọc dữ liệu trong file đó và khẳng định rằng file chứa một giá trị cụ thể —
mỗi bài test một giá trị khác nhau. Vì các bài test chạy đồng thời, một bài
test có thể ghi đè lên file trong khoảng thời gian giữa lúc một bài test khác
đang ghi và đọc file. Bài test thứ hai sau đó sẽ thất bại, không phải vì code
sai mà vì các bài test đã can thiệp lẫn nhau khi chạy song song. Một giải pháp
là đảm bảo mỗi bài test ghi vào một file khác nhau; một giải pháp khác là chạy
lần lượt từng bài test một.

Nếu bạn không muốn chạy test song song hoặc muốn kiểm soát chi tiết hơn số
lượng thread được sử dụng, bạn có thể truyền cờ `--test-threads` kèm số lượng
thread muốn dùng tới file binary test. Hãy xem ví dụ sau:

```console
$ cargo test -- --test-threads=1
```

Chúng ta đặt số lượng thread chạy test là `1`, báo cho chương trình không sử
dụng tính song song (*parallelism*). Chạy test bằng một thread sẽ mất nhiều
thời gian hơn so với chạy song song, nhưng các bài test sẽ không can thiệp lẫn
nhau nếu chúng dùng chung trạng thái.

<a id="showing-function-output"></a>

### Hiển thị đầu ra của hàm

Theo mặc định, nếu một bài test đạt, thư viện kiểm thử của Rust sẽ thu giữ mọi
thứ được in ra đầu ra chuẩn (*standard output*). Chẳng hạn, nếu ta gọi
`println!` trong một bài test và bài test đó đạt, ta sẽ không thấy kết quả của
`println!` trên terminal; ta chỉ thấy dòng báo rằng bài test đã đạt. Nếu một
bài test thất bại, ta sẽ thấy mọi thứ đã được in ra đầu ra chuẩn kèm với phần
còn lại của thông báo thất bại.

Làm ví dụ, Listing 11-10 có một hàm đơn giản in ra giá trị tham số của nó và
trả về 10, cùng một bài test đạt và một bài test thất bại.

<Listing number="11-10" file-name="src/lib.rs" caption="Các bài test cho một hàm có gọi `println!`">

```rust,panics,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-10/src/lib.rs}}
```

</Listing>

Khi chạy các bài test này bằng `cargo test`, chúng ta sẽ thấy đầu ra như sau:

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-10/output.txt}}
```

Lưu ý rằng không có chỗ nào trong đầu ra này hiển thị `I got the value 4`, vốn
được in ra khi bài test đạt chạy. Đầu ra đó đã bị thu giữ. Đầu ra từ bài test
thất bại, `I got the value 8`, xuất hiện trong phần tóm tắt đầu ra của bài
test, nơi cũng hiển thị nguyên nhân khiến bài test thất bại.

Nếu muốn xem các giá trị được in ra ngay cả với các bài test đạt, chúng ta có
thể bảo Rust hiển thị thêm đầu ra của các bài test thành công bằng cờ
`--show-output`:

```console
$ cargo test -- --show-output
```

Khi chạy lại các bài test trong Listing 11-10 với cờ `--show-output`, ta thấy
đầu ra sau:

```console
{{#include ../listings/ch11-writing-automated-tests/output-only-01-show-output/output.txt}}
```

<a id="running-a-subset-of-tests-by-name"></a>

### Chạy một tập con các bài test theo tên

Chạy toàn bộ bộ test (*test suite*) đôi khi có thể mất rất nhiều thời gian. Nếu
bạn đang làm việc trên code ở một khu vực cụ thể, có thể bạn chỉ muốn chạy các
bài test liên quan đến phần code đó. Bạn có thể chọn những bài test nào sẽ chạy
bằng cách truyền tên bài test bạn muốn chạy làm đối số cho `cargo test`.

Để minh hoạ cách chạy một tập con các bài test, trước tiên ta sẽ tạo ba bài
test cho hàm `add_two` của chúng ta như trong Listing 11-11, rồi chọn ra những
bài test cần chạy.

<Listing number="11-11" file-name="src/lib.rs" caption="Ba bài test với ba tên khác nhau">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-11/src/lib.rs}}
```

</Listing>

Nếu ta chạy các bài test mà không truyền đối số nào, như đã thấy trước đó, tất
cả các bài test sẽ chạy song song:

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-11/output.txt}}
```

<a id="running-single-tests"></a>

#### Chạy từng bài test đơn lẻ

Chúng ta có thể truyền tên của bất kỳ hàm test nào cho `cargo test` để chỉ chạy
riêng bài test đó:

```console
{{#include ../listings/ch11-writing-automated-tests/output-only-02-single-test/output.txt}}
```

Chỉ có bài test tên `one_hundred` được chạy; hai bài test còn lại không khớp
với tên đó. Đầu ra test cho ta biết còn những bài test khác không được chạy
bằng cách hiển thị `2 filtered out` ở cuối.

Chúng ta không thể chỉ định tên của nhiều bài test riêng lẻ theo cách này; chỉ
giá trị đầu tiên truyền cho `cargo test` được sử dụng. Nhưng có một cách khác
để chạy nhiều bài test.

<a id="filtering-to-run-multiple-tests"></a>

#### Lọc để chạy nhiều bài test

Chúng ta có thể chỉ định một phần của tên bài test, và bất kỳ bài test nào có
tên khớp với giá trị đó đều sẽ được chạy. Ví dụ, vì tên của hai bài test có
chứa `add`, ta có thể chạy cả hai bài đó bằng lệnh `cargo test add`:

```console
{{#include ../listings/ch11-writing-automated-tests/output-only-03-multiple-tests/output.txt}}
```

Lệnh này chạy tất cả các bài test có `add` trong tên và lọc bỏ bài test tên
`one_hundred`. Cũng lưu ý rằng tên module chứa bài test trở thành một phần
trong tên của bài test, nên ta có thể chạy tất cả các bài test trong một
module bằng cách lọc theo tên của module đó.

<!-- Old headings. Do not remove or links may break. -->

<a id="ignoring-some-tests-unless-specifically-requested"></a>
<a id="ignoring-tests-unless-specifically-requested"></a>

### Bỏ qua các bài test trừ khi được yêu cầu cụ thể

Đôi khi có một vài bài test tốn rất nhiều thời gian để thực thi, nên bạn có thể
muốn loại trừ chúng trong hầu hết các lần chạy `cargo test`. Thay vì liệt kê
làm đối số tất cả các bài test bạn muốn chạy, bạn có thể gắn chú thích cho các
bài test tốn thời gian bằng attribute `ignore` để loại trừ chúng, như minh hoạ
dưới đây:

<span class="filename">Filename: src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-11-ignore-a-test/src/lib.rs:here}}
```

Ngay sau `#[test]`, chúng ta thêm dòng `#[ignore]` vào bài test muốn loại trừ.
Lúc này khi chạy test, `it_works` sẽ chạy, còn `expensive_test` thì không:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-11-ignore-a-test/output.txt}}
```

Hàm `expensive_test` được liệt kê là `ignored`. Nếu ta muốn chỉ chạy những bài
test bị bỏ qua, ta có thể dùng lệnh `cargo test -- --ignored`:

```console
{{#include ../listings/ch11-writing-automated-tests/output-only-04-running-ignored/output.txt}}
```

Bằng cách kiểm soát bài test nào được chạy, bạn có thể đảm bảo kết quả `cargo
test` trả về nhanh chóng. Khi đến lúc thích hợp để kiểm tra kết quả của các
bài test `ignored` và bạn có thời gian chờ kết quả, bạn có thể chạy `cargo
test -- --ignored`. Nếu bạn muốn chạy tất cả các bài test bất kể chúng có bị
gắn `ignore` hay không, bạn có thể chạy `cargo test -- --include-ignored`.
