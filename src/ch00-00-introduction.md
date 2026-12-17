<a id="introduction"></a>

# Giới thiệu

> Note: Ấn bản này của cuốn sách có nội dung tương đương với [The Rust
> Programming Language][nsprust], được phát hành dưới dạng sách in và ebook bởi
> [No Starch Press][nsp].

[nsprust]: https://nostarch.com/rust-programming-language-3rd-edition
[nsp]: https://nostarch.com/

Chào mừng bạn đến với _The Rust Programming Language_, cuốn sách nhập môn về
Rust. Ngôn ngữ lập trình Rust giúp bạn viết phần mềm nhanh hơn và đáng tin cậy
hơn. Trong thiết kế ngôn ngữ lập trình, sự tiện dụng ở tầng cao (*high-level
ergonomics*) và quyền kiểm soát ở tầng thấp (*low-level control*) thường đối lập
nhau; Rust thách thức mâu thuẫn đó. Bằng cách cân bằng giữa năng lực kỹ thuật
mạnh mẽ và trải nghiệm lập trình tuyệt vời, Rust trao cho bạn khả năng kiểm
soát các chi tiết tầng thấp (như việc sử dụng bộ nhớ) mà không phải gánh chịu
những phiền toái vốn thường gắn liền với mức kiểm soát này.

<a id="who-rust-is-for"></a>

## Rust dành cho ai

Rust là lựa chọn lý tưởng cho nhiều đối tượng vì nhiều lý do khác nhau. Chúng
ta hãy cùng xem qua một vài nhóm quan trọng nhất.

<a id="teams-of-developers"></a>

### Các nhóm phát triển

Rust đang chứng tỏ là một công cụ hiệu quả giúp các nhóm lập trình viên quy mô
lớn với trình độ kiến thức về lập trình hệ thống khác nhau cộng tác mượt mà. Mã
nguồn tầng thấp rất dễ phát sinh nhiều loại bug tinh vi, mà ở hầu hết các ngôn
ngữ khác chỉ có thể phát hiện qua việc kiểm thử kỹ lưỡng và code review cẩn
thận bởi các lập trình viên giàu kinh nghiệm. Trong Rust, compiler (*trình biên
dịch*) đóng vai trò người gác cổng bằng cách từ chối biên dịch những đoạn code
chứa các bug khó lường đó, bao gồm cả các bug liên quan đến *tính đồng thời*
(*concurrency*). Nhờ phối hợp cùng compiler, cả nhóm có thể tập trung thời gian
vào logic của chương trình thay vì phải đi truy tìm bug.

Rust cũng mang bộ công cụ phát triển hiện đại đến với thế giới lập trình hệ
thống:

- Cargo, trình quản lý dependency và công cụ build tích hợp sẵn, giúp việc thêm,
  biên dịch và quản lý các dependency trở nên nhẹ nhàng và nhất quán trên toàn
  bộ hệ sinh thái Rust.
- Công cụ định dạng `rustfmt` đảm bảo phong cách viết code đồng nhất giữa các
  lập trình viên.
- Rust Language Server hỗ trợ kết nối với môi trường phát triển tích hợp
  (IDE) để gợi ý hoàn thành code và hiển thị thông báo lỗi ngay trên dòng code.

Nhờ sử dụng những công cụ này cùng nhiều công cụ khác trong hệ sinh thái Rust,
lập trình viên có thể đạt năng suất cao khi viết code ở tầng hệ thống.

<a id="students"></a>

### Sinh viên

Rust dành cho sinh viên và những ai quan tâm đến việc tìm hiểu các khái niệm hệ
thống. Nhờ sử dụng Rust, nhiều người đã học được các chủ đề như phát triển hệ
điều hành. Cộng đồng Rust rất thân thiện và luôn sẵn lòng giải đáp câu hỏi của
người học. Thông qua những nỗ lực như cuốn sách này, các nhóm phát triển Rust
mong muốn giúp những khái niệm hệ thống trở nên dễ tiếp cận hơn với nhiều người,
đặc biệt là những người mới bắt đầu lập trình.

<a id="companies"></a>

### Doanh nghiệp

Hàng trăm công ty lớn nhỏ đang sử dụng Rust trong môi trường production cho đủ
loại tác vụ, bao gồm công cụ dòng lệnh (command line), dịch vụ web, công cụ
DevOps, thiết bị nhúng, phân tích và chuyển mã âm thanh/video, tiền mã hoá, tin
sinh học, công cụ tìm kiếm, ứng dụng Internet of Things (IoT), học máy (machine
learning), và thậm chí cả những thành phần cốt lõi của trình duyệt web Firefox.

<a id="open-source-developers"></a>

### Lập trình viên mã nguồn mở

Rust dành cho những ai muốn xây dựng ngôn ngữ lập trình Rust, cộng đồng, công
cụ phát triển và các thư viện. Chúng tôi rất mong được đón nhận sự đóng góp của
bạn cho ngôn ngữ Rust.

<a id="people-who-value-speed-and-stability"></a>

### Những người coi trọng tốc độ và tính ổn định

Rust dành cho những người đòi hỏi cả tốc độ lẫn tính ổn định ở một ngôn ngữ.
Khi nói đến tốc độ, chúng tôi muốn nhắc tới cả tốc độ chạy của chương trình
Rust lẫn tốc độ mà Rust cho phép bạn viết chương trình. Các bước kiểm tra của
Rust compiler đảm bảo tính ổn định xuyên suốt quá trình thêm tính năng mới và
refactoring. Điều này hoàn toàn trái ngược với những đoạn mã kế thừa dễ gãy vỡ
trong các ngôn ngữ thiếu các kiểm tra này, nơi lập trình viên thường e ngại mỗi
khi phải chỉnh sửa. Bằng cách hướng tới zero-cost abstraction (*trừu tượng hoá
không tốn chi phí*) — những tính năng bậc cao được biên dịch thành mã tầng thấp
chạy nhanh tương đương mã viết tay — Rust nỗ lực giúp code an toàn cũng đồng
thời là code chạy nhanh.

Ngôn ngữ Rust kỳ vọng hỗ trợ nhiều nhóm người dùng khác nữa; những nhóm được
nhắc đến ở đây chỉ là một vài đối tượng tiêu biểu nhất. Nhìn chung, tham vọng
lớn nhất của Rust là xoá bỏ sự đánh đổi mà giới lập trình viên đã phải chấp
nhận suốt nhiều thập kỷ, bằng cách mang lại sự an toàn _và_ năng suất, tốc độ
_và_ trải nghiệm sử dụng dễ chịu. Hãy thử dùng Rust và xem những lựa chọn thiết
kế của ngôn ngữ này có phù hợp với bạn không.

<a id="who-this-book-is-for"></a>

## Cuốn sách này dành cho ai

Cuốn sách này giả định rằng bạn đã từng viết code bằng một ngôn ngữ lập trình
khác, nhưng không giả định đó là ngôn ngữ nào. Chúng tôi cố gắng làm cho nội
dung dễ tiếp cận với đông đảo độc giả đến từ nhiều nền tảng lập trình khác
nhau. Sách sẽ không dành nhiều thời gian để nói về lập trình _là gì_ hay cách
tư duy lập trình ra sao. Nếu bạn hoàn toàn mới đối với việc lập trình, bạn sẽ
phù hợp hơn khi đọc một cuốn sách giới thiệu nhập môn lập trình chuyên biệt.

<a id="how-to-use-this-book"></a>

## Cách sử dụng cuốn sách này

Nhìn chung, cuốn sách này giả định bạn sẽ đọc tuần tự từ đầu đến cuối. Các
chương sau xây dựng dựa trên khái niệm của các chương trước, và những chương đầu
có thể chưa đi sâu vào chi tiết của một chủ đề nào đó mà sẽ quay lại phân tích ở
chương sau.

Bạn sẽ bắt gặp hai dạng chương trong cuốn sách này: chương khái niệm (*concept
chapter*) và chương thực hành dự án (*project chapter*). Ở các chương khái niệm,
bạn sẽ học về một khía cạnh của Rust. Ở các chương dự án, chúng ta sẽ cùng nhau
xây dựng các chương trình nhỏ, áp dụng những gì bạn đã học được cho tới thời
điểm đó. Chương 2, Chương 12 và Chương 21 là các chương dự án; phần còn lại là
các chương khái niệm.

**Chương 1** giải thích cách cài đặt Rust, cách viết chương trình “Hello,
world!”, và cách sử dụng Cargo — trình quản lý package và công cụ build của
Rust. **Chương 2** là phần nhập môn thực hành viết chương trình Rust, hướng dẫn
bạn xây dựng một trò chơi đoán số. Ở đây, chúng ta tiếp cận các khái niệm ở mức
tổng quan, và các chương sau sẽ bổ sung thêm chi tiết. Nếu bạn muốn bắt tay vào
làm ngay lập tức, Chương 2 là điểm khởi đầu phù hợp. Nếu bạn là người học kỹ
tính, thích nắm vững mọi chi tiết trước khi bước tiếp, bạn có thể bỏ qua Chương
2 và đi thẳng tới **Chương 3**, nơi trình bày các tính năng của Rust tương đồng
với những ngôn ngữ lập trình khác; sau đó, bạn có thể quay lại Chương 2 khi muốn
thực hành một dự án để áp dụng những kiến thức chi tiết đã học.

Trong **Chương 4**, bạn sẽ học về hệ thống ownership của Rust. **Chương 5**
thảo luận về struct và method. **Chương 6** trình bày về enum, biểu thức
`match`, cùng các cấu trúc điều khiển luồng `if let` và `let...else`. Bạn sẽ sử
dụng struct và enum để tạo ra các kiểu dữ liệu tuỳ chỉnh.

Trong **Chương 7**, bạn sẽ tìm hiểu về hệ thống module của Rust và các quy tắc
về quyền riêng tư (privacy) để tổ chức mã nguồn cũng như giao diện lập trình ứng
dụng (API) công khai của nó. **Chương 8** thảo luận một số cấu trúc dữ liệu
collection phổ biến mà thư viện chuẩn cung cấp: vector, string và hash map.
**Chương 9** khám phá triết lý và các kỹ thuật error handling (*xử lý lỗi*) của
Rust.

**Chương 10** đi sâu vào generic, trait và lifetime — những công cụ trao cho bạn
khả năng định nghĩa code áp dụng được cho nhiều kiểu dữ liệu khác nhau. **Chương
11** xoay quanh kiểm thử (testing), thứ mà ngay cả với các đảm bảo an toàn của
Rust vẫn rất cần thiết để chắc chắn rằng logic chương trình của bạn là đúng.
Trong **Chương 12**, chúng ta sẽ tự xây dựng một phần chức năng của công cụ dòng
lệnh `grep` dùng để tìm kiếm văn bản trong các file. Để làm điều này, chúng ta
sẽ vận dụng nhiều khái niệm đã thảo luận ở các chương trước.

**Chương 13** khám phá closure và iterator: những tính năng của Rust bắt nguồn
từ các ngôn ngữ lập trình hàm. Trong **Chương 14**, chúng ta sẽ tìm hiểu sâu
hơn về Cargo và bàn về các phương pháp tốt nhất để chia sẻ thư viện của bạn với
mọi người. **Chương 15** thảo luận về các smart pointer (*con trỏ thông minh*)
mà thư viện chuẩn cung cấp cùng những trait tạo nên chức năng của chúng.

Trong **Chương 16**, chúng ta sẽ điểm qua các mô hình lập trình đồng thời khác
nhau và bàn về cách Rust giúp bạn lập trình đa thread (*luồng*) một cách tự tin,
không còn nỗi sợ. Trong **Chương 17**, chúng ta tiếp nối bằng cách khám phá cú
pháp async và await (*bất đồng bộ*) của Rust, cùng với task, future và
stream, và mô hình concurrency gọn nhẹ mà chúng mang lại.

**Chương 18** xem xét cách các quy chuẩn của Rust so sánh với những nguyên lý
lập trình hướng đối tượng mà bạn có thể đã quen thuộc. **Chương 19** là tài
liệu tham khảo về pattern và pattern matching (*so khớp mẫu*), những công cụ
mạnh mẽ để biểu đạt ý tưởng xuyên suốt các chương trình Rust. **Chương 20** tập
hợp nhiều chủ đề nâng cao đáng chú ý, bao gồm unsafe Rust, macro, cùng nhiều nội
dung chuyên sâu hơn về lifetime, trait, kiểu dữ liệu, hàm và closure.

Trong **Chương 21**, chúng ta sẽ hoàn thành một dự án tự tay xây dựng một web
server đa thread tầng thấp!

Cuối cùng, một số phụ lục cung cấp các thông tin hữu ích về ngôn ngữ dưới dạng
tài liệu tra cứu. **Phụ lục A** tổng hợp các từ khoá của Rust, **Phụ lục B**
trình bày các toán tử và ký hiệu trong Rust, **Phụ lục C** liệt kê các trait có
thể derive do thư viện chuẩn cung cấp, **Phụ lục D** giới thiệu một số công cụ
phát triển hữu ích, và **Phụ lục E** giải thích về các edition của Rust. Trong
**Phụ lục F**, bạn có thể tìm thấy các bản dịch của cuốn sách, và trong **Phụ
lục G**, chúng ta sẽ tìm hiểu cách Rust được xây dựng và nightly Rust là gì.

Không có cách nào là sai khi đọc cuốn sách này: nếu bạn muốn đọc nhảy cóc sang
phần sau, cứ tự nhiên! Bạn có thể sẽ cần quay lại các chương trước nếu gặp chỗ
chưa rõ, nhưng cứ làm theo cách hiệu quả nhất với bạn.

<span id="ferris"></span>

Một phần quan trọng trong quá trình học Rust là học cách đọc các thông báo lỗi
mà compiler hiển thị: chúng sẽ dẫn dắt bạn tới đoạn code chạy được. Do đó,
chúng tôi sẽ đưa ra nhiều ví dụ không biên dịch được kèm theo thông báo lỗi mà
compiler hiển thị trong từng tình huống. Hãy lưu ý rằng nếu bạn tự nhập và chạy
một ví dụ bất kỳ, có thể nó sẽ không biên dịch được! Hãy chắc chắn bạn đã đọc
kỹ phần văn bản xung quanh để biết ví dụ mình đang thử chạy có phải là ví dụ cố
tình gây lỗi hay không. Trong hầu hết các tình huống, chúng tôi sẽ dẫn dắt bạn
đến phiên bản đúng của những đoạn code không biên dịch được đó. Ferris cũng sẽ
giúp bạn phân biệt những đoạn code vốn không được viết để chạy thành công:

| Ferris                                                                                                        | Ý nghĩa                                           |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| <img src="img/ferris/does_not_compile.svg" class="ferris-explain" alt="Ferris với dấu chấm hỏi"/>             | Đoạn code này không biên dịch được!               |
| <img src="img/ferris/panics.svg" class="ferris-explain" alt="Ferris giơ hai càng lên"/>                       | Đoạn code này bị panic!                           |
| <img src="img/ferris/not_desired_behavior.svg" class="ferris-explain" alt="Ferris giơ một càng và nhún vai"/> | Đoạn code này không cho ra hành vi như mong muốn. |

Trong hầu hết các tình huống, chúng tôi sẽ dẫn dắt bạn đến phiên bản đúng của
những đoạn code không biên dịch được đó.

<a id="source-code"></a>

## Mã nguồn

Các file mã nguồn dùng để tạo nên cuốn sách này có thể được tìm thấy trên
[GitHub][book].

[book]: https://github.com/rust-lang/book/tree/main/src
