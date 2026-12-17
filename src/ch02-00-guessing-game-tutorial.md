<a id="programming-a-guessing-game"></a>

# Lập trình trò chơi đoán số

Hãy cùng bắt tay vào Rust thông qua một dự án thực hành! Chương này sẽ giới thiệu cho bạn một vài khái niệm phổ biến trong Rust bằng cách chỉ ra cách sử dụng chúng trong một chương trình thực tế. Bạn sẽ học về `let`, `match`, method (*phương thức*), associated function (*hàm liên kết*), crate bên ngoài, và nhiều thứ khác! Ở các chương tiếp theo, chúng ta sẽ khám phá những ý tưởng này chi tiết hơn. Trong chương này, bạn chỉ cần thực hành các kiến thức nền tảng.

Chúng ta sẽ triển khai một bài toán nhập môn lập trình kinh điển: trò chơi đoán số. Cách chơi như sau: chương trình sẽ sinh ngẫu nhiên một số nguyên từ 1 đến 100. Sau đó, nó sẽ yêu cầu người chơi nhập một số đoán. Khi người chơi nhập xong, chương trình sẽ báo số đoán đó quá nhỏ hay quá lớn. Nếu đoán đúng, trò chơi sẽ in ra lời chúc mừng và thoát.

<a id="setting-up-a-new-project"></a>

## Thiết lập dự án mới

Để thiết lập một dự án mới, hãy chuyển vào thư mục _projects_ mà bạn đã tạo ở Chương 1 và dùng Cargo tạo một dự án mới như sau:

```console
$ cargo new guessing_game
$ cd guessing_game
```

Lệnh đầu tiên, `cargo new`, nhận tên dự án (`guessing_game`) làm đối số đầu tiên. Lệnh thứ hai di chuyển vào thư mục của dự án mới tạo.

Hãy xem file _Cargo.toml_ vừa được sinh ra:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial
rm -rf no-listing-01-cargo-new
cargo new no-listing-01-cargo-new --name guessing_game
cd no-listing-01-cargo-new
cargo run > output.txt 2>&1
cd ../../..
-->

<span class="filename">Filename: Cargo.toml</span>

```toml
{{#include ../listings/ch02-guessing-game-tutorial/no-listing-01-cargo-new/Cargo.toml}}
```

Như bạn đã thấy ở Chương 1, `cargo new` tạo sẵn cho bạn một chương trình “Hello, world!”. Hãy kiểm tra file _src/main.rs_:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/no-listing-01-cargo-new/src/main.rs}}
```

Bây giờ, hãy biên dịch chương trình “Hello, world!” này và chạy luôn trong cùng một bước bằng lệnh `cargo run`:

```console
{{#include ../listings/ch02-guessing-game-tutorial/no-listing-01-cargo-new/output.txt}}
```

Lệnh `run` rất hữu ích khi bạn cần lặp nhanh trên một dự án, như cách chúng ta sẽ làm với trò chơi này: kiểm thử nhanh từng bước chỉnh sửa trước khi chuyển sang bước tiếp theo.

Hãy mở lại file _src/main.rs_. Bạn sẽ viết toàn bộ mã nguồn vào file này.

<a id="processing-a-guess"></a>

## Xử lý lượt đoán

Phần đầu tiên của chương trình trò chơi đoán số sẽ yêu cầu người dùng nhập dữ liệu, xử lý dữ liệu đó và kiểm tra xem dữ liệu có đúng định dạng kỳ vọng hay không. Để bắt đầu, chúng ta sẽ cho phép người chơi nhập một số đoán. Hãy nhập đoạn mã trong Listing 2-1 vào _src/main.rs_.

<Listing number="2-1" file-name="src/main.rs" caption="Mã nguồn nhận lượt đoán từ người dùng và in ra màn hình">

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:all}}
```

</Listing>

Đoạn mã này chứa rất nhiều thông tin, vì vậy hãy cùng đi qua từng dòng một. Để nhận dữ liệu nhập từ người dùng rồi in kết quả ra màn hình, chúng ta cần đưa thư viện nhập/xuất `io` vào scope (*phạm vi*). Thư viện `io` nằm trong thư viện chuẩn (*standard library*), được gọi là `std`:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:io}}
```

Mặc định, Rust có một tập hợp các thành phần được định nghĩa trong thư viện chuẩn mà nó tự động đưa vào scope của mọi chương trình. Tập hợp này được gọi là _prelude_, và bạn có thể xem toàn bộ những gì có trong đó [trong tài liệu thư viện chuẩn][prelude].

Nếu một kiểu dữ liệu bạn muốn dùng không nằm trong prelude, bạn phải đưa kiểu đó vào scope một cách tường minh bằng câu lệnh `use`. Việc dùng thư viện `std::io` cung cấp cho bạn nhiều tính năng hữu ích, bao gồm khả năng nhận dữ liệu nhập từ người dùng.

Như bạn đã thấy ở Chương 1, hàm `main` là điểm khởi đầu của chương trình:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:main}}
```

Cú pháp `fn` khai báo một hàm mới; cặp dấu ngoặc tròn `()` cho biết hàm không có tham số nào; và dấu ngoặc nhọn mở `{` bắt đầu phần thân của hàm.

Như bạn cũng đã học ở Chương 1, `println!` là một macro dùng để in một chuỗi ra màn hình:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:print}}
```

Đoạn mã này in ra lời nhắc cho biết đây là trò chơi gì và yêu cầu người dùng nhập dữ liệu.

<a id="storing-values-with-variables"></a>

### Lưu trữ giá trị bằng biến

Tiếp theo, chúng ta sẽ tạo một _biến_ (_variable_) để lưu dữ liệu người dùng nhập vào, như sau:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:string}}
```

Bây giờ chương trình bắt đầu thú vị hơn rồi đây! Có rất nhiều thứ diễn ra trong dòng nhỏ này. Chúng ta dùng câu lệnh `let` để tạo biến. Đây là một ví dụ khác:

```rust,ignore
let apples = 5;
```

Dòng này tạo một biến mới tên là `apples` và gắn (bind) nó với giá trị `5`. Trong Rust, các biến mặc định là immutable (*bất biến*), nghĩa là một khi đã gán giá trị cho biến thì giá trị đó sẽ không thay đổi. Chúng ta sẽ thảo luận chi tiết về khái niệm này ở mục [“Biến và tính khả biến”][variables-and-mutability]<!-- ignore --> trong Chương 3. Để làm cho một biến trở thành mutable (*có thể thay đổi giá trị*), ta thêm `mut` trước tên biến:

```rust,ignore
let apples = 5; // immutable
let mut bananas = 5; // mutable
```

> Note: Cú pháp `//` bắt đầu một chú thích (comment) kéo dài đến hết dòng. Rust bỏ qua mọi thứ nằm trong comment. Chúng ta sẽ tìm hiểu kỹ hơn về comment ở [Chương 3][comments]<!-- ignore -->.

Quay lại chương trình đoán số, giờ bạn đã biết `let mut guess` sẽ khai báo một biến mutable tên là `guess`. Dấu bằng (`=`) báo cho Rust biết chúng ta muốn gắn một thứ gì đó vào biến này ngay bây giờ. Phía bên phải dấu bằng là giá trị mà `guess` được gắn vào, đó là kết quả của việc gọi `String::new`, một hàm trả về một thực thể (instance) mới của `String`. [`String`][string]<!-- ignore --> là kiểu chuỗi do thư viện chuẩn cung cấp, biểu diễn một đoạn văn bản mã hoá UTF-8 có thể mở rộng kích thước.

Cú pháp `::` trong dòng `::new` cho biết `new` là một associated function của kiểu `String`. Một _associated function_ là hàm được cài đặt trên một kiểu dữ liệu, trong trường hợp này là `String`. Hàm `new` này tạo ra một chuỗi mới và rỗng. Bạn sẽ bắt gặp hàm `new` trên rất nhiều kiểu dữ liệu vì đây là tên gọi phổ biến cho hàm tạo ra một giá trị mới thuộc loại nào đó.

Nói một cách đầy đủ, dòng `let mut guess = String::new();` đã tạo một biến mutable hiện đang được gắn với một thực thể `String` mới và rỗng. Chà, nhiều kiến thức thật đấy!

<a id="receiving-user-input"></a>

### Nhận dữ liệu nhập từ người dùng

Hãy nhớ rằng chúng ta đã đưa chức năng nhập/xuất từ thư viện chuẩn vào chương trình với `use std::io;` ở dòng đầu tiên. Bây giờ chúng ta sẽ gọi hàm `stdin` từ module `io`, hàm này cho phép ta xử lý dữ liệu nhập từ người dùng:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:read}}
```

Nếu lúc đầu chương trình chúng ta không import module `io` bằng `use std::io;`, ta vẫn có thể dùng hàm này bằng cách viết lời gọi hàm là `std::io::stdin`. Hàm `stdin` trả về một thực thể của [`std::io::Stdin`][iostdin]<!-- ignore -->, đây là kiểu đại diện cho một handle trỏ tới luồng nhập chuẩn (standard input) của terminal.

Tiếp theo, dòng `.read_line(&mut guess)` gọi method [`read_line`][read_line]<!--
ignore --> trên handle nhập chuẩn đó để lấy dữ liệu người dùng nhập vào. Chúng ta cũng truyền `&mut guess` làm đối số cho `read_line` để cho nó biết cần lưu dữ liệu nhập vào chuỗi nào. Toàn bộ nhiệm vụ của `read_line` là lấy bất cứ thứ gì người dùng gõ vào luồng nhập chuẩn và nối thêm vào một chuỗi (mà không ghi đè nội dung sẵn có của chuỗi), do đó chúng ta truyền chuỗi đó làm đối số. Đối số chuỗi này cần phải là mutable để method có thể thay đổi nội dung của chuỗi.

Ký tự `&` cho biết đối số này là một _reference_ (*tham chiếu*), cung cấp cho bạn cách để nhiều phần khác nhau trong mã nguồn cùng truy cập một mẩu dữ liệu mà không cần sao chép dữ liệu đó vào bộ nhớ nhiều lần. Reference là một tính năng phức tạp, và một trong những ưu điểm lớn của Rust là việc sử dụng reference vừa an toàn vừa dễ dàng. Bạn chưa cần biết hết các chi tiết đó để hoàn thành chương trình này. Hiện tại, tất cả những gì bạn cần biết là giống như biến, các reference mặc định cũng là immutable. Vì vậy, bạn cần viết `&mut guess` thay vì `&guess` để làm cho nó trở thành mutable. (Chương 4 sẽ giải thích kỹ hơn về reference.)

<!-- Old headings. Do not remove or links may break. -->

<a id="handling-potential-failure-with-the-result-type"></a>
<a id="handling-potential-failure-with-result"></a>

### Xử lý lỗi tiềm ẩn với `Result`

Chúng ta vẫn đang làm việc trên cùng một câu lệnh này. Giờ ta đang bàn đến dòng văn bản thứ ba, nhưng lưu ý rằng nó vẫn thuộc về một câu lệnh logic duy nhất trong mã nguồn. Phần tiếp theo là method này:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:expect}}
```

Chúng ta hoàn toàn có thể viết đoạn mã này thành:

```rust,ignore
io::stdin().read_line(&mut guess).expect("Failed to read line");
```

Tuy nhiên, một dòng quá dài rất khó đọc, nên tốt nhất là chia nhỏ nó ra. Khi gọi method theo cú pháp `.method_name()`, bạn thường nên xuống dòng và thêm khoảng trắng để tách các dòng dài cho dễ nhìn. Bây giờ hãy cùng xem dòng này làm gì.

Như đã đề cập trước đó, `read_line` đưa những gì người dùng nhập vào chuỗi chúng ta truyền cho nó, nhưng nó cũng đồng thời trả về một giá trị `Result`. [`Result`][result]<!--
ignore --> là một [kiểu _enumeration_][enums]<!-- ignore -->, thường gọi là _enum_, tức là một kiểu dữ liệu có thể ở một trong nhiều trạng thái khả dĩ. Chúng ta gọi mỗi trạng thái khả dĩ đó là một _variant_.

[Chương 6][enums]<!-- ignore --> sẽ trình bày chi tiết hơn về enum. Mục đích của các kiểu `Result` này là mã hoá thông tin phục vụ việc xử lý lỗi (*error handling*).

Các variant của `Result` là `Ok` và `Err`. Variant `Ok` cho biết thao tác đã thành công và chứa giá trị được tạo ra thành công. Variant `Err` có nghĩa là thao tác thất bại và chứa thông tin về việc thao tác đã thất bại như thế nào hoặc vì sao.

Giá trị thuộc kiểu `Result`, cũng như giá trị của bất kỳ kiểu nào khác, đều có các method được định nghĩa trên chúng. Một thực thể của `Result` có [method `expect`][expect]<!-- ignore --> mà bạn có thể gọi. Nếu thực thể `Result` này là giá trị `Err`, `expect` sẽ làm chương trình bị crash và hiển thị thông báo mà bạn đã truyền làm đối số cho `expect`. Nếu method `read_line` trả về `Err`, nhiều khả năng đó là kết quả của một lỗi phát sinh từ hệ điều hành bên dưới. Nếu thực thể `Result` này là giá trị `Ok`, `expect` sẽ lấy giá trị trả về mà `Ok` đang giữ và trả lại đúng giá trị đó cho bạn để sử dụng. Trong trường hợp này, giá trị đó là số byte trong dữ liệu người dùng đã nhập.

Nếu bạn không gọi `expect`, chương trình vẫn biên dịch được, nhưng bạn sẽ nhận được một cảnh báo:

```console
{{#include ../listings/ch02-guessing-game-tutorial/no-listing-02-without-expect/output.txt}}
```

Rust cảnh báo rằng bạn chưa sử dụng giá trị `Result` trả về từ `read_line`, qua đó chỉ ra rằng chương trình chưa xử lý một lỗi có thể xảy ra.

Cách đúng đắn để xử lý cảnh báo này là thực sự viết mã xử lý lỗi, nhưng trong trường hợp của chúng ta, ta chỉ muốn làm chương trình dừng hẳn (crash) khi có sự cố xảy ra, nên ta có thể dùng `expect`. Bạn sẽ học cách phục hồi sau lỗi trong [Chương 9][recover]<!-- ignore -->.

<a id="printing-values-with-println-placeholders"></a>

### In giá trị bằng placeholder của `println!`

Ngoài dấu ngoặc nhọn đóng ra, chỉ còn một dòng nữa cần xem xét trong đoạn mã tính đến lúc này:

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-01/src/main.rs:print_guess}}
```

Dòng này in ra chuỗi lúc này đang chứa dữ liệu người dùng nhập. Cặp dấu ngoặc nhọn `{}` là một placeholder: hãy tưởng tượng `{}` như những chiếc càng cua nhỏ giữ một giá trị tại chỗ. Khi in giá trị của một biến, tên biến có thể nằm ngay bên trong cặp ngoặc nhọn. Khi in kết quả đánh giá một biểu thức, hãy đặt cặp ngoặc nhọn rỗng vào chuỗi định dạng, rồi theo sau chuỗi định dạng là danh sách các biểu thức phân cách bởi dấu phẩy để in vào từng placeholder ngoặc nhọn rỗng theo đúng thứ tự. Việc in một biến và kết quả của một biểu thức trong cùng một lần gọi `println!` sẽ trông như thế này:

```rust
let x = 5;
let y = 10;

println!("x = {x} and y + 2 = {}", y + 2);
```

Đoạn mã này sẽ in ra `x = 5 and y + 2 = 12`.

<a id="testing-the-first-part"></a>

### Chạy thử phần đầu tiên

Hãy chạy thử phần đầu tiên của trò chơi đoán số bằng `cargo run`:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-01/
cargo clean
cargo run
input 6 -->

```console
$ cargo run
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 6.44s
     Running `target/debug/guessing_game`
Guess the number!
Please input your guess.
6
You guessed: 6
```

Đến đây, phần đầu tiên của trò chơi đã hoàn tất: chúng ta đã nhận được dữ liệu nhập từ bàn phím và in nó ra màn hình.

<a id="generating-a-secret-number"></a>

## Tạo một số bí mật

Tiếp theo, chúng ta cần sinh ra một số bí mật để người chơi đoán. Số bí mật này phải khác nhau ở mỗi lượt chơi để trò chơi đủ thú vị khi chơi nhiều lần. Chúng ta sẽ dùng một số ngẫu nhiên từ 1 đến 100 để trò chơi không quá khó. Rust hiện chưa tích hợp sẵn chức năng tạo số ngẫu nhiên trong thư viện chuẩn. Tuy nhiên, đội ngũ Rust có cung cấp [crate `rand`][randcrate] với chức năng đó.

<!-- Old headings. Do not remove or links may break. -->
<a id="using-a-crate-to-get-more-functionality"></a>
<a id="increasing-functionality-with-a-crate"></a>

### Mở rộng chức năng bằng một crate

Hãy nhớ rằng crate là một tập hợp các file mã nguồn Rust. Dự án chúng ta đang xây dựng là một binary crate, tức là một chương trình có thể thực thi. Crate `rand` là một library crate, chứa mã nguồn được thiết kế để sử dụng trong các chương trình khác và không thể tự chạy độc lập.

Việc Cargo điều phối các crate bên ngoài chính là nơi Cargo thực sự toả sáng. Trước khi có thể viết mã sử dụng `rand`, chúng ta cần sửa file _Cargo.toml_ để thêm crate `rand` làm dependency (*thư viện phụ thuộc*). Hãy mở file đó ngay bây giờ và thêm dòng sau vào cuối file, bên dưới tiêu đề mục `[dependencies]` mà Cargo đã tạo sẵn cho bạn. Hãy chắc chắn bạn khai báo `rand` chính xác như dưới đây, đúng số phiên bản này, nếu không các ví dụ mã nguồn trong bài hướng dẫn này có thể không chạy được:

<!-- When updating the version of `rand` used, also update the version of
`rand` used in these files so they all match:

* ch01-01-installation.md
* ch07-04-bringing-paths-into-scope-with-the-use-keyword.md
* ch14-03-cargo-workspaces.md
-->

<span class="filename">Filename: Cargo.toml</span>

```toml
{{#include ../listings/ch02-guessing-game-tutorial/listing-02-02/Cargo.toml:8:}}
```

Trong file _Cargo.toml_, mọi thứ nằm sau một tiêu đề đều thuộc về mục đó cho tới khi một mục khác bắt đầu. Trong `[dependencies]`, bạn cho Cargo biết dự án của bạn phụ thuộc vào những crate bên ngoài nào và bạn yêu cầu phiên bản nào của các crate đó. Ở đây, chúng ta chỉ định crate `rand` với bộ chỉ định phiên bản ngữ nghĩa (semantic version specifier) `0.10.1`. Cargo hiểu [Semantic Versioning][semver]<!-- ignore --> (đôi khi gọi là _SemVer_), một chuẩn để viết số phiên bản. Bộ chỉ định `0.10.1` thực chất là viết tắt cho `^0.10.1`, có nghĩa là bất kỳ phiên bản nào từ 0.10.1 trở lên nhưng nhỏ hơn 0.11.0.

Cargo coi các phiên bản này có API công khai tương thích với phiên bản 0.10.1, và cách khai báo này đảm bảo bạn sẽ nhận được bản vá (patch release) mới nhất mà vẫn biên dịch được với mã nguồn trong chương này. Bất kỳ phiên bản nào từ 0.11.0 trở lên đều không được đảm bảo có cùng API với những gì các ví dụ sau sử dụng.

Bây giờ, chưa cần sửa dòng mã nguồn nào cả, hãy build dự án như trong Listing 2-2.

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-02/
rm Cargo.lock
cargo clean
cargo build -->

<Listing number="2-2" caption="Kết quả đầu ra khi chạy `cargo build` sau khi thêm crate `rand` làm dependency">

```console
$ cargo build
    Updating crates.io index
     Locking 8 packages to latest Rust 1.96.0 compatible versions
  Downloaded rand_core v0.10.1
  Downloaded chacha20 v0.10.1
  Downloaded rand v0.10.1
  Downloaded 3 crates (162.9KiB) in 0.59s
   Compiling libc v0.2.186
   Compiling rand_core v0.10.1
   Compiling getrandom v0.4.3
   Compiling cfg-if v1.0.4
   Compiling chacha20 v0.10.1
   Compiling rand v0.10.1
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 2.03s
```

</Listing>

Bạn có thể thấy các số phiên bản khác (nhưng tất cả đều sẽ tương thích với mã nguồn nhờ SemVer!) và các dòng khác nhau (tuỳ thuộc vào hệ điều hành), cũng như thứ tự các dòng có thể khác đi.

Khi chúng ta thêm một dependency bên ngoài, Cargo sẽ tải các phiên bản mới nhất của mọi thứ mà dependency đó cần từ _registry_, vốn là bản sao dữ liệu từ [Crates.io][cratesio]. Crates.io là nơi mọi người trong hệ sinh thái Rust đăng tải các dự án Rust mã nguồn mở của mình cho người khác sử dụng.

Sau khi cập nhật registry, Cargo kiểm tra mục `[dependencies]` và tải về bất kỳ crate nào được liệt kê mà chưa có sẵn trên máy. Trong trường hợp này, mặc dù chúng ta chỉ khai báo `rand` làm dependency, Cargo cũng lấy thêm các crate khác mà `rand` phụ thuộc vào để hoạt động. Sau khi tải xong các crate, Rust biên dịch chúng rồi biên dịch dự án của bạn với các dependency đã sẵn sàng.

Nếu bạn chạy lại `cargo build` ngay lập tức mà không thay đổi gì, bạn sẽ không thấy dòng đầu ra nào ngoài dòng `Finished`. Cargo biết rằng nó đã tải về và biên dịch các dependency rồi, và bạn cũng không thay đổi gì về chúng trong file _Cargo.toml_. Cargo cũng biết bạn chưa sửa gì trong mã nguồn của mình, nên nó cũng không biên dịch lại phần đó. Vì chẳng có việc gì để làm, nó đơn giản thoát ra.

Nếu bạn mở file _src/main.rs_, thực hiện một thay đổi nhỏ, rồi lưu lại và build lần nữa, bạn sẽ chỉ thấy hai dòng đầu ra:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-02/
touch src/main.rs
cargo build -->

```console
$ cargo build
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.13s
```

Những dòng này cho thấy Cargo chỉ cập nhật bản build với thay đổi nhỏ của bạn trong file _src/main.rs_. Các dependency của bạn không thay đổi, nên Cargo biết nó có thể tái sử dụng những gì đã tải về và biên dịch cho các dependency đó.

<!-- Old headings. Do not remove or links may break. -->
<a id="ensuring-reproducible-builds-with-the-cargo-lock-file"></a>
<a id="ensuring-reproducible-builds"></a>

#### Đảm bảo khả năng tái lập bản build

Cargo có một cơ chế đảm bảo rằng bạn có thể build lại cùng một sản phẩm (artifact) mọi lúc khi bạn hoặc bất kỳ ai khác build mã nguồn của bạn: Cargo sẽ chỉ sử dụng đúng các phiên bản dependency bạn đã xác định cho đến khi bạn chỉ thị khác đi. Chẳng hạn, giả sử tuần sau phiên bản 0.10.2 của crate `rand` ra mắt, và phiên bản đó chứa một bản sửa bug quan trọng, nhưng đồng thời cũng chứa một lỗi hồi quy (regression) làm hỏng mã nguồn của bạn. Để xử lý tình huống này, Rust tạo ra file _Cargo.lock_ ngay lần đầu bạn chạy `cargo build`, vì vậy hiện tại chúng ta đã có file này trong thư mục _guessing_game_.

Khi bạn build một dự án lần đầu tiên, Cargo xác định tất cả các phiên bản dependency phù hợp với tiêu chí rồi ghi chúng vào file _Cargo.lock_. Khi bạn build lại dự án trong tương lai, Cargo sẽ thấy file _Cargo.lock_ đã tồn tại và sử dụng các phiên bản ghi trong đó thay vì làm lại toàn bộ công việc dò tìm phiên bản. Điều này tự động mang lại cho bạn một bản build có thể tái lập (reproducible build). Nói cách khác, dự án của bạn sẽ giữ nguyên ở 0.10.1 cho tới khi bạn chủ động nâng cấp, nhờ có file _Cargo.lock_. Vì file _Cargo.lock_ rất quan trọng để tái lập bản build, nó thường được đưa vào hệ thống quản lý mã nguồn (source control) cùng với phần mã nguồn còn lại của dự án.

<a id="updating-a-crate-to-get-a-new-version"></a>

#### Cập nhật crate để lấy phiên bản mới

Khi bạn _thực sự_ muốn cập nhật một crate, Cargo cung cấp lệnh `update`, lệnh này sẽ bỏ qua file _Cargo.lock_ và tìm ra tất cả các phiên bản mới nhất phù hợp với đặc tả của bạn trong _Cargo.toml_. Sau đó Cargo sẽ ghi các phiên bản đó vào file _Cargo.lock_. Mặt khác, theo mặc định, Cargo sẽ chỉ tìm các phiên bản lớn hơn 0.10.1 và nhỏ hơn 0.11.0. Nếu crate `rand` đã phát hành hai phiên bản mới là 0.10.2 và 0.999.0, bạn sẽ thấy kết quả sau nếu chạy `cargo update`:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-02/
cargo update
assuming there is a new version of rand; otherwise use another update
as a guide to creating the hypothetical output shown here -->

```console
$ cargo update
    Updating crates.io index
     Locking 1 package to latest Rust 1.96.0 compatible version
    Updating rand v0.10.1 -> v0.10.2 (available: v0.999.0)
```

Cargo bỏ qua bản phát hành 0.999.0. Lúc này, bạn cũng sẽ thấy một thay đổi trong file _Cargo.lock_ ghi nhận rằng phiên bản crate `rand` bạn đang dùng hiện là 0.10.2. Để dùng `rand` phiên bản 0.999.0 hoặc bất kỳ phiên bản nào trong loạt 0.999._x_, bạn sẽ phải cập nhật file _Cargo.toml_ trông như thế này (đừng thực sự sửa theo cách này vì các ví dụ tiếp theo giả định bạn đang dùng `rand` 0.10):

```toml
[dependencies]
rand = "0.999.0"
```

Lần tới khi bạn chạy `cargo build`, Cargo sẽ cập nhật registry các crate khả dụng và đánh giá lại yêu cầu `rand` của bạn theo phiên bản mới mà bạn đã chỉ định.

Còn rất nhiều điều để nói về [Cargo][doccargo]<!-- ignore --> và [hệ sinh thái của nó][doccratesio]<!-- ignore -->, những nội dung chúng ta sẽ thảo luận trong Chương 14, nhưng hiện tại bạn chỉ cần biết bấy nhiêu thôi. Cargo giúp việc tái sử dụng thư viện trở nên rất dễ dàng, nhờ vậy các Rustacean có thể viết những dự án nhỏ gọn được lắp ghép từ nhiều package khác nhau.

<a id="generating-a-random-number"></a>

### Sinh số ngẫu nhiên

Hãy bắt đầu dùng `rand` để sinh một con số cần đoán. Bước tiếp theo là cập nhật _src/main.rs_, như trong Listing 2-3.

<Listing number="2-3" file-name="src/main.rs" caption="Thêm mã nguồn để sinh số ngẫu nhiên">

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-03/src/main.rs:all}}
```

</Listing>

Trước tiên, chúng ta thêm dòng `use rand::prelude::*;`. Module `prelude` chứa những thành phần được dùng phổ biến nhất của crate `rand`, và `use` làm cho các thành phần đó khả dụng trong scope của chương trình.

Tiếp theo, chúng ta thêm hai dòng ở phần giữa. Ở dòng đầu tiên, ta gọi hàm `rand::rng` để lấy bộ sinh số ngẫu nhiên cụ thể mà chúng ta sẽ sử dụng: một bộ sinh số gắn với thread (*luồng*) thực thi hiện tại và được khởi tạo seed bởi hệ điều hành. Sau đó, ta gọi method `random_range` trên bộ sinh số ngẫu nhiên này. Method này được định nghĩa bởi trait `RngExt`, vốn là một phần của module `rand::prelude` mà chúng ta đã đưa vào scope bằng câu lệnh `use rand::prelude::*;`. Method `random_range` nhận một biểu thức khoảng (range expression) làm đối số và sinh ra một số ngẫu nhiên nằm trong khoảng đó. Loại biểu thức khoảng chúng ta dùng ở đây có dạng `start..=end` và bao gồm cả cận dưới lẫn cận trên, nên ta cần chỉ định `1..=100` để yêu cầu một số nằm giữa 1 và 100.

> Note: Bạn sẽ không thể tự nhiên biết cần đưa gì vào scope và gọi những method hay hàm nào từ một crate, vì vậy mỗi crate đều có tài liệu kèm hướng dẫn sử dụng. Một tính năng rất hay khác của Cargo là chạy lệnh `cargo doc --open` sẽ build tài liệu do tất cả các dependency của bạn cung cấp ngay tại máy cục bộ và mở nó trong trình duyệt của bạn. Chẳng hạn, nếu bạn quan tâm đến các chức năng khác trong crate `rand`, hãy chạy `cargo doc --open` và nhấn vào `rand` ở thanh bên trái.

Dòng mới thứ hai in ra số bí mật. Điều này hữu ích trong lúc chúng ta đang phát triển chương trình để kiểm thử được nó, nhưng chúng ta sẽ xoá dòng này ở phiên bản cuối cùng. Chẳng còn gì là trò chơi nữa nếu chương trình in ngay đáp án khi vừa khởi động!

Hãy thử chạy chương trình vài lần:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-03/
cargo run
4
cargo run
5
-->

```console
$ cargo run
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.02s
     Running `target/debug/guessing_game`
Guess the number!
The secret number is: 7
Please input your guess.
4
You guessed: 4

$ cargo run
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.02s
     Running `target/debug/guessing_game`
Guess the number!
The secret number is: 83
Please input your guess.
5
You guessed: 5
```

Bạn sẽ nhận được những số ngẫu nhiên khác nhau, và tất cả đều phải là số từ 1 đến 100. Nếu gặp cảnh báo, bạn cứ yên tâm bỏ qua. Nếu gặp lỗi, hãy kiểm tra lại xem trong _Cargo.toml_ của bạn đã có `rand = "0.10.1"` chưa vì các phiên bản tương lai của `rand` có thể có API khác, còn bất kỳ phiên bản nào trong loạt `0.10` đều sẽ chạy được với mã nguồn trong chương này.

<a id="comparing-the-guess-to-the-secret-number"></a>

## So sánh số đoán với số bí mật

Bây giờ chúng ta đã có dữ liệu người dùng nhập và một số ngẫu nhiên, ta có thể so sánh chúng. Bước đó được minh hoạ trong Listing 2-4. Lưu ý rằng đoạn mã này chưa thể biên dịch được ngay đâu, như chúng ta sẽ giải thích ngay sau đây.

<Listing number="2-4" file-name="src/main.rs" caption="Xử lý các giá trị trả về khả dĩ khi so sánh hai số">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-04/src/main.rs:here}}
```

</Listing>

Đầu tiên, chúng ta thêm một câu lệnh `use` nữa để đưa kiểu `std::cmp::Ordering` từ thư viện chuẩn vào scope. Kiểu `Ordering` là một enum khác và có các variant `Less`, `Greater`, và `Equal`. Đây là ba kết quả có thể xảy ra khi bạn so sánh hai giá trị.

Tiếp đó, ta thêm năm dòng mới ở cuối hàm sử dụng kiểu `Ordering`. Method `cmp` so sánh hai giá trị và có thể được gọi trên bất kỳ thứ gì có thể so sánh được. Nó nhận một reference trỏ tới thứ mà bạn muốn so sánh cùng: ở đây, nó đang so sánh `guess` với `secret_number`. Sau đó, nó trả về một variant của enum `Ordering` mà chúng ta vừa đưa vào scope bằng câu lệnh `use`. Chúng ta dùng một biểu thức [`match`][match]<!-- ignore --> để quyết định việc cần làm tiếp theo dựa trên variant nào của `Ordering` được trả về từ lời gọi `cmp` với hai giá trị trong `guess` và `secret_number`.

Một biểu thức `match` được cấu thành từ các _nhánh_ (_arm_). Mỗi nhánh gồm một _pattern_ để khớp với giá trị, và đoạn mã sẽ được chạy nếu giá trị truyền vào `match` khớp với pattern của nhánh đó. Rust lấy giá trị được đưa cho `match` và lần lượt kiểm tra qua pattern của từng nhánh. Pattern và cấu trúc `match` là những tính năng rất mạnh mẽ của Rust: chúng cho phép bạn diễn đạt nhiều tình huống khác nhau mà mã nguồn có thể gặp phải, đồng thời đảm bảo bạn xử lý hết tất cả các tình huống đó. Những tính năng này sẽ được trình bày chi tiết lần lượt trong Chương 6 và Chương 19.

Hãy cùng đi qua một ví dụ với biểu thức `match` chúng ta dùng ở đây. Giả sử người dùng đã đoán 50 và số bí mật được sinh ngẫu nhiên lần này là 38.

Khi đoạn mã so sánh 50 với 38, method `cmp` sẽ trả về `Ordering::Greater` vì 50 lớn hơn 38. Biểu thức `match` nhận giá trị `Ordering::Greater` và bắt đầu kiểm tra pattern của từng nhánh. Nó nhìn vào pattern của nhánh đầu tiên là `Ordering::Less`, và thấy giá trị `Ordering::Greater` không khớp với `Ordering::Less`, nên nó bỏ qua đoạn mã trong nhánh đó và chuyển sang nhánh tiếp theo. Pattern của nhánh kế tiếp là `Ordering::Greater`, pattern này _đúng là_ khớp với `Ordering::Greater`! Đoạn mã gắn với nhánh đó sẽ thực thi và in `Too big!` ra màn hình. Biểu thức `match` kết thúc ngay sau lần khớp thành công đầu tiên, vì vậy trong kịch bản này nó sẽ không xét đến nhánh cuối cùng nữa.

Tuy nhiên, đoạn mã trong Listing 2-4 vẫn chưa biên dịch được. Hãy thử xem:

<!--
The error numbers in this output should be that of the code **WITHOUT** the
anchor or snip comments
-->

```console
{{#include ../listings/ch02-guessing-game-tutorial/listing-02-04/output.txt}}
```

Cốt lõi của lỗi cho biết có sự sai lệch kiểu dữ liệu (_mismatched types_). Rust có hệ thống kiểu tĩnh mạnh mẽ (strong, static type system). Tuy nhiên, nó cũng có khả năng suy luận kiểu (type inference). Khi chúng ta viết `let mut guess = String::new()`, Rust suy luận được rằng `guess` phải có kiểu `String` và không bắt ta phải viết rõ kiểu dữ liệu ra. Ngược lại, `secret_number` là một kiểu số. Một vài kiểu số trong Rust có thể mang giá trị từ 1 đến 100: `i32`, số nguyên 32-bit; `u32`, số nguyên không dấu 32-bit; `i64`, số nguyên 64-bit; cùng nhiều kiểu khác. Nếu không có chỉ định nào khác, Rust mặc định chọn `i32`, đó chính là kiểu của `secret_number` trừ khi bạn thêm thông tin kiểu ở nơi khác khiến Rust suy luận ra một kiểu số khác. Nguyên nhân gây ra lỗi là Rust không thể so sánh một chuỗi với một kiểu số.

Cuối cùng, chúng ta muốn chuyển đổi `String` mà chương trình đọc được từ đầu vào thành một kiểu số để có thể so sánh theo giá trị số với số bí mật. Ta làm điều đó bằng cách thêm dòng sau vào phần thân hàm `main`:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/no-listing-03-convert-string-to-number/src/main.rs:here}}
```

Dòng đó là:

```rust,ignore
let guess: u32 = guess.trim().parse().expect("Please type a number!");
```

Chúng ta tạo một biến tên là `guess`. Nhưng khoan đã, chẳng phải chương trình đã có một biến tên là `guess` rồi sao? Đúng là có, nhưng thật tiện là Rust cho phép chúng ta shadow giá trị trước đó của `guess` bằng một giá trị mới. _Shadowing_ (*che biến cùng tên*) cho phép ta tái sử dụng tên biến `guess` thay vì ép ta phải tạo hai biến có tên riêng biệt, chẳng hạn như `guess_str` và `guess`. Chúng ta sẽ tìm hiểu chi tiết hơn về điều này ở [Chương 3][shadowing]<!-- ignore -->, nhưng hiện tại bạn chỉ cần biết tính năng này thường được dùng khi bạn muốn chuyển đổi một giá trị từ kiểu này sang kiểu khác.

Chúng ta gắn biến mới này với biểu thức `guess.trim().parse()`. Biến `guess` trong biểu thức đó trỏ tới biến `guess` ban đầu vốn đang chứa dữ liệu nhập dưới dạng chuỗi. Method `trim` trên một thực thể `String` sẽ loại bỏ mọi khoảng trắng ở đầu và cuối chuỗi, việc mà chúng ta bắt buộc phải làm trước khi có thể chuyển chuỗi sang `u32`, kiểu chỉ có thể chứa dữ liệu số. Người dùng phải nhấn <kbd>enter</kbd> để `read_line` hoàn tất và gửi lượt đoán, thao tác này thêm một ký tự xuống dòng (newline) vào chuỗi. Chẳng hạn, nếu người dùng gõ <kbd>5</kbd> rồi nhấn <kbd>enter</kbd>, `guess` sẽ có dạng `5\n`. Ký tự `\n` biểu thị “xuống dòng”. (Trên Windows, nhấn <kbd>enter</kbd> tạo ra một ký tự về đầu dòng và một ký tự xuống dòng, `\r\n`.) Method `trim` loại bỏ `\n` hoặc `\r\n`, chỉ giữ lại `5`.

[Method `parse` trên chuỗi][parse]<!-- ignore --> chuyển đổi một chuỗi sang kiểu khác. Ở đây, chúng ta dùng nó để chuyển từ chuỗi sang số. Ta cần báo cho Rust chính xác kiểu số mình muốn bằng cách viết `let guess: u32`. Dấu hai chấm (`:`) sau `guess` cho Rust biết chúng ta sẽ chú thích kiểu dữ liệu (type annotation) cho biến. Rust có một vài kiểu số dựng sẵn; `u32` ở đây là số nguyên không dấu 32-bit. Đây là lựa chọn mặc định tốt cho một số nguyên dương nhỏ. Bạn sẽ học về các kiểu số khác ở [Chương 3][integers]<!-- ignore -->.

Ngoài ra, việc chú thích kiểu `u32` trong chương trình ví dụ này cùng phép so sánh với `secret_number` khiến Rust suy luận rằng `secret_number` cũng nên có kiểu `u32`. Nhờ vậy, giờ phép so sánh sẽ diễn ra giữa hai giá trị cùng kiểu!

Method `parse` sẽ chỉ hoạt động trên những ký tự có thể chuyển đổi hợp lý thành số và do đó rất dễ gây ra lỗi. Chẳng hạn, nếu chuỗi chứa `A👍%`, sẽ không có cách nào chuyển nó thành một con số. Vì có khả năng thất bại, method `parse` trả về kiểu `Result`, tương tự như method `read_line` (đã thảo luận trước đó ở mục [“Xử lý lỗi tiềm ẩn với
`Result`”](#handling-potential-failure-with-result)<!-- ignore -->). Chúng ta sẽ xử lý `Result` này theo cách tương tự bằng cách dùng lại method `expect`. Nếu `parse` trả về variant `Err` của `Result` vì không thể tạo ra một số từ chuỗi, lời gọi `expect` sẽ làm trò chơi bị crash và in ra thông báo mà ta truyền vào. Nếu `parse` chuyển đổi thành công chuỗi sang số, nó sẽ trả về variant `Ok` của `Result`, và `expect` sẽ trả về con số mà chúng ta cần từ bên trong giá trị `Ok`.

Bây giờ hãy chạy thử chương trình:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/no-listing-03-convert-string-to-number/
touch src/main.rs
cargo run
  76
-->

```console
$ cargo run
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.26s
     Running `target/debug/guessing_game`
Guess the number!
The secret number is: 58
Please input your guess.
  76
You guessed: 76
Too big!
```

Tuyệt vời! Ngay cả khi có thêm khoảng trắng trước số đoán, chương trình vẫn nhận ra người dùng đã đoán 76. Hãy chạy chương trình vài lần để kiểm chứng các hành vi khác nhau với các kiểu dữ liệu nhập khác nhau: đoán đúng số bí mật, đoán một số quá lớn, và đoán một số quá nhỏ.

Phần lớn trò chơi của chúng ta đã hoạt động rồi, nhưng người dùng mới chỉ đoán được một lần. Hãy thay đổi điều đó bằng cách thêm một vòng lặp!

<a id="allowing-multiple-guesses-with-looping"></a>

## Cho phép đoán nhiều lần bằng vòng lặp

Từ khoá `loop` tạo ra một vòng lặp vô hạn. Chúng ta sẽ thêm một vòng lặp để cho người chơi thêm nhiều cơ hội đoán số:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/no-listing-04-looping/src/main.rs:here}}
```

Như bạn thấy, chúng ta đã đưa mọi thứ từ lời nhắc nhập số đoán trở đi vào trong một vòng lặp. Hãy nhớ thụt lề thêm bốn khoảng trắng cho mỗi dòng bên trong vòng lặp rồi chạy lại chương trình. Lúc này chương trình sẽ hỏi đoán tiếp mãi mãi, và điều đó lại nảy sinh một vấn đề mới: có vẻ như người dùng không thể thoát ra được!

Người dùng luôn có thể ngắt chương trình bằng tổ hợp phím <kbd>ctrl</kbd>-<kbd>C</kbd>. Nhưng có một cách khác để thoát khỏi “con quái vật” không biết chán này, như đã nhắc đến trong phần thảo luận về `parse` ở mục [“So sánh số đoán với số bí mật”](#comparing-the-guess-to-the-secret-number)<!-- ignore -->: nếu người dùng nhập một câu trả lời không phải là số, chương trình sẽ bị crash. Chúng ta có thể tận dụng điều đó để cho phép người dùng thoát, như minh hoạ ở đây:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/no-listing-04-looping/
touch src/main.rs
cargo run
(too small guess)
(too big guess)
(correct guess)
quit
-->

```console
$ cargo run
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.23s
     Running `target/debug/guessing_game`
Guess the number!
The secret number is: 59
Please input your guess.
45
You guessed: 45
Too small!
Please input your guess.
60
You guessed: 60
Too big!
Please input your guess.
59
You guessed: 59
You win!
Please input your guess.
quit

thread 'main' (6694925) panicked at src/main.rs:28:47:
Please type a number!: ParseIntError { kind: InvalidDigit }
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Gõ `quit` sẽ thoát khỏi trò chơi, nhưng như bạn sẽ nhận ra, nhập bất kỳ dữ liệu nào không phải số cũng sẽ dẫn đến điều tương tự. Nói một cách nhẹ nhàng thì cách này chưa ổn chút nào; chúng ta muốn trò chơi cũng tự dừng lại khi người chơi đoán đúng số.

<a id="quitting-after-a-correct-guess"></a>

### Thoát sau khi đoán đúng

Hãy lập trình để trò chơi thoát khi người chơi thắng bằng cách thêm câu lệnh `break`:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/no-listing-05-quitting/src/main.rs:here}}
```

Việc thêm dòng `break` sau `You win!` làm cho chương trình thoát khỏi vòng lặp khi người dùng đoán đúng số bí mật. Thoát khỏi vòng lặp cũng đồng nghĩa với thoát khỏi chương trình, vì vòng lặp là phần cuối cùng của hàm `main`.

<a id="handling-invalid-input"></a>

### Xử lý dữ liệu nhập không hợp lệ

Để trau chuốt thêm hành vi của trò chơi, thay vì làm chương trình bị crash khi người dùng nhập giá trị không phải số, hãy làm cho trò chơi bỏ qua giá trị đó để người dùng có thể đoán tiếp. Chúng ta có thể làm điều đó bằng cách sửa dòng chuyển đổi `guess` từ `String` sang `u32`, như trong Listing 2-5.

<Listing number="2-5" file-name="src/main.rs" caption="Bỏ qua lượt đoán không phải số và yêu cầu đoán lại thay vì làm chương trình bị crash">

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-05/src/main.rs:here}}
```

</Listing>

Chúng ta chuyển từ lời gọi `expect` sang một biểu thức `match` để chuyển từ việc crash khi gặp lỗi sang xử lý lỗi. Hãy nhớ rằng `parse` trả về kiểu `Result` và `Result` là một enum có hai variant `Ok` và `Err`. Ở đây ta đang dùng biểu thức `match`, tương tự như ta đã làm với kết quả `Ordering` của method `cmp`.

Nếu `parse` chuyển đổi thành công chuỗi thành một con số, nó sẽ trả về giá trị `Ok` chứa con số kết quả. Giá trị `Ok` đó sẽ khớp với pattern của nhánh đầu tiên, và biểu thức `match` sẽ đơn giản trả về giá trị `num` mà `parse` đã tạo ra và đặt bên trong giá trị `Ok`. Con số đó sẽ đi vào đúng chỗ ta muốn là biến `guess` mới đang được tạo.

Nếu `parse` _không_ thể chuyển đổi chuỗi thành một con số, nó sẽ trả về giá trị `Err` chứa thêm thông tin về lỗi. Giá trị `Err` không khớp với pattern `Ok(num)` ở nhánh `match` đầu tiên, nhưng nó khớp với pattern `Err(_)` ở nhánh thứ hai. Dấu gạch dưới `_` là một giá trị bắt tất cả (catch-all); trong ví dụ này, chúng ta đang nói rằng ta muốn khớp mọi giá trị `Err`, bất kể bên trong chúng chứa thông tin gì. Nhờ vậy, chương trình sẽ thực thi mã của nhánh thứ hai là `continue`, lệnh này bảo chương trình chuyển sang vòng lặp kế tiếp của `loop` và yêu cầu đoán một số khác. Như vậy, về cơ bản, chương trình bỏ qua mọi lỗi mà `parse` có thể gặp phải!

Giờ mọi thứ trong chương trình hẳn đã hoạt động đúng như kỳ vọng. Hãy thử xem:

<!-- manual-regeneration
cd listings/ch02-guessing-game-tutorial/listing-02-05/
cargo run
(too small guess)
(too big guess)
foo
(correct guess)
-->

```console
$ cargo run
   Compiling guessing_game v0.1.0 (file:///projects/guessing_game)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.13s
     Running `target/debug/guessing_game`
Guess the number!
The secret number is: 61
Please input your guess.
10
You guessed: 10
Too small!
Please input your guess.
99
You guessed: 99
Too big!
Please input your guess.
foo
Please input your guess.
61
You guessed: 61
You win!
```

Tuyệt vời! Chỉ với một chỉnh sửa nhỏ cuối cùng nữa, chúng ta sẽ hoàn thành trò chơi đoán số. Hãy nhớ rằng chương trình hiện vẫn đang in ra số bí mật. Điều đó rất tiện lúc kiểm thử, nhưng lại làm hỏng trò chơi. Hãy xoá dòng `println!` in ra số bí mật đó. Listing 2-6 trình bày mã nguồn hoàn chỉnh.

<Listing number="2-6" file-name="src/main.rs" caption="Mã nguồn hoàn chỉnh của trò chơi đoán số">

```rust,ignore
{{#rustdoc_include ../listings/ch02-guessing-game-tutorial/listing-02-06/src/main.rs}}
```

</Listing>

Đến đây, bạn đã xây dựng thành công trò chơi đoán số. Xin chúc mừng!

<a id="summary"></a>

## Tổng kết

Dự án này là một cách thực hành trực quan để giới thiệu cho bạn nhiều khái niệm mới trong Rust: `let`, `match`, hàm, cách sử dụng các crate bên ngoài, và nhiều thứ khác. Trong vài chương tới, bạn sẽ tìm hiểu chi tiết hơn về những khái niệm này. Chương 3 bao gồm những khái niệm mà hầu hết các ngôn ngữ lập trình đều có, như biến, kiểu dữ liệu và hàm, đồng thời chỉ ra cách dùng chúng trong Rust. Chương 4 khám phá ownership, một tính năng làm cho Rust khác biệt so với các ngôn ngữ khác. Chương 5 thảo luận về struct và cú pháp method, còn Chương 6 giải thích cách hoạt động của enum.

[prelude]: ../std/prelude/index.html
[variables-and-mutability]: ch03-01-variables-and-mutability.html#variables-and-mutability
[comments]: ch03-04-comments.html
[string]: ../std/string/struct.String.html
[iostdin]: ../std/io/struct.Stdin.html
[read_line]: ../std/io/struct.Stdin.html#method.read_line
[result]: ../std/result/enum.Result.html
[enums]: ch06-00-enums.html
[expect]: ../std/result/enum.Result.html#method.expect
[recover]: ch09-02-recoverable-errors-with-result.html
[randcrate]: https://crates.io/crates/rand
[semver]: http://semver.org
[cratesio]: https://crates.io/
[doccargo]: https://doc.rust-lang.org/cargo/
[doccratesio]: https://doc.rust-lang.org/cargo/reference/publishing.html
[match]: ch06-02-match.html
[shadowing]: ch03-01-variables-and-mutability.html#shadowing
[parse]: ../std/primitive.str.html#method.parse
[integers]: ch03-02-data-types.html#integer-types
