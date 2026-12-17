<a id="to-panic-or-not-to-panic"></a>

## Nên `panic!` hay không nên `panic!`

Vậy làm sao để quyết định khi nào bạn nên gọi `panic!` và khi nào nên trả về `Result`? Khi mã nguồn panic, không có cách nào để phục hồi. Bạn có thể gọi `panic!` cho mọi tình huống lỗi, bất kể có cách phục hồi hay không, nhưng làm vậy là bạn đang tự quyết định thay cho đoạn mã gọi hàm rằng tình huống đó không thể phục hồi. Khi chọn trả về một giá trị `Result`, bạn trao lựa chọn cho đoạn mã gọi hàm. Đoạn mã đó có thể chọn cố gắng phục hồi theo cách phù hợp với hoàn cảnh của nó, hoặc có thể quyết định rằng giá trị `Err` trong trường hợp này là không thể phục hồi, rồi tự gọi `panic!` để biến lỗi có thể phục hồi của bạn thành lỗi không thể phục hồi. Vì vậy, trả về `Result` là một lựa chọn mặc định tốt khi bạn định nghĩa một hàm có khả năng thất bại.

Trong những tình huống như viết ví dụ, mã nguyên mẫu (*prototype*) và test, việc viết mã panic lại phù hợp hơn so với trả về `Result`. Hãy cùng tìm hiểu lý do, rồi thảo luận về những tình huống mà compiler không thể nhận ra việc thất bại là bất khả thi, nhưng con người như bạn lại biết chắc điều đó. Chương này sẽ khép lại bằng một số nguyên tắc hướng dẫn chung để quyết định có nên panic trong mã thư viện hay không.

<a id="examples-prototype-code-and-tests"></a>

### Ví dụ, mã nguyên mẫu và test

Khi bạn viết một ví dụ để minh hoạ cho một khái niệm nào đó, việc nhồi nhét thêm mã xử lý lỗi chặt chẽ có thể làm ví dụ trở nên khó theo dõi. Trong các ví dụ, người đọc đều ngầm hiểu rằng lời gọi một method có thể gây panic như `unwrap` chỉ đóng vai trò giữ chỗ cho cách mà bạn sẽ muốn ứng dụng của mình xử lý lỗi — tuỳ thuộc vào phần còn lại của chương trình đang làm gì.

Tương tự, hai method `unwrap` và `expect` rất tiện lợi khi bạn đang dựng nguyên mẫu và chưa sẵn sàng quyết định cách xử lý lỗi. Chúng để lại những dấu mốc rõ ràng trong mã nguồn để bạn quay lại nâng cấp cho chương trình vững chắc hơn khi cần.

Nếu một lời gọi method thất bại trong một bài test, bạn sẽ muốn toàn bộ bài test đó thất bại, ngay cả khi method ấy không phải là chức năng chính đang được kiểm thử. Vì `panic!` chính là cơ chế đánh dấu một bài test thất bại, nên việc gọi `unwrap` hoặc `expect` là hoàn toàn đúng đắn.

<!-- Old headings. Do not remove or links may break. -->

<a id="cases-in-which-you-have-more-information-than-the-compiler"></a>
<a id="when-you-have-more-information-than-the-compiler"></a>

### Khi bạn có nhiều thông tin hơn compiler

Việc gọi `expect` cũng hoàn toàn phù hợp khi bạn có một logic khác đảm bảo rằng `Result` chắc chắn sẽ mang giá trị `Ok`, nhưng logic đó lại không phải thứ mà compiler hiểu được. Bạn vẫn có một giá trị `Result` cần phải xử lý: thao tác mà bạn gọi nhìn chung vẫn có khả năng thất bại, dù trong hoàn cảnh cụ thể của bạn thì thất bại là bất khả thi về mặt logic. Nếu bạn có thể chắc chắn bằng cách tự kiểm tra mã nguồn rằng sẽ không bao giờ có variant `Err`, việc gọi `expect` là hoàn toàn chấp nhận được, kèm theo việc ghi rõ lý do vì sao bạn tin chắc sẽ không có variant `Err` vào trong chuỗi đối số của nó. Dưới đây là một ví dụ:

```rust
{{#rustdoc_include ../listings/ch09-error-handling/no-listing-08-unwrap-that-cant-fail/src/main.rs:here}}
```

Chúng ta đang tạo một thực thể `IpAddr` bằng cách phân tích cú pháp (*parse*) một chuỗi được ghi cứng (*hardcoded*). Ta nhìn thấy rõ `127.0.0.1` là một địa chỉ IP hợp lệ, nên việc dùng `expect` ở đây là chấp nhận được. Tuy nhiên, việc dùng một chuỗi hợp lệ được ghi cứng không làm thay đổi kiểu trả về của method `parse`: ta vẫn nhận được một giá trị `Result`, và compiler vẫn bắt ta xử lý `Result` như thể variant `Err` có khả năng xảy ra, bởi compiler không đủ thông minh để nhận ra chuỗi này luôn luôn là một địa chỉ IP hợp lệ. Nếu chuỗi địa chỉ IP đến từ người dùng thay vì được ghi cứng trong chương trình — tức _thực sự_ có khả năng thất bại — thì chắc chắn ta sẽ muốn xử lý `Result` theo cách chặt chẽ hơn. Việc nêu rõ giả định rằng địa chỉ IP này được ghi cứng sẽ nhắc chúng ta đổi `expect` sang mã xử lý lỗi tốt hơn nếu sau này cần lấy địa chỉ IP từ một nguồn khác.

<a id="guidelines-for-error-handling"></a>

### Nguyên tắc hướng dẫn xử lý lỗi

Bạn nên để mã nguồn của mình panic khi có khả năng chương trình rơi vào một trạng thái tồi tệ (*bad state*). Trong ngữ cảnh này, _trạng thái tồi tệ_ là khi một giả định, đảm bảo, giao ước (*contract*) hay ràng buộc bất biến (*invariant*) nào đó bị phá vỡ — chẳng hạn như khi các giá trị không hợp lệ, mâu thuẫn hoặc bị thiếu được truyền vào mã nguồn của bạn — kèm theo một hoặc nhiều yếu tố sau:

- Trạng thái tồi tệ đó là điều ngoài dự kiến, trái ngược với những sự cố nhiều khả năng sẽ thỉnh thoảng xảy ra, như người dùng nhập dữ liệu sai định dạng.
- Mã nguồn của bạn ở các bước tiếp theo phải dựa vào giả định rằng chương trình không ở trong trạng thái tồi tệ này, thay vì kiểm tra sự cố ở mọi bước.
- Không có cách nào thuận tiện để mã hoá thông tin này trực tiếp vào các kiểu dữ liệu mà bạn sử dụng. Chúng ta sẽ cùng thực hành một ví dụ minh hoạ cho ý này trong mục [“Mã hoá trạng thái và hành vi dưới dạng kiểu dữ liệu”][encoding]<!-- ignore --> ở Chương 18.

Nếu ai đó gọi mã nguồn của bạn và truyền vào các giá trị vô lý, tốt nhất là trả về một lỗi nếu có thể, để người dùng thư viện tự quyết định họ muốn làm gì trong tình huống đó. Tuy nhiên, trong những trường hợp mà việc chạy tiếp có thể gây mất an toàn hoặc nguy hại, lựa chọn tốt nhất có thể là gọi `panic!` và cảnh báo người đang sử dụng thư viện của bạn về bug trong mã của họ để họ sửa ngay trong quá trình phát triển. Tương tự, `panic!` thường phù hợp nếu bạn gọi vào mã bên ngoài nằm ngoài tầm kiểm soát của mình và mã đó trả về một trạng thái không hợp lệ mà bạn không có cách nào khắc phục.

Ngược lại, khi thất bại là điều nằm trong dự liệu, trả về `Result` phù hợp hơn là gọi `panic!`. Ví dụ như khi một bộ phân tích cú pháp nhận phải dữ liệu sai định dạng, hoặc một yêu cầu HTTP trả về trạng thái báo bạn đã chạm giới hạn tốc độ (*rate limit*). Trong những trường hợp này, việc trả về `Result` cho biết thất bại là một khả năng đã được dự tính mà đoạn mã gọi hàm phải quyết định cách xử lý.

Khi mã nguồn của bạn thực hiện một thao tác có thể đặt người dùng vào rủi ro nếu được gọi với giá trị không hợp lệ, mã nguồn phải kiểm tra tính hợp lệ của giá trị trước và panic nếu giá trị không hợp lệ. Điều này chủ yếu vì lý do an toàn: cố thao tác trên dữ liệu không hợp lệ có thể làm lộ các lỗ hổng bảo mật trong mã của bạn. Đây là lý do chính khiến thư viện chuẩn gọi `panic!` nếu bạn cố truy cập bộ nhớ ngoài giới hạn: cố gắng truy cập vùng nhớ không thuộc về cấu trúc dữ liệu hiện tại là một vấn đề bảo mật phổ biến. Các hàm thường có những _giao ước_ (_contract_): hành vi của chúng chỉ được đảm bảo nếu đầu vào đáp ứng các yêu cầu cụ thể. Việc panic khi giao ước bị vi phạm là hợp lý, bởi vi phạm giao ước luôn chỉ ra một bug từ phía người gọi, và đó không phải loại lỗi mà bạn muốn đoạn mã gọi phải xử lý tường minh. Thực tế, đoạn mã gọi cũng không có cách nào hợp lý để phục hồi; chính các _lập trình viên_ viết đoạn mã gọi đó cần phải sửa lại mã của họ. Các giao ước của một hàm — đặc biệt khi việc vi phạm sẽ dẫn đến panic — nên được giải thích rõ trong tài liệu API của hàm đó.

Tuy nhiên, việc đặt hàng loạt bước kiểm tra lỗi trong tất cả các hàm của bạn sẽ rất dài dòng và phiền phức. May mắn thay, bạn có thể tận dụng hệ thống kiểu của Rust (và nhờ đó là bước kiểm tra kiểu do compiler thực hiện) để gánh bớt rất nhiều phần kiểm tra này. Nếu hàm của bạn nhận một kiểu dữ liệu cụ thể làm tham số, bạn có thể tiếp tục triển khai logic bên trong khi biết chắc rằng compiler đã đảm bảo bạn luôn có một giá trị hợp lệ. Chẳng hạn, nếu bạn dùng một kiểu giá trị thông thường thay vì `Option`, chương trình của bạn kỳ vọng sẽ luôn có _một giá trị nào đó_ chứ không thể _không có gì_. Khi ấy, mã của bạn không phải xử lý hai trường hợp cho các variant `Some` và `None`: nó chỉ có duy nhất một trường hợp là chắc chắn có giá trị. Mã nguồn cố truyền giá trị rỗng vào hàm sẽ không thể biên dịch nổi, nên hàm của bạn không cần kiểm tra trường hợp đó tại runtime. Một ví dụ khác là dùng kiểu số nguyên không dấu như `u32`, giúp đảm bảo tham số không bao giờ âm.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-custom-types-for-validation"></a>
<a id="custom-types-for-validation"></a>

### Tự định nghĩa kiểu dữ liệu để kiểm tra hợp lệ

Hãy đưa ý tưởng sử dụng hệ thống kiểu của Rust để đảm bảo giá trị hợp lệ tiến thêm một bước nữa bằng cách tạo một kiểu dữ liệu tuỳ chỉnh cho việc kiểm tra hợp lệ (*validation*). Nhớ lại trò chơi đoán số ở Chương 2, nơi mã nguồn yêu cầu người dùng đoán một số từ 1 đến 100. Chúng ta chưa từng kiểm tra xem số người dùng đoán có nằm trong khoảng đó hay không trước khi so sánh với số bí mật; ta chỉ mới kiểm tra rằng số đoán là số dương. Trong trường hợp đó, hậu quả không quá nghiêm trọng: thông báo “Quá lớn” hay “Quá nhỏ” của chúng ta vẫn đúng. Nhưng sẽ là một cải tiến hữu ích nếu ta hướng dẫn người dùng nhập các lượt đoán hợp lệ và có hành vi khác nhau giữa lúc người dùng đoán một số nằm ngoài phạm vi cho phép so với lúc người dùng gõ nhầm chữ cái chẳng hạn.

Một cách làm điều này là parse lượt đoán sang kiểu `i32` thay vì chỉ `u32` để cho phép cả các số có thể mang giá trị âm, rồi thêm bước kiểm tra xem con số có nằm trong phạm vi hay không, như sau:

<Listing file-name="src/main.rs">

```rust,ignore
{{#rustdoc_include ../listings/ch09-error-handling/no-listing-09-guess-out-of-range/src/main.rs:here}}
```

</Listing>

Biểu thức `if` kiểm tra xem giá trị của chúng ta có nằm ngoài phạm vi không, thông báo cho người dùng về sự cố, và gọi `continue` để bắt đầu vòng lặp tiếp theo và yêu cầu một lượt đoán khác. Sau biểu thức `if`, chúng ta có thể tiếp tục so sánh giữa `guess` và số bí mật khi biết chắc `guess` nằm trong khoảng từ 1 đến 100.

Tuy nhiên, đây không phải giải pháp lý tưởng: nếu việc chương trình chỉ thao tác trên các giá trị từ 1 đến 100 là cực kỳ quan trọng và chương trình có nhiều hàm cùng đòi hỏi yêu cầu này, thì việc lặp lại bước kiểm tra như thế trong mọi hàm sẽ rất tẻ nhạt (và có thể ảnh hưởng đến hiệu năng).

Thay vào đó, chúng ta có thể tạo một kiểu dữ liệu mới trong một module riêng và đặt phần kiểm tra hợp lệ vào một hàm tạo thực thể của kiểu đó, thay vì lặp lại các bước kiểm tra ở khắp nơi. Bằng cách ấy, các hàm có thể sử dụng kiểu mới này trong chữ ký hàm một cách an toàn và tự tin dùng các giá trị nhận được. Listing 9-13 chỉ ra một cách định nghĩa kiểu `Guess` sao cho hàm `new` chỉ tạo ra thực thể `Guess` nếu nhận được giá trị nằm giữa 1 và 100.

<Listing number="9-13" caption="Kiểu `Guess` chỉ cho phép tiếp tục với các giá trị từ 1 đến 100" file-name="src/guessing_game.rs">

```rust
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-13/src/guessing_game.rs}}
```

</Listing>

Lưu ý rằng đoạn mã trong *src/guessing_game.rs* này phụ thuộc vào việc thêm khai báo module `mod guessing_game;` trong *src/lib.rs* mà chúng ta không hiển thị ở đây. Trong file của module mới này, ta định nghĩa một struct tên là `Guess` có một field tên `value` kiểu `i32`. Đây là nơi lưu trữ con số.

Tiếp theo, chúng ta triển khai một associated function tên `new` trên `Guess` để tạo các thực thể giá trị `Guess`. Hàm `new` được định nghĩa với một tham số tên `value` kiểu `i32` và trả về một `Guess`. Mã nguồn trong thân hàm `new` kiểm tra `value` để đảm bảo nó nằm trong khoảng từ 1 đến 100. Nếu `value` không vượt qua kiểm tra này, ta thực hiện lời gọi `panic!`, qua đó cảnh báo lập trình viên đang viết đoạn mã gọi hàm rằng họ đang có một bug cần sửa, vì việc tạo một `Guess` có `value` nằm ngoài khoảng này sẽ vi phạm giao ước mà `Guess::new` dựa vào. Các điều kiện mà `Guess::new` có thể panic cần được mô tả rõ trong tài liệu API công khai của nó; chúng ta sẽ bàn về các quy ước viết tài liệu chỉ ra khả năng xảy ra `panic!` khi tạo tài liệu API ở Chương 14. Nếu `value` vượt qua kiểm tra, ta tạo một `Guess` mới với field `value` được gán bằng tham số `value` và trả về `Guess` đó.

Kế tiếp, chúng ta triển khai một method tên `value` mượn `self`, không nhận thêm tham số nào khác và trả về một `i32`. Kiểu method như vậy đôi khi được gọi là _getter_ vì mục đích của nó là lấy một dữ liệu từ các field của struct và trả dữ liệu đó ra. Method công khai này là cần thiết vì field `value` của struct `Guess` là riêng tư (*private*). Điều quan trọng là field `value` phải được giữ riêng tư để mã nguồn sử dụng struct `Guess` không được phép gán trực tiếp cho `value`: mã nguồn bên ngoài module `guessing_game` _bắt buộc_ phải dùng hàm `Guess::new` để tạo một thực thể `Guess`, nhờ đó đảm bảo không có cách nào để một `Guess` mang giá trị `value` chưa qua kiểm tra điều kiện trong hàm `Guess::new`.

Khi đó, một hàm nhận tham số hoặc chỉ trả về các số trong khoảng từ 1 đến 100 có thể khai báo trong chữ ký rằng nó nhận hoặc trả về một `Guess` thay vì `i32`, và không cần thực hiện thêm bất kỳ bước kiểm tra nào trong thân hàm nữa.

<a id="summary"></a>

## Tổng kết

Các tính năng xử lý lỗi của Rust được thiết kế để giúp bạn viết mã nguồn vững chắc hơn. Macro `panic!` báo hiệu rằng chương trình của bạn đang ở trong một trạng thái không thể xử lý được và cho phép bạn ra lệnh dừng tiến trình thay vì cố chạy tiếp với những giá trị sai hoặc không hợp lệ. Enum `Result` tận dụng hệ thống kiểu của Rust để chỉ ra rằng các thao tác có thể thất bại theo cách mà mã nguồn của bạn có thể phục hồi được. Bạn có thể dùng `Result` để báo cho những đoạn mã gọi tới mã của bạn biết rằng chúng cũng cần xử lý cả hai khả năng thành công và thất bại. Sử dụng `panic!` và `Result` đúng tình huống sẽ giúp mã nguồn của bạn đáng tin cậy hơn trước những sự cố khó tránh khỏi.

Giờ bạn đã thấy những cách hữu ích mà thư viện chuẩn sử dụng generic cùng các enum `Option` và `Result`; tiếp theo, chúng ta sẽ tìm hiểu cách generic hoạt động và cách bạn có thể sử dụng chúng trong mã nguồn của mình.

[encoding]: ch18-03-oo-design-patterns.html#encoding-states-and-behavior-as-types
