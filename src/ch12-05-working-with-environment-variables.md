<a id="working-with-environment-variables"></a>

## Làm việc với biến môi trường

Chúng ta sẽ cải tiến binary `minigrep` bằng cách bổ sung một tính năng mới: tuỳ
chọn tìm kiếm không phân biệt hoa thường mà người dùng có thể bật thông qua một
biến môi trường. Ta có thể làm tính năng này thành một tuỳ chọn dòng lệnh và
yêu cầu người dùng nhập mỗi lần muốn áp dụng, nhưng nếu thay bằng biến môi
trường, người dùng chỉ cần thiết lập biến môi trường một lần là mọi lượt tìm
kiếm trong phiên terminal đó đều không phân biệt hoa thường.

<!-- Old headings. Do not remove or links may break. -->
<a id="writing-a-failing-test-for-the-case-insensitive-search-function"></a>

### Viết test thất bại cho tìm kiếm không phân biệt hoa thường

Đầu tiên, chúng ta thêm hàm `search_case_insensitive` mới vào library `minigrep`
để gọi khi biến môi trường có giá trị. Ta tiếp tục tuân theo quy trình TDD, nên
bước đầu tiên vẫn là viết một test thất bại. Chúng ta sẽ thêm một bài test mới
cho hàm `search_case_insensitive` và đổi tên bài test cũ từ `one_result` thành
`case_sensitive` để làm rõ sự khác biệt giữa hai test, như ở Listing 12-20.

<Listing number="12-20" file-name="src/lib.rs" caption="Thêm một test thất bại mới cho hàm tìm kiếm không phân biệt hoa thường sắp viết">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-20/src/lib.rs:here}}
```

</Listing>

Lưu ý rằng chúng ta cũng đã chỉnh sửa `contents` của bài test cũ. Ta thêm một
dòng mới với nội dung `"Duct tape."` dùng chữ _D_ viết hoa để nó không khớp
với truy vấn `"duct"` khi tìm kiếm theo kiểu phân biệt hoa thường. Chỉnh sửa
bài test cũ theo cách này giúp đảm bảo ta không vô tình làm hỏng chức năng tìm
kiếm phân biệt hoa thường đã cài đặt trước đó. Bài test này phải vượt qua
ngay lúc này và tiếp tục vượt qua trong quá trình ta phát triển chức năng tìm
kiếm không phân biệt hoa thường.

Bài test mới cho tìm kiếm _không_ phân biệt hoa thường dùng `"rUsT"` làm chuỗi
truy vấn. Trong hàm `search_case_insensitive` sắp thêm, truy vấn `"rUsT"` phải
khớp với dòng chứa `"Rust:"` có chữ _R_ hoa và khớp với dòng `"Trust me."` dù
cả hai đều có cách viết hoa/thường khác với chuỗi truy vấn. Đây là bài test
thất bại của chúng ta, và nó sẽ không biên dịch được vì ta chưa định nghĩa hàm
`search_case_insensitive`. Bạn có thể thoải mái thêm một phần cài đặt khung
luôn trả về vector rỗng, tương tự như cách đã làm cho hàm `search` ở Listing
12-16, để thấy bài test biên dịch được và thất bại.

<a id="implementing-the-search_case_insensitive-function"></a>

### Cài đặt hàm `search_case_insensitive`

Hàm `search_case_insensitive` trong Listing 12-21 sẽ gần giống hệt hàm
`search`. Điểm khác biệt duy nhất là chúng ta sẽ chuyển `query` và từng `line`
về chữ thường để bất kể cách viết hoa/thường của các đối số đầu vào ra sao,
chúng đều ở cùng dạng chữ thường khi ta kiểm tra xem dòng có chứa truy vấn hay
không.

<Listing number="12-21" file-name="src/lib.rs" caption="Định nghĩa hàm `search_case_insensitive` chuyển truy vấn và từng dòng về chữ thường trước khi so sánh">

```rust,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-21/src/lib.rs:here}}
```

</Listing>

Đầu tiên, chúng ta chuyển chuỗi `query` thành chữ thường và lưu vào một biến
mới cùng tên, thực hiện shadowing biến `query` ban đầu. Việc gọi `to_lowercase`
trên truy vấn là cần thiết để dù người dùng nhập truy vấn là `"rust"`,
`"RUST"`, `"Rust"` hay `"rUsT"`, ta đều xử lý truy vấn như `"rust"` và không
phân biệt hoa thường. Dù `to_lowercase` xử lý được các trường hợp Unicode cơ
bản, nó không chính xác 100%. Nếu viết một ứng dụng thực thụ, ta sẽ cần xử lý
kỹ hơn ở đây, nhưng phần này đang nói về biến môi trường chứ không phải
Unicode, nên ta tạm dừng ở mức đó.

Lưu ý rằng `query` lúc này là một `String` chứ không còn là string slice nữa vì
lời gọi `to_lowercase` tạo ra dữ liệu mới thay vì tham chiếu tới dữ liệu sẵn
có. Chẳng hạn với truy vấn `"rUsT"`: string slice đó không chứa chữ `u` hay `t`
viết thường để ta dùng lại, nên ta phải cấp phát một `String` mới chứa
`"rust"`. Khi truyền `query` làm đối số cho method `contains` lúc này, ta cần
thêm dấu `&` vì chữ ký của `contains` được định nghĩa để nhận một string slice.

Tiếp theo, chúng ta thêm lời gọi `to_lowercase` trên mỗi `line` để chuyển toàn
bộ ký tự về chữ thường. Giờ đây khi cả `line` lẫn `query` đều đã được chuyển
thành chữ thường, ta sẽ tìm được các kết quả khớp bất kể cách viết hoa/thường
của truy vấn.

Hãy kiểm tra xem phần cài đặt này có vượt qua các test không:

```console
{{#include ../listings/ch12-an-io-project/listing-12-21/output.txt}}
```

Tuyệt! Cả hai đều vượt qua. Bây giờ hãy gọi hàm `search_case_insensitive` mới
từ hàm `run`. Trước tiên, chúng ta thêm một tuỳ chọn cấu hình vào struct
`Config` để chuyển đổi giữa tìm kiếm phân biệt hoa thường và không phân biệt
hoa thường. Việc thêm trường này sẽ gây lỗi compiler vì ta chưa khởi tạo nó ở
bất kỳ đâu:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-22/src/main.rs:here}}
```

Chúng ta đã thêm trường `ignore_case` lưu một giá trị Boolean. Kế tiếp, ta cần
hàm `run` kiểm tra giá trị của trường `ignore_case` và dựa vào đó để quyết định
gọi hàm `search` hay hàm `search_case_insensitive`, như ở Listing 12-22. Đoạn
code này vẫn chưa biên dịch được.

<Listing number="12-22" file-name="src/main.rs" caption="Gọi `search` hoặc `search_case_insensitive` dựa trên giá trị của `config.ignore_case`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-22/src/main.rs:there}}
```

</Listing>

Cuối cùng, chúng ta cần kiểm tra biến môi trường. Các hàm làm việc với biến
môi trường nằm trong module `env` thuộc thư viện chuẩn, vốn đã được đưa vào
scope ở đầu file _src/main.rs_. Ta sẽ dùng hàm `var` từ module `env` để kiểm
tra xem có giá trị nào được thiết lập cho biến môi trường tên `IGNORE_CASE` hay
không, như ở Listing 12-23.

<Listing number="12-23" file-name="src/main.rs" caption="Kiểm tra xem biến môi trường `IGNORE_CASE` có được đặt giá trị nào không">

```rust,ignore,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-23/src/main.rs:here}}
```

</Listing>

Ở đây, chúng ta tạo một biến mới tên `ignore_case`. Để gán giá trị cho nó, ta
gọi hàm `env::var` và truyền tên biến môi trường `IGNORE_CASE`. Hàm `env::var`
trả về một `Result`: nó sẽ là variant thành công `Ok` chứa giá trị của biến
môi trường nếu biến đó được đặt một giá trị bất kỳ, và trả về variant `Err` nếu
biến môi trường chưa được thiết lập.

Chúng ta dùng method `is_ok` trên `Result` để kiểm tra xem biến môi trường đã
được thiết lập hay chưa — điều đó quyết định chương trình có tìm kiếm không
phân biệt hoa thường hay không. Nếu biến môi trường `IGNORE_CASE` chưa được
đặt giá trị nào, `is_ok` sẽ trả về `false` và chương trình sẽ tìm kiếm có
phân biệt hoa thường. Ta không quan tâm đến _giá trị_ cụ thể của biến môi
trường, chỉ cần biết nó đã được đặt hay chưa, nên ta kiểm tra `is_ok` thay vì
dùng `unwrap`, `expect` hay bất kỳ method nào khác đã gặp trên `Result`.

Chúng ta truyền giá trị trong biến `ignore_case` vào instance `Config` để hàm
`run` có thể đọc giá trị đó và quyết định gọi `search_case_insensitive` hay
`search`, như đã cài đặt ở Listing 12-22.

Hãy thử chạy xem sao! Đầu tiên, chạy chương trình khi chưa đặt biến môi trường
và với truy vấn `to`, lệnh này chỉ nên khớp các dòng chứa từ _to_ viết thường
toàn bộ:

```console
{{#include ../listings/ch12-an-io-project/listing-12-23/output.txt}}
```

Có vẻ nó vẫn chạy tốt! Giờ hãy chạy chương trình với `IGNORE_CASE` được đặt
bằng `1` nhưng vẫn giữ nguyên truy vấn `to`:

```console
$ IGNORE_CASE=1 cargo run -- to poem.txt
```

Nếu bạn đang dùng PowerShell, bạn sẽ cần đặt biến môi trường và chạy chương
trình thành hai lệnh riêng biệt:

```console
PS> $Env:IGNORE_CASE=1; cargo run -- to poem.txt
```

Lệnh này sẽ giữ biến `IGNORE_CASE` tồn tại trong phần còn lại của phiên shell.
Bạn có thể huỷ thiết lập nó bằng cmdlet `Remove-Item`:

```console
PS> Remove-Item Env:IGNORE_CASE
```

Chúng ta sẽ nhận được các dòng chứa từ _to_ kể cả khi có chữ cái viết hoa:

<!-- manual-regeneration
cd listings/ch12-an-io-project/listing-12-23
IGNORE_CASE=1 cargo run -- to poem.txt
can't extract because of the environment variable
-->

```console
Are you nobody, too?
How dreary to be somebody!
To tell your name the livelong day
To an admiring bog!
```

Tuyệt vời, ta cũng lấy được cả các dòng chứa _To_! Chương trình `minigrep` của
chúng ta giờ đã có thể tìm kiếm không phân biệt hoa thường được điều khiển bằng
biến môi trường. Giờ bạn đã biết cách quản lý các tuỳ chọn được thiết lập thông
qua đối số dòng lệnh hoặc biến môi trường.

Một số chương trình cho phép dùng _cả_ đối số lẫn biến môi trường cho cùng một
cấu hình. Trong những trường hợp đó, chương trình sẽ quyết định xem cái nào có
độ ưu tiên cao hơn. Để tự luyện tập thêm, bạn hãy thử điều khiển tính năng phân
biệt hoa thường bằng cả đối số dòng lệnh lẫn biến môi trường, rồi tự quyết định
xem đối số dòng lệnh hay biến môi trường sẽ được ưu tiên khi chương trình chạy
với một bên bật phân biệt hoa thường và bên kia bỏ qua hoa thường.

Module `std::env` còn chứa nhiều tính năng hữu ích khác để làm việc với biến
môi trường: hãy xem tài liệu của nó để biết những gì có sẵn.
