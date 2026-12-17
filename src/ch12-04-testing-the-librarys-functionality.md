<!-- Old headings. Do not remove or links may break. -->
<a id="developing-the-librarys-functionality-with-test-driven-development"></a>

## Thêm chức năng với Test-Driven Development

Giờ đây khi đã tách phần logic tìm kiếm vào _src/lib.rs_ độc lập với hàm
`main`, việc viết test cho phần chức năng cốt lõi trong code trở nên dễ dàng hơn
nhiều. Chúng ta có thể gọi trực tiếp các hàm với nhiều đối số khác nhau và kiểm
tra giá trị trả về mà không phải chạy binary từ dòng lệnh.

Trong phần này, chúng ta sẽ bổ sung logic tìm kiếm cho chương trình `minigrep`
bằng quy trình phát triển hướng kiểm thử (test-driven development — TDD) gồm các
bước sau:

1. Viết một test bị thất bại rồi chạy nó để chắc chắn nó thất bại vì đúng lý do
   bạn mong đợi.
2. Viết hoặc chỉnh sửa vừa đủ code để làm cho bài test mới vượt qua.
3. Tái cấu trúc phần code bạn vừa thêm hoặc sửa và đảm bảo các test vẫn tiếp
   tục vượt qua.
4. Lặp lại từ bước 1!

Dù chỉ là một trong nhiều cách viết phần mềm, TDD có thể giúp định hướng thiết
kế code. Việc viết test trước khi viết đoạn code giúp test vượt qua cũng góp
phần duy trì độ phủ kiểm thử cao xuyên suốt quá trình phát triển.

Chúng ta sẽ áp dụng TDD để cài đặt chức năng thực hiện việc tìm kiếm chuỗi truy
vấn trong nội dung file và tạo ra danh sách các dòng khớp với truy vấn. Chúng ta
sẽ đặt chức năng này vào một hàm tên là `search`.

<a id="writing-a-failing-test"></a>

### Viết một test thất bại

Trong _src/lib.rs_, chúng ta sẽ thêm một module `tests` cùng một hàm test, như
đã làm ở [Chương 11][ch11-anatomy]<!-- ignore -->. Hàm test này quy định hành
vi mà ta mong muốn hàm `search` phải có: nó nhận một truy vấn cùng văn bản cần
tìm, và chỉ trả về những dòng trong văn bản có chứa truy vấn đó. Listing 12-15
minh hoạ bài test này.

<Listing number="12-15" file-name="src/lib.rs" caption="Tạo một test thất bại cho hàm `search` ứng với chức năng ta mong muốn">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-15/src/lib.rs:here}}
```

</Listing>

Bài test này tìm kiếm chuỗi `"duct"`. Văn bản ta tìm kiếm gồm ba dòng, trong đó
chỉ một dòng chứa `"duct"` (lưu ý rằng dấu gạch chéo ngược ngay sau dấu ngoặc
kép mở báo cho Rust không chèn ký tự xuống dòng vào đầu nội dung của string
literal này). Chúng ta khẳng định rằng giá trị trả về từ hàm `search` chỉ chứa
duy nhất dòng mà ta mong đợi.

Nếu chạy bài test này ngay bây giờ, nó sẽ thất bại vì macro `unimplemented!`
panic với thông báo “not implemented”. Tuân theo nguyên tắc TDD, ta sẽ đi từng
bước nhỏ bằng cách thêm vừa đủ code để bài test không bị panic khi gọi hàm, cụ
thể là định nghĩa hàm `search` luôn trả về một vector rỗng như ở Listing 12-16.
Khi đó, bài test sẽ biên dịch được và thất bại vì một vector rỗng không khớp
với vector chứa dòng `"safe, fast, productive."`.

<Listing number="12-16" file-name="src/lib.rs" caption="Định nghĩa vừa đủ hàm `search` để lời gọi hàm không bị panic">

```rust,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-16/src/lib.rs:here}}
```

</Listing>

Giờ hãy bàn về lý do chúng ta cần định nghĩa một lifetime tường minh `'a` trong
chữ ký của `search` và gắn lifetime đó với đối số `contents` cùng giá trị trả
về. Hãy nhớ lại ở [Chương 10][ch10-lifetimes]<!-- ignore --> rằng các tham số
lifetime chỉ rõ lifetime của đối số nào được liên kết với lifetime của giá trị
trả về. Trong trường hợp này, ta chỉ định rằng vector trả về phải chứa các
string slice tham chiếu đến những phần của đối số `contents` (chứ không phải đối
số `query`).

Nói cách khác, ta đang cho Rust biết rằng dữ liệu do hàm `search` trả về sẽ tồn
tại lâu bằng dữ liệu được truyền vào hàm `search` qua đối số `contents`. Điều
này rất quan trọng! Dữ liệu được một slice tham chiếu _tới_ cần phải hợp lệ thì
reference mới hợp lệ; nếu compiler giả định rằng ta đang tạo các string slice
từ `query` thay vì `contents`, nó sẽ thực hiện kiểm tra an toàn sai lệch đi.

Nếu quên các chú thích lifetime và thử biên dịch hàm này, chúng ta sẽ nhận được
lỗi sau:

```console
{{#include ../listings/ch12-an-io-project/output-only-02-missing-lifetimes/output.txt}}
```

Rust không thể tự biết tham số nào trong hai tham số được dùng cho đầu ra, nên ta
phải chỉ rõ cho nó. Lưu ý rằng phần gợi ý đề xuất gắn cùng một tham số lifetime
cho mọi tham số đầu vào và kiểu trả về, điều này là không chính xác! Bởi vì
`contents` mới là tham số chứa toàn bộ văn bản của chúng ta và ta muốn trả về
các phần khớp từ văn bản đó, ta biết `contents` là tham số duy nhất cần được
liên kết với giá trị trả về bằng cú pháp lifetime.

Các ngôn ngữ lập trình khác không yêu cầu bạn liên kết đối số với giá trị trả
về ngay trong chữ ký hàm, nhưng thói quen này sẽ dần trở nên quen thuộc theo
thời gian. Bạn có thể đối chiếu ví dụ này với các ví dụ ở mục [“Xác thực
Reference với Lifetime”][validating-references-with-lifetimes]<!-- ignore -->
trong Chương 10.

<a id="writing-code-to-pass-the-test"></a>

### Viết code để test vượt qua

Hiện tại, bài test của chúng ta đang thất bại vì hàm luôn trả về một vector
rỗng. Để sửa điều đó và hoàn thiện hàm `search`, chương trình cần thực hiện các
bước sau:

1. Duyệt qua từng dòng trong nội dung.
2. Kiểm tra xem dòng đó có chứa chuỗi truy vấn của ta không.
3. Nếu có, thêm dòng đó vào danh sách các giá trị sẽ trả về.
4. Nếu không, không làm gì cả.
5. Trả về danh sách các kết quả khớp.

Hãy thực hiện lần lượt từng bước, bắt đầu từ việc duyệt qua các dòng.

<a id="iterating-through-lines-with-the-lines-method"></a>

#### Duyệt qua từng dòng với method `lines`

Rust có một method rất tiện để duyệt chuỗi theo từng dòng, được đặt tên là
`lines`, hoạt động như trong Listing 12-17. Lưu ý rằng đoạn code này vẫn chưa
biên dịch được.

<Listing number="12-17" file-name="src/lib.rs" caption="Duyệt qua từng dòng trong `contents`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-17/src/lib.rs:here}}
```

</Listing>

Method `lines` trả về một iterator. Chúng ta sẽ bàn sâu về iterator ở [Chương
13][ch13-iterators]<!-- ignore -->. Nhưng hãy nhớ rằng bạn đã gặp cách dùng
iterator như thế này trong [Listing 3-5][ch3-iter]<!-- ignore -->, nơi ta dùng
vòng lặp `for` với một iterator để chạy một đoạn code trên từng phần tử của một
collection.

<a id="searching-each-line-for-the-query"></a>

#### Tìm kiếm truy vấn trên từng dòng

Tiếp theo, chúng ta sẽ kiểm tra xem dòng hiện tại có chứa chuỗi truy vấn hay
không. Rất may là chuỗi có sẵn method `contains` cực kỳ tiện lợi giúp ta làm
việc này! Hãy thêm lời gọi method `contains` vào hàm `search` như trong Listing
12-18. Lưu ý rằng đoạn code này vẫn chưa biên dịch được.

<Listing number="12-18" file-name="src/lib.rs" caption="Bổ sung chức năng kiểm tra xem dòng có chứa chuỗi trong `query` hay không">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-18/src/lib.rs:here}}
```

</Listing>

Lúc này, chúng ta đang xây dựng dần chức năng cho hàm. Để code biên dịch được,
ta cần trả về một giá trị từ thân hàm đúng như đã khai báo trong chữ ký hàm.

<a id="storing-matching-lines"></a>

#### Lưu trữ các dòng khớp

Để hoàn thiện hàm này, chúng ta cần một nơi lưu các dòng khớp mà ta muốn trả
về. Để làm được điều đó, ta có thể tạo một vector mutable trước vòng lặp `for`
và gọi method `push` để lưu `line` vào vector. Sau vòng lặp `for`, ta trả về
vector đó, như trong Listing 12-19.

<Listing number="12-19" file-name="src/lib.rs" caption="Lưu lại các dòng khớp để có thể trả chúng về">

```rust,ignore
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-19/src/lib.rs:here}}
```

</Listing>

Giờ đây hàm `search` sẽ chỉ trả về những dòng chứa `query`, và bài test của
chúng ta sẽ vượt qua. Hãy chạy test thử xem:

```console
{{#include ../listings/ch12-an-io-project/listing-12-19/output.txt}}
```

Bài test đã vượt qua, vậy là ta biết nó hoạt động đúng!

Tại điểm này, chúng ta có thể cân nhắc các cơ hội tái cấu trúc phần cài đặt của
hàm `search` trong khi vẫn giữ các test vượt qua để đảm bảo giữ nguyên chức năng.
Đoạn code trong hàm `search` hiện tại không tệ, nhưng nó chưa tận dụng được
một số tính năng hữu ích của iterator. Chúng ta sẽ quay lại ví dụ này ở [Chương
13][ch13-iterators]<!-- ignore -->, nơi ta khám phá chi tiết về iterator và xem
cách cải thiện nó.

Bây giờ toàn bộ chương trình đã hoạt động! Hãy thử nghiệm ngay: đầu tiên với
một từ chỉ trả về đúng một dòng trong bài thơ của Emily Dickinson: _frog_.

```console
{{#include ../listings/ch12-an-io-project/no-listing-02-using-search-in-run/output.txt}}
```

Tuyệt! Giờ hãy thử một từ khớp nhiều dòng, như _body_:

```console
{{#include ../listings/ch12-an-io-project/output-only-03-multiple-matches/output.txt}}
```

Và cuối cùng, hãy kiểm tra để chắc chắn rằng ta không nhận được dòng nào khi
tìm kiếm một từ không có mặt ở bất cứ đâu trong bài thơ, chẳng hạn như
_monomorphization_:

```console
{{#include ../listings/ch12-an-io-project/output-only-04-no-matches/output.txt}}
```

Xuất sắc! Chúng ta đã tự xây dựng được phiên bản thu nhỏ của một công cụ kinh
điển và học được rất nhiều về cách tổ chức ứng dụng. Chúng ta cũng đã tìm hiểu
thêm về nhập/xuất file, lifetime, viết test và phân tích cú pháp dòng lệnh.

Để hoàn thiện dự án này, chúng ta sẽ minh hoạ ngắn gọn cách làm việc với biến
môi trường và cách in ra standard error — cả hai đều rất hữu ích khi bạn viết
các chương trình dòng lệnh.

[validating-references-with-lifetimes]: ch10-03-lifetime-syntax.html#validating-references-with-lifetimes
[ch11-anatomy]: ch11-01-writing-tests.html#the-anatomy-of-a-test-function
[ch10-lifetimes]: ch10-03-lifetime-syntax.html
[ch3-iter]: ch03-05-control-flow.html#looping-through-a-collection-with-for
[ch13-iterators]: ch13-02-iterators.html
