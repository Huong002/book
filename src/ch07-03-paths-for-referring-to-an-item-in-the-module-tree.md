<a id="paths-for-referring-to-an-item-in-the-module-tree"></a>

## Đường dẫn để tham chiếu tới một item trong cây Module

Để chỉ cho Rust biết vị trí của một item trong cây module, chúng ta dùng đường
dẫn (*path*) tương tự như cách dùng đường dẫn khi điều hướng trong hệ thống
file. Để gọi một hàm, chúng ta cần biết đường dẫn tới hàm đó.

Một đường dẫn có thể ở một trong hai dạng:

- _Đường dẫn tuyệt đối_ (*absolute path*) là đường dẫn đầy đủ bắt đầu từ một
  crate root; đối với code từ crate bên ngoài, đường dẫn tuyệt đối bắt đầu
  bằng tên crate đó, còn đối với code trong crate hiện tại, nó bắt đầu bằng từ
  khoá `crate`.
- _Đường dẫn tương đối_ (*relative path*) bắt đầu từ module hiện tại và sử dụng
  `self`, `super`, hoặc một định danh nằm ngay trong module hiện tại.

Cả đường dẫn tuyệt đối và đường dẫn tương đối đều có theo sau là một hoặc nhiều
định danh được phân tách bởi dấu hai chấm kép (`::`).

Quay lại Listing 7-1, giả sử chúng ta muốn gọi hàm `add_to_waitlist`. Điều này
tương đương với câu hỏi: Đường dẫn của hàm `add_to_waitlist` là gì? Listing 7-3
chứa lại Listing 7-1 nhưng đã lược bớt một số module và hàm.

Chúng ta sẽ minh hoạ hai cách gọi hàm `add_to_waitlist` từ một hàm mới tên là
`eat_at_restaurant`, được định nghĩa ở crate root. Các đường dẫn này là đúng,
nhưng vẫn còn một vấn đề khác khiến ví dụ này chưa thể biên dịch nguyên trạng.
Chúng ta sẽ giải thích lý do ngay sau đây.

Hàm `eat_at_restaurant` là một phần trong public API của library crate, vì vậy
chúng ta đánh dấu nó bằng từ khoá `pub`. Trong phần [“Mở rộng quyền truy cập
đường dẫn với từ khoá `pub`”][pub]<!-- ignore -->, chúng ta sẽ đi sâu hơn về
`pub`.

<Listing number="7-3" file-name="src/lib.rs" caption="Gọi hàm `add_to_waitlist` bằng đường dẫn tuyệt đối và đường dẫn tương đối">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-03/src/lib.rs}}
```

</Listing>

Lần đầu tiên gọi hàm `add_to_waitlist` trong `eat_at_restaurant`, chúng ta dùng
đường dẫn tuyệt đối. Hàm `add_to_waitlist` được định nghĩa trong cùng crate với
`eat_at_restaurant`, nghĩa là ta có thể dùng từ khoá `crate` để bắt đầu đường
dẫn tuyệt đối. Sau đó, ta lần lượt liệt kê từng module kế tiếp cho đến khi chạm
tới `add_to_waitlist`. Bạn có thể hình dung một hệ thống file có cấu trúc tương
tự: ta sẽ chỉ định đường dẫn `/front_of_house/hosting/add_to_waitlist` để chạy
chương trình `add_to_waitlist`; việc dùng tên `crate` để xuất phát từ crate root
cũng giống như dùng `/` để xuất phát từ thư mục gốc của hệ thống file trong
shell.

Lần thứ hai gọi `add_to_waitlist` trong `eat_at_restaurant`, chúng ta dùng
đường dẫn tương đối. Đường dẫn bắt đầu bằng `front_of_house`, tên của module
được định nghĩa ở cùng cấp trong cây module với `eat_at_restaurant`. Ở đây,
tương đương với hệ thống file sẽ là đường dẫn
`front_of_house/hosting/add_to_waitlist`. Việc bắt đầu bằng một tên module cho
thấy đây là đường dẫn tương đối.

Việc chọn dùng đường dẫn tương đối hay đường dẫn tuyệt đối là quyết định dựa
trên dự án của bạn, và phụ thuộc vào việc bạn có khả năng di chuyển phần code
định nghĩa item tách biệt hay đi cùng với phần code gọi item đó. Ví dụ, nếu ta
chuyển cả module `front_of_house` và hàm `eat_at_restaurant` vào một module mới
tên là `customer_experience`, ta sẽ phải cập nhật đường dẫn tuyệt đối tới
`add_to_waitlist`, trong khi đường dẫn tương đối vẫn hợp lệ. Ngược lại, nếu ta
chỉ chuyển riêng hàm `eat_at_restaurant` vào một module tên là `dining`, đường
dẫn tuyệt đối tới lời gọi `add_to_waitlist` vẫn giữ nguyên, còn đường dẫn tương
đối sẽ phải cập nhật. Nhìn chung, chúng ta thường ưu tiên chỉ định đường dẫn
tuyệt đối vì nhiều khả năng ta sẽ muốn di chuyển phần định nghĩa code và các
chỗ gọi item độc lập với nhau.

Hãy thử biên dịch Listing 7-3 và xem vì sao nó chưa biên dịch được! Các lỗi nhận
được được hiển thị trong Listing 7-4.

<Listing number="7-4" caption="Các lỗi từ compiler khi build đoạn code trong Listing 7-3">

```console
{{#include ../listings/ch07-managing-growing-projects/listing-07-03/output.txt}}
```

</Listing>

Thông báo lỗi cho biết module `hosting` là private. Nói cách khác, chúng ta đã
viết đúng đường dẫn tới module `hosting` và hàm `add_to_waitlist`, nhưng Rust
không cho phép dùng chúng vì không có quyền truy cập vào các phần private. Trong
Rust, mọi item (hàm, method, struct, enum, module và hằng số) đều mặc định là
private đối với các module cha của nó. Nếu bạn muốn giữ một item như hàm hay
struct ở trạng thái private, hãy đặt nó vào bên trong một module.

Các item trong module cha không thể dùng các item private bên trong module con,
nhưng các item trong module con có thể dùng các item nằm trong các module tổ
tiên của chúng. Lý do là vì module con bọc kín và che giấu chi tiết triển khai
của nó, nhưng bản thân module con lại nhìn thấy ngữ cảnh nơi nó được định
nghĩa. Tiếp tục phép ẩn dụ của chúng ta, hãy hình dung quy tắc privacy giống
như văn phòng hậu cần của một nhà hàng: những gì diễn ra bên trong đó là riêng
tư đối với thực khách, nhưng người quản lý văn phòng lại nhìn thấy và làm được
mọi thứ trong nhà hàng mà họ vận hành.

Rust chọn cách thiết kế hệ thống module như vậy để việc che giấu chi tiết triển
khai bên trong là mặc định. Nhờ đó, bạn biết phần nào của code nội bộ mình có
thể thay đổi mà không làm hỏng code bên ngoài. Tuy nhiên, Rust vẫn cung cấp cho
bạn tuỳ chọn phơi bày các phần bên trong của module con ra cho các module tổ
tiên bên ngoài bằng cách dùng từ khoá `pub` để đánh dấu một item là public.

<a id="exposing-paths-with-the-pub-keyword"></a>

### Mở rộng quyền truy cập đường dẫn với từ khoá `pub`

Hãy quay lại lỗi trong Listing 7-4 báo rằng module `hosting` là private. Chúng ta
muốn hàm `eat_at_restaurant` ở module cha có quyền truy cập hàm
`add_to_waitlist` trong module con, vì vậy ta đánh dấu module `hosting` bằng từ
khoá `pub`, như trong Listing 7-5.

<Listing number="7-5" file-name="src/lib.rs" caption="Khai báo module `hosting` là `pub` để sử dụng nó từ `eat_at_restaurant`">

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-05/src/lib.rs:here}}
```

</Listing>

Tiếc là đoạn code trong Listing 7-5 vẫn sinh ra lỗi biên dịch, như hiển thị ở
Listing 7-6.

<Listing number="7-6" caption="Các lỗi từ compiler khi build đoạn code trong Listing 7-5">

```console
{{#include ../listings/ch07-managing-growing-projects/listing-07-05/output.txt}}
```

</Listing>

Chuyện gì đã xảy ra? Việc thêm từ khoá `pub` trước `mod hosting` làm cho module
đó trở thành public. Với thay đổi này, nếu ta truy cập được `front_of_house`, ta
có thể truy cập `hosting`. Nhưng _nội dung bên trong_ của `hosting` vẫn là
private; việc công khai module không làm cho các thành phần bên trong nó trở
thành public. Từ khoá `pub` trên một module chỉ cho phép code ở các module tổ
tiên tham chiếu tới module đó, chứ không cho phép truy cập vào code bên trong
nó. Vì module là vật chứa, chỉ công khai mỗi module thôi thì chưa làm được gì
nhiều; chúng ta cần đi thêm một bước nữa và chọn công khai một hoặc nhiều item
nằm bên trong module đó.

Các lỗi ở Listing 7-6 báo rằng hàm `add_to_waitlist` là private. Quy tắc
privacy áp dụng cho struct, enum, hàm và method cũng giống như áp dụng cho
module.

Hãy công khai luôn hàm `add_to_waitlist` bằng cách thêm từ khoá `pub` trước định
nghĩa của nó, như trong Listing 7-7.

<Listing number="7-7" file-name="src/lib.rs" caption="Thêm từ khoá `pub` vào `mod hosting` và `fn add_to_waitlist` giúp chúng ta gọi được hàm này từ `eat_at_restaurant`.">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-07/src/lib.rs:here}}
```

</Listing>

Bây giờ đoạn code sẽ biên dịch thành công! Để hiểu vì sao việc thêm từ khoá
`pub` giúp ta dùng được các đường dẫn này trong `eat_at_restaurant` theo đúng
quy tắc privacy, hãy xem xét cả đường dẫn tuyệt đối lẫn đường dẫn tương đối.

Ở đường dẫn tuyệt đối, chúng ta bắt đầu bằng `crate`, tức gốc của cây module
trong crate. Module `front_of_house` được định nghĩa ngay tại crate root. Dù
`front_of_house` không phải public, nhưng vì hàm `eat_at_restaurant` được định
nghĩa trong cùng module với `front_of_house` (tức là `eat_at_restaurant` và
`front_of_house` ở vị trí anh em), ta có thể tham chiếu tới `front_of_house` từ
`eat_at_restaurant`. Tiếp theo là module `hosting` được đánh dấu `pub`. Vì ta
truy cập được module cha của `hosting`, nên ta cũng truy cập được `hosting`.
Cuối cùng, hàm `add_to_waitlist` được đánh dấu `pub`, và vì ta truy cập được
module cha của nó, nên lời gọi hàm này hoạt động!

Ở đường dẫn tương đối, logic cũng giống như đường dẫn tuyệt đối ngoại trừ bước
đầu tiên: thay vì xuất phát từ crate root, đường dẫn bắt đầu từ
`front_of_house`. Module `front_of_house` được định nghĩa trong cùng module với
`eat_at_restaurant`, nên đường dẫn tương đối bắt đầu từ module chứa định nghĩa
của `eat_at_restaurant` hoạt động bình thường. Sau đó, vì `hosting` và
`add_to_waitlist` đều được đánh dấu `pub`, phần còn lại của đường dẫn hoạt động
suôn sẻ và lời gọi hàm này hợp lệ!

Nếu bạn dự định chia sẻ library crate của mình để các dự án khác sử dụng, public
API chính là bản hợp đồng giữa bạn và người dùng crate, quy định cách họ có thể
tương tác với code của bạn. Có rất nhiều khía cạnh cần cân nhắc khi quản lý thay
đổi trên public API để người khác dễ dàng phụ thuộc vào crate của bạn. Những cân
nhắc đó nằm ngoài phạm vi cuốn sách này; nếu bạn quan tâm đến chủ đề này, hãy
xem [Rust API Guidelines][api-guidelines].

<a id="best-practices-for-packages-with-a-binary-and-a-library"></a>

> #### Thực hành tốt nhất cho các Package có cả Binary và Library
>
> Chúng ta đã đề cập rằng một package có thể chứa cả một binary crate root
> _src/main.rs_ lẫn một library crate root _src/lib.rs_, và theo mặc định cả
> hai crate đều mang tên của package. Thông thường, những package theo mẫu có
> cả library crate và binary crate như vậy sẽ chỉ đặt vừa đủ code trong binary
> crate để khởi chạy một chương trình thực thi gọi tới phần code được định
> nghĩa trong library crate. Cách này giúp các dự án khác hưởng lợi từ phần lớn
> chức năng mà package cung cấp vì code trong library crate có thể được chia
> sẻ.
>
> Cây module nên được định nghĩa trong _src/lib.rs_. Sau đó, mọi item public
> đều có thể được dùng trong binary crate bằng các đường dẫn bắt đầu với tên
> package. Binary crate lúc này trở thành một người dùng của library crate hệt
> như cách một crate hoàn toàn bên ngoài sử dụng library crate: nó chỉ dùng
> được public API. Điều này giúp bạn thiết kế một API tốt; bạn không chỉ là tác
> giả, mà còn đồng thời là người sử dụng nó!
>
> Trong [Chương 12][ch12]<!-- ignore -->, chúng ta sẽ minh hoạ cách tổ chức này
> với một chương trình dòng lệnh chứa cả binary crate và library crate.

<a id="starting-relative-paths-with-super"></a>

### Bắt đầu đường dẫn tương đối bằng `super`

Chúng ta có thể tạo đường dẫn tương đối bắt đầu từ module cha, thay vì từ module
hiện tại hay crate root, bằng cách đặt `super` ở đầu đường dẫn. Cách này giống
như bắt đầu một đường dẫn hệ thống file bằng cú pháp `..` để đi lên thư mục
cha. Dùng `super` cho phép ta tham chiếu tới một item mà ta biết chắc nằm ở
module cha, giúp việc sắp xếp lại cây module trở nên dễ dàng hơn khi module hiện
tại gắn bó chặt chẽ với module cha nhưng bản thân module cha có thể được di dời
sang chỗ khác trong cây module về sau.

Hãy xem xét đoạn code trong Listing 7-8 mô phỏng tình huống một đầu bếp sửa lại
món ăn bị làm nhầm và tự tay mang ra cho khách. Hàm `fix_incorrect_order` được
định nghĩa trong module `back_of_house` gọi hàm `deliver_order` được định nghĩa
ở module cha bằng cách chỉ định đường dẫn tới `deliver_order` bắt đầu bằng
`super`.

<Listing number="7-8" file-name="src/lib.rs" caption="Gọi một hàm bằng đường dẫn tương đối bắt đầu với `super`">

```rust,noplayground,test_harness
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-08/src/lib.rs}}
```

</Listing>

Hàm `fix_incorrect_order` nằm trong module `back_of_house`, nên chúng ta có thể
dùng `super` để đi lên module cha của `back_of_house`, trong trường hợp này là
`crate`, tức gốc. Từ đó, ta tìm kiếm `deliver_order` và thấy nó. Thành công!
Chúng ta nhận thấy module `back_of_house` và hàm `deliver_order` nhiều khả năng
sẽ giữ nguyên mối quan hệ với nhau và cùng được di chuyển nếu sau này ta quyết
định tổ chức lại cây module của crate. Do đó, ta dùng `super` để giảm bớt số
nơi phải sửa code trong tương lai nếu đoạn code này được chuyển sang một module
khác.

<a id="making-structs-and-enums-public"></a>

### Công khai Struct và Enum

Chúng ta cũng có thể dùng `pub` để đánh dấu các struct và enum là public, nhưng
có một vài chi tiết bổ sung khi dùng `pub` với struct và enum. Nếu đặt `pub`
trước định nghĩa của một struct, ta làm cho struct đó trở thành public, nhưng các
field của struct vẫn sẽ là private. Ta có thể quyết định công khai hoặc giữ
riêng tư cho từng field cụ thể. Trong Listing 7-9, chúng ta định nghĩa một
struct public `back_of_house::Breakfast` với field `toast` là public nhưng field
`seasonal_fruit` là private. Điều này mô phỏng tình huống trong nhà hàng nơi
khách có thể chọn loại bánh mì ăn kèm bữa sáng, còn đầu bếp sẽ quyết định loại
trái cây đi kèm dựa trên mùa vụ và nguyên liệu sẵn có trong kho. Các loại trái
cây có sẵn thay đổi nhanh chóng, nên khách không thể tự chọn hay thậm chí xem
trước mình sẽ được phục vụ loại trái cây nào.

<Listing number="7-9" file-name="src/lib.rs" caption="Một struct có một số field public và một số field private">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-09/src/lib.rs}}
```

</Listing>

Vì field `toast` trong struct `back_of_house::Breakfast` là public, trong
`eat_at_restaurant` chúng ta có thể đọc và ghi vào field `toast` bằng cú pháp
dấu chấm. Hãy chú ý rằng ta không thể dùng field `seasonal_fruit` trong
`eat_at_restaurant`, vì `seasonal_fruit` là private. Hãy thử bỏ dấu comment ở
dòng sửa giá trị field `seasonal_fruit` để xem compiler báo lỗi gì!

Ngoài ra, hãy lưu ý rằng vì `back_of_house::Breakfast` có một field private,
struct này bắt buộc phải cung cấp một hàm liên kết (*associated function*)
public để tạo một thực thể của `Breakfast` (ở đây ta đặt tên là `summer`). Nếu
`Breakfast` không có một hàm như vậy, ta không thể tạo một thực thể của
`Breakfast` trong `eat_at_restaurant`, vì ta không thể gán giá trị cho field
private `seasonal_fruit` bên trong `eat_at_restaurant`.

Ngược lại, nếu ta đánh dấu một enum là public, tất cả các variant của nó đều tự
động trở thành public. Ta chỉ cần đặt `pub` trước từ khoá `enum`, như minh hoạ
trong Listing 7-10.

<Listing number="7-10" file-name="src/lib.rs" caption="Đánh dấu một enum là public khiến toàn bộ các variant của nó trở thành public.">

```rust,noplayground
{{#rustdoc_include ../listings/ch07-managing-growing-projects/listing-07-10/src/lib.rs}}
```

</Listing>

Vì đã đánh dấu enum `Appetizer` là public, chúng ta có thể sử dụng các variant
`Soup` và `Salad` trong `eat_at_restaurant`.

Enum sẽ không mấy hữu dụng nếu các variant của nó không public; và sẽ rất phiền
phức nếu lúc nào cũng phải gắn `pub` cho từng variant của enum, nên mặc định các
variant của enum là public. Struct thì thường vẫn hữu dụng ngay cả khi các field
của nó không public, vì vậy các field của struct tuân theo quy tắc chung: mọi
thứ mặc định là private trừ khi được gắn thêm `pub`.

Còn một tình huống nữa liên quan đến `pub` mà chúng ta chưa đề cập, và đó là
tính năng cuối cùng của hệ thống module: từ khoá `use`. Chúng ta sẽ tìm hiểu
riêng về `use` trước, rồi sau đó xem cách kết hợp `pub` với `use`.

[pub]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html#exposing-paths-with-the-pub-keyword
[api-guidelines]: https://rust-lang.github.io/api-guidelines/
[ch12]: ch12-00-an-io-project.html
