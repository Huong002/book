<a id="publishing-a-crate-to-cratesio"></a>

## Phát hành một Crate lên Crates.io

Chúng ta đã sử dụng các package từ [crates.io](https://crates.io/)<!-- ignore -->
làm dependency cho dự án của mình, nhưng bạn cũng có thể chia sẻ code với người
khác bằng cách phát hành các package của riêng bạn. Crate registry tại
[crates.io](https://crates.io/)<!-- ignore --> phân phối mã nguồn của các
package, vì vậy nơi này chủ yếu lưu trữ code mã nguồn mở.

Rust và Cargo có những tính năng giúp package bạn phát hành dễ tìm và dễ dùng
hơn. Tiếp theo, chúng ta sẽ nói về một số tính năng này và sau đó giải thích
cách phát hành một package.

<a id="making-useful-documentation-comments"></a>

### Viết documentation comment hữu ích

Việc viết tài liệu chính xác cho các package sẽ giúp người dùng khác biết cách
và thời điểm sử dụng chúng, vì vậy bạn rất nên đầu tư thời gian viết tài liệu.
Ở Chương 3, chúng ta đã thảo luận cách chú thích code Rust bằng hai dấu gạch
chéo, `//`. Rust còn có một loại chú thích riêng dành cho tài liệu, được gọi
rất thuận tiện là _documentation comment_, dùng để tạo tài liệu HTML. Tài liệu
HTML này hiển thị nội dung của các documentation comment cho những thành phần
public API, hướng tới những lập trình viên muốn biết cách _sử dụng_ crate của bạn
thay vì cách crate đó được _triển khai_ bên trong.

Documentation comment dùng ba dấu gạch chéo, `///`, thay vì hai dấu, và hỗ trợ
cú pháp Markdown để định dạng văn bản. Hãy đặt documentation comment ngay phía
trước item mà bạn đang viết tài liệu. Listing 14-1 minh hoạ documentation
comment cho hàm `add_one` trong một crate tên là `my_crate`.

<Listing number="14-1" file-name="src/lib.rs" caption="Một documentation comment cho một hàm">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-01/src/lib.rs}}
```

</Listing>

Ở đây, chúng ta mô tả chức năng của hàm `add_one`, mở đầu một mục với tiêu đề
`Examples`, rồi cung cấp đoạn code minh hoạ cách dùng hàm `add_one`. Chúng ta có
thể tạo tài liệu HTML từ documentation comment này bằng cách chạy `cargo doc`.
Lệnh này chạy công cụ `rustdoc` đi kèm với Rust và đặt tài liệu HTML được tạo
ra vào thư mục _target/doc_.

Để thuận tiện hơn, việc chạy `cargo doc --open` sẽ build tài liệu HTML cho
crate hiện tại của bạn (cũng như tài liệu cho toàn bộ các dependency của
crate đó) và mở kết quả trong trình duyệt web. Hãy điều hướng tới hàm `add_one`
và bạn sẽ thấy nội dung trong các documentation comment được hiển thị như trong
Hình 14-1.

<img alt="Tài liệu HTML được kết xuất cho hàm `add_one` của `my_crate`" src="img/trpl14-01.png" class="center" />

<span class="caption">Hình 14-1: Tài liệu HTML cho hàm `add_one`</span>

<a id="commonly-used-sections"></a>

#### Các mục thường dùng

Chúng ta đã dùng tiêu đề Markdown `# Examples` trong Listing 14-1 để tạo một
mục trong HTML có tiêu đề “Examples.” Dưới đây là một số mục khác mà các tác
giả crate thường sử dụng trong tài liệu của họ:

- **Panics**: Đây là các kịch bản mà hàm đang được viết tài liệu có thể bị
  panic. Người gọi hàm không muốn chương trình của mình bị panic cần đảm bảo
  họ không gọi hàm trong những tình huống này.
- **Errors**: Nếu hàm trả về `Result`, việc mô tả các loại lỗi có thể xảy ra
  và điều kiện nào khiến những lỗi đó được trả về sẽ rất hữu ích cho người gọi,
  giúp họ viết code xử lý từng loại lỗi theo những cách khác nhau.
- **Safety**: Nếu hàm là `unsafe` khi gọi (chúng ta sẽ bàn về tính không an
  toàn ở Chương 20), cần có một mục giải thích lý do hàm này là unsafe và nêu rõ
  các bất biến (*invariant*) mà hàm kỳ vọng người gọi phải tuân thủ.

Hầu hết documentation comment không cần có đủ tất cả các mục này, nhưng đây là
một danh sách kiểm tra tốt để nhắc bạn về những khía cạnh trong code mà người
dùng sẽ muốn biết.

<a id="documentation-comments-as-tests"></a>

#### Dùng documentation comment làm test

Việc thêm các khối code ví dụ trong documentation comment vừa giúp minh hoạ cách
sử dụng thư viện của bạn, vừa mang lại một lợi ích bổ sung: Chạy `cargo test`
sẽ thực thi các ví dụ code trong tài liệu như các bài kiểm thử! Không có gì
tuyệt vời hơn tài liệu đi kèm ví dụ. Nhưng cũng chẳng có gì tệ hơn những ví dụ
không chạy được vì code đã thay đổi kể từ lúc viết tài liệu. Nếu chạy `cargo
test` với tài liệu cho hàm `add_one` từ Listing 14-1, chúng ta sẽ thấy một mục
trong kết quả kiểm thử trông như sau:

<!-- manual-regeneration
cd listings/ch14-more-about-cargo/listing-14-01/
cargo test
copy just the doc-tests section below
-->

```text
   Doc-tests my_crate

running 1 test
test src/lib.rs - add_one (line 5) ... ok

test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.27s
```

Bây giờ, nếu chúng ta thay đổi hàm hoặc thay đổi ví dụ sao cho `assert_eq!`
trong ví dụ bị panic rồi chạy lại `cargo test`, chúng ta sẽ thấy các doc test
phát hiện ra ngay rằng ví dụ và code đã không còn khớp với nhau!

<!-- Old headings. Do not remove or links may break. -->

<a id="commenting-contained-items"></a>
<a id="contained-item-comments"></a>

#### Comment cho item chứa chúng

Kiểu doc comment `//!` thêm tài liệu cho item *chứa* các comment đó thay vì
cho các item *nằm ngay sau* comment. Chúng ta thường dùng loại doc comment này
bên trong file crate root (theo quy ước là _src/lib.rs_) hoặc bên trong một
module để viết tài liệu cho toàn bộ crate hay module đó.

Chẳng hạn, để thêm tài liệu mô tả mục đích của crate `my_crate` chứa hàm
`add_one`, chúng ta thêm các documentation comment bắt đầu bằng `//!` vào đầu
file _src/lib.rs_, như minh hoạ trong Listing 14-2.

<Listing number="14-2" file-name="src/lib.rs" caption="Tài liệu cho toàn bộ crate `my_crate`">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-02/src/lib.rs:here}}
```

</Listing>

Hãy để ý rằng không có dòng code nào đứng sau dòng cuối cùng bắt đầu bằng
`//!`. Vì chúng ta bắt đầu các comment bằng `//!` thay vì `///`, chúng ta đang
viết tài liệu cho item chứa comment này chứ không phải item theo sau nó. Trong
trường hợp này, item đó chính là file _src/lib.rs_, tức là crate root. Những
comment này mô tả cho toàn bộ crate.

Khi chúng ta chạy `cargo doc --open`, những comment này sẽ hiển thị trên trang
chính của tài liệu cho `my_crate`, phía trên danh sách các public item trong
crate, như minh hoạ trong Hình 14-2.

Documentation comment nằm bên trong item đặc biệt hữu ích để mô tả các crate và
module. Hãy dùng chúng để giải thích mục đích tổng thể của thành phần bao chứa
nhằm giúp người dùng hiểu rõ cách tổ chức của crate.

<img alt="Tài liệu HTML được kết xuất kèm phần chú thích mô tả cho toàn bộ crate" src="img/trpl14-02.png" class="center" />

<span class="caption">Hình 14-2: Tài liệu đã kết xuất cho `my_crate`, bao gồm
phần chú thích mô tả toàn bộ crate</span>

<!-- Old headings. Do not remove or links may break. -->

<a id="exporting-a-convenient-public-api-with-pub-use"></a>
<a id="exporting-a-convenient-public-api"></a>

### Export một public API thuận tiện

Cấu trúc public API là một yếu tố cân nhắc quan trọng khi phát hành một crate.
Những người sử dụng crate của bạn ít quen thuộc với cấu trúc của nó hơn bạn và
có thể gặp khó khăn khi tìm kiếm các thành phần họ muốn dùng nếu crate có hệ
thống phân cấp module lớn.

Ở Chương 7, chúng ta đã tìm hiểu cách công khai các item bằng từ khoá `pub`, và
cách đưa các item vào một scope bằng từ khoá `use`. Tuy nhiên, cấu trúc hợp lý
với bạn trong lúc phát triển crate có thể lại không mấy thuận tiện cho người
dùng. Có thể bạn muốn tổ chức các struct theo một cấu trúc phân cấp gồm nhiều
tầng, nhưng khi đó những người muốn dùng một kiểu dữ liệu bạn định nghĩa sâu bên
trong hệ thống phân cấp lại khó nhận ra kiểu dữ liệu đó tồn tại. Họ cũng có thể
thấy phiền khi phải gõ `use
my_crate::some_module::another_module::UsefulType;` thay vì `use
my_crate::UsefulType;`.

Tin vui là nếu cấu trúc đó _không_ thuận tiện cho người khác sử dụng từ một thư
viện khác, bạn không cần phải sắp xếp lại cấu trúc tổ chức nội bộ của mình:
Thay vào đó, bạn có thể re-export các item để tạo ra một cấu trúc công khai khác
với cấu trúc riêng tư bên trong bằng cách dùng `pub use`. *Re-exporting* lấy
một public item ở một vị trí và công khai nó ở một vị trí khác, như thể nó
được định nghĩa ngay tại vị trí mới đó.

Ví dụ, giả sử chúng ta tạo một thư viện tên là `art` để mô hình hoá các khái
niệm nghệ thuật. Bên trong thư viện này có hai module: module `kinds` chứa hai
enum tên là `PrimaryColor` và `SecondaryColor`, cùng module `utils` chứa một
hàm tên là `mix`, như trong Listing 14-3.

<Listing number="14-3" file-name="src/lib.rs" caption="Thư viện `art` với các item được tổ chức vào hai module `kinds` và `utils`">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-03/src/lib.rs:here}}
```

</Listing>

Hình 14-3 cho thấy trang chính của tài liệu cho crate này khi được `cargo doc`
tạo ra sẽ trông như thế nào.

<img alt="Tài liệu được kết xuất cho crate `art` liệt kê các module `kinds` và `utils`" src="img/trpl14-03.png" class="center" />

<span class="caption">Hình 14-3: Trang chính của tài liệu cho `art` liệt kê các
module `kinds` và `utils`</span>

Hãy để ý rằng các kiểu `PrimaryColor` và `SecondaryColor` không được liệt kê
trên trang chính, và hàm `mix` cũng vậy. Chúng ta phải nhấp vào `kinds` và
`utils` mới thấy được chúng.

Một crate khác phụ thuộc vào thư viện này sẽ cần các câu lệnh `use` để đưa các
item từ `art` vào scope, chỉ rõ cấu trúc module hiện đang được định nghĩa.
Listing 14-4 minh hoạ một crate sử dụng các item `PrimaryColor` và `mix` từ
crate `art`.

<Listing number="14-4" file-name="src/main.rs" caption="Một crate sử dụng các item của crate `art` theo cấu trúc nội bộ được export">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-04/src/main.rs}}
```

</Listing>

Tác giả của đoạn code trong Listing 14-4 — người sử dụng crate `art` — phải tự
tìm hiểu rằng `PrimaryColor` nằm trong module `kinds` còn `mix` nằm trong
module `utils`. Cấu trúc module của crate `art` liên quan nhiều hơn tới các lập
trình viên phát triển chính crate `art` hơn là tới những người sử dụng nó. Cấu
trúc nội bộ này không mang lại thông tin hữu ích nào cho người đang cố tìm hiểu
cách dùng crate `art`, mà trái lại còn gây bối rối vì lập trình viên sử dụng
phải tự dò xem cần tìm ở đâu và phải ghi rõ tên các module trong câu lệnh
`use`.

Để loại bỏ cấu trúc tổ chức nội bộ khỏi public API, chúng ta có thể sửa code
của crate `art` trong Listing 14-3 để thêm các câu lệnh `pub use` nhằm
re-export các item ở tầng cao nhất, như trong Listing 14-5.

<Listing number="14-5" file-name="src/lib.rs" caption="Thêm các câu lệnh `pub use` để re-export các item">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-05/src/lib.rs:here}}
```

</Listing>

Tài liệu API mà `cargo doc` tạo ra cho crate này giờ đây sẽ liệt kê và gắn
liên kết tới các mục được re-export ngay trên trang chính, như trong Hình 14-4,
giúp các kiểu `PrimaryColor`, `SecondaryColor` và hàm `mix` trở nên dễ tìm hơn.

<img alt="Tài liệu được kết xuất cho crate `art` với các mục được re-export ngay trên trang chính" src="img/trpl14-04.png" class="center" />

<span class="caption">Hình 14-4: Trang chính của tài liệu cho `art` liệt kê các
mục được re-export</span>

Người dùng crate `art` vẫn có thể thấy và sử dụng cấu trúc nội bộ từ Listing
14-3 như minh hoạ ở Listing 14-4, hoặc họ có thể dùng cấu trúc thuận tiện hơn ở
Listing 14-5, như minh hoạ trong Listing 14-6.

<Listing number="14-6" file-name="src/main.rs" caption="Chương trình sử dụng các item được re-export từ crate `art`">

```rust,ignore
{{#rustdoc_include ../listings/ch14-more-about-cargo/listing-14-06/src/main.rs:here}}
```

</Listing>

Trong những trường hợp có nhiều module lồng nhau, việc re-export các kiểu ở
tầng cao nhất bằng `pub use` có thể tạo ra khác biệt đáng kể cho trải nghiệm
của người dùng crate. Một cách dùng phổ biến khác của `pub use` là re-export
các định nghĩa từ một dependency trong crate hiện tại để biến các định nghĩa của
crate đó thành một phần trong public API của crate bạn.

Thiết kế một cấu trúc public API hữu ích thiên về nghệ thuật hơn là khoa học,
và bạn có thể lặp lại qua nhiều lần điều chỉnh để tìm ra API phục vụ người dùng
tốt nhất. Lựa chọn `pub use` mang lại cho bạn sự linh hoạt trong cách tổ chức
crate nội bộ và tách rời cấu trúc nội bộ đó khỏi những gì bạn phơi bày cho
người dùng. Hãy thử xem qua mã nguồn của một số crate bạn đã cài đặt để xem cấu
trúc nội bộ của chúng có khác với public API hay không.

<a id="setting-up-a-cratesio-account"></a>

### Thiết lập tài khoản Crates.io

Trước khi có thể phát hành bất kỳ crate nào, bạn cần tạo một tài khoản trên
[crates.io](https://crates.io/)<!-- ignore --> và lấy một API token. Để làm
điều đó, hãy truy cập trang chủ [crates.io](https://crates.io/)<!-- ignore -->
và đăng nhập bằng tài khoản GitHub. (Hiện tại tài khoản GitHub là yêu cầu bắt
buộc, nhưng trang web có thể sẽ hỗ trợ các cách tạo tài khoản khác trong tương
lai.) Sau khi đăng nhập, hãy vào phần cài đặt tài khoản tại
[https://crates.io/me/](https://crates.io/me/)<!-- ignore --> và lấy khoá API
của bạn. Tiếp theo, chạy lệnh `cargo login` rồi dán khoá API vào khi được nhắc,
như thế này:

```console
$ cargo login
abcdefghijklmnopqrstuvwxyz012345
```

Lệnh này sẽ thông báo API token của bạn cho Cargo và lưu token đó cục bộ tại
_~/.cargo/credentials.toml_. Lưu ý rằng token này là thông tin bí mật: Không
chia sẻ nó với bất kỳ ai khác. Nếu vì bất kỳ lý do gì bạn đã lỡ chia sẻ nó với
người khác, bạn cần thu hồi token đó và tạo một token mới trên
[crates.io](https://crates.io/)<!-- ignore
-->.

<a id="adding-metadata-to-a-new-crate"></a>

### Thêm metadata cho một crate mới

Giả sử bạn đã có một crate muốn phát hành. Trước khi phát hành, bạn sẽ cần thêm
một số metadata vào mục `[package]` trong file _Cargo.toml_ của crate đó.

Crate của bạn cần có một cái tên duy nhất. Khi bạn làm việc với một crate ở
máy cục bộ, bạn có thể đặt tên crate tuỳ thích. Tuy nhiên, tên crate trên
[crates.io](https://crates.io/)<!-- ignore --> được cấp phát theo nguyên tắc ai
đến trước được trước. Một khi tên crate đã có người lấy, không ai khác có thể
phát hành một crate trùng tên đó nữa. Trước khi định phát hành một crate, hãy
tìm kiếm cái tên bạn muốn dùng. Nếu tên đó đã được sử dụng, bạn sẽ phải chọn
tên khác và sửa trường `name` trong file _Cargo.toml_ dưới mục `[package]` thành
tên mới để phát hành, như sau:

<span class="filename">Filename: Cargo.toml</span>

```toml
[package]
name = "guessing_game"
```

Ngay cả khi đã chọn được một cái tên duy nhất, nếu bạn chạy `cargo publish` để
phát hành crate ở thời điểm này, bạn sẽ nhận được một cảnh báo rồi đến một lỗi:

<!-- manual-regeneration
Create a new package with an unregistered name, making no further modifications
  to the generated package, so it is missing the description and license fields.
cargo publish
copy just the relevant lines below
-->

```console
$ cargo publish
    Updating crates.io index
warning: manifest has no description, license, license-file, documentation, homepage or repository.
See https://doc.rust-lang.org/cargo/reference/manifest.html#package-metadata for more info.
--snip--
error: failed to publish to registry at https://crates.io

Caused by:
  the remote server responded with an error (status 400 Bad Request): missing or empty metadata fields: description, license. Please see https://doc.rust-lang.org/cargo/reference/manifest.html for more information on configuring these fields
```

Kết quả này báo lỗi vì bạn đang thiếu một số thông tin quan trọng: Cần phải có
phần mô tả (`description`) và giấy phép (`license`) để mọi người biết crate của
bạn làm gì và họ có thể sử dụng nó theo những điều khoản nào. Trong
_Cargo.toml_, hãy thêm một phần mô tả dài khoảng một hoặc hai câu, vì nó sẽ
xuất hiện cùng với crate của bạn trong kết quả tìm kiếm. Với trường `license`,
bạn cần cung cấp một _giá trị định danh giấy phép_ (*license identifier value*).
[Software Package Data Exchange (SPDX) của Linux Foundation][spdx] liệt kê các
mã định danh mà bạn có thể dùng cho giá trị này. Ví dụ, để chỉ định rằng bạn
cấp phép crate theo Giấy phép MIT, hãy thêm mã định danh `MIT`:

<span class="filename">Filename: Cargo.toml</span>

```toml
[package]
name = "guessing_game"
license = "MIT"
```

Nếu bạn muốn sử dụng một giấy phép không có trong danh sách SPDX, bạn cần đặt
toàn văn giấy phép đó vào một file, đính kèm file vào dự án của bạn, rồi dùng
`license-file` để chỉ định tên file đó thay cho khoá `license`.

Việc hướng dẫn chọn giấy phép nào phù hợp cho dự án của bạn nằm ngoài phạm vi
cuốn sách này. Nhiều người trong cộng đồng Rust cấp phép cho dự án của họ theo
cách giống Rust bằng cách dùng giấy phép kép `MIT OR Apache-2.0`. Thực tế này
cho thấy bạn cũng có thể chỉ định nhiều mã định danh giấy phép ngăn cách bằng
`OR` để áp dụng đồng thời nhiều giấy phép cho dự án của mình.

Sau khi đã thêm tên duy nhất, phiên bản, phần mô tả và giấy phép, file
_Cargo.toml_ cho một dự án sẵn sàng phát hành có thể trông như thế này:

<span class="filename">Filename: Cargo.toml</span>

```toml
[package]
name = "guessing_game"
version = "0.1.0"
edition = "2024"
description = "A fun game where you guess what number the computer has chosen."
license = "MIT OR Apache-2.0"

[dependencies]
```

[Tài liệu của Cargo](https://doc.rust-lang.org/cargo/) mô tả thêm các metadata
khác mà bạn có thể chỉ định để đảm bảo người khác tìm thấy và sử dụng crate của
bạn dễ dàng hơn.

<a id="publishing-to-cratesio"></a>

### Phát hành lên Crates.io

Giờ đây khi bạn đã tạo tài khoản, lưu API token, chọn tên cho crate và chỉ định
các metadata bắt buộc, bạn đã sẵn sàng phát hành! Việc phát hành một crate sẽ
tải lên một phiên bản cụ thể tới [crates.io](https://crates.io/)<!-- ignore -->
để người khác sử dụng.

Hãy cẩn trọng, vì hành động phát hành là _vĩnh viễn_. Phiên bản đó không bao
giờ có thể bị ghi đè, và code cũng không thể bị xoá trừ một số trường hợp đặc
biệt. Một mục tiêu lớn của Crates.io là đóng vai trò kho lưu trữ mã nguồn vĩnh
viễn sao cho quá trình build của mọi dự án phụ thuộc vào các crate từ
[crates.io](https://crates.io/)<!-- ignore --> sẽ luôn tiếp tục hoạt động. Việc
cho phép xoá phiên bản sẽ khiến mục tiêu đó bất khả thi. Tuy nhiên, không có
giới hạn nào về số lượng phiên bản crate mà bạn có thể phát hành.

Hãy chạy lại lệnh `cargo publish`. Lần này lệnh sẽ thành công:

<!-- manual-regeneration
go to some valid crate, publish a new version
cargo publish
copy just the relevant lines below
-->

```console
$ cargo publish
    Updating crates.io index
   Packaging guessing_game v0.1.0 (file:///projects/guessing_game)
    Packaged 6 files, 1.2KiB (895.0B compressed)
   Verifying guessing_game v0.1.0 (file:///projects/guessing_game)
   Compiling guessing_game v0.1.0
(file:///projects/guessing_game/target/package/guessing_game-0.1.0)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.19s
   Uploading guessing_game v0.1.0 (file:///projects/guessing_game)
    Uploaded guessing_game v0.1.0 to registry `crates-io`
note: waiting for `guessing_game v0.1.0` to be available at registry
`crates-io`.
You may press ctrl-c to skip waiting; the crate should be available shortly.
   Published guessing_game v0.1.0 at registry `crates-io`
```

Chúc mừng! Bạn vừa chia sẻ code của mình với cộng đồng Rust, và bất kỳ ai cũng
có thể dễ dàng thêm crate của bạn làm dependency cho dự án của họ.

<a id="publishing-a-new-version-of-an-existing-crate"></a>

### Phát hành phiên bản mới của một crate đã có

Khi bạn đã chỉnh sửa crate và sẵn sàng phát hành một phiên bản mới, bạn thay
đổi giá trị `version` trong file _Cargo.toml_ rồi phát hành lại. Hãy tuân theo
[các quy tắc Semantic Versioning][semver] để quyết định số phiên bản kế tiếp
phù hợp dựa trên loại thay đổi bạn đã thực hiện. Sau đó, chạy `cargo publish` để
tải phiên bản mới lên.

<!-- Old headings. Do not remove or links may break. -->

<a id="removing-versions-from-cratesio-with-cargo-yank"></a>
<a id="deprecating-versions-from-cratesio-with-cargo-yank"></a>
<a id="deprecating-versions-from-cratesio"></a>

### Ngừng khuyến nghị sử dụng một phiên bản trên Crates.io

Mặc dù không thể xoá các phiên bản cũ của một crate, bạn vẫn có thể ngăn các dự
án trong tương lai thêm chúng làm dependency mới. Điều này rất hữu ích khi một
phiên bản crate bị lỗi vì lý do nào đó. Trong những tình huống như vậy, Cargo hỗ
trợ thao tác yank (*rút lại*) một phiên bản crate.

Việc _yank_ một phiên bản sẽ ngăn các dự án mới phụ thuộc vào phiên bản đó,
trong khi vẫn cho phép tất cả các dự án hiện tại đang phụ thuộc vào nó tiếp tục
hoạt động. Về cơ bản, yank đồng nghĩa với việc mọi dự án đã có file
_Cargo.lock_ sẽ không bị hỏng, còn bất kỳ file _Cargo.lock_ nào được tạo mới
trong tương lai sẽ không sử dụng phiên bản đã bị yank.

Để yank một phiên bản của crate, trong thư mục chứa crate mà bạn đã phát hành
trước đó, hãy chạy `cargo yank` và chỉ định phiên bản muốn yank. Ví dụ, nếu
chúng ta đã phát hành một crate tên là `guessing_game` phiên bản 1.0.1 và muốn
yank nó, chúng ta sẽ chạy lệnh sau trong thư mục dự án `guessing_game`:

<!-- manual-regeneration:
cargo yank carol-test --version 2.1.0
cargo yank carol-test --version 2.1.0 --undo
-->

```console
$ cargo yank --vers 1.0.1
    Updating crates.io index
        Yank guessing_game@1.0.1
```

Bằng cách thêm `--undo` vào câu lệnh, bạn cũng có thể hoàn tác lệnh yank và cho
phép các dự án bắt đầu phụ thuộc lại vào phiên bản đó:

```console
$ cargo yank --vers 1.0.1 --undo
    Updating crates.io index
      Unyank guessing_game@1.0.1
```

Lệnh yank _không_ xoá bất kỳ đoạn code nào. Chẳng hạn, nó không thể xoá các
thông tin bí mật bị tải lên nhầm. Nếu sự cố đó xảy ra, bạn phải đặt lại (*reset*)
các khoá bí mật đó ngay lập tức.

[spdx]: https://spdx.org/licenses/
[semver]: https://semver.org/
