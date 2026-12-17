<a id="cargo-workspaces"></a>

## Cargo Workspace

Ở Chương 12, chúng ta đã xây dựng một package bao gồm một binary crate và một
library crate. Khi dự án phát triển, bạn có thể thấy library crate ngày càng
lớn dần và muốn tách package của mình thành nhiều library crate hơn nữa. Cargo
cung cấp một tính năng gọi là _workspace_ giúp quản lý nhiều package có liên
quan được phát triển song hành với nhau.

<a id="creating-a-workspace"></a>

### Tạo một workspace

Một _workspace_ là tập hợp các package dùng chung một file _Cargo.lock_ và một
thư mục đầu ra. Hãy cùng tạo một dự án sử dụng workspace — chúng ta sẽ viết
đoạn code thật đơn giản để tập trung vào cấu trúc của workspace. Có nhiều cách
tổ chức một workspace, nên ở đây chúng ta chỉ minh hoạ một cách phổ biến. Chúng
ta sẽ tạo một workspace gồm một binary và hai thư viện. Binary đảm nhiệm chức
năng chính và sẽ phụ thuộc vào hai thư viện này. Một thư viện cung cấp hàm
`add_one` và thư viện còn lại cung cấp hàm `add_two`. Ba crate này sẽ cùng nằm
trong một workspace. Chúng ta bắt đầu bằng việc tạo một thư mục mới cho
workspace:

```console
$ mkdir add
$ cd add
```

Tiếp theo, trong thư mục _add_, chúng ta tạo file _Cargo.toml_ dùng để cấu hình
toàn bộ workspace. File này sẽ không có mục `[package]`. Thay vào đó, nó bắt
đầu bằng mục `[workspace]` cho phép chúng ta thêm các thành viên vào workspace.
Chúng ta cũng chủ động sử dụng phiên bản thuật toán phân giải (*resolver*) mới
nhất của Cargo trong workspace bằng cách đặt giá trị `resolver` thành `"3"`:

<span class="filename">Filename: Cargo.toml</span>

```toml
{{#include ../listings/ch14-more-about-cargo/no-listing-01-workspace/add/Cargo.toml}}
```

Tiếp theo, chúng ta tạo binary crate `adder` bằng cách chạy `cargo new` bên
trong thư mục _add_:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/output-only-01-adder-crate/add
remove `members = ["adder"]` from Cargo.toml
rm -rf adder
cargo new adder
copy output below
-->

```console
$ cargo new adder
     Created binary (application) `adder` package
      Adding `adder` as member of workspace at `file:///projects/add`
```

Việc chạy `cargo new` bên trong một workspace cũng tự động thêm package vừa
tạo vào khoá `members` trong định nghĩa `[workspace]` ở file _Cargo.toml_ của
workspace, như thế này:

```toml
{{#include ../listings/ch14-more-about-cargo/output-only-01-adder-crate/add/Cargo.toml}}
```

Đến đây, chúng ta có thể build workspace bằng cách chạy `cargo build`. Các file
trong thư mục _add_ của bạn sẽ trông như sau:

```text
├── Cargo.lock
├── Cargo.toml
├── adder
│   ├── Cargo.toml
│   └── src
│       └── main.rs
└── target
```

Workspace có một thư mục _target_ duy nhất ở tầng cao nhất để chứa tất cả các
sản phẩm biên dịch; package `adder` không có thư mục _target_ riêng. Ngay cả
khi chạy `cargo build` từ bên trong thư mục _adder_, các sản phẩm biên dịch vẫn
được đặt vào _add/target_ thay vì _add/adder/target_. Cargo tổ chức thư mục
_target_ trong workspace như vậy vì các crate trong workspace được thiết kế để
phụ thuộc lẫn nhau. Nếu mỗi crate có một thư mục _target_ riêng, từng crate sẽ
phải biên dịch lại mọi crate khác trong workspace để đặt kết quả vào thư mục
_target_ của riêng nó. Nhờ dùng chung một thư mục _target_, các crate tránh được
việc biên dịch lại không cần thiết.

<a id="creating-the-second-package-in-the-workspace"></a>

### Tạo package thứ hai trong workspace

Tiếp theo, hãy tạo một package thành viên nữa trong workspace và đặt tên là
`add_one`. Tạo một library crate mới tên là `add_one`:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/output-only-02-add-one/add
remove `"add_one"` from `members` list in Cargo.toml
rm -rf add_one
cargo new add_one --lib
copy output below
-->

```console
$ cargo new add_one --lib
     Created library `add_one` package
      Adding `add_one` as member of workspace at `file:///projects/add`
```

File _Cargo.toml_ ở tầng cao nhất giờ đây sẽ bao gồm đường dẫn _add_one_ trong
danh sách `members`:

<span class="filename">Filename: Cargo.toml</span>

```toml
{{#include ../listings/ch14-more-about-cargo/no-listing-02-workspace-with-two-crates/add/Cargo.toml}}
```

Thư mục _add_ của bạn lúc này sẽ có các thư mục và file sau:

```text
├── Cargo.lock
├── Cargo.toml
├── add_one
│   ├── Cargo.toml
│   └── src
│       └── lib.rs
├── adder
│   ├── Cargo.toml
│   └── src
│       └── main.rs
└── target
```

Trong file _add_one/src/lib.rs_, hãy thêm hàm `add_one`:

<span class="filename">Filename: add_one/src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch14-more-about-cargo/no-listing-02-workspace-with-two-crates/add/add_one/src/lib.rs}}
```

Bây giờ chúng ta có thể để package `adder` chứa binary của mình phụ thuộc vào
package `add_one` chứa thư viện. Trước tiên, chúng ta cần thêm một path
dependency tới `add_one` vào _adder/Cargo.toml_.

<span class="filename">Filename: adder/Cargo.toml</span>

```toml
{{#include ../listings/ch14-more-about-cargo/no-listing-02-workspace-with-two-crates/add/adder/Cargo.toml:6:7}}
```

Cargo không tự mặc định rằng các crate trong workspace sẽ phụ thuộc vào nhau,
nên chúng ta cần khai báo tường minh các mối quan hệ phụ thuộc.

Tiếp theo, hãy sử dụng hàm `add_one` (từ crate `add_one`) trong crate `adder`.
Mở file _adder/src/main.rs_ và sửa hàm `main` để gọi hàm `add_one`, như trong
Listing 14-7.

<Listing number="14-7" file-name="adder/src/main.rs" caption="Sử dụng library crate `add_one` từ crate `adder`">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-07/add/adder/src/main.rs}}
```

</Listing>

Hãy build workspace bằng cách chạy `cargo build` trong thư mục _add_ ở tầng cao
nhất!

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/listing-14-07/add
cargo build
copy output below; the output updating script doesn't handle subdirectories in paths properly
-->

```console
$ cargo build
   Compiling add_one v0.1.0 (file:///projects/add/add_one)
   Compiling adder v0.1.0 (file:///projects/add/adder)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.22s
```

Để chạy binary crate từ thư mục _add_, chúng ta có thể chỉ định package muốn
chạy trong workspace bằng đối số `-p` kèm tên package với lệnh `cargo run`:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/listing-14-07/add
cargo run -p adder
copy output below; the output updating script doesn't handle subdirectories in paths properly
-->

```console
$ cargo run -p adder
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.00s
     Running `target/debug/adder`
Hello, world! 10 plus one is 11!
```

Lệnh này chạy đoạn code trong _adder/src/main.rs_, vốn phụ thuộc vào crate
`add_one`.

<!-- Old headings. Do not remove or links may break. -->

<a id="depending-on-an-external-package-in-a-workspace"></a>
<a id="depending-on-an-external-package"></a>

### Phụ thuộc vào một package bên ngoài

Lưu ý rằng workspace chỉ có duy nhất một file _Cargo.lock_ ở tầng cao nhất,
thay vì có một file _Cargo.lock_ riêng trong thư mục của từng crate. Điều này
đảm bảo mọi crate đều sử dụng cùng một phiên bản cho tất cả các dependency. Nếu
chúng ta thêm package `rand` vào cả hai file _adder/Cargo.toml_ và
_add_one/Cargo.toml_, Cargo sẽ phân giải cả hai về cùng một phiên bản của
`rand` và ghi lại vào file _Cargo.lock_ duy nhất đó. Việc đảm bảo tất cả các
crate trong workspace dùng chung một bộ dependency đồng nghĩa với việc các
crate sẽ luôn tương thích với nhau. Hãy thêm crate `rand` vào mục
`[dependencies]` trong file _add_one/Cargo.toml_ để chúng ta có thể dùng crate
`rand` trong crate `add_one`:

<!-- When updating the version of `rand` used, also update the version of
`rand` used in these files so they all match:

* ch01-01-installation.md
* ch02-00-guessing-game-tutorial.md
* ch07-04-bringing-paths-into-scope-with-the-use-keyword.md
-->

<span class="filename">Filename: add_one/Cargo.toml</span>

```toml
{{#include ../listings/ch14-more-about-cargo/no-listing-03-workspace-with-external-dependency/add/add_one/Cargo.toml:6:7}}
```

Giờ đây chúng ta có thể thêm `use rand;` vào file _add_one/src/lib.rs_, và khi
build toàn bộ workspace bằng lệnh `cargo build` trong thư mục _add_, Cargo sẽ
kéo về và biên dịch crate `rand`. Chúng ta sẽ nhận được một cảnh báo vì chưa sử
dụng tới `rand` đã đưa vào scope:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/no-listing-03-workspace-with-external-dependency/add
cargo build
copy output below; the output updating script doesn't handle subdirectories in paths properly
-->

```console
$ cargo build
    Updating crates.io index
  Downloaded rand v0.10.1
   --snip--
   Compiling rand v0.10.1
   Compiling add_one v0.1.0 (file:///projects/add/add_one)
warning: unused import: `rand`
 --> add_one/src/lib.rs:1:5
  |
1 | use rand;
  |     ^^^^
  |
  = note: `#[warn(unused_imports)]` (part of `#[warn(unused)]`) on by default

warning: `add_one` (lib) generated 1 warning (run `cargo fix --lib -p add_one` to apply 1 suggestion)
   Compiling adder v0.1.0 (file:///projects/add/adder)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.95s
```

File _Cargo.lock_ ở tầng cao nhất lúc này đã chứa thông tin về sự phụ thuộc
của `add_one` vào `rand`. Tuy nhiên, dù `rand` đã được dùng ở một nơi trong
workspace, chúng ta không thể sử dụng nó ở các crate khác trong workspace trừ
phi cũng thêm `rand` vào file _Cargo.toml_ của những crate đó. Chẳng hạn, nếu
thêm `use rand;` vào file _adder/src/main.rs_ của package `adder`, chúng ta sẽ
gặp lỗi:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/output-only-03-use-rand/add
cargo build
copy output below; the output updating script doesn't handle subdirectories in paths properly
-->

```console
$ cargo build
  --snip--
   Compiling adder v0.1.0 (file:///projects/add/adder)
error[E0432]: unresolved import `rand`
 --> adder/src/main.rs:2:5
  |
2 | use rand;
  |     ^^^^ no external crate `rand`
```

Để khắc phục, hãy sửa file _Cargo.toml_ của package `adder` và khai báo rằng
`rand` cũng là một dependency của nó. Khi build package `adder`, Cargo sẽ thêm
`rand` vào danh sách các dependency cho `adder` trong _Cargo.lock_, nhưng sẽ
không tải thêm bản sao nào của `rand`. Cargo sẽ đảm bảo mọi crate thuộc mọi
package trong workspace dùng package `rand` đều dùng chung một phiên bản miễn là
chúng chỉ định các phiên bản `rand` tương thích với nhau, giúp tiết kiệm dung
lượng và đảm bảo các crate trong workspace luôn tương thích với nhau.

Nếu các crate trong workspace chỉ định các phiên bản không tương thích của cùng
một dependency, Cargo sẽ phân giải riêng từng phiên bản nhưng vẫn cố gắng giữ
số lượng phiên bản được phân giải ở mức ít nhất có thể.

<a id="adding-a-test-to-a-workspace"></a>

### Thêm test vào workspace

Để cải tiến thêm nữa, hãy thêm một bài kiểm thử cho hàm `add_one::add_one` bên
trong crate `add_one`:

<span class="filename">Filename: add_one/src/lib.rs</span>

```rust,noplayground
{{#rustdoc_include ../listings/ch14-more-about-cargo/no-listing-04-workspace-with-tests/add/add_one/src/lib.rs}}
```

Bây giờ hãy chạy `cargo test` trong thư mục _add_ ở tầng cao nhất. Việc chạy
`cargo test` trong một workspace có cấu trúc như thế này sẽ chạy toàn bộ các
bài kiểm thử cho tất cả các crate trong workspace:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/no-listing-04-workspace-with-tests/add
cargo test
copy output below; the output updating script doesn't handle subdirectories in
paths properly
-->

```console
$ cargo test
   Compiling add_one v0.1.0 (file:///projects/add/add_one)
   Compiling adder v0.1.0 (file:///projects/add/adder)
    Finished `test` profile [unoptimized + debuginfo] target(s) in 0.20s
     Running unittests src/lib.rs (target/debug/deps/add_one-93c49ee75dc46543)

running 1 test
test tests::it_works ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

     Running unittests src/main.rs (target/debug/deps/adder-3a47283c568d2b6a)

running 0 tests

test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

   Doc-tests add_one

running 0 tests

test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

Phần đầu tiên của kết quả cho thấy bài kiểm thử `it_works` trong crate `add_one`
đã đạt. Phần tiếp theo cho thấy không tìm thấy test nào trong crate `adder`, và
phần cuối cùng cho thấy không có documentation test nào trong crate `add_one`.

Chúng ta cũng có thể chỉ chạy các test cho một crate cụ thể trong workspace từ
thư mục tầng cao nhất bằng cách dùng cờ `-p` và chỉ định tên crate muốn kiểm
thử:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/no-listing-04-workspace-with-tests/add
cargo test -p add_one
copy output below; the output updating script doesn't handle subdirectories in paths properly
-->

```console
$ cargo test -p add_one
    Finished `test` profile [unoptimized + debuginfo] target(s) in 0.00s
     Running unittests src/lib.rs (target/debug/deps/add_one-93c49ee75dc46543)

running 1 test
test tests::it_works ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

   Doc-tests add_one

running 0 tests

test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

Kết quả này cho thấy `cargo test` chỉ chạy các bài kiểm thử của crate `add_one`
và không chạy các bài kiểm thử của crate `adder`.

Nếu bạn phát hành các crate trong workspace lên
[crates.io](https://crates.io/)<!-- ignore -->, mỗi crate trong workspace sẽ
cần được phát hành riêng lẻ. Tương tự `cargo test`, chúng ta có thể phát hành
một crate cụ thể trong workspace bằng cách dùng cờ `-p` và chỉ định tên crate
muốn phát hành.

Để thực hành thêm, hãy thêm một crate `add_two` vào workspace này theo cách
tương tự như crate `add_one`!

Khi dự án của bạn phát triển lớn hơn, hãy cân nhắc sử dụng workspace: Nó giúp
bạn làm việc với các thành phần nhỏ hơn, dễ hiểu hơn thay vì một khối code khổng
lồ. Hơn nữa, việc giữ các crate trong cùng một workspace có thể giúp phối hợp
giữa các crate dễ dàng hơn nếu chúng thường xuyên được thay đổi cùng lúc.
