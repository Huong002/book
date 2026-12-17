<a id="refactoring-to-improve-modularity-and-error-handling"></a>

## Tái cấu trúc để cải thiện tính module và xử lý lỗi

Để cải thiện chương trình, chúng ta sẽ khắc phục bốn vấn đề liên quan đến cấu
trúc chương trình và cách nó xử lý các lỗi tiềm ẩn. Thứ nhất, hàm `main` của
chúng ta hiện thực hiện hai nhiệm vụ: phân tích đối số và đọc file. Khi chương
trình lớn dần, số lượng nhiệm vụ riêng lẻ mà hàm `main` đảm nhận sẽ tăng lên.
Khi một hàm gánh nhiều trách nhiệm, việc suy luận về nó trở nên khó khăn hơn,
khó viết test hơn và dễ làm hỏng một phần khác mỗi khi chỉnh sửa. Tốt nhất là
tách bạch chức năng để mỗi hàm chỉ chịu trách nhiệm cho một việc.

Vấn đề này cũng liên quan đến vấn đề thứ hai: mặc dù `query` và `file_path` là
các biến cấu hình cho chương trình, những biến như `contents` lại được dùng để
thực hiện logic của chương trình. Hàm `main` càng dài thì chúng ta càng cần đưa
nhiều biến vào scope; càng nhiều biến trong scope thì càng khó theo dõi mục
đích của từng biến. Tốt nhất là nhóm các biến cấu hình lại vào một struct để
làm rõ mục đích của chúng.

Vấn đề thứ ba là chúng ta đã dùng `expect` để in thông báo lỗi khi đọc file
thất bại, nhưng thông báo lỗi lại chỉ in `Should have been able to read the
file`. Việc đọc file có thể thất bại theo nhiều cách: chẳng hạn, file không tồn
tại, hoặc chúng ta không có quyền mở file. Hiện tại, dù gặp tình huống nào, ta
cũng in ra cùng một thông báo lỗi cho mọi trường hợp, điều này chẳng cung cấp
cho người dùng thông tin gì hữu ích cả!

Thứ tư, chúng ta đang dùng `expect` để xử lý lỗi, và nếu người dùng chạy chương
trình mà không truyền đủ đối số, họ sẽ nhận được lỗi `index out of bounds` từ
Rust vốn không giải thích rõ vấn đề. Sẽ tốt hơn nhiều nếu toàn bộ code xử lý
lỗi được gom về một chỗ, để những người bảo trì sau này chỉ cần xem tại một nơi
duy nhất khi cần thay đổi logic xử lý lỗi. Đặt toàn bộ code xử lý lỗi ở cùng
một chỗ cũng giúp đảm bảo chúng ta in ra những thông báo có ý nghĩa đối với
người dùng cuối.

Hãy giải quyết bốn vấn đề này bằng cách tái cấu trúc dự án của chúng ta.

<!-- Old headings. Do not remove or links may break. -->

<a id="separation-of-concerns-for-binary-projects"></a>

### Tách biệt trách nhiệm trong các dự án binary

Vấn đề tổ chức khi dồn trách nhiệm của nhiều tác vụ vào hàm `main` rất phổ biến
ở các dự án binary. Vì thế, nhiều lập trình viên Rust thấy việc tách các mối
quan tâm riêng biệt của một chương trình binary ra khi hàm `main` bắt đầu lớn
lên là rất hữu ích. Quá trình này gồm các bước sau:

- Tách chương trình thành file _main.rs_ và file _lib.rs_, rồi chuyển logic
  chương trình vào _lib.rs_.
- Khi logic phân tích dòng lệnh còn nhỏ, bạn có thể để nó trong hàm `main`.
- Khi logic phân tích dòng lệnh bắt đầu phức tạp, hãy tách nó ra khỏi hàm
  `main` sang các hàm hoặc kiểu khác.

Các trách nhiệm còn lại trong hàm `main` sau quá trình này chỉ nên giới hạn ở:

- Gọi logic phân tích dòng lệnh với các giá trị đối số
- Thiết lập bất kỳ cấu hình nào khác
- Gọi hàm `run` trong _lib.rs_
- Xử lý lỗi nếu `run` trả về lỗi

Pattern này nhằm tách biệt các mối quan tâm: _main.rs_ lo việc chạy chương
trình còn _lib.rs_ lo toàn bộ logic của tác vụ chính. Vì bạn không thể test trực
tiếp hàm `main`, cấu trúc này cho phép bạn test toàn bộ logic của chương trình
bằng cách đưa nó ra khỏi hàm `main`. Phần code còn lại trong hàm `main` sẽ đủ
nhỏ để bạn kiểm chứng tính đúng đắn chỉ bằng cách đọc qua. Hãy làm lại chương
trình theo quy trình này.

<a id="extracting-the-argument-parser"></a>

#### Tách phần phân tích đối số

Chúng ta sẽ tách chức năng phân tích đối số ra thành một hàm để `main` gọi tới.
Listing 12-5 minh hoạ phần đầu mới của hàm `main` khi gọi hàm mới
`parse_config`, hàm này sẽ được định nghĩa trong _src/main.rs_.

<Listing number="12-5" file-name="src/main.rs" caption="Tách hàm `parse_config` ra khỏi `main`">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-05/src/main.rs:here}}
```

</Listing>

Chúng ta vẫn thu thập các đối số dòng lệnh vào một vector, nhưng thay vì gán
giá trị đối số tại chỉ mục 1 cho biến `query` và giá trị đối số tại chỉ mục 2
cho biến `file_path` ngay trong hàm `main`, ta truyền cả vector cho hàm
`parse_config`. Hàm `parse_config` sau đó nắm giữ logic xác định đối số nào đi
vào biến nào rồi trả các giá trị về cho `main`. Chúng ta vẫn tạo các biến
`query` và `file_path` trong `main`, nhưng `main` không còn phải chịu trách
nhiệm xác định cách đối số dòng lệnh tương ứng với từng biến nữa.

Việc chỉnh sửa này có vẻ hơi cầu kỳ đối với một chương trình nhỏ như hiện tại,
nhưng chúng ta đang tái cấu trúc theo từng bước nhỏ tăng dần. Sau khi thay đổi
xong, hãy chạy lại chương trình để xác nhận việc phân tích đối số vẫn hoạt động.
Kiểm tra tiến độ thường xuyên là thói quen tốt giúp dễ xác định nguyên nhân
khi có sự cố phát sinh.

<a id="grouping-configuration-values"></a>

#### Nhóm các giá trị cấu hình

Chúng ta có thể tiến thêm một bước nhỏ để cải thiện hàm `parse_config` hơn nữa.
Hiện tại, ta đang trả về một tuple, nhưng rồi ngay lập tức lại tách tuple đó ra
thành từng phần riêng lẻ. Đây là dấu hiệu cho thấy có lẽ chúng ta chưa có được
mức trừu tượng phù hợp.

Một dấu hiệu khác cho thấy vẫn có thể cải thiện nằm ở chữ `config` trong
`parse_config`, ngụ ý rằng hai giá trị chúng ta trả về có liên quan với nhau và
cùng thuộc một giá trị cấu hình. Hiện tại chúng ta chưa thể hiện ý nghĩa này
trong cấu trúc dữ liệu ngoài việc gom hai giá trị vào một tuple; thay vào đó,
ta sẽ đưa hai giá trị vào một struct và đặt cho mỗi trường của struct một cái
tên có ý nghĩa. Làm vậy sẽ giúp những người bảo trì code sau này dễ dàng hiểu
các giá trị liên hệ với nhau như thế nào và mục đích của chúng là gì.

Listing 12-6 minh hoạ các cải tiến cho hàm `parse_config`.

<Listing number="12-6" file-name="src/main.rs" caption="Tái cấu trúc `parse_config` để trả về một instance của struct `Config`">

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-06/src/main.rs:here}}
```

</Listing>

Chúng ta đã thêm một struct tên là `Config` với hai trường `query` và
`file_path`. Chữ ký của `parse_config` giờ chỉ rõ rằng nó trả về một giá trị
`Config`. Trong thân hàm `parse_config`, thay vì trả về các string slice tham
chiếu đến những giá trị `String` trong `args` như trước, giờ ta định nghĩa
`Config` để chứa các giá trị `String` có ownership. Biến `args` trong `main`
là chủ sở hữu của các giá trị đối số và chỉ cho phép hàm `parse_config` mượn
chúng, nghĩa là ta sẽ vi phạm quy tắc borrowing của Rust nếu `Config` cố gắng
chiếm ownership của các giá trị trong `args`.

Có nhiều cách để quản lý dữ liệu `String` này; cách dễ nhất, dù hơi kém hiệu
năng một chút, là gọi method `clone` trên các giá trị đó. Việc này sẽ tạo một
bản sao đầy đủ dữ liệu để instance `Config` sở hữu, tốn nhiều thời gian và bộ
nhớ hơn so với việc lưu một reference tới dữ liệu chuỗi. Tuy nhiên, clone dữ
liệu cũng làm code rất gọn gàng vì ta không phải quản lý lifetime của các
reference; trong tình huống này, đánh đổi một chút hiệu năng để lấy sự đơn giản
là hoàn toàn xứng đáng.

<a id="the-trade-offs-of-using-clone"></a>

> ### Sự đánh đổi khi dùng `clone`
>
> Nhiều lập trình viên Rust có xu hướng tránh dùng `clone` để xử lý các vấn đề
> về ownership vì chi phí lúc runtime của nó. Ở [Chương 13][ch13]<!-- ignore -->,
> bạn sẽ học cách dùng những method hiệu quả hơn trong tình huống kiểu này.
> Nhưng hiện tại, việc sao chép vài chuỗi để tiếp tục tiến triển là hoàn toàn ổn
> vì bạn chỉ thực hiện các bản sao này đúng một lần, hơn nữa đường dẫn file và
> chuỗi truy vấn cũng rất nhỏ. Thà có một chương trình chạy được dù hơi kém hiệu
> năng một chút còn hơn cố tối ưu quá mức ngay ở lần viết đầu tiên. Khi đã có
> nhiều kinh nghiệm với Rust hơn, bạn sẽ dễ dàng bắt đầu ngay với giải pháp hiệu
> quả nhất, còn bây giờ thì việc gọi `clone` là hoàn toàn chấp nhận được.

Chúng ta đã cập nhật `main` để gán instance `Config` do `parse_config` trả về
vào một biến tên `config`, đồng thời cập nhật đoạn code trước đó vốn dùng hai
biến riêng `query` và `file_path` sang dùng các trường trên struct `Config`.

Giờ đây code của chúng ta thể hiện rõ ràng hơn rằng `query` và `file_path` có
liên quan đến nhau và mục đích của chúng là cấu hình cách chương trình hoạt
động. Bất kỳ đoạn code nào sử dụng các giá trị này đều biết cách tìm chúng trong
instance `config` ở các trường được đặt tên theo đúng mục đích.

<a id="creating-a-constructor-for-config"></a>

#### Tạo hàm khởi tạo cho `Config`

Đến đây, chúng ta đã tách phần logic phân tích đối số dòng lệnh ra khỏi `main`
và đặt vào hàm `parse_config`. Việc làm đó giúp ta nhận ra hai giá trị `query`
và `file_path` có liên quan với nhau, và mối liên hệ ấy cần được thể hiện trong
code. Sau đó ta đã thêm struct `Config` để gọi tên mục đích chung của `query` và
`file_path`, đồng thời trả về tên các giá trị dưới dạng tên trường của struct
từ hàm `parse_config`.

Vì mục đích của hàm `parse_config` giờ đây là tạo ra một instance `Config`, ta
có thể đổi `parse_config` từ một hàm thông thường thành hàm tên `new` gắn với
struct `Config`. Thay đổi này sẽ giúp code đúng phong cách Rust (*idiomatic*)
hơn. Ta có thể tạo instance của các kiểu trong thư viện chuẩn, chẳng hạn như
`String`, bằng cách gọi `String::new`. Tương tự, bằng cách đổi `parse_config`
thành hàm `new` gắn với `Config`, ta có thể tạo các instance `Config` bằng cách
gọi `Config::new`. Listing 12-7 cho thấy những thay đổi cần thực hiện.

<Listing number="12-7" file-name="src/main.rs" caption="Đổi `parse_config` thành `Config::new`">

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-07/src/main.rs:here}}
```

</Listing>

Chúng ta đã cập nhật `main` từ chỗ gọi `parse_config` sang gọi `Config::new`.
Ta đã đổi tên `parse_config` thành `new` và chuyển nó vào trong một khối
`impl`, qua đó gắn hàm `new` với `Config`. Hãy thử biên dịch lại đoạn code này
để đảm bảo nó vẫn chạy tốt.

<a id="fixing-the-error-handling"></a>

### Sửa phần xử lý lỗi

Bây giờ chúng ta sẽ khắc phục phần xử lý lỗi. Hãy nhớ lại rằng việc cố truy cập
các giá trị trong vector `args` tại chỉ mục 1 hoặc chỉ mục 2 sẽ khiến chương
trình panic nếu vector có ít hơn ba phần tử. Hãy thử chạy chương trình mà không
truyền đối số nào; kết quả sẽ trông như sau:

```console
{{#include ../listings/ch12-an-io-project/listing-12-07/output.txt}}
```

Dòng `index out of bounds: the len is 1 but the index is 1` là một thông báo
lỗi dành cho lập trình viên. Nó không giúp người dùng cuối hiểu họ nên làm gì.
Hãy sửa điều đó ngay bây giờ.

<a id="improving-the-error-message"></a>

#### Cải thiện thông báo lỗi

Trong Listing 12-8, chúng ta thêm một bước kiểm tra vào hàm `new` để xác minh
slice đủ dài trước khi truy cập chỉ mục 1 và chỉ mục 2. Nếu slice không đủ dài,
chương trình sẽ panic và hiển thị một thông báo lỗi dễ hiểu hơn.

<Listing number="12-8" file-name="src/main.rs" caption="Thêm bước kiểm tra số lượng đối số">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-08/src/main.rs:here}}
```

</Listing>

Đoạn code này tương tự như [hàm `Guess::new` chúng ta đã viết trong Listing
9-13][ch9-custom-types]<!-- ignore -->, nơi ta gọi `panic!` khi đối số `value`
nằm ngoài phạm vi giá trị hợp lệ. Thay vì kiểm tra khoảng giá trị như ở đó, ở
đây ta kiểm tra xem độ dài của `args` có đạt tối thiểu là `3` hay không, nhờ
vậy phần còn lại của hàm có thể hoạt động dựa trên giả định rằng điều kiện này đã
được thoả mãn. Nếu `args` có ít hơn ba phần tử, điều kiện kiểm tra sẽ là
`true`, và ta gọi macro `panic!` để dừng chương trình ngay lập tức.

Với vài dòng code bổ sung trong `new` này, hãy chạy lại chương trình mà không
truyền đối số nào để xem lỗi lúc này trông như thế nào:

```console
{{#include ../listings/ch12-an-io-project/listing-12-08/output.txt}}
```

Kết quả này đã tốt hơn: giờ chúng ta có một thông báo lỗi hợp lý. Tuy nhiên,
vẫn còn những thông tin dư thừa mà ta không muốn hiển thị cho người dùng. Có lẽ
kỹ thuật ta dùng ở Listing 9-13 không phải lựa chọn tối ưu ở đây: lời gọi
`panic!` phù hợp hơn cho lỗi lập trình thay vì lỗi cách sử dụng, [như đã bàn ở
Chương 9][ch9-error-guidelines]<!-- ignore -->. Thay vào đó, chúng ta sẽ dùng kỹ
thuật khác mà bạn đã học trong Chương 9 — [trả về một `Result`][ch9-result]<!-- ignore --> để biểu thị thành công hoặc thất bại.

<!-- Old headings. Do not remove or links may break. -->

<a id="returning-a-result-from-new-instead-of-calling-panic"></a>

#### Trả về `Result` thay vì gọi `panic!`

Thay vì panic, chúng ta có thể trả về một giá trị `Result` chứa instance
`Config` trong trường hợp thành công và mô tả vấn đề trong trường hợp lỗi.
Chúng ta cũng sẽ đổi tên hàm từ `new` thành `build` vì nhiều lập trình viên mặc
định kỳ vọng các hàm `new` không bao giờ thất bại. Khi `Config::build` giao
tiếp với `main`, ta có thể dùng kiểu `Result` để báo hiệu có sự cố. Sau đó, ta
có thể sửa `main` để chuyển variant `Err` thành một thông báo lỗi thực tế hơn
cho người dùng, bỏ đi phần thông tin thừa về `thread 'main'` và `RUST_BACKTRACE`
do lời gọi `panic!` sinh ra.

Listing 12-9 cho thấy những thay đổi cần thiết đối với kiểu trả về của hàm mà
lúc này ta gọi là `Config::build`, cũng như phần thân hàm để trả về một
`Result`. Lưu ý rằng đoạn code này sẽ chưa biên dịch được cho đến khi chúng ta
cập nhật cả `main` ở listing tiếp theo.

<Listing number="12-9" file-name="src/main.rs" caption="Trả về `Result` từ `Config::build`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-09/src/main.rs:here}}
```

</Listing>

Hàm `build` của chúng ta trả về một `Result` với instance `Config` trong trường
hợp thành công và một string literal trong trường hợp lỗi. Các giá trị lỗi của
chúng ta sẽ luôn là các string literal mang lifetime `'static`.

Chúng ta đã thực hiện hai thay đổi trong thân hàm: thay vì gọi `panic!` khi
người dùng không truyền đủ đối số, giờ ta trả về giá trị `Err`, và ta đã bọc
giá trị `Config` trả về trong `Ok`. Những thay đổi này giúp hàm khớp với chữ ký
kiểu mới của nó.

Việc trả về giá trị `Err` từ `Config::build` cho phép hàm `main` xử lý giá trị
`Result` trả về từ hàm `build` và thoát tiến trình một cách gọn gàng hơn khi
gặp lỗi.

<!-- Old headings. Do not remove or links may break. -->

<a id="calling-confignew-and-handling-errors"></a>

#### Gọi `Config::build` và xử lý lỗi

Để xử lý trường hợp lỗi và in ra thông báo thân thiện với người dùng, chúng ta
cần cập nhật `main` nhằm xử lý `Result` do `Config::build` trả về, như minh hoạ
ở Listing 12-10. Chúng ta cũng sẽ tách nhiệm vụ thoát công cụ dòng lệnh với mã
lỗi khác không ra khỏi `panic!` để tự tay cài đặt. Mã trạng thái thoát khác
không là một quy ước nhằm báo cho tiến trình đã gọi chương trình của chúng ta
biết rằng chương trình kết thúc trong trạng thái lỗi.

<Listing number="12-10" file-name="src/main.rs" caption="Thoát với mã lỗi nếu quá trình khởi tạo `Config` thất bại">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-10/src/main.rs:here}}
```

</Listing>

Trong listing này, chúng ta đã dùng một method chưa bàn chi tiết trước đây:
`unwrap_or_else`, được thư viện chuẩn định nghĩa trên `Result<T, E>`. Dùng
`unwrap_or_else` cho phép ta định nghĩa cách xử lý lỗi tuỳ chỉnh mà không cần
`panic!`. Nếu `Result` là giá trị `Ok`, hành vi của method này tương tự
`unwrap`: nó trả về giá trị bên trong được `Ok` bọc lại. Tuy nhiên, nếu là giá
trị `Err`, method này sẽ gọi đoạn code trong closure — một hàm ẩn danh do ta
định nghĩa và truyền làm đối số cho `unwrap_or_else`. Chúng ta sẽ tìm hiểu chi
tiết hơn về closure ở [Chương 13][ch13]<!-- ignore -->. Hiện tại, bạn chỉ cần
biết rằng `unwrap_or_else` sẽ truyền giá trị bên trong `Err` — trong trường hợp
này là chuỗi tĩnh `"not enough arguments"` mà ta đã thêm ở Listing 12-9 — vào
closure thông qua tham số `err` nằm giữa hai dấu gạch đứng. Đoạn code trong
closure sau đó có thể sử dụng giá trị `err` này khi chạy.

Chúng ta đã thêm một dòng `use` mới để đưa `process` từ thư viện chuẩn vào
scope. Đoạn code trong closure chạy khi có lỗi chỉ dài hai dòng: ta in giá trị
`err` rồi gọi `process::exit`. Hàm `process::exit` sẽ dừng chương trình ngay
lập tức và trả về con số được truyền làm mã trạng thái thoát. Điều này tương tự
như cách xử lý dựa trên `panic!` ở Listing 12-8, nhưng ta không còn bị dính
toàn bộ phần xuất thừa thãi nữa. Hãy thử chạy xem sao:

```console
{{#include ../listings/ch12-an-io-project/listing-12-10/output.txt}}
```

Tuyệt vời! Đầu ra này thân thiện với người dùng hơn nhiều.

<!-- Old headings. Do not remove or links may break. -->

<a id="extracting-logic-from-the-main-function"></a>

### Tách logic ra khỏi `main`

Bây giờ chúng ta đã hoàn tất việc tái cấu trúc phần phân tích cấu hình, hãy
chuyển sang logic của chương trình. Như đã nêu ở mục [“Tách biệt trách nhiệm
trong các dự án binary”](#separation-of-concerns-for-binary-projects)<!-- ignore -->, chúng ta sẽ tách ra một hàm tên `run` để chứa toàn bộ phần logic hiện nằm
trong hàm `main` mà không liên quan đến thiết lập cấu hình hay xử lý lỗi. Khi
làm xong, hàm `main` sẽ ngắn gọn, dễ kiểm chứng bằng mắt thường, và ta sẽ viết
được test cho toàn bộ phần logic còn lại.

Listing 12-11 minh hoạ bước cải tiến nhỏ tiếp theo là tách hàm `run`.

<Listing number="12-11" file-name="src/main.rs" caption="Tách hàm `run` chứa phần logic còn lại của chương trình">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-11/src/main.rs:here}}
```

</Listing>

Hàm `run` lúc này chứa toàn bộ phần logic còn lại từ `main`, bắt đầu từ bước đọc
file. Hàm `run` nhận instance `Config` làm đối số.

<!-- Old headings. Do not remove or links may break. -->

<a id="returning-errors-from-the-run-function"></a>

#### Trả về lỗi từ `run`

Khi phần logic còn lại của chương trình đã được tách vào hàm `run`, chúng ta có
thể cải thiện việc xử lý lỗi giống như đã làm với `Config::build` ở Listing
12-9. Thay vì để chương trình panic khi gọi `expect`, hàm `run` sẽ trả về một
`Result<T, E>` nếu có trục trặc xảy ra. Điều này giúp ta tiếp tục gom toàn bộ
logic xoay quanh việc xử lý lỗi về hàm `main` một cách thân thiện với người
dùng. Listing 12-12 cho thấy những thay đổi cần thực hiện cho chữ ký và phần
thân của `run`.

<Listing number="12-12" file-name="src/main.rs" caption="Sửa hàm `run` để trả về `Result`">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-12/src/main.rs:here}}
```

</Listing>

Ở đây chúng ta đã thực hiện ba thay đổi đáng kể. Thứ nhất, ta đổi kiểu trả về
của hàm `run` thành `Result<(), Box<dyn Error>>`. Trước đó hàm này trả về kiểu
unit `()`, và ta vẫn giữ nguyên giá trị đó cho trường hợp `Ok`.

Đối với kiểu lỗi, chúng ta dùng trait object `Box<dyn Error>` (và đã đưa
`std::error::Error` vào scope bằng câu lệnh `use` ở đầu file). Chúng ta sẽ tìm
hiểu về trait object ở [Chương 18][ch18]<!-- ignore -->. Hiện tại, bạn chỉ cần
hiểu rằng `Box<dyn Error>` có nghĩa là hàm sẽ trả về một kiểu có triển khai
trait `Error`, nhưng ta không cần chỉ định cụ thể kiểu trả về đó là gì. Điều này
mang lại sự linh hoạt để trả về các giá trị lỗi thuộc nhiều kiểu khác nhau trong
những trường hợp lỗi khác nhau. Từ khoá `dyn` là viết tắt của _dynamic_.

Thứ hai, chúng ta đã bỏ lời gọi `expect` để thay bằng toán tử `?`, như đã nói
ở [Chương 9][ch9-question-mark]<!-- ignore -->. Thay vì `panic!` khi gặp lỗi,
`?` sẽ trả giá trị lỗi ra khỏi hàm hiện tại để nơi gọi xử lý.

Thứ ba, hàm `run` giờ trả về giá trị `Ok` trong trường hợp thành công. Vì ta đã
khai báo kiểu thành công của hàm `run` là `()` trong chữ ký, ta cần bọc giá trị
unit vào bên trong `Ok`. Cú pháp `Ok(())` này ban đầu có thể trông hơi lạ mắt.
Nhưng dùng `()` như thế này là cách viết chuẩn mực (*idiomatic*) để chỉ ra rằng
ta gọi `run` chỉ vì các tác dụng phụ của nó; hàm không trả về giá trị nào mà ta
cần dùng.

Khi bạn chạy đoạn code này, nó sẽ biên dịch thành công nhưng hiển thị một cảnh
báo:

```console
{{#include ../listings/ch12-an-io-project/listing-12-12/output.txt}}
```

Rust báo cho ta biết rằng code đã bỏ qua giá trị `Result` và giá trị `Result` đó
có thể biểu thị một lỗi đã xảy ra. Chúng ta chưa kiểm tra xem có lỗi hay không,
và compiler nhắc rằng có lẽ ta định viết đoạn code xử lý lỗi ở đây! Hãy khắc
phục vấn đề đó ngay bây giờ.

<a id="handling-errors-returned-from-run-in-main"></a>

#### Xử lý lỗi trả về từ `run` trong `main`

Chúng ta sẽ kiểm tra và xử lý lỗi bằng kỹ thuật tương tự như đã dùng với
`Config::build` ở Listing 12-10, nhưng có một điểm khác biệt nhỏ:

<span class="filename">Filename: src/main.rs</span>

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/no-listing-01-handling-errors-in-main/src/main.rs:here}}
```

Chúng ta dùng `if let` thay vì `unwrap_or_else` để kiểm tra xem `run` có trả về
giá trị `Err` hay không và gọi `process::exit(1)` nếu có. Hàm `run` không trả
về một giá trị cần `unwrap` như cách `Config::build` trả về instance `Config`.
Vì `run` trả về `()` khi thành công, ta chỉ quan tâm đến việc phát hiện lỗi,
nên không cần `unwrap_or_else` trả về giá trị đã mở bọc vốn dĩ chỉ là `()`.

Thân hàm trong cả hai trường hợp `if let` và `unwrap_or_else` đều giống nhau:
ta in ra lỗi rồi thoát chương trình.

<a id="splitting-code-into-a-library-crate"></a>

### Tách code vào một library crate

Dự án `minigrep` của chúng ta đến giờ trông đã rất ổn! Bây giờ ta sẽ tách file
_src/main.rs_ và chuyển một phần code sang file _src/lib.rs_. Nhờ vậy, ta có
thể viết test cho phần code đó và giúp file _src/main.rs_ gánh ít trách nhiệm
hơn.

Hãy định nghĩa phần code chịu trách nhiệm tìm kiếm văn bản trong _src/lib.rs_
thay vì _src/main.rs_; điều này cho phép chúng ta (hoặc bất kỳ ai khác dùng thư
viện `minigrep` của ta) gọi hàm tìm kiếm từ nhiều ngữ cảnh khác ngoài binary
`minigrep`.

Đầu tiên, hãy định nghĩa chữ ký hàm `search` trong _src/lib.rs_ như ở Listing
12-13, với phần thân gọi macro `unimplemented!`. Chúng ta sẽ giải thích chữ ký
này chi tiết hơn khi bắt tay vào cài đặt phần thân hàm.

<Listing number="12-13" file-name="src/lib.rs" caption="Định nghĩa hàm `search` trong *src/lib.rs*">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-13/src/lib.rs}}
```

</Listing>

Chúng ta đã dùng từ khoá `pub` ở định nghĩa hàm để chỉ định `search` là một phần
thuộc API công khai của library crate. Giờ ta đã có một library crate để dùng
từ binary crate và có thể viết test cho nó!

Tiếp theo, chúng ta cần đưa đoạn code định nghĩa trong _src/lib.rs_ vào scope
của binary crate trong _src/main.rs_ và gọi nó, như minh hoạ ở Listing 12-14.

<Listing number="12-14" file-name="src/main.rs" caption="Sử dụng hàm `search` của library crate `minigrep` trong *src/main.rs*">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-14/src/main.rs:here}}
```

</Listing>

Chúng ta thêm dòng `use minigrep::search` để đưa hàm `search` từ library crate
vào scope của binary crate. Sau đó, trong hàm `run`, thay vì in toàn bộ nội
dung file ra, ta gọi hàm `search` và truyền hai đối số là giá trị
`config.query` cùng `contents`. Tiếp theo, `run` sẽ dùng vòng lặp `for` để in
từng dòng được `search` trả về vì đã khớp với truy vấn. Đây cũng là thời điểm
thích hợp để xoá các lời gọi `println!` trong hàm `main` vốn dùng để hiển thị
truy vấn và đường dẫn file, sao cho chương trình của chúng ta chỉ in ra kết quả
tìm kiếm (nếu không có lỗi xảy ra).

Lưu ý rằng hàm `search` sẽ thu thập toàn bộ kết quả vào một vector trả về trước
khi việc in diễn ra. Cách cài đặt này có thể hiển thị kết quả chậm khi tìm kiếm
trên các file lớn, vì kết quả không được in ngay khi vừa tìm thấy; chúng ta sẽ
bàn về một cách khắc phục khả dĩ bằng iterator ở Chương 13.

Phù! Khối lượng công việc vừa rồi khá nhiều, nhưng chúng ta đã tạo nền tảng
vững chắc cho chặng đường phía trước. Giờ việc xử lý lỗi đã dễ dàng hơn nhiều,
và code cũng có tính module hoá cao hơn. Từ đây trở đi, gần như toàn bộ công
việc của chúng ta sẽ diễn ra trong _src/lib.rs_.

Hãy tận dụng tính module mới mẻ này để làm một việc vốn khó khăn với đoạn code
cũ nhưng lại rất dễ dàng với đoạn code mới: viết một vài bài test!

[ch13]: ch13-00-functional-features.html
[ch9-custom-types]: ch09-03-to-panic-or-not-to-panic.html#creating-custom-types-for-validation
[ch9-error-guidelines]: ch09-03-to-panic-or-not-to-panic.html#guidelines-for-error-handling
[ch9-result]: ch09-02-recoverable-errors-with-result.html
[ch18]: ch18-00-oop.html
[ch9-question-mark]: ch09-02-recoverable-errors-with-result.html#a-shortcut-for-propagating-errors-the--operator
