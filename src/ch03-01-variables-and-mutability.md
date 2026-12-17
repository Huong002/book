<a id="variables-and-mutability"></a>

## Biến và Mutability

Như đã đề cập ở mục [“Lưu giá trị bằng biến”][storing-values-with-variables]<!-- ignore -->, mặc định trong Rust, các biến là immutable (*bất biến*). Đây là một trong nhiều gợi ý khéo léo của Rust nhằm khuyến khích bạn viết mã theo cách tận dụng được độ an toàn và *tính đồng thời* (*concurrency*) dễ dàng mà Rust mang lại. Tuy nhiên, bạn vẫn có tuỳ chọn làm cho biến của mình trở thành mutable (*có thể thay đổi giá trị*). Hãy cùng khám phá lý do và cách thức Rust khuyến khích bạn ưu tiên tính bất biến (*immutability*), cũng như những trường hợp bạn muốn thay đổi điều đó.

Khi một biến là immutable, một khi giá trị đã được gắn (*bind*) vào tên biến, bạn không thể thay đổi giá trị đó nữa. Để minh hoạ điều này, hãy tạo một dự án mới tên là _variables_ trong thư mục _projects_ của bạn bằng lệnh `cargo new variables`.

Sau đó, trong thư mục _variables_ vừa tạo, hãy mở file _src/main.rs_ và thay thế mã nguồn hiện có bằng đoạn mã sau (đoạn mã này chưa thể biên dịch ngay được):

<span class="filename">Filename: src/main.rs</span>

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-01-variables-are-immutable/src/main.rs}}
```

Hãy lưu lại và chạy chương trình bằng lệnh `cargo run`. Bạn sẽ nhận được một thông báo lỗi liên quan đến tính bất biến, như kết quả dưới đây:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-01-variables-are-immutable/output.txt}}
```

Ví dụ này cho thấy cách compiler (*trình biên dịch*) giúp bạn phát hiện lỗi trong chương trình. Lỗi từ compiler đôi khi có thể gây nản lòng, nhưng thực chất chúng chỉ có nghĩa là chương trình của bạn chưa thực hiện một cách an toàn điều bạn mong muốn; chúng _không_ có nghĩa là bạn là một lập trình viên kém! Ngay cả những Rustacean dày dạn kinh nghiệm cũng vẫn gặp lỗi từ compiler.

Bạn nhận được thông báo lỗi `` cannot assign twice to immutable variable `x` `` (không thể gán hai lần cho biến immutable `x`) vì bạn đã cố gán một giá trị thứ hai cho biến `x` vốn là immutable.

Việc nhận được lỗi ngay tại thời điểm biên dịch khi cố thay đổi một giá trị được chỉ định là immutable là rất quan trọng, bởi chính tình huống này có thể dẫn đến bug. Nếu một phần mã nguồn của chúng ta vận hành dựa trên giả định rằng một giá trị sẽ không bao giờ thay đổi, trong khi một phần khác lại thay đổi giá trị đó, phần mã thứ nhất có thể sẽ không hoạt động đúng như thiết kế. Nguyên nhân của loại bug này rất khó lần ra về sau, đặc biệt là khi đoạn mã thứ hai chỉ thay đổi giá trị một cách _không thường xuyên_. Rust compiler đảm bảo rằng khi bạn khẳng định một giá trị không thay đổi, nó thực sự sẽ không thay đổi, nhờ đó bạn không phải tự mình theo dõi điều đó. Mã nguồn của bạn vì thế cũng dễ suy luận và kiểm soát hơn.

Tuy nhiên, mutability (khả năng thay đổi giá trị của biến) cũng rất hữu ích và có thể giúp việc viết mã trở nên thuận tiện hơn. Mặc dù biến mặc định là immutable, bạn có thể biến chúng thành mutable bằng cách thêm `mut` vào trước tên biến, như bạn đã làm ở [Chương 2][storing-values-with-variables]<!-- ignore -->. Việc thêm `mut` cũng truyền đạt rõ ý định cho những người đọc mã sau này, chỉ ra rằng các phần mã khác sẽ thay đổi giá trị của biến này.

Ví dụ, hãy sửa _src/main.rs_ thành như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-02-adding-mut/src/main.rs}}
```

Khi chạy chương trình lúc này, ta thu được kết quả:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-02-adding-mut/output.txt}}
```

Chúng ta được phép thay đổi giá trị gắn với `x` từ `5` thành `6` khi dùng `mut`. Sau cùng, quyết định dùng mutability hay không là tuỳ thuộc vào bạn và phụ thuộc vào cách nào bạn thấy rõ ràng nhất trong từng tình huống cụ thể.

<!-- Old headings. Do not remove or links may break. -->
<a id="constants"></a>
<a id="declaring-constants"></a>

### Khai báo hằng số

Giống như biến immutable, _hằng số_ (_constant_) là những giá trị được gắn với một cái tên và không được phép thay đổi, nhưng có một vài điểm khác biệt giữa hằng số và biến.

Thứ nhất, bạn không được phép dùng `mut` với hằng số. Hằng số không chỉ mặc định là immutable—chúng luôn luôn immutable. Bạn khai báo hằng số bằng từ khoá `const` thay vì từ khoá `let`, và kiểu dữ liệu của giá trị _bắt buộc_ phải được chú thích rõ ràng. Chúng ta sẽ tìm hiểu về kiểu dữ liệu và chú thích kiểu (*type annotation*) ở phần tiếp theo, [“Kiểu dữ liệu”][data-types]<!-- ignore -->, nên đừng lo lắng về chi tiết ngay lúc này. Bạn chỉ cần nhớ rằng luôn phải chú thích kiểu cho hằng số.

Hằng số có thể được khai báo ở bất kỳ scope (*phạm vi*) nào, bao gồm cả scope toàn cục (*global scope*), điều này khiến chúng rất hữu ích cho các giá trị mà nhiều phần trong mã nguồn cần biết đến.

Điểm khác biệt cuối cùng là hằng số chỉ có thể được gán bằng một biểu thức hằng (*constant expression*), chứ không thể gán bằng kết quả của một giá trị chỉ có thể tính toán tại runtime.

Dưới đây là một ví dụ khai báo hằng số:

```rust
const THREE_HOURS_IN_SECONDS: u32 = 60 * 60 * 3;
```

Tên của hằng số là `THREE_HOURS_IN_SECONDS`, và giá trị của nó được gán bằng kết quả phép nhân 60 (số giây trong một phút) với 60 (số phút trong một giờ) và với 3 (số giờ ta muốn đếm trong chương trình này). Quy ước đặt tên hằng số của Rust là viết hoa toàn bộ các chữ cái và dùng dấu gạch dưới để ngăn cách các từ. Compiler có thể tính toán một tập hợp giới hạn các phép toán ngay tại thời điểm biên dịch, cho phép chúng ta viết giá trị này theo cách dễ hiểu và dễ kiểm chứng hơn, thay vì phải gán thẳng giá trị 10,800 cho hằng số. Xem thêm [mục đánh giá hằng số trong Rust Reference][const-eval] để biết chi tiết các phép toán nào có thể dùng khi khai báo hằng số.

Hằng số có hiệu lực trong suốt thời gian chương trình chạy, bên trong scope nơi chúng được khai báo. Đặc tính này khiến hằng số rất hữu ích cho những giá trị trong bài toán ứng dụng của bạn mà nhiều phần của chương trình có thể cần biết, chẳng hạn như số điểm tối đa mà một người chơi được phép đạt được trong trò chơi, hoặc tốc độ ánh sáng.

Việc đặt tên dưới dạng hằng số cho các giá trị cố định (hardcoded values) dùng xuyên suốt chương trình rất hữu ích để truyền đạt ý nghĩa của giá trị đó cho những người bảo trì mã nguồn sau này. Ngoài ra, nó cũng giúp bạn chỉ cần sửa ở một nơi duy nhất trong mã nguồn nếu giá trị cố định đó cần cập nhật trong tương lai.

<a id="shadowing"></a>

### Shadowing

Như bạn đã thấy trong bài hướng dẫn trò chơi đoán số ở [Chương 2][comparing-the-guess-to-the-secret-number]<!-- ignore -->, bạn có thể khai báo một biến mới trùng tên với một biến đã khai báo trước đó. Các Rustacean nói rằng biến thứ nhất bị biến thứ hai _che khuất_ (_shadowed_), nghĩa là biến thứ hai chính là biến mà compiler sẽ nhìn thấy khi bạn sử dụng tên biến đó. Trên thực tế, biến thứ hai lấn át biến thứ nhất, tiếp nhận mọi lần sử dụng tên biến về phía mình cho đến khi chính nó lại bị che khuất tiếp hoặc khi scope kết thúc. Cơ chế này gọi là shadowing (*che biến cùng tên*). Chúng ta có thể thực hiện shadowing một biến bằng cách dùng lại tên biến đó và lặp lại từ khoá `let` như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-03-shadowing/src/main.rs}}
```

Chương trình này đầu tiên gắn `x` với giá trị `5`. Sau đó, nó tạo một biến `x` mới bằng cách lặp lại `let x =`, lấy giá trị ban đầu cộng thêm `1` để giá trị của `x` thành `6`. Tiếp theo, bên trong một scope lồng nhau được tạo bởi cặp dấu ngoặc nhọn, câu lệnh `let` thứ ba cũng thực hiện shadowing lên `x` và tạo ra một biến mới, nhân giá trị trước đó với `2` để `x` có giá trị là `12`. Khi scope đó kết thúc, việc shadowing bên trong cũng chấm dứt và `x` quay trở lại giá trị `6`. Khi chạy chương trình này, kết quả in ra sẽ như sau:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-03-shadowing/output.txt}}
```

Shadowing khác với việc đánh dấu một biến là `mut` vì ta sẽ nhận được lỗi tại thời điểm biên dịch nếu vô tình cố gán lại giá trị cho biến đó mà không dùng từ khoá `let`. Bằng cách dùng `let`, ta có thể thực hiện một vài phép biến đổi trên một giá trị nhưng vẫn giữ cho biến đó là immutable sau khi các phép biến đổi hoàn tất.

Điểm khác biệt nữa giữa `mut` và shadowing là vì ta thực sự đang tạo ra một biến mới khi dùng lại từ khoá `let`, nên ta có thể thay đổi kiểu dữ liệu của giá trị mà vẫn giữ nguyên tên biến. Chẳng hạn, giả sử chương trình của chúng ta yêu cầu người dùng nhập vào số ký tự khoảng trắng để chỉ định độ rộng giãn cách giữa các đoạn văn bản, và sau đó ta muốn lưu đầu vào đó dưới dạng một con số:

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-04-shadowing-can-change-types/src/main.rs:here}}
```

Biến `spaces` thứ nhất có kiểu chuỗi (*string*), còn biến `spaces` thứ hai có kiểu số (*number*). Do đó, shadowing giúp chúng ta không phải nghĩ ra những cái tên khác nhau như `spaces_str` và `spaces_num`; thay vào đó, ta có thể dùng lại cái tên `spaces` đơn giản hơn. Tuy nhiên, nếu cố dùng `mut` cho việc này như đoạn mã dưới đây, chúng ta sẽ gặp lỗi tại thời điểm biên dịch:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-05-mut-cant-change-types/src/main.rs:here}}
```

Thông báo lỗi cho biết chúng ta không được phép thay đổi kiểu dữ liệu của một biến:

```console
{{#include ../listings/ch03-common-programming-concepts/no-listing-05-mut-cant-change-types/output.txt}}
```

Bây giờ chúng ta đã khám phá xong cách thức hoạt động của biến, hãy cùng tìm hiểu thêm các kiểu dữ liệu mà biến có thể mang.

[comparing-the-guess-to-the-secret-number]: ch02-00-guessing-game-tutorial.html#comparing-the-guess-to-the-secret-number
[data-types]: ch03-02-data-types.html#data-types
[storing-values-with-variables]: ch02-00-guessing-game-tutorial.html#storing-values-with-variables
[const-eval]: ../reference/const_eval.html
