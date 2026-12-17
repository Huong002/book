<a id="what-is-ownership"></a>

## Ownership là gì?

_Ownership_ (*quyền sở hữu*) là một tập hợp các quy tắc chi phối cách một
chương trình Rust quản lý bộ nhớ. Mọi chương trình đều phải quản lý cách chúng
sử dụng bộ nhớ của máy tính trong khi chạy. Một số ngôn ngữ có bộ thu gom rác
(*garbage collector*) thường xuyên tìm kiếm những vùng bộ nhớ không còn được sử
dụng trong lúc chương trình chạy; ở các ngôn ngữ khác, lập trình viên phải tự
mình cấp phát và giải phóng bộ nhớ một cách tường minh. Rust sử dụng cách tiếp
cận thứ ba: bộ nhớ được quản lý thông qua một hệ thống ownership với tập hợp
các quy tắc do compiler (*trình biên dịch*) kiểm tra. Nếu bất kỳ quy tắc nào bị
vi phạm, chương trình sẽ không biên dịch được. Không có tính năng nào của
ownership làm chậm chương trình của bạn trong lúc chạy.

Vì ownership là một khái niệm mới đối với nhiều lập trình viên, bạn sẽ cần một
chút thời gian để làm quen. Tin vui là càng có nhiều kinh nghiệm với Rust và các
quy tắc của hệ thống ownership, bạn sẽ càng thấy việc viết code an toàn và hiệu
quả trở nên tự nhiên hơn. Hãy kiên trì nhé!

Khi đã hiểu ownership, bạn sẽ có nền tảng vững chắc để nắm bắt những tính năng
làm nên sự độc đáo của Rust. Trong chương này, bạn sẽ học về ownership thông qua
một số ví dụ xoay quanh một cấu trúc dữ liệu rất phổ biến: chuỗi ký tự (*string*).

<a id="the-stack-and-the-heap"></a>

> ### Stack và Heap
>
> Nhiều ngôn ngữ lập trình không yêu cầu bạn phải nghĩ nhiều về stack và heap.
> Nhưng trong một ngôn ngữ lập trình hệ thống như Rust, việc một giá trị nằm
> trên stack hay trên heap ảnh hưởng đến cách ngôn ngữ hoạt động và lý do bạn
> phải đưa ra những quyết định nhất định. Một số phần của ownership sẽ được mô
> tả gắn với stack và heap ở phía sau trong chương này, vì vậy dưới đây là phần
> giải thích ngắn gọn để bạn chuẩn bị trước.
>
> Cả stack (*ngăn xếp*) và heap đều là những vùng bộ nhớ sẵn có để code của bạn
> sử dụng tại runtime, nhưng chúng được tổ chức theo những cách khác nhau. Stack
> lưu trữ các giá trị theo thứ tự mà nó nhận vào và lấy ra theo thứ tự ngược
> lại. Cách thức này được gọi là _vào sau, ra trước_ (_last in, first out —
> LIFO_). Hãy hình dung một chồng đĩa: khi thêm đĩa mới, bạn đặt lên trên cùng
> của chồng đĩa, và khi cần dùng một chiếc đĩa, bạn lấy chiếc trên cùng xuống.
> Việc thêm hoặc rút đĩa từ giữa hay dưới đáy sẽ không ổn chút nào! Việc thêm dữ
> liệu được gọi là _đẩy vào stack_ (_pushing onto the stack_), còn việc lấy dữ
> liệu ra được gọi là _lấy ra khỏi stack_ (_popping off the stack_). Mọi dữ
> liệu lưu trên stack đều phải có kích thước cố định và được biết trước. Dữ liệu
> có kích thước chưa xác định tại thời điểm biên dịch hoặc có thể thay đổi kích
> thước phải được lưu trên heap.
>
> Heap ít có tổ chức chặt chẽ hơn: khi đưa dữ liệu lên heap, bạn yêu cầu một
> khoảng dung lượng nhất định. Trình cấp phát bộ nhớ (*memory allocator*) sẽ
> tìm một khoảng trống đủ lớn trên heap, đánh dấu là đang sử dụng, rồi trả về
> một _pointer_ (*con trỏ*), tức là địa chỉ của vùng nhớ đó. Quá trình này được
> gọi là _cấp phát trên heap_ (_allocating on the heap_), đôi khi gọi tắt là
> _cấp phát_ (_allocating_) (việc đẩy giá trị vào stack không được coi là cấp
> phát). Vì pointer trỏ tới heap có kích thước cố định và biết trước, bạn có thể
> lưu pointer đó trên stack, nhưng khi cần dữ liệu thực tế, bạn phải đi theo
> pointer. Hãy tưởng tượng bạn đi ăn ở nhà hàng. Khi bước vào, bạn báo số người
> trong nhóm, nhân viên tiếp tân sẽ tìm một bàn trống đủ chỗ cho cả nhóm và dẫn
> bạn tới đó. Nếu có người trong nhóm đến muộn, họ có thể hỏi xem nhóm bạn đang
> ngồi bàn nào để tìm tới đúng chỗ.
>
> Đẩy dữ liệu vào stack nhanh hơn cấp phát trên heap vì trình cấp phát không bao
> giờ phải tìm chỗ lưu dữ liệu mới; vị trí đó luôn nằm ở đỉnh stack. Ngược lại,
> cấp phát không gian trên heap đòi hỏi nhiều công việc hơn vì trình cấp phát
> trước tiên phải tìm một khoảng trống đủ lớn để chứa dữ liệu, sau đó thực hiện
> việc ghi sổ quản lý nhằm chuẩn bị cho lần cấp phát tiếp theo.
>
> Truy cập dữ liệu trên heap thường chậm hơn truy cập dữ liệu trên stack vì bạn
> phải lần theo pointer để tới được dữ liệu. Các bộ xử lý hiện đại chạy nhanh
> hơn nếu chúng ít phải nhảy cóc qua lại trong bộ nhớ. Tiếp tục phép ẩn dụ nhà
> hàng: hãy hình dung một nhân viên phục vụ ghi nhận món ăn cho nhiều bàn. Cách
> hiệu quả nhất là ghi hết món ở một bàn rồi mới chuyển sang bàn tiếp theo. Ghi
> món ở bàn A, rồi sang bàn B, xong lại quay về bàn A, rồi lại qua bàn B sẽ chậm
> hơn nhiều. Tương tự, bộ xử lý thường làm việc hiệu quả hơn khi xử lý các dữ
> liệu nằm gần nhau (như trên stack) thay vì nằm rải rác xa nhau (như có thể
> xảy ra trên heap).
>
> Khi code của bạn gọi một hàm, các giá trị được truyền vào hàm (có thể bao gồm
> cả pointer trỏ tới dữ liệu trên heap) cùng các biến cục bộ của hàm sẽ được đẩy
> lên stack. Khi hàm thực thi xong, các giá trị đó được lấy ra khỏi stack.
>
> Theo dõi xem phần code nào đang sử dụng dữ liệu nào trên heap, giảm thiểu lượng
> dữ liệu trùng lặp trên heap và dọn dẹp dữ liệu không còn dùng trên heap để
> không bị cạn bộ nhớ — tất cả đều là những bài toán mà ownership giải quyết.
> Một khi đã hiểu ownership, bạn sẽ không cần phải nghĩ tới stack và heap quá
> thường xuyên nữa. Nhưng biết rằng mục đích chính của ownership là quản lý dữ
> liệu trên heap sẽ giúp giải thích vì sao nó lại hoạt động theo cách như vậy.

<a id="ownership-rules"></a>

### Các quy tắc của Ownership

Trước tiên, hãy xem qua các quy tắc của ownership. Hãy ghi nhớ những quy tắc
này khi chúng ta đi qua các ví dụ minh hoạ bên dưới:

- Mỗi giá trị trong Rust đều có một _owner_ (*chủ sở hữu*).
- Tại một thời điểm, chỉ có thể có duy nhất một owner.
- Khi owner ra khỏi scope, giá trị sẽ bị giải phóng (*dropped*).

<a id="variable-scope"></a>

### Scope của biến

Vì chúng ta đã qua phần cú pháp Rust cơ bản, các ví dụ sau sẽ không còn viết đầy
đủ phần `fn main() {`, nên nếu bạn đang thực hành theo, hãy tự đặt các đoạn code
bên dưới vào trong một hàm `main`. Nhờ vậy, các ví dụ của chúng ta sẽ gọn gàng
hơn, giúp tập trung vào chi tiết cốt lõi thay vì phần code khung lặp đi lặp lại.

Để làm ví dụ đầu tiên về ownership, chúng ta sẽ xem xét scope của một vài biến.
Một _scope_ (*phạm vi*) là khoảng bên trong một chương trình mà trong đó một
mục (item) có hiệu lực. Hãy xét biến sau:

```rust
let s = "hello";
```

Biến `s` trỏ tới một string literal (*chuỗi hằng*), trong đó giá trị của chuỗi
được nhúng cứng (*hardcoded*) vào mã chương trình của chúng ta. Biến này có
hiệu lực từ thời điểm được khai báo cho đến hết scope hiện tại. Listing 4-1 minh
hoạ một chương trình có các chú thích chỉ rõ nơi biến `s` có hiệu lực.

<Listing number="4-1" caption="Một biến và scope mà biến đó có hiệu lực">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-01/src/main.rs:here}}
```

</Listing>

Nói cách khác, có hai mốc thời gian quan trọng ở đây:

- Khi `s` đi _vào_ scope, nó có hiệu lực.
- Nó tiếp tục có hiệu lực cho đến khi đi _ra khỏi_ scope.

Đến đây, mối quan hệ giữa scope và thời điểm biến có hiệu lực vẫn tương tự như
trong các ngôn ngữ lập trình khác. Bây giờ chúng ta sẽ xây dựng tiếp trên nền
tảng này bằng cách giới thiệu kiểu `String`.

<a id="the-string-type"></a>

### Kiểu `String`

Để minh hoạ các quy tắc của ownership, chúng ta cần một kiểu dữ liệu phức tạp
hơn những kiểu đã học ở phần [“Kiểu dữ liệu”][data-types]<!-- ignore --> trong
Chương 3. Những kiểu đã học trước đây đều có kích thước biết trước, có thể được
lưu trên stack và lấy ra khỏi stack khi scope kết thúc, đồng thời có thể sao
chép nhanh chóng và đơn giản để tạo ra một bản sao độc lập mới nếu một phần
code khác cần dùng cùng giá trị đó ở một scope khác. Nhưng lần này chúng ta muốn
xem xét dữ liệu được lưu trên heap và khám phá cách Rust biết khi nào cần dọn
dẹp dữ liệu đó — và kiểu `String` là một ví dụ tuyệt vời.

Chúng ta sẽ tập trung vào những khía cạnh của `String` liên quan đến ownership.
Các khía cạnh này cũng áp dụng cho những kiểu dữ liệu phức tạp khác, dù chúng do
thư viện chuẩn cung cấp hay do chính bạn tạo ra. Chúng ta sẽ bàn về các khía
cạnh khác của `String` (không thuộc về ownership) trong [Chương 8][ch8]<!--
ignore -->.

Chúng ta đã thấy string literal, nơi giá trị chuỗi được ghi cứng vào chương
trình. String literal rất tiện lợi, nhưng không phù hợp với mọi tình huống cần
dùng văn bản. Một lý do là chúng immutable (*bất biến*). Lý do khác là không phải
giá trị chuỗi nào cũng có thể biết trước khi chúng ta viết code: chẳng hạn, điều
gì xảy ra nếu ta muốn nhận dữ liệu do người dùng nhập vào rồi lưu lại? Chính cho
những tình huống như vậy, Rust có kiểu `String`. Kiểu này quản lý dữ liệu được
cấp phát trên heap nên có thể lưu trữ lượng văn bản mà ta không biết trước kích
thước tại thời điểm biên dịch. Bạn có thể tạo một `String` từ một string literal
bằng hàm `from`, như sau:

```rust
let s = String::from("hello");
```

Toán tử dấu hai chấm kép `::` cho phép chúng ta đặt hàm `from` này dưới không
gian tên (*namespace*) của kiểu `String` thay vì phải dùng một cái tên kiểu như
`string_from`. Chúng ta sẽ tìm hiểu kỹ hơn về cú pháp này trong phần
[“Method”][methods]<!-- ignore --> ở Chương 5, và khi nói về việc tổ chức
namespace với module trong phần [“Đường dẫn để trỏ tới một mục trong cây
module”][paths-module-tree]<!-- ignore --> ở Chương 7.

Loại chuỗi này _có thể_ thay đổi giá trị (mutable):

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-01-can-mutate-string/src/main.rs:here}}
```

Vậy điểm khác biệt ở đây là gì? Vì sao `String` có thể thay đổi giá trị được còn
string literal thì không? Sự khác biệt nằm ở cách hai kiểu này xử lý bộ nhớ.

<a id="memory-and-allocation"></a>

### Bộ nhớ và cấp phát

Với string literal, chúng ta biết trước nội dung tại thời điểm biên dịch, nên
văn bản được ghi cứng trực tiếp vào file thực thi cuối cùng. Đó là lý do string
literal rất nhanh và hiệu quả. Nhưng những đặc tính này chỉ có được nhờ tính
bất biến của string literal. Đáng tiếc là ta không thể nhét một khối bộ nhớ vào
file binary cho mỗi đoạn văn bản có kích thước chưa biết tại thời điểm biên dịch
và có thể thay đổi trong lúc chương trình chạy.

Với kiểu `String`, để hỗ trợ một đoạn văn bản mutable (*có thể thay đổi giá trị*)
và có thể mở rộng kích thước, chúng ta cần cấp phát trên heap một vùng nhớ có
kích thước chưa biết tại thời điểm biên dịch để chứa nội dung. Điều này có nghĩa
là:

- Bộ nhớ phải được yêu cầu từ trình cấp phát bộ nhớ tại runtime.
- Chúng ta cần một cách để trả lại vùng nhớ này cho trình cấp phát khi dùng xong
  `String`.

Phần thứ nhất do chúng ta thực hiện: khi gọi `String::from`, phần cài đặt bên
trong của nó sẽ yêu cầu vùng bộ nhớ cần thiết. Điều này gần như giống nhau ở mọi
ngôn ngữ lập trình.

Tuy nhiên, phần thứ hai lại khác. Trong các ngôn ngữ có _bộ thu gom rác (garbage
collector — GC)_, GC sẽ theo dõi và dọn dẹp vùng bộ nhớ không còn được sử dụng
nữa, và chúng ta không phải bận tâm về nó. Ở hầu hết các ngôn ngữ không có GC,
chính chúng ta có trách nhiệm xác định khi nào bộ nhớ không còn dùng nữa và gọi
code giải phóng một cách tường minh, giống như cách ta đã gọi để yêu cầu cấp
phát. Trong lịch sử, làm đúng việc này luôn là một bài toán lập trình hóc búa.
Nếu quên giải phóng, ta sẽ gây lãng phí bộ nhớ. Nếu giải phóng quá sớm, ta sẽ có
một biến không hợp lệ. Nếu giải phóng hai lần, đó cũng là một bug. Ta cần ghép
cặp chính xác một lần `allocate` với đúng một lần `free`.

Rust đi theo một hướng khác: bộ nhớ được tự động trả lại ngay khi biến sở hữu nó
ra khỏi scope. Dưới đây là phiên bản của ví dụ về scope từ Listing 4-1 sử dụng
`String` thay cho string literal:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-02-string-scope/src/main.rs:here}}
```

Có một thời điểm tự nhiên để trả lại vùng nhớ mà `String` của chúng ta cần về
cho trình cấp phát: khi `s` ra khỏi scope. Khi một biến ra khỏi scope, Rust gọi
một hàm đặc biệt thay cho chúng ta. Hàm này tên là `drop`, và đó là nơi tác giả
của `String` đặt đoạn code trả lại bộ nhớ. Rust tự động gọi `drop` tại dấu
ngoặc nhọn đóng.

> Note: Trong C++, mẫu giải phóng tài nguyên ở cuối lifetime của một mục như
> vậy đôi khi được gọi là _Resource Acquisition Is Initialization (RAII)_. Hàm
> `drop` trong Rust sẽ rất quen thuộc nếu bạn từng dùng các mẫu RAII.

Cơ chế này có ảnh hưởng sâu sắc tới cách viết code Rust. Hiện tại nó có vẻ đơn
giản, nhưng hành vi của chương trình có thể trở nên khó đoán hơn trong những
tình huống phức tạp khi ta muốn nhiều biến cùng sử dụng dữ liệu đã cấp phát trên
heap. Hãy cùng khám phá một số tình huống như vậy ngay bây giờ.

<!-- Old headings. Do not remove or links may break. -->

<a id="ways-variables-and-data-interact-move"></a>
<a id="variables-and-data-interacting-with-move"></a>

#### Biến và dữ liệu tương tác với Move

Trong Rust, nhiều biến có thể tương tác với cùng một dữ liệu theo nhiều cách
khác nhau. Listing 4-2 cho thấy một ví dụ sử dụng số nguyên.

<Listing number="4-2" caption="Gán giá trị số nguyên của biến `x` cho `y`">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-02/src/main.rs:here}}
```

</Listing>

Có lẽ chúng ta đoán được đoạn code này đang làm gì: “Gán giá trị `5` cho `x`;
sau đó tạo một bản sao của giá trị trong `x` và gán cho `y`.” Lúc này ta có hai
biến `x` và `y`, cả hai đều bằng `5`. Thực tế đúng là như vậy, vì số nguyên là
những giá trị đơn giản có kích thước cố định biết trước, và hai giá trị `5` này
đều được đẩy lên stack.

Bây giờ hãy xem phiên bản dùng `String`:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-03-string-move/src/main.rs:here}}
```

Code này trông rất giống ví dụ trên, nên ta có thể tưởng cách hoạt động cũng sẽ
tương tự: tức là dòng thứ hai sẽ tạo một bản sao của giá trị trong `s1` rồi gán
cho `s2`. Nhưng thực tế không diễn ra hoàn toàn như vậy.

Hãy xem Hình 4-1 để biết chuyện gì đang diễn ra bên dưới với `String`. Một
`String` gồm ba phần, hiển thị ở bên trái: một pointer trỏ tới vùng nhớ chứa
nội dung chuỗi, một độ dài (*length*) và một dung lượng (*capacity*). Nhóm dữ
liệu này được lưu trên stack. Bên phải là vùng bộ nhớ trên heap chứa nội dung
thực sự.

<img alt="Hai bảng: bảng thứ nhất chứa biểu diễn của s1 trên stack, gồm độ dài
(5), dung lượng (5) và một pointer trỏ tới giá trị đầu tiên trong bảng thứ hai.
Bảng thứ hai chứa biểu diễn dữ liệu chuỗi trên heap theo từng byte."
src="img/trpl04-01.svg" class="center" style="width: 50%;" />

<span class="caption">Hình 4-1: Biểu diễn trong bộ nhớ của một `String` mang giá
trị `"hello"` được gán cho `s1`</span>

Độ dài (*length*) là lượng bộ nhớ tính bằng byte mà nội dung của `String` hiện
đang sử dụng. Dung lượng (*capacity*) là tổng lượng bộ nhớ tính bằng byte mà
`String` đã nhận được từ trình cấp phát. Sự khác biệt giữa độ dài và dung lượng
rất quan trọng, nhưng không ảnh hưởng trong ngữ cảnh này, nên tạm thời ta có thể
bỏ qua dung lượng.

Khi gán `s1` cho `s2`, dữ liệu của `String` được sao chép — nghĩa là ta sao chép
pointer, độ dài và dung lượng nằm trên stack. Ta không sao chép dữ liệu trên
heap mà pointer trỏ tới. Nói cách khác, biểu diễn dữ liệu trong bộ nhớ trông như
Hình 4-2.

<img alt="Ba bảng: bảng s1 và s2 lần lượt biểu diễn hai chuỗi đó trên stack, và
cả hai cùng trỏ tới chung một vùng dữ liệu chuỗi trên heap."
src="img/trpl04-02.svg" class="center" style="width: 50%;" />

<span class="caption">Hình 4-2: Biểu diễn trong bộ nhớ của biến `s2` mang bản
sao của pointer, độ dài và dung lượng từ `s1`</span>

Biểu diễn trong bộ nhớ _không_ giống Hình 4-3 — đó là hình ảnh bộ nhớ nếu Rust
sao chép luôn cả dữ liệu trên heap. Nếu Rust làm vậy, thao tác `s2 = s1` có thể
trở nên rất tốn kém về hiệu năng tại runtime nếu dữ liệu trên heap có kích thước
lớn.

<img alt="Bốn bảng: hai bảng biểu diễn dữ liệu trên stack cho s1 và s2, mỗi bảng
trỏ tới một bản sao dữ liệu chuỗi riêng trên heap." src="img/trpl04-03.svg"
class="center" style="width: 50%;" />

<span class="caption">Hình 4-3: Một khả năng khác về việc `s2 = s1` sẽ làm gì
nếu Rust sao chép cả dữ liệu trên heap</span>

Trước đó, chúng ta đã nói rằng khi một biến ra khỏi scope, Rust tự động gọi hàm
`drop` và dọn dẹp vùng nhớ trên heap của biến đó. Nhưng Hình 4-2 cho thấy cả
hai pointer dữ liệu cùng trỏ tới một vị trí. Điều này tạo ra một vấn đề: khi
`s2` và `s1` ra khỏi scope, cả hai sẽ cùng tìm cách giải phóng cùng một vùng
nhớ. Đây gọi là lỗi _double free_ (giải phóng hai lần) và là một trong những bug
an toàn bộ nhớ mà ta đã nhắc tới trước đó. Giải phóng bộ nhớ hai lần có thể gây
hỏng bộ nhớ (*memory corruption*), từ đó dẫn đến các lỗ hổng bảo mật.

Để đảm bảo an toàn bộ nhớ, sau dòng `let s2 = s1;`, Rust coi `s1` không còn hợp
lệ nữa. Vì vậy, Rust không cần giải phóng gì khi `s1` ra khỏi scope. Hãy xem
chuyện gì xảy ra khi bạn cố dùng `s1` sau khi `s2` đã được tạo; code sẽ không
chạy được:

```rust,ignore,does_not_compile
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-04-cant-use-after-move/src/main.rs:here}}
```

Bạn sẽ nhận được lỗi như sau vì Rust ngăn không cho bạn sử dụng reference đã bị
vô hiệu hoá:

```console
{{#include ../listings/ch04-understanding-ownership/no-listing-04-cant-use-after-move/output.txt}}
```

Nếu bạn từng nghe đến các thuật ngữ _shallow copy_ (sao chép nông) và _deep copy_
(sao chép sâu) khi làm việc với các ngôn ngữ khác, khái niệm sao chép pointer,
độ dài và dung lượng mà không sao chép dữ liệu nghe có vẻ giống tạo một shallow
copy. Nhưng vì Rust đồng thời vô hiệu hoá luôn biến đầu tiên, nên thay vì gọi là
shallow copy, thao tác này được gọi là _move_ (di chuyển). Trong ví dụ này, ta
nói rằng `s1` đã được _move_ vào `s2`. Vậy nên điều thực sự diễn ra được minh hoạ
trong Hình 4-4.

<img alt="Ba bảng: bảng s1 và s2 lần lượt biểu diễn hai chuỗi đó trên stack, cả
hai trỏ tới cùng dữ liệu chuỗi trên heap. Bảng s1 bị làm mờ vì s1 không còn hợp
lệ; chỉ còn s2 có thể dùng để truy cập dữ liệu trên heap."
src="img/trpl04-04.svg" class="center" style="width: 50%;" />

<span class="caption">Hình 4-4: Biểu diễn trong bộ nhớ sau khi `s1` đã bị vô
hiệu hoá</span>

Thế là bài toán đã được giải quyết! Chỉ còn `s2` hợp lệ, nên khi nó ra khỏi
scope, một mình nó sẽ giải phóng vùng nhớ đó, và mọi thứ gọn gàng.

Ngoài ra, điều này còn hàm ý một lựa chọn thiết kế: Rust sẽ không bao giờ tự
động tạo bản sao “sâu” (*deep copy*) cho dữ liệu của bạn. Do đó, mọi thao tác
sao chép _tự động_ đều có thể được mặc định là ít tốn kém về hiệu năng tại
runtime.

<a id="scope-and-assignment"></a>

#### Scope và phép gán

Chiều ngược lại của mối quan hệ giữa scope, ownership và việc giải phóng bộ nhớ
qua hàm `drop` cũng đúng. Khi bạn gán một giá trị hoàn toàn mới cho một biến đã
tồn tại, Rust sẽ gọi `drop` và giải phóng ngay lập tức bộ nhớ của giá trị ban
đầu. Hãy xem đoạn code ví dụ sau:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-04b-replacement-drop/src/main.rs:here}}
```

Ban đầu ta khai báo biến `s` và gán cho nó một `String` mang giá trị `"hello"`.
Ngay sau đó, ta tạo một `String` mới mang giá trị `"ahoy"` rồi gán cho `s`. Tại
thời điểm này, không còn gì tham chiếu tới giá trị ban đầu trên heap nữa. Hình
4-5 minh hoạ dữ liệu trên stack và heap lúc này:

<img alt="Một bảng biểu diễn giá trị chuỗi trên stack, trỏ tới dữ liệu chuỗi thứ
hai (ahoy) trên heap, trong khi dữ liệu chuỗi ban đầu (hello) bị làm mờ vì
không thể truy cập được nữa." src="img/trpl04-05.svg" class="center"
style="width: 50%;" />

<span class="caption">Hình 4-5: Biểu diễn trong bộ nhớ sau khi giá trị ban đầu
bị thay thế hoàn toàn</span>

Chuỗi ban đầu vì thế ngay lập tức ra khỏi scope. Rust sẽ chạy hàm `drop` lên nó
và vùng nhớ của nó được giải phóng ngay lúc đó. Khi ta in giá trị ở cuối, kết
quả sẽ là `"ahoy, world!"`.

<!-- Old headings. Do not remove or links may break. -->

<a id="ways-variables-and-data-interact-clone"></a>
<a id="variables-and-data-interacting-with-clone"></a>

#### Biến và dữ liệu tương tác với Clone

Nếu ta _thực sự_ muốn sao chép sâu dữ liệu trên heap của `String`, chứ không chỉ
phần dữ liệu trên stack, ta có thể dùng một method phổ biến gọi là `clone`.
Chúng ta sẽ bàn về cú pháp method ở Chương 5, nhưng vì method là một tính năng
phổ biến trong nhiều ngôn ngữ lập trình, hẳn bạn cũng từng gặp rồi.

Dưới đây là một ví dụ về method `clone` đang hoạt động:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-05-clone/src/main.rs:here}}
```

Đoạn code này chạy hoàn toàn bình thường và tạo ra một cách tường minh hành vi
như Hình 4-3, nơi dữ liệu trên heap _thực sự_ được sao chép.

Khi bạn thấy một lời gọi `clone`, bạn biết ngay có một đoạn code tuỳ ý đang được
thực thi và đoạn code đó có thể tốn kém. Đây là một dấu hiệu trực quan cho thấy
một điều khác thường đang diễn ra.

<a id="stack-only-data-copy"></a>

#### Dữ liệu chỉ nằm trên Stack: Copy

Còn một điểm tinh tế nữa mà chúng ta chưa nói đến. Đoạn code dùng số nguyên sau
đây — một phần đã xuất hiện trong Listing 4-2 — hoạt động bình thường và hoàn
toàn hợp lệ:

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/no-listing-06-copy/src/main.rs:here}}
```

Nhưng đoạn code này có vẻ mâu thuẫn với những gì ta vừa học: ta không gọi
`clone`, thế nhưng `x` vẫn còn hiệu lực và không bị move vào `y`.

Lý do là những kiểu như số nguyên có kích thước biết trước tại thời điểm biên
dịch được lưu hoàn toàn trên stack, nên việc sao chép các giá trị thực tế diễn
ra rất nhanh. Điều đó có nghĩa là không có lý do gì ta lại muốn ngăn `x` còn
hiệu lực sau khi tạo biến `y`. Nói cách khác, không có sự khác biệt giữa sao
chép sâu và sao chép nông ở đây, vì vậy gọi `clone` cũng chẳng làm gì khác hơn
việc sao chép nông thông thường, và ta có thể bỏ qua nó.

Rust có một chú thích đặc biệt gọi là trait `Copy` mà ta có thể gắn lên các kiểu
lưu trên stack như số nguyên (chúng ta sẽ nói thêm về trait ở [Chương
10][traits]<!-- ignore -->). Nếu một kiểu triển khai (*implement*) trait `Copy`,
các biến dùng kiểu đó sẽ không bị move mà được sao chép một cách đơn giản, khiến
chúng vẫn còn hợp lệ sau khi gán sang biến khác.

Rust sẽ không cho phép chúng ta gắn chú thích `Copy` cho một kiểu nếu kiểu đó,
hoặc bất kỳ thành phần nào của nó, đã triển khai trait `Drop`. Nếu kiểu dữ liệu
cần thực hiện một thao tác đặc biệt nào đó khi giá trị ra khỏi scope mà ta lại
gắn thêm chú thích `Copy` vào kiểu đó, ta sẽ gặp lỗi biên dịch. Để biết cách
thêm chú thích `Copy` cho kiểu của bạn nhằm triển khai trait này, hãy xem phần
[“Các Trait có thể Derive”][derivable-traits]<!-- ignore --> trong Phụ lục C.

Vậy những kiểu nào triển khai trait `Copy`? Bạn có thể kiểm tra tài liệu của
từng kiểu cụ thể để chắc chắn, nhưng theo nguyên tắc chung, bất kỳ nhóm giá trị
vô hướng đơn giản nào đều có thể triển khai `Copy`, còn bất cứ thứ gì cần cấp
phát bộ nhớ hoặc là một dạng tài nguyên nào đó thì không thể triển khai `Copy`.
Dưới đây là một số kiểu triển khai `Copy`:

- Tất cả các kiểu số nguyên, chẳng hạn như `u32`.
- Kiểu Boolean, `bool`, với các giá trị `true` và `false`.
- Tất cả các kiểu số thực dấu phẩy động, chẳng hạn như `f64`.
- Kiểu ký tự, `char`.
- Các tuple, nếu chúng chỉ chứa những kiểu cũng triển khai `Copy`. Ví dụ:
  `(i32, i32)` triển khai `Copy`, nhưng `(i32, String)` thì không.

<a id="ownership-and-functions"></a>

### Ownership và hàm

Cơ chế truyền một giá trị vào hàm tương tự như khi gán giá trị cho một biến.
Truyền một biến vào hàm sẽ thực hiện move hoặc copy, y như phép gán. Listing 4-3
có một ví dụ kèm các chú thích chỉ rõ nơi các biến đi vào và đi ra khỏi scope.

<Listing number="4-3" file-name="src/main.rs" caption="Các hàm có chú thích về ownership và scope">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-03/src/main.rs}}
```

</Listing>

Nếu ta thử dùng `s` sau lời gọi `takes_ownership`, Rust sẽ báo lỗi biên dịch.
Những bước kiểm tra tĩnh này bảo vệ chúng ta khỏi sai sót. Hãy thử thêm code vào
`main` để sử dụng `s` và `x` xem ở đâu bạn có thể dùng chúng và ở đâu các quy
tắc ownership ngăn không cho bạn làm vậy.

<a id="return-values-and-scope"></a>

### Giá trị trả về và Scope

Trả về giá trị cũng có thể chuyển giao ownership. Listing 4-4 minh hoạ một ví dụ
về hàm trả về giá trị, với các chú thích tương tự như Listing 4-3.

<Listing number="4-4" file-name="src/main.rs" caption="Chuyển giao ownership của giá trị trả về">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-04/src/main.rs}}
```

</Listing>

Ownership của một biến luôn tuân theo cùng một quy luật: gán một giá trị cho
biến khác sẽ move nó. Khi một biến có chứa dữ liệu trên heap ra khỏi scope, giá
trị sẽ được dọn dẹp bởi `drop`, trừ phi ownership của dữ liệu đó đã được move
sang một biến khác.

Dù cách này hoạt động ổn, nhưng việc nhận ownership rồi lại trả ownership ở mọi
hàm có phần rườm rà. Điều gì xảy ra nếu ta muốn cho một hàm sử dụng giá trị mà
không lấy mất ownership? Khá bất tiện nếu bất cứ thứ gì ta truyền vào cũng phải
trả ngược lại chỉ để ta dùng tiếp, bên cạnh những dữ liệu mà thân hàm tạo ra và
cũng muốn trả về.

Rust thực ra cho phép chúng ta trả về nhiều giá trị bằng cách dùng một tuple,
như minh hoạ trong Listing 4-5.

<Listing number="4-5" file-name="src/main.rs" caption="Trả lại ownership của tham số">

```rust
{{#rustdoc_include ../listings/ch04-understanding-ownership/listing-04-05/src/main.rs}}
```

</Listing>

Nhưng cách này quá nhiều thủ tục rườm rà và tốn công cho một khái niệm lẽ ra phải
rất phổ biến. May mắn cho chúng ta, Rust có một tính năng cho phép sử dụng một
giá trị mà không chuyển giao ownership: đó là *reference*.

[data-types]: ch03-02-data-types.html#data-types
[ch8]: ch08-02-strings.html
[traits]: ch10-02-traits.html
[derivable-traits]: appendix-03-derivable-traits.html
[methods]: ch05-03-method-syntax.html#methods
[paths-module-tree]: ch07-03-paths-for-referring-to-an-item-in-the-module-tree.html
