<a id="unsafe-rust"></a>

## Unsafe Rust

Toàn bộ đoạn code chúng ta đã thảo luận từ đầu sách đến giờ đều được Rust đảm bảo an toàn bộ nhớ ngay tại thời điểm biên dịch. Tuy nhiên, ẩn bên trong Rust còn có một ngôn ngữ thứ hai không áp đặt những đảm bảo an toàn bộ nhớ đó: nó được gọi là _unsafe Rust_, hoạt động y hệt như Rust thông thường nhưng trao thêm cho chúng ta những siêu năng lực đặc biệt.

Sở dĩ unsafe Rust tồn tại là vì, xét về bản chất, phân tích tĩnh (*static analysis*) luôn mang tính thận trọng. Khi compiler cố gắng xác định liệu một đoạn code có tuân thủ các quy tắc đảm bảo hay không, thà nó từ chối một số chương trình hợp lệ còn hơn để lọt một số chương trình lỗi. Dù đoạn code _có thể_ hoàn toàn ổn, nhưng nếu trình biên dịch Rust không có đủ thông tin để chắc chắn, nó sẽ từ chối biên dịch. Trong những trường hợp đó, bạn có thể dùng code `unsafe` để nói với compiler rằng: “Tin tôi đi, tôi biết mình đang làm gì.” Tuy nhiên, hãy nhớ rằng bạn tự chịu rủi ro khi dùng unsafe Rust: nếu viết code `unsafe` sai cách, các vấn đề do mất an toàn bộ nhớ có thể xảy ra, chẳng hạn như giải tham chiếu pointer (*con trỏ*) null.

Một lý do nữa khiến Rust có phiên bản `unsafe` song hành là vì phần cứng máy tính bên dưới vốn không tự đảm bảo an toàn. Nếu Rust không cho phép thực hiện các thao tác ở mức đó, bạn sẽ không thể làm được một số tác vụ nhất định. Rust cần cho phép bạn lập trình hệ thống cấp thấp, chẳng hạn như tương tác trực tiếp với hệ điều hành hay thậm chí tự viết hệ điều hành của riêng mình. Hỗ trợ lập trình hệ thống cấp thấp là một trong những mục tiêu của ngôn ngữ. Hãy cùng khám phá xem chúng ta có thể làm gì với unsafe Rust và cách sử dụng nó.

<!-- Old headings. Do not remove or links may break. -->

<a id="unsafe-superpowers"></a>

<a id="performing-unsafe-superpowers"></a>

### Thực thi các siêu năng lực của Unsafe

Để chuyển sang unsafe Rust, bạn dùng từ khoá `unsafe` rồi mở một khối mới chứa đoạn code `unsafe` đó. Trong unsafe Rust, bạn có thể thực hiện năm hành động mà trong safe Rust không được phép, được chúng ta gọi là _các siêu năng lực của unsafe_. Năm siêu năng lực đó bao gồm khả năng:

1. Giải tham chiếu (*dereference*) một raw pointer.
1. Gọi một hàm hoặc method `unsafe`.
1. Truy cập hoặc thay đổi một biến static mutable.
1. Triển khai một trait `unsafe`.
1. Truy cập các trường của `union`.

Điều quan trọng cần hiểu là `unsafe` không tắt borrow checker hay vô hiệu hoá bất kỳ cơ chế kiểm tra an toàn nào khác của Rust: nếu bạn dùng một reference bên trong code `unsafe`, nó vẫn sẽ được kiểm tra bình thường. Từ khoá `unsafe` chỉ mở quyền truy cập vào năm tính năng kể trên—những thứ mà compiler sẽ không tự kiểm tra tính an toàn bộ nhớ nữa. Bạn vẫn nhận được một mức độ an toàn nhất định ngay bên trong một khối `unsafe`.

Thêm vào đó, `unsafe` không có nghĩa là code bên trong khối chắc chắn nguy hiểm hoặc nhất định sẽ gặp vấn đề về an toàn bộ nhớ: chủ đích ở đây là với tư cách lập trình viên, bạn sẽ tự đảm bảo rằng code trong khối `unsafe` truy cập bộ nhớ một cách hợp lệ.

Con người khó tránh khỏi sai sót và lỗi vẫn có thể xảy ra, nhưng bằng cách yêu cầu năm thao tác này phải nằm gọn trong các khối được gắn nhãn `unsafe`, bạn sẽ biết ngay rằng mọi lỗi liên quan đến an toàn bộ nhớ chắc chắn phải nằm trong một khối `unsafe` nào đó. Hãy giữ các khối `unsafe` thật nhỏ gọn; sau này khi cần truy tìm bug bộ nhớ, bạn sẽ thấy biết ơn điều đó.

Để cô lập code `unsafe` tối đa có thể, tốt nhất là bọc đoạn code đó trong một lớp trừu tượng an toàn (*safe abstraction*) và cung cấp một API an toàn—điều mà chúng ta sẽ bàn kỹ hơn ở phần sau của chương khi xét đến các hàm và method `unsafe`. Nhiều phần của thư viện chuẩn được triển khai dưới dạng các lớp trừu tượng an toàn bọc bên ngoài code `unsafe` đã được kiểm toán kỹ lưỡng. Việc gói code `unsafe` trong một lớp trừu tượng an toàn giúp ngăn việc dùng `unsafe` lan ra mọi nơi mà bạn hoặc người dùng thư viện muốn sử dụng tính năng đó, vì gọi thông qua một lớp trừu tượng an toàn thì hoàn toàn an toàn.

Hãy lần lượt xem xét từng siêu năng lực trong năm siêu năng lực của `unsafe`, cũng như một số lớp trừu tượng cung cấp giao diện an toàn cho code `unsafe`.

<a id="dereferencing-a-raw-pointer"></a>

### Giải tham chiếu Raw Pointer

Ở Chương 4, trong mục [“Dangling Reference”][dangling-references]<!-- ignore
-->, chúng ta đã đề cập rằng compiler luôn đảm bảo các reference là hợp lệ. Unsafe Rust có thêm hai kiểu mới gọi là _raw pointer_, khá tương đồng với reference. Giống như reference, raw pointer có thể là immutable hoặc mutable và được viết lần lượt là `*const T` và `*mut T`. Dấu hoa thị ở đây không phải toán tử giải tham chiếu; nó là một phần của tên kiểu. Trong ngữ cảnh của raw pointer, _immutable_ có nghĩa là không thể gán giá trị trực tiếp cho pointer sau khi giải tham chiếu nó.

Khác với reference và smart pointer, raw pointer:

- Được phép bỏ qua các quy tắc borrowing bằng cách tồn tại đồng thời cả immutable pointer và mutable pointer, hoặc nhiều mutable pointer cùng trỏ tới một vị trí bộ nhớ
- Không được đảm bảo là luôn trỏ tới vùng nhớ hợp lệ
- Được phép mang giá trị null
- Không tự động dọn dẹp bộ nhớ khi ra khỏi scope

Khi chủ động từ bỏ việc để Rust áp đặt các đảm bảo này, bạn đánh đổi sự an toàn được bảo chứng để lấy hiệu năng cao hơn hoặc khả năng giao tiếp với ngôn ngữ khác hay phần cứng nơi các quy tắc của Rust không áp dụng.

Listing 20-1 minh hoạ cách tạo một raw pointer immutable và một raw pointer mutable.

<Listing number="20-1" caption="Tạo các raw pointer bằng toán tử raw borrow">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-01/src/main.rs:here}}
```

</Listing>

Hãy để ý rằng chúng ta không hề dùng từ khoá `unsafe` trong đoạn code này. Chúng ta hoàn toàn có thể tạo raw pointer ngay trong code an toàn; ta chỉ không thể giải tham chiếu raw pointer bên ngoài khối `unsafe`, như bạn sẽ thấy ngay sau đây.

Chúng ta đã tạo ra các raw pointer bằng cách sử dụng các toán tử raw borrow: `&raw const num` tạo ra một raw pointer immutable có kiểu `*const i32`, còn `&raw mut num` tạo ra một raw pointer mutable có kiểu `*mut i32`. Vì chúng ta tạo trực tiếp chúng từ một biến cục bộ nên biết chắc các raw pointer này là hợp lệ, nhưng ta không thể mặc định giả sử như vậy với mọi raw pointer bất kỳ.

Để minh hoạ điều này, tiếp theo ta sẽ tạo một raw pointer mà ta không thể chắc chắn về tính hợp lệ của nó, bằng cách dùng từ khoá `as` để ép kiểu một giá trị thay vì dùng toán tử raw borrow. Listing 20-2 cho thấy cách tạo một raw pointer trỏ tới một địa chỉ tuỳ ý trong bộ nhớ. Việc cố sử dụng một vùng nhớ tuỳ ý là hành vi không xác định (*undefined behavior*): tại địa chỉ đó có thể có dữ liệu hoặc không, compiler có thể tối ưu hoá đoạn code sao cho không còn thao tác truy cập bộ nhớ nào, hoặc chương trình có thể bị ngắt với lỗi segmentation fault. Thông thường không có lý do chính đáng nào để viết code kiểu này, nhất là khi bạn có thể dùng toán tử raw borrow để thay thế, nhưng ngôn ngữ vẫn cho phép làm vậy.

<Listing number="20-2" caption="Tạo một raw pointer trỏ tới một địa chỉ bộ nhớ tuỳ ý">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-02/src/main.rs:here}}
```

</Listing>

Nhắc lại rằng chúng ta có thể tạo raw pointer trong code an toàn, nhưng không thể giải tham chiếu raw pointer và đọc dữ liệu mà nó trỏ tới. Trong Listing 20-3, chúng ta dùng toán tử giải tham chiếu `*` lên một raw pointer, thao tác đòi hỏi một khối `unsafe`.

<Listing number="20-3" caption="Giải tham chiếu các raw pointer bên trong một khối `unsafe`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-03/src/main.rs:here}}
```

</Listing>

Chỉ riêng việc tạo ra một pointer thì vô hại; chỉ khi chúng ta cố gắng truy cập giá trị mà nó trỏ tới, ta mới có nguy cơ đụng phải một giá trị không hợp lệ.

Cũng cần lưu ý rằng trong Listing 20-1 và Listing 20-3, chúng ta đã tạo ra các raw pointer `*const i32` và `*mut i32` cùng trỏ tới một vị trí bộ nhớ, nơi lưu trữ biến `num`. Nếu thay vào đó chúng ta thử tạo một immutable reference và một mutable reference tới `num`, đoạn code sẽ không thể biên dịch được vì quy tắc ownership của Rust không cho phép một mutable reference tồn tại cùng lúc với bất kỳ immutable reference nào. Với raw pointer, ta có thể tạo cả mutable pointer lẫn immutable pointer cùng trỏ tới một vị trí và thay đổi dữ liệu thông qua mutable pointer, điều này tiềm ẩn nguy cơ gây ra data race. Hãy cẩn trọng!

Với chừng ấy rủi ro, tại sao bạn lại cần dùng tới raw pointer? Một trường hợp sử dụng chính là khi giao tiếp với code C, như bạn sẽ thấy ở mục tiếp theo. Một trường hợp khác là khi xây dựng các lớp trừu tượng an toàn mà borrow checker không thể tự hiểu được. Chúng ta sẽ giới thiệu hàm `unsafe` trước, rồi cùng xem một ví dụ về lớp trừu tượng an toàn sử dụng code `unsafe`.

<a id="calling-an-unsafe-function-or-method"></a>

### Gọi hàm hoặc Method `unsafe`

Loại thao tác thứ hai bạn có thể thực hiện trong một khối `unsafe` là gọi các hàm `unsafe`. Các hàm và method `unsafe` trông y hệt hàm và method thông thường, chỉ khác là có thêm từ khoá `unsafe` đứng trước phần còn lại của định nghĩa. Từ khoá `unsafe` trong ngữ cảnh này cho biết hàm có những điều kiện ràng buộc mà ta cần đảm bảo khi gọi nó, vì Rust không thể tự xác minh rằng ta đã đáp ứng đủ các điều kiện đó. Khi gọi một hàm `unsafe` bên trong một khối `unsafe`, ta đang khẳng định rằng mình đã đọc tài liệu của hàm và chịu trách nhiệm giữ đúng các giao ước (*contract*) của hàm đó.

Dưới đây là một hàm `unsafe` tên `dangerous` không làm gì trong phần thân của nó:

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/no-listing-01-unsafe-fn/src/main.rs:here}}
```

Chúng ta bắt buộc phải gọi hàm `dangerous` bên trong một khối `unsafe` riêng. Nếu thử gọi `dangerous` mà không có khối `unsafe`, ta sẽ gặp lỗi:

```console
{{#include ../listings/ch20-advanced-features/output-only-01-missing-unsafe/output.txt}}
```

Với khối `unsafe`, chúng ta khẳng định với Rust rằng mình đã đọc tài liệu của hàm, hiểu cách dùng đúng đắn, và đã kiểm tra để chắc chắn mình đang tuân thủ giao ước của hàm.

Để thực hiện các thao tác `unsafe` ngay trong phần thân của một hàm `unsafe`, bạn vẫn cần dùng một khối `unsafe`, tương tự như bên trong một hàm thông thường, và compiler sẽ cảnh báo nếu bạn quên. Điều này giúp chúng ta giữ các khối `unsafe` nhỏ gọn nhất có thể, vì thao tác `unsafe` có thể không cần thiết trên toàn bộ phần thân hàm.

<a id="creating-a-safe-abstraction-over-unsafe-code"></a>

#### Tạo lớp trừu tượng an toàn bọc quanh code `unsafe`

Việc một hàm có chứa code `unsafe` bên trong không có nghĩa là ta phải đánh dấu cả hàm đó là `unsafe`. Thực tế, bọc code `unsafe` trong một hàm an toàn là một kỹ thuật trừu tượng hoá rất phổ biến. Lấy ví dụ, hãy cùng tìm hiểu hàm `split_at_mut` trong thư viện chuẩn, một hàm cần tới một chút code `unsafe`. Ta sẽ khám phá cách tự triển khai nó. Method an toàn này được định nghĩa trên các slice mutable: nó nhận vào một slice và tách thành hai slice tại vị trí chỉ mục được truyền làm đối số. Listing 20-4 minh hoạ cách dùng `split_at_mut`.

<Listing number="20-4" caption="Sử dụng hàm `split_at_mut` an toàn">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-04/src/main.rs:here}}
```

</Listing>

Chúng ta không thể triển khai hàm này chỉ bằng safe Rust. Một nỗ lực thử viết bằng safe Rust có thể trông giống Listing 20-5, nhưng nó sẽ không biên dịch được. Để đơn giản, ta sẽ triển khai `split_at_mut` dưới dạng một hàm tự do thay vì method, và chỉ dành riêng cho các slice chứa giá trị `i32` thay vì cho một kiểu generic `T`.

<Listing number="20-5" caption="Một nỗ lực triển khai `split_at_mut` chỉ sử dụng safe Rust">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-05/src/main.rs:here}}
```

</Listing>

Hàm này trước tiên lấy tổng độ dài của slice. Sau đó, nó dùng `assert!` để kiểm tra chỉ mục truyền vào làm tham số nằm trong phạm vi slice, bằng cách đối chiếu xem chỉ mục đó có nhỏ hơn hoặc bằng độ dài hay không. Lệnh khẳng định này đảm bảo rằng nếu ta truyền vào một chỉ mục lớn hơn độ dài để tách slice, hàm sẽ panic trước khi kịp sử dụng chỉ mục đó.

Tiếp theo, ta trả về hai slice mutable trong một tuple: một phần từ đầu slice gốc đến chỉ mục `mid`, và phần còn lại từ `mid` đến hết slice.

Khi thử biên dịch đoạn code trong Listing 20-5, chúng ta sẽ nhận được lỗi sau:

```console
{{#include ../listings/ch20-advanced-features/listing-20-05/output.txt}}
```

Borrow checker của Rust không thể hiểu được rằng ta đang mượn hai phần khác nhau của slice; nó chỉ biết ta đang mượn từ cùng một slice hai lần. Việc mượn các phần tách biệt của một slice về bản chất là hoàn toàn hợp lệ vì hai slice này không chồng lấn lên nhau, nhưng Rust không đủ thông minh để nhận ra điều đó. Khi chúng ta biết chắc code là ổn còn Rust thì không, đó chính là lúc cần tìm đến code `unsafe`.

Listing 20-6 trình bày cách dùng một khối `unsafe`, một raw pointer, và vài lời gọi tới các hàm `unsafe` để phần triển khai `split_at_mut` hoạt động được.

<Listing number="20-6" caption="Sử dụng code `unsafe` trong phần triển khai của hàm `split_at_mut`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-06/src/main.rs:here}}
```

</Listing>

Nhớ lại từ mục [“Kiểu Slice”][the-slice-type]<!-- ignore --> ở Chương 4 rằng một slice gồm một pointer trỏ tới dữ liệu và độ dài của slice đó. Chúng ta dùng method `len` để lấy độ dài của slice và method `as_mut_ptr` để lấy raw pointer của slice. Trong trường hợp này, vì ta đang có một slice mutable gồm các giá trị `i32`, `as_mut_ptr` trả về một raw pointer kiểu `*mut i32`, được lưu vào biến `ptr`.

Chúng ta vẫn giữ nguyên phép kiểm tra khẳng định rằng chỉ mục `mid` nằm trong slice. Sau đó mới tới phần code `unsafe`: hàm `slice::from_raw_parts_mut` nhận vào một raw pointer cùng một độ dài và tạo ra một slice. Ta dùng hàm này để tạo slice bắt đầu từ `ptr` và dài `mid` phần tử. Tiếp đến, ta gọi method `add` trên `ptr` với đối số `mid` để thu được raw pointer bắt đầu tại vị trí `mid`, rồi tạo slice thứ hai từ pointer đó với độ dài là số phần tử còn lại sau `mid`.

Hàm `slice::from_raw_parts_mut` là `unsafe` vì nó nhận vào một raw pointer và phải tin tưởng rằng pointer đó hợp lệ. Method `add` trên raw pointer cũng là `unsafe` vì nó phải tin rằng vị trí sau khi dịch chuyển cũng là một pointer hợp lệ. Do đó, ta phải đặt một khối `unsafe` bao quanh các lời gọi tới `slice::from_raw_parts_mut` và `add` thì mới gọi được chúng. Bằng cách xem xét đoạn code và giữ lại phép kiểm tra `mid` phải nhỏ hơn hoặc bằng `len`, ta có thể chắc chắn mọi raw pointer dùng trong khối `unsafe` đều là pointer hợp lệ trỏ vào dữ liệu bên trong slice. Đây là một cách sử dụng `unsafe` hoàn toàn hợp lý và đúng đắn.

Lưu ý rằng ta không cần gắn nhãn `unsafe` cho hàm `split_at_mut` kết quả, và có thể gọi hàm này từ safe Rust. Chúng ta đã tạo ra một lớp trừu tượng an toàn bọc lấy code `unsafe`, với phần triển khai sử dụng code `unsafe` một cách an toàn vì nó chỉ tạo ra các pointer hợp lệ từ dữ liệu mà hàm này được phép truy cập.

Ngược lại, cách dùng `slice::from_raw_parts_mut` trong Listing 20-7 gần như chắc chắn sẽ gây sập chương trình khi slice được sử dụng. Đoạn code này lấy một địa chỉ bộ nhớ tuỳ ý và tạo ra một slice dài 10.000 phần tử.

<Listing number="20-7" caption="Tạo một slice từ một địa chỉ bộ nhớ tuỳ ý">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-07/src/main.rs:here}}
```

</Listing>

Chúng ta không sở hữu vùng nhớ tại địa chỉ tuỳ ý này, và chẳng có gì đảm bảo slice mà đoạn code tạo ra chứa các giá trị `i32` hợp lệ. Cố gắng dùng `values` như thể nó là một slice hợp lệ sẽ dẫn đến hành vi không xác định (*undefined behavior*).

<a id="using-extern-functions-to-call-external-code"></a>

#### Dùng hàm `extern` để gọi code bên ngoài

Đôi khi code Rust của bạn có thể cần tương tác với code được viết bằng ngôn ngữ khác. Để làm điều đó, Rust cung cấp từ khoá `extern` nhằm hỗ trợ tạo và sử dụng một _Foreign Function Interface (FFI)_—cơ chế cho phép một ngôn ngữ lập trình định nghĩa các hàm để một ngôn ngữ lập trình khác (ngôn ngữ ngoại lai) có thể gọi tới.

Listing 20-8 minh hoạ cách thiết lập tích hợp với hàm `abs` từ thư viện chuẩn của C. Các hàm được khai báo trong khối `extern` nhìn chung đều là `unsafe` khi gọi từ code Rust, vì vậy bản thân các khối `extern` cũng phải được đánh dấu `unsafe`. Lý do là các ngôn ngữ khác không áp đặt các quy tắc và đảm bảo của Rust, và Rust cũng không thể kiểm tra chúng, nên trách nhiệm đảm bảo an toàn thuộc về lập trình viên.

<Listing number="20-8" file-name="src/main.rs" caption="Khai báo và gọi một hàm `extern` được định nghĩa trong ngôn ngữ khác">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-08/src/main.rs}}
```

</Listing>

Bên trong khối `unsafe extern "C"`, chúng ta liệt kê tên và chữ ký của các hàm bên ngoài từ ngôn ngữ khác mà ta muốn gọi. Phần `"C"` xác định _application binary interface (ABI)_ mà hàm bên ngoài đó sử dụng: ABI quy định cách gọi hàm ở cấp độ hợp ngữ (*assembly*). `"C"` ABI là phổ biến nhất và tuân theo ABI của ngôn ngữ lập trình C. Bạn có thể xem thông tin về toàn bộ các ABI mà Rust hỗ trợ trong [tài liệu Rust Reference][ABI].

Mọi mục khai báo bên trong một khối `unsafe extern` mặc định đều là `unsafe`. Tuy nhiên, một số hàm FFI *thực sự* an toàn để gọi. Ví dụ, hàm `abs` từ thư viện chuẩn của C không có vấn đề gì về an toàn bộ nhớ, và ta biết chắc nó có thể được gọi với bất kỳ giá trị `i32` nào. Trong những trường hợp như thế, ta có thể dùng từ khoá `safe` để chỉ định rằng riêng hàm này là an toàn để gọi dù nằm trong khối `unsafe extern`. Sau khi sửa như vậy, việc gọi hàm này sẽ không còn cần khối `unsafe` nữa, như minh hoạ ở Listing 20-9.

<Listing number="20-9" file-name="src/main.rs" caption="Đánh dấu tường minh một hàm là `safe` bên trong khối `unsafe extern` và gọi nó một cách an toàn">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-09/src/main.rs}}
```

</Listing>

Việc đánh dấu một hàm là `safe` không tự biến nó thành an toàn! Thay vào đó, nó giống như một lời hứa của bạn với Rust rằng hàm đó an toàn. Trách nhiệm giữ đúng lời hứa đó vẫn thuộc về bạn!

<a id="calling-rust-functions-from-other-languages"></a>

#### Gọi hàm Rust từ các ngôn ngữ khác

Chúng ta cũng có thể dùng `extern` để tạo một giao diện cho phép các ngôn ngữ khác gọi hàm Rust. Thay vì tạo cả một khối `extern`, ta thêm từ khoá `extern` và chỉ định ABI muốn dùng ngay trước từ khoá `fn` của hàm tương ứng. Ta cũng cần gắn thêm thuộc tính `#[unsafe(no_mangle)]` để yêu cầu trình biên dịch Rust không biến đổi (*mangle*) tên của hàm này. _Mangling_ là quá trình compiler đổi tên hàm mà ta đặt thành một cái tên khác chứa thêm thông tin cho các công đoạn biên dịch sau sử dụng, nhưng khó đọc đối với con người. Trình biên dịch của mỗi ngôn ngữ lập trình lại thực hiện name mangling hơi khác nhau, nên để một hàm Rust có thể được gọi đúng tên từ ngôn ngữ khác, ta phải tắt tính năng name mangling của trình biên dịch Rust. Thao tác này là `unsafe` vì nếu không có cơ chế mangling tích hợp sẵn, có thể xảy ra xung đột tên giữa các thư viện, nên bạn phải tự chịu trách nhiệm đảm bảo tên hàm mình chọn là an toàn để xuất ra mà không bị mangle.

Trong ví dụ dưới đây, chúng ta cho phép gọi hàm `call_from_c` từ code C, sau khi biên dịch nó thành thư viện dùng chung (*shared library*) và liên kết từ phía C:

```
#[unsafe(no_mangle)]
pub extern "C" fn call_from_c() {
    println!("Just called a Rust function from C!");
}
```

Cách sử dụng `extern` này chỉ cần `unsafe` ở trong attribute, chứ không cần trên một khối `extern`.

<a id="accessing-or-modifying-a-mutable-static-variable"></a>

### Truy cập hoặc thay đổi biến Static Mutable

Trong cuốn sách này, chúng ta chưa bàn đến biến toàn cục (*global variable*), thứ mà Rust có hỗ trợ nhưng có thể gây rắc rối với các quy tắc ownership của Rust. Nếu hai thread cùng truy cập một biến toàn cục mutable, điều đó có thể gây ra data race.

Trong Rust, biến toàn cục được gọi là biến _static_. Listing 20-10 minh hoạ cách khai báo và sử dụng một biến static mang giá trị là một string slice.

<Listing number="20-10" file-name="src/main.rs" caption="Định nghĩa và sử dụng một biến static immutable">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-10/src/main.rs}}
```

</Listing>

Biến static khá giống hằng số (*constant*), chủ đề chúng ta đã thảo luận ở mục [“Khai báo hằng số”][constants]<!-- ignore --> trong Chương 3. Theo quy ước, tên biến static được viết theo kiểu `SCREAMING_SNAKE_CASE`. Biến static chỉ có thể lưu các reference có lifetime `'static`, điều đó có nghĩa là trình biên dịch Rust có thể tự suy ra lifetime và ta không bắt buộc phải chú thích tường minh. Việc truy cập một biến static immutable là hoàn toàn an toàn.

Một khác biệt tinh tế giữa hằng số và biến static immutable là giá trị trong biến static có một địa chỉ cố định trong bộ nhớ. Mỗi lần sử dụng giá trị đó đều sẽ truy cập vào cùng một vùng dữ liệu. Ngược lại, hằng số được phép nhân bản dữ liệu của chúng ở bất cứ nơi nào chúng được dùng. Một khác biệt nữa là biến static có thể là mutable. Việc truy cập và thay đổi các biến static mutable là _unsafe_. Listing 20-11 cho thấy cách khai báo, truy cập và thay đổi một biến static mutable tên là `COUNTER`.

<Listing number="20-11" file-name="src/main.rs" caption="Đọc hoặc ghi vào một biến static mutable là `unsafe`.">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-11/src/main.rs}}
```

</Listing>

Cũng như với các biến thông thường, ta chỉ định khả năng thay đổi giá trị bằng từ khoá `mut`. Mọi đoạn code đọc hoặc ghi vào `COUNTER` đều phải nằm trong một khối `unsafe`. Đoạn code ở Listing 20-11 biên dịch thành công và in ra `COUNTER: 3` đúng như mong đợi vì nó chạy đơn luồng (*single threaded*). Nếu có nhiều thread cùng truy cập `COUNTER`, rất dễ xảy ra data race, tức là rơi vào hành vi không xác định (*undefined behavior*). Do vậy, ta cần đánh dấu toàn bộ hàm là `unsafe` và ghi tài liệu mô tả giới hạn an toàn để bất kỳ ai gọi hàm đều biết những gì được phép và không được phép làm một cách an toàn.

Mỗi khi viết một hàm `unsafe`, theo quy chuẩn thông dụng ta nên viết một chú thích bắt đầu bằng `SAFETY` để giải thích người gọi cần làm gì để gọi hàm đó an toàn. Tương tự, mỗi khi thực hiện một thao tác `unsafe`, ta cũng nên viết một chú thích bắt đầu bằng `SAFETY` giải thích vì sao các quy tắc an toàn đã được đảm bảo.

Ngoài ra, theo mặc định compiler sẽ chặn mọi nỗ lực tạo reference tới một biến static mutable thông qua một lint của compiler. Bạn buộc phải chủ động bỏ qua sự bảo vệ của lint đó bằng cách thêm chú thích `#[allow(static_mut_refs)]`, hoặc truy cập biến static mutable thông qua một raw pointer tạo bằng một trong các toán tử raw borrow. Điều này áp dụng cả cho những trường hợp reference được tạo ra một cách ngầm ẩn, chẳng hạn như khi dùng trong `println!` ở listing trên. Việc yêu cầu các reference tới biến static mutable phải được tạo thông qua raw pointer giúp làm rõ hơn các điều kiện an toàn khi sử dụng chúng.

Với dữ liệu mutable có thể truy cập toàn cục, rất khó đảm bảo sẽ không có data race, đó là lý do Rust coi biến static mutable là `unsafe`. Bất cứ khi nào có thể, bạn nên ưu tiên sử dụng các kỹ thuật lập trình đồng thời và các smart pointer an toàn giữa các thread mà ta đã thảo luận ở Chương 16 để compiler kiểm tra giúp việc truy cập dữ liệu từ nhiều thread diễn ra an toàn.

<a id="implementing-an-unsafe-trait"></a>

### Triển khai một Trait `unsafe`

Chúng ta có thể dùng `unsafe` để triển khai một trait `unsafe`. Một trait là `unsafe` khi ít nhất một trong các method của nó có bất biến (*invariant*) nào đó mà compiler không thể tự kiểm chứng. Ta khai báo một trait là `unsafe` bằng cách thêm từ khoá `unsafe` trước `trait` và đồng thời đánh dấu khối triển khai trait đó là `unsafe`, như minh hoạ trong Listing 20-12.

<Listing number="20-12" caption="Định nghĩa và triển khai một trait `unsafe`">

```rust
{{#rustdoc_include ../listings/ch20-advanced-features/listing-20-12/src/main.rs:here}}
```

</Listing>

Khi viết `unsafe impl`, chúng ta đang đảm bảo rằng mình sẽ duy trì các bất biến mà compiler không thể tự kiểm chứng được.

Ví dụ, hãy nhớ lại hai marker trait `Send` và `Sync` mà ta đã thảo luận ở mục [“Lập trình đồng thời có thể mở rộng với `Send` và `Sync`”][send-and-sync]<!-- ignore --> trong Chương 16: compiler tự động triển khai các trait này nếu kiểu dữ liệu của ta được cấu thành hoàn toàn từ các kiểu khác có triển khai `Send` và `Sync`. Nếu ta triển khai một kiểu chứa thành phần không triển khai `Send` hoặc `Sync`, chẳng hạn như raw pointer, và muốn đánh dấu kiểu đó là `Send` hoặc `Sync`, ta bắt buộc phải dùng `unsafe`. Rust không thể tự xác minh rằng kiểu của ta đáp ứng các đảm bảo có thể gửi an toàn qua các thread hay truy cập từ nhiều thread; do đó, ta phải tự kiểm tra bằng tay và ghi nhận điều đó bằng `unsafe`.

<a id="accessing-fields-of-a-union"></a>

### Truy cập các trường của Union

Hành động cuối cùng chỉ thực hiện được với `unsafe` là truy cập các trường của một union. Một *union* khá giống với `struct`, nhưng tại một thời điểm, chỉ có duy nhất một trường đã khai báo được sử dụng trong một instance cụ thể. Union chủ yếu được dùng để giao tiếp với union trong code C. Việc truy cập các trường của union là `unsafe` vì Rust không thể đảm bảo kiểu dữ liệu nào hiện đang được lưu trong instance union đó. Bạn có thể tìm hiểu thêm về union trong [tài liệu Rust Reference][unions].

<a id="using-miri-to-check-unsafe-code"></a>

### Dùng Miri để kiểm tra code `unsafe`

Khi viết code `unsafe`, hẳn bạn sẽ muốn kiểm tra xem đoạn code mình viết có thực sự an toàn và đúng đắn hay không. Một trong những cách tốt nhất để làm điều đó là dùng Miri, một công cụ chính thức của Rust giúp phát hiện hành vi không xác định (*undefined behavior*). Trong khi borrow checker là công cụ _tĩnh_ chạy tại thời điểm biên dịch, Miri là công cụ _động_ hoạt động tại runtime. Nó kiểm tra code bằng cách chạy chương trình hoặc bộ test của bạn và phát hiện những thời điểm bạn vi phạm các quy tắc vận hành mà Rust đặt ra.

Để dùng Miri, bạn cần bản nightly của Rust (được nói thêm trong [Phụ lục G: Rust được tạo ra như thế nào và “Nightly Rust”][nightly]<!-- ignore -->). Bạn có thể cài đặt cả phiên bản nightly của Rust lẫn công cụ Miri bằng lệnh `rustup +nightly component add miri`. Thao tác này không làm thay đổi phiên bản Rust mà dự án của bạn đang dùng; nó chỉ cài thêm công cụ vào hệ thống để bạn sử dụng khi cần. Bạn có thể chạy Miri trên một dự án bằng lệnh `cargo +nightly miri run` hoặc `cargo +nightly miri test`.

Để xem công cụ này hữu ích ra sao, hãy thử hình dung điều gì xảy ra khi ta chạy nó với Listing 20-7.

```console
{{#include ../listings/ch20-advanced-features/listing-20-07/output.txt}}
```

Miri cảnh báo rất chính xác rằng chúng ta đang ép kiểu một số nguyên thành pointer, việc có thể tiềm ẩn vấn đề, nhưng Miri chưa thể kết luận ngay lỗi có tồn tại hay không vì nó không biết pointer đó bắt nguồn từ đâu. Sau đó, Miri báo lỗi ngay tại vị trí Listing 20-7 xảy ra hành vi không xác định vì chúng ta có một dangling pointer. Nhờ Miri, giờ ta đã biết có nguy cơ xảy ra hành vi không xác định và có thể cân nhắc cách làm cho đoạn code an toàn hơn. Trong một số trường hợp, Miri thậm chí còn đưa ra gợi ý cách sửa lỗi.

Miri không thể phát hiện hết mọi sai sót bạn có thể mắc phải khi viết code `unsafe`. Vì Miri là công cụ phân tích động, nó chỉ bắt được lỗi ở những đoạn code thực sự được chạy. Điều đó có nghĩa là bạn cần kết hợp Miri với các kỹ thuật kiểm thử bài bản để tăng độ tin cậy cho code `unsafe` mình viết. Miri cũng không bao phủ được mọi cách thức mà code của bạn có thể trở nên mất tính đúng đắn (*unsound*).

Nói cách khác: nếu Miri _có_ bắt được vấn đề, bạn biết chắc chắn đang có bug, nhưng chỉ vì Miri _không_ bắt được bug nào không có nghĩa là không có vấn đề gì tồn tại. Dù vậy, nó vẫn bắt được rất nhiều lỗi. Hãy thử chạy Miri trên các ví dụ code `unsafe` khác trong chương này xem nó báo gì nhé!

Bạn có thể tìm hiểu thêm về Miri tại [kho lưu trữ GitHub của dự án][miri].

<!-- Old headings. Do not remove or links may break. -->

<a id="when-to-use-unsafe-code"></a>

<a id="using-unsafe-code-correctly"></a>

### Sử dụng code `unsafe` đúng cách

Dùng `unsafe` để tận dụng một trong năm siêu năng lực vừa thảo luận không phải là điều sai trái hay bị bài xích, nhưng viết code `unsafe` sao cho đúng sẽ khó khăn hơn vì compiler không thể hỗ trợ bạn đảm bảo an toàn bộ nhớ. Khi có lý do chính đáng để dùng code `unsafe`, bạn cứ mạnh dạn sử dụng, và việc có chú thích `unsafe` tường minh còn giúp truy vết nguồn gốc vấn đề dễ dàng hơn khi có sự cố. Bất cứ khi nào viết code `unsafe`, bạn đều có thể dùng Miri để tự tin hơn rằng đoạn code mình viết tuân thủ đúng các quy tắc của Rust.

Để đào sâu hơn nữa về cách làm việc hiệu quả với unsafe Rust, hãy đọc tài liệu hướng dẫn chính thức của Rust dành cho `unsafe`: [The Rustonomicon][nomicon].

[dangling-references]: ch04-02-references-and-borrowing.html#dangling-references
[ABI]: ../reference/items/external-blocks.html#abi
[constants]: ch03-01-variables-and-mutability.html#declaring-constants
[send-and-sync]: ch16-04-extensible-concurrency-sync-and-send.html
[the-slice-type]: ch04-03-slices.html#the-slice-type
[unions]: ../reference/items/unions.html
[miri]: https://github.com/rust-lang/miri
[editions]: appendix-05-editions.html
[nightly]: appendix-07-nightly-rust.html
[nomicon]: https://doc.rust-lang.org/nomicon/
