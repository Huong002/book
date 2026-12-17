<a id="test-organization"></a>

## Tổ chức test

Như đã đề cập ở đầu chương, kiểm thử là một lĩnh vực phức tạp, và mỗi người có
thể sử dụng thuật ngữ cũng như cách tổ chức khác nhau. Cộng đồng Rust phân chia
test thành hai nhóm chính: unit test và integration test. _Unit test_ (*kiểm
thử đơn vị*) là các bài test nhỏ và tập trung hơn, kiểm thử từng module một
cách cô lập và có thể kiểm thử các giao diện private. _Integration test_ (*kiểm
thử tích hợp*) nằm hoàn toàn bên ngoài library của bạn và sử dụng code của bạn
theo đúng cách mà bất kỳ đoạn code bên ngoài nào khác sẽ dùng — chỉ sử dụng
public interface và có thể kiểm thử nhiều module trong mỗi bài test.

Việc viết cả hai loại test đều quan trọng để đảm bảo các thành phần trong
library hoạt động đúng như kỳ vọng, cả khi đứng riêng lẻ lẫn khi kết hợp với
nhau.

<a id="unit-tests"></a>

### Unit Test

Mục đích của unit test là kiểm thử từng đơn vị code tách biệt khỏi phần còn lại
của chương trình để nhanh chóng xác định chính xác chỗ nào code đang chạy đúng
và chỗ nào không như kỳ vọng. Bạn sẽ đặt các unit test trong thư mục _src_,
ngay bên trong từng file chứa phần code mà chúng kiểm thử. Quy ước chung là
tạo một module tên `tests` trong mỗi file để chứa các hàm test và gắn chú thích
`cfg(test)` cho module đó.

<a id="the-tests-module-and-cfgtest"></a>

#### Module `tests` và `#[cfg(test)]`

Chú thích `#[cfg(test)]` trên module `tests` báo cho Rust biết chỉ biên dịch và
chạy phần code test khi bạn chạy `cargo test`, chứ không biên dịch khi chạy
`cargo build`. Điều này giúp tiết kiệm thời gian biên dịch khi bạn chỉ muốn
build library và tiết kiệm dung lượng trong thành phẩm biên dịch vì các bài
test không bị gộp vào. Bạn sẽ thấy rằng vì integration test nằm trong một thư
mục riêng nên chúng không cần chú thích `#[cfg(test)]`. Tuy nhiên, vì unit test
nằm chung file với phần code chính, bạn cần dùng `#[cfg(test)]` để chỉ định
rằng chúng không được đưa vào kết quả biên dịch.

Hãy nhớ lại rằng khi tạo dự án `adder` mới ở phần đầu chương này, Cargo đã tự
động sinh ra đoạn code sau cho chúng ta:

<span class="filename">Filename: src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-01/src/lib.rs}}
```

Trên module `tests` được sinh tự động, attribute `cfg` là viết tắt của
_configuration_ (*cấu hình*) và báo cho Rust biết item đứng ngay sau chỉ nên
được đưa vào khi thoả mãn một tuỳ chọn cấu hình nhất định. Trong trường hợp
này, tuỳ chọn cấu hình là `test`, do Rust cung cấp để phục vụ việc biên dịch và
chạy test. Nhờ sử dụng attribute `cfg`, Cargo chỉ biên dịch code test khi chúng
ta chủ động chạy test bằng `cargo test`. Điều này bao gồm cả những hàm hỗ trợ
(*helper function*) có thể nằm trong module này, bên cạnh các hàm được gắn chú
thích `#[test]`.

<!-- Old headings. Do not remove or links may break. -->

<a id="testing-private-functions"></a>
<a id="private-function-tests"></a>

#### Kiểm thử hàm private

Trong cộng đồng kiểm thử vẫn có nhiều tranh luận về việc liệu có nên kiểm thử
trực tiếp các hàm private hay không, và một số ngôn ngữ khác khiến việc kiểm
thử hàm private trở nên khó khăn hoặc bất khả thi. Dù bạn theo trường phái
kiểm thử nào, các quy tắc về phạm vi hiển thị (*privacy rules*) của Rust đều
cho phép bạn kiểm thử các hàm private. Hãy xét đoạn code trong Listing 11-12 với
hàm private `internal_adder`.

<Listing number="11-12" file-name="src/lib.rs" caption="Kiểm thử một hàm private">

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-12/src/lib.rs}}
```

</Listing>

Lưu ý rằng hàm `internal_adder` không được đánh dấu `pub`. Test cũng chỉ là
code Rust, và module `tests` cũng chỉ là một module bình thường. Như chúng ta
đã thảo luận trong phần [“Đường dẫn để tham chiếu tới một item trong cây
Module”][paths]<!-- ignore -->, các item trong module con có thể sử dụng các
item trong các module tổ tiên của nó. Trong bài test này, chúng ta đưa toàn bộ
các item thuộc về module cha của `tests` vào scope bằng `use super::*`, và sau
đó bài test có thể gọi `internal_adder`. Nếu bạn cho rằng không nên kiểm thử
các hàm private, Rust cũng không có gì ép buộc bạn phải làm vậy.

<a id="integration-tests"></a>

### Integration Test

Trong Rust, integration test nằm hoàn toàn bên ngoài library của bạn. Chúng sử
dụng library theo đúng cách bất kỳ đoạn code nào khác dùng nó, nghĩa là chúng
chỉ có thể gọi các hàm thuộc public API của library. Mục đích của integration
test là kiểm tra xem nhiều phần trong library có phối hợp trơn tru với nhau hay
không. Những đơn vị code hoạt động tốt khi đứng riêng lẻ vẫn có thể nảy sinh
vấn đề khi tích hợp lại, vì vậy độ phủ kiểm thử cho phần code đã tích hợp cũng
rất quan trọng. Để tạo integration test, trước hết bạn cần một thư mục _tests_.

<a id="the-tests-directory"></a>

#### Thư mục _tests_

Chúng ta tạo một thư mục _tests_ ở cấp cao nhất của thư mục dự án, nằm ngay
cạnh _src_. Cargo biết phải tìm các file integration test trong thư mục này.
Sau đó bạn có thể tạo bao nhiêu file test tuỳ thích, và Cargo sẽ biên dịch mỗi
file thành một crate riêng biệt.

Hãy tạo một integration test. Với đoạn code ở Listing 11-12 vẫn nằm trong file
_src/lib.rs_, hãy tạo thư mục _tests_ rồi tạo một file mới tên là
_tests/integration_test.rs_. Cấu trúc thư mục của bạn lúc này sẽ trông như
sau:

```text
adder
├── Cargo.lock
├── Cargo.toml
├── src
│   └── lib.rs
└── tests
    └── integration_test.rs
```

Nhập đoạn code trong Listing 11-13 vào file _tests/integration_test.rs_.

<Listing number="11-13" file-name="tests/integration_test.rs" caption="Một integration test cho một hàm trong crate `adder`">

```rust,ignore
{{#rustdoc_include ../listings/ch11-writing-automated-tests/listing-11-13/tests/integration_test.rs}}
```

</Listing>

Mỗi file trong thư mục _tests_ là một crate riêng biệt, nên ta cần đưa library
của mình vào scope của từng crate test. Vì lý do đó, ta thêm `use
adder::add_two;` ở đầu file — điều mà chúng ta không cần làm trong unit test.

Chúng ta không cần gắn chú thích `#[cfg(test)]` cho bất kỳ đoạn code nào trong
_tests/integration_test.rs_. Cargo xử lý đặc biệt đối với thư mục _tests_ và
chỉ biên dịch các file trong thư mục này khi ta chạy `cargo test`. Hãy chạy
`cargo test` ngay bây giờ:

```console
{{#include ../listings/ch11-writing-automated-tests/listing-11-13/output.txt}}
```

Ba phần của kết quả đầu ra bao gồm các unit test, integration test và doc test.
Lưu ý rằng nếu bất kỳ bài test nào trong một phần bị thất bại, các phần tiếp
theo sẽ không được chạy. Ví dụ, nếu một unit test thất bại, sẽ không có đầu ra
nào cho integration test và doc test, vì những bài test đó chỉ chạy khi toàn bộ
unit test đều đạt.

Phần đầu tiên dành cho unit test giống như những gì ta đã thấy: một dòng cho mỗi
unit test (một bài tên `internal` mà ta đã thêm ở Listing 11-12) và sau đó là
một dòng tổng kết cho unit test.

Phần integration test bắt đầu bằng dòng `Running tests/integration_test.rs`.
Tiếp theo là một dòng cho từng hàm test trong file integration test đó và một
dòng tổng kết kết quả của integration test ngay trước khi phần `Doc-tests
adder` bắt đầu.

Mỗi file integration test có một phần riêng trong đầu ra, vì vậy nếu ta thêm
nhiều file hơn vào thư mục _tests_, sẽ có thêm nhiều phần integration test tương
ứng.

Chúng ta vẫn có thể chạy một hàm integration test cụ thể bằng cách truyền tên
của hàm test đó làm đối số cho `cargo test`. Để chạy toàn bộ các bài test trong
một file integration test cụ thể, hãy dùng đối số `--test` của `cargo test`
theo sau bởi tên file:

```console
{{#include ../listings/ch11-writing-automated-tests/output-only-05-single-integration/output.txt}}
```

Lệnh này chỉ chạy các bài test trong file _tests/integration_test.rs_.

<a id="submodules-in-integration-tests"></a>

#### Module con trong Integration Test

Khi bạn thêm nhiều integration test hơn, bạn có thể muốn tạo thêm nhiều file
trong thư mục _tests_ để dễ tổ chức; ví dụ, bạn có thể nhóm các hàm test theo
tính năng mà chúng đang kiểm thử. Như đã đề cập trước đó, mỗi file trong thư
mục _tests_ được biên dịch thành một crate riêng biệt — điều này hữu ích để tạo
ra các scope tách biệt nhằm mô phỏng sát hơn cách người dùng cuối sẽ sử dụng
crate của bạn. Tuy nhiên, điều này đồng nghĩa các file trong thư mục _tests_
không có cùng hành vi với các file trong _src_, như bạn đã học ở Chương 7 về
cách tách code ra các module và file.

Hành vi khác biệt của các file trong thư mục _tests_ thể hiện rõ nhất khi bạn
có một tập các hàm hỗ trợ dùng chung cho nhiều file integration test, và bạn
thử làm theo các bước trong phần [“Tách các Module ra nhiều file khác
nhau”][separating-modules-into-files]<!-- ignore --> của Chương 7 để tách chúng
vào một module dùng chung. Chẳng hạn, nếu chúng ta tạo _tests/common.rs_ và đặt
một hàm tên `setup` vào đó, ta có thể đưa vào `setup` những đoạn code cần gọi
từ nhiều hàm test trong nhiều file test khác nhau:

<span class="filename">Filename: tests/common.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-12-shared-test-code-problem/tests/common.rs}}
```

Khi chạy lại test, ta sẽ thấy một phần mới trong đầu ra test dành cho file
_common.rs_, mặc dù file này không chứa bất kỳ hàm test nào và ta cũng chưa gọi
hàm `setup` từ bất cứ đâu:

```console
{{#include ../listings/ch11-writing-automated-tests/no-listing-12-shared-test-code-problem/output.txt}}
```

Việc `common` xuất hiện trong kết quả test với dòng `running 0 tests` không
phải điều chúng ta muốn. Ta chỉ muốn chia sẻ một ít code với các file
integration test khác thôi. Để tránh việc `common` xuất hiện trong đầu ra
test, thay vì tạo _tests/common.rs_, chúng ta sẽ tạo _tests/common/mod.rs_.
Cấu trúc thư mục dự án lúc này trông như sau:

```text
├── Cargo.lock
├── Cargo.toml
├── src
│   └── lib.rs
└── tests
    ├── common
    │   └── mod.rs
    └── integration_test.rs
```

Đây là quy ước đặt tên cũ hơn mà Rust vẫn hỗ trợ như chúng ta đã nhắc tới ở
phần [“Đường dẫn file thay thế”][alt-paths]<!-- ignore --> trong Chương 7. Đặt
tên file theo cách này sẽ báo cho Rust không coi module `common` là một file
integration test. Khi chúng ta chuyển code của hàm `setup` vào
_tests/common/mod.rs_ và xoá file _tests/common.rs_, phần đầu ra tương ứng
trong kết quả test sẽ không còn xuất hiện nữa. Các file nằm trong thư mục con
của thư mục _tests_ sẽ không bị biên dịch như các crate riêng lẻ hay có phần
riêng trong đầu ra test.

Sau khi đã tạo _tests/common/mod.rs_, chúng ta có thể dùng nó từ bất kỳ file
integration test nào như một module. Dưới đây là ví dụ gọi hàm `setup` từ bài
test `it_adds_two` trong _tests/integration_test.rs_:

<span class="filename">Filename: tests/integration_test.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch11-writing-automated-tests/no-listing-13-fix-shared-test-code-problem/tests/integration_test.rs}}
```

Lưu ý rằng khai báo `mod common;` giống hệt khai báo module mà ta đã minh hoạ
trong Listing 7-21. Sau đó, trong hàm test, chúng ta có thể gọi hàm
`common::setup()`.

<a id="integration-tests-for-binary-crates"></a>

#### Integration Test cho Binary Crate

Nếu dự án của chúng ta là một binary crate chỉ chứa file _src/main.rs_ mà
không có file _src/lib.rs_, chúng ta không thể tạo integration test trong thư
mục _tests_ rồi đưa các hàm định nghĩa trong _src/main.rs_ vào scope bằng câu
lệnh `use`. Chỉ có library crate mới phơi bày các hàm để những crate khác có
thể dùng; còn binary crate được tạo ra để tự chạy độc lập.

Đây là một trong những lý do các dự án Rust cung cấp file binary thường có một
file _src/main.rs_ gọn nhẹ chỉ gọi phần logic nằm trong file _src/lib.rs_. Với
cấu trúc đó, integration test _có thể_ kiểm thử library crate bằng `use` để đưa
các chức năng quan trọng vào sử dụng. Nếu các chức năng quan trọng hoạt động
đúng, phần code ít ỏi trong file _src/main.rs_ cũng sẽ hoạt động theo, và phần
code ít ỏi đó không cần phải viết test riêng.

<a id="summary"></a>

## Tóm tắt

Các tính năng kiểm thử của Rust cung cấp một cách để đặc tả cách code nên vận
hành nhằm đảm bảo nó tiếp tục chạy đúng như bạn kỳ vọng, ngay cả khi bạn thực
hiện các thay đổi. Unit test kiểm thử riêng rẽ từng phần khác nhau của một
library và có thể kiểm thử các chi tiết cài đặt private. Integration test kiểm
tra xem nhiều phần của library có phối hợp đúng với nhau hay không, và chúng
dùng public API của library để kiểm thử code theo đúng cách code bên ngoài sẽ
gọi nó. Mặc dù hệ thống kiểu và các quy tắc ownership của Rust giúp ngăn chặn
một số loại bug, các bài test vẫn rất quan trọng để giảm thiểu những bug logic
liên quan đến hành vi kỳ vọng của code.

Hãy kết hợp những kiến thức bạn vừa học trong chương này và các chương trước đó
để cùng thực hiện một dự án thực tế!

[paths]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html
[separating-modules-into-files]: ch07-05-separating-modules-into-different-files.html
[alt-paths]: ch07-05-separating-modules-into-different-files.html#alternate-file-paths
