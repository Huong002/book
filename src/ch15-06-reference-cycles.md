<a id="reference-cycles-can-leak-memory"></a>

## Chu trình tham chiếu có thể gây rò rỉ bộ nhớ

Các bảo đảm an toàn bộ nhớ của Rust giúp việc vô tình tạo ra vùng nhớ không
bao giờ được dọn dẹp (gọi là *rò rỉ bộ nhớ* — _memory leak_) trở nên khó khăn,
nhưng không phải bất khả thi. Ngăn chặn hoàn toàn rò rỉ bộ nhớ không nằm trong
các bảo đảm của Rust, nghĩa là rò rỉ bộ nhớ vẫn được xem là an toàn bộ nhớ
(memory safe) trong Rust. Chúng ta có thể thấy Rust cho phép rò rỉ bộ nhớ khi
dùng `Rc<T>` và `RefCell<T>`: hoàn toàn có khả năng tạo ra các reference mà
trong đó các phần tử trỏ chéo lẫn nhau thành một vòng khép kín. Điều này gây
rò rỉ bộ nhớ vì bộ đếm tham chiếu của từng phần tử trong chu trình sẽ không bao
giờ giảm về 0, và các giá trị đó sẽ không bao giờ bị drop.

<a id="creating-a-reference-cycle"></a>

### Tạo ra một chu trình tham chiếu

Hãy xem xét một chu trình tham chiếu (*reference cycle*) có thể xảy ra như thế
nào và cách phòng tránh nó, bắt đầu bằng định nghĩa enum `List` và method
`tail` trong Listing 15-25.

<Listing number="15-25" file-name="src/main.rs" caption="Định nghĩa cons list chứa `RefCell<T>` để ta có thể thay đổi đối tượng mà một variant `Cons` đang tham chiếu tới">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-25/src/main.rs:here}}
```

</Listing>

Chúng ta đang dùng một biến dạng khác của định nghĩa `List` từ Listing 15-5.
Thành phần thứ hai trong variant `Cons` giờ là `RefCell<Rc<List>>`, nghĩa là
thay vì có khả năng sửa giá trị `i32` như ở Listing 15-24, chúng ta muốn sửa
giá trị `List` mà một variant `Cons` đang trỏ tới. Ta cũng bổ sung thêm method
`tail` để tiện truy cập vào phần tử thứ hai nếu đang có một variant `Cons`.

Trong Listing 15-26, chúng ta thêm hàm `main` sử dụng các định nghĩa ở Listing
15-25. Đoạn code này tạo một danh sách trong `a` và một danh sách trong `b` trỏ
tới danh sách trong `a`. Sau đó, nó chỉnh sửa danh sách trong `a` để trỏ ngược
tới `b`, tạo thành một chu trình tham chiếu. Xuyên suốt đoạn code có các câu
lệnh `println!` để hiển thị giá trị bộ đếm tham chiếu tại các thời điểm khác
nhau trong quá trình này.

<Listing number="15-26" file-name="src/main.rs" caption="Tạo một chu trình tham chiếu gồm hai giá trị `List` trỏ lẫn nhau">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-26/src/main.rs:here}}
```

</Listing>

Chúng ta tạo một instance `Rc<List>` chứa một giá trị `List` trong biến `a`
với danh sách ban đầu là `5, Nil`. Sau đó ta tạo một instance `Rc<List>` chứa
một giá trị `List` khác trong biến `b` chứa giá trị `10` và trỏ tới danh sách
trong `a`.

Chúng ta chỉnh sửa `a` để nó trỏ tới `b` thay vì `Nil`, tạo nên một chu trình.
Ta làm điều này bằng cách gọi method `tail` để lấy một reference tới
`RefCell<Rc<List>>` trong `a`, rồi lưu vào biến `link`. Tiếp theo, ta dùng
method `borrow_mut` trên `RefCell<Rc<List>>` để thay đổi giá trị bên trong từ
một `Rc<List>` đang giữ giá trị `Nil` thành `Rc<List>` trong `b`.

Khi chạy đoạn code này, tạm thời vẫn để dòng `println!` cuối cùng dưới dạng chú
thích, chúng ta sẽ nhận được kết quả sau:

```console
{{#include ../listings/ch15-smart-pointers/listing-15-26/output.txt}}
```

Bộ đếm tham chiếu của các instance `Rc<List>` trong cả `a` và `b` đều bằng 2
sau khi chúng ta chỉnh danh sách trong `a` trỏ tới `b`. Tại cuối hàm `main`,
Rust drop biến `b`, làm giảm bộ đếm tham chiếu của instance `Rc<List>` ở `b` từ
2 xuống 1. Vùng nhớ mà `Rc<List>` nắm giữ trên heap lúc này chưa bị drop vì bộ
đếm tham chiếu của nó bằng 1 chứ không phải 0. Sau đó, Rust drop `a`, làm giảm
bộ đếm tham chiếu của instance `Rc<List>` ở `a` từ 2 xuống 1. Vùng nhớ của
instance này cũng không thể bị drop, bởi vì instance `Rc<List>` kia vẫn còn
đang tham chiếu tới nó. Vùng nhớ đã cấp phát cho danh sách sẽ mãi mãi không
được thu hồi. Để trực quan hoá chu trình tham chiếu này, chúng tôi đã vẽ sơ đồ
trong Hình 15-4.

<img alt="Hình chữ nhật có nhãn 'a' trỏ tới một hình chữ nhật chứa số nguyên 5. Hình chữ nhật có nhãn 'b' trỏ tới một hình chữ nhật chứa số nguyên 10. Hình chữ nhật chứa số 5 trỏ tới hình chữ nhật chứa số 10, và hình chữ nhật chứa số 10 trỏ ngược lại hình chữ nhật chứa số 5, tạo thành một vòng tròn khép kín." src="img/trpl15-04.svg" class="center" />

<span class="caption">Hình 15-4: Chu trình tham chiếu của hai danh sách `a` và
`b` trỏ lẫn nhau</span>

Nếu bạn bỏ chú thích dòng `println!` cuối cùng và chạy chương trình, Rust sẽ cố
gắng in ra chu trình này với `a` trỏ tới `b` rồi lại trỏ tới `a` và cứ thế lặp
lại cho đến khi bị tràn stack (*stack overflow*).

So với một chương trình thực tế, hậu quả của việc tạo chu trình tham chiếu
trong ví dụ này chưa mấy nghiêm trọng: ngay sau khi tạo chu trình tham chiếu,
chương trình đã kết thúc. Tuy nhiên, nếu một chương trình phức tạp hơn cấp phát
rất nhiều bộ nhớ trong một chu trình và giữ chúng suốt thời gian dài, chương
trình sẽ chiếm nhiều bộ nhớ hơn mức cần thiết và có thể làm quá tải hệ thống,
dẫn đến cạn kiệt bộ nhớ khả dụng.

Việc tạo ra chu trình tham chiếu không dễ xảy ra, nhưng cũng không phải là
không thể. Nếu bạn có các giá trị `RefCell<T>` chứa các giá trị `Rc<T>` hoặc
những tổ hợp lồng nhau tương tự giữa các kiểu có interior mutability và
reference counting, bạn phải tự đảm bảo mình không tạo ra chu trình; bạn không
thể trông cậy vào Rust để bắt lỗi đó giúp. Tạo ra chu trình tham chiếu là một
bug logic trong chương trình mà bạn nên dùng kiểm thử tự động, code review và
các quy trình phát triển phần mềm khác để hạn chế tối đa.

Một giải pháp khác để tránh chu trình tham chiếu là tái tổ chức lại cấu trúc dữ
liệu sao cho một số reference biểu thị ownership còn một số reference khác thì
không. Nhờ vậy, bạn có thể có các vòng lặp cấu thành từ một số quan hệ sở hữu
và một số quan hệ không sở hữu, và chỉ những quan hệ sở hữu mới ảnh hưởng đến
việc một giá trị có thể bị drop hay không. Trong Listing 15-25, chúng ta luôn
muốn các variant `Cons` sở hữu danh sách của chúng, nên không thể tái tổ chức
cấu trúc dữ liệu. Hãy cùng xem một ví dụ dùng đồ thị gồm các nút cha (parent
node) và nút con (child node) để thấy khi nào quan hệ không sở hữu là cách phù
hợp để ngăn chặn chu trình tham chiếu.

<!-- Old headings. Do not remove or links may break. -->

<a id="preventing-reference-cycles-turning-an-rct-into-a-weakt"></a>
<a id="preventing-reference-cycles-using-weakt"></a>

### Ngăn chặn chu trình tham chiếu bằng `Weak<T>`

Cho tới lúc này, chúng ta đã chứng minh rằng việc gọi `Rc::clone` làm tăng
`strong_count` của một instance `Rc<T>`, và một instance `Rc<T>` chỉ được dọn
dẹp khi `strong_count` của nó bằng 0. Bạn cũng có thể tạo một *tham chiếu yếu*
(*weak reference*) tới giá trị bên trong một instance `Rc<T>` bằng cách gọi
`Rc::downgrade` và truyền vào một reference tới `Rc<T>`. *Tham chiếu mạnh*
(*strong reference*) là cách bạn chia sẻ ownership của một instance `Rc<T>`.
*Tham chiếu yếu* không biểu thị quan hệ sở hữu, và số lượng của chúng không ảnh
hưởng đến thời điểm một instance `Rc<T>` được dọn dẹp. Chúng sẽ không gây ra
chu trình tham chiếu, bởi vì bất kỳ chu trình nào có chứa tham chiếu yếu đều
sẽ bị phá vỡ ngay khi bộ đếm tham chiếu mạnh của các giá trị liên quan giảm về
0.

Khi gọi `Rc::downgrade`, bạn nhận được một smart pointer thuộc kiểu `Weak<T>`.
Thay vì tăng `strong_count` trong instance `Rc<T>` lên 1, lời gọi
`Rc::downgrade` sẽ tăng `weak_count` lên 1. Kiểu `Rc<T>` dùng `weak_count` để
theo dõi số lượng reference `Weak<T>` đang tồn tại, tương tự như
`strong_count`. Điểm khác biệt là `weak_count` không cần phải bằng 0 để
instance `Rc<T>` được dọn dẹp.

Vì giá trị mà `Weak<T>` tham chiếu tới có thể đã bị drop rồi, nên để làm bất
cứ việc gì với giá trị mà một `Weak<T>` đang trỏ tới, bạn phải chắc chắn rằng
giá trị đó vẫn còn tồn tại. Bạn thực hiện việc này bằng cách gọi method
`upgrade` trên một instance `Weak<T>`, vốn sẽ trả về một `Option<Rc<T>>`. Bạn
sẽ nhận được kết quả là `Some` nếu giá trị `Rc<T>` vẫn chưa bị drop và kết quả
là `None` nếu giá trị `Rc<T>` đã bị drop. Vì `upgrade` trả về một
`Option<Rc<T>>`, Rust sẽ đảm bảo cả trường hợp `Some` lẫn `None` đều phải được
xử lý, và sẽ không bao giờ có chuyện tồn tại một pointer không hợp lệ.

Làm ví dụ, thay vì dùng một danh sách mà mỗi phần tử chỉ biết về phần tử tiếp
theo, chúng ta sẽ tạo một cấu trúc cây mà mỗi phần tử biết về cả các phần tử
con _lẫn_ phần tử cha của nó.

<!-- Old headings. Do not remove or links may break. -->

<a id="creating-a-tree-data-structure-a-node-with-child-nodes"></a>
<a id="creating-a-tree-data-structure"></a>

#### Tạo cấu trúc dữ liệu cây

Để bắt đầu, chúng ta sẽ xây dựng một cây với các nút biết về những nút con của
chúng. Ta sẽ tạo một struct tên là `Node` giữ giá trị `i32` của riêng nó cũng
như các reference tới các giá trị `Node` con của nó:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-27/src/main.rs:here}}
```

Chúng ta muốn một `Node` sở hữu các nút con của nó, và muốn chia sẻ ownership
đó với các biến để có thể truy cập trực tiếp vào từng `Node` trong cây. Để làm
điều này, ta định nghĩa các phần tử trong `Vec<T>` là các giá trị thuộc kiểu
`Rc<Node>`. Chúng ta cũng muốn thay đổi xem những nút nào là con của một nút
khác, nên ta dùng một `RefCell<T>` trong `children` bọc quanh `Vec<Rc<Node>>`.

Tiếp theo, ta sử dụng định nghĩa struct này để tạo một instance `Node` tên
`leaf` có giá trị `3` và không có nút con, cùng một instance khác tên `branch`
có giá trị `5` và nhận `leaf` làm một trong các nút con của nó, như minh hoạ
trong Listing 15-27.

<Listing number="15-27" file-name="src/main.rs" caption="Tạo nút `leaf` không có nút con và nút `branch` có `leaf` là một trong các nút con của nó">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-27/src/main.rs:there}}
```

</Listing>

Chúng ta clone `Rc<Node>` trong `leaf` và lưu vào `branch`, nghĩa là `Node`
trong `leaf` lúc này có hai owner: `leaf` và `branch`. Chúng ta có thể đi từ
`branch` tới `leaf` thông qua `branch.children`, nhưng không có cách nào đi từ
`leaf` lên `branch`. Lý do là `leaf` không có reference nào tới `branch` và
không biết hai nút có liên hệ với nhau. Chúng ta muốn `leaf` biết rằng `branch`
là cha của nó. Ta sẽ làm điều đó ngay sau đây.

<a id="adding-a-reference-from-a-child-to-its-parent"></a>

#### Thêm một Reference từ nút con tới nút cha

Để nút con nhận biết được nút cha của nó, chúng ta cần thêm một trường `parent`
vào định nghĩa struct `Node`. Vấn đề nằm ở việc chọn kiểu dữ liệu nào cho
`parent`. Ta biết nó không thể chứa một `Rc<T>`, vì điều đó sẽ tạo ra chu
trình tham chiếu khi `leaf.parent` trỏ tới `branch` còn `branch.children` trỏ
tới `leaf`, khiến giá trị `strong_count` của chúng không bao giờ về 0.

Suy nghĩ về mối quan hệ này theo một cách khác: một nút cha nên sở hữu các nút
con của nó — nếu một nút cha bị drop, các nút con của nó cũng nên bị drop theo.
Tuy nhiên, một nút con không nên sở hữu nút cha của nó — nếu ta drop một nút
con, nút cha vẫn phải tiếp tục tồn tại. Đây chính là trường hợp sử dụng cho tham
chiếu yếu!

Do đó, thay vì `Rc<T>`, chúng ta sẽ dùng `Weak<T>` cho kiểu của `parent`, cụ
thể là `RefCell<Weak<Node>>`. Giờ đây định nghĩa struct `Node` của chúng ta
trông như sau:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-28/src/main.rs:here}}
```

Một nút sẽ có thể tham chiếu tới nút cha nhưng không sở hữu nút cha đó. Trong
Listing 15-28, chúng ta cập nhật `main` để sử dụng định nghĩa mới này sao cho
nút `leaf` có cách tham chiếu tới nút cha của nó là `branch`.

<Listing number="15-28" file-name="src/main.rs" caption="Nút `leaf` với một tham chiếu yếu tới nút cha `branch` của nó">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-28/src/main.rs:there}}
```

</Listing>

Việc tạo nút `leaf` trông tương tự như Listing 15-27 ngoại trừ trường `parent`:
ban đầu `leaf` chưa có nút cha, nên ta tạo một instance reference `Weak<Node>`
mới rỗng.

Tại thời điểm này, khi thử lấy reference tới nút cha của `leaf` bằng cách dùng
method `upgrade`, ta nhận về giá trị `None`. Ta thấy điều này trong kết quả đầu
ra của câu lệnh `println!` đầu tiên:

```text
leaf parent = None
```

Khi tạo nút `branch`, nó cũng sẽ có một reference `Weak<Node>` mới trong trường
`parent` vì `branch` không có nút cha. Chúng ta vẫn có `leaf` là một trong các
nút con của `branch`. Một khi đã có instance `Node` trong `branch`, ta có thể
chỉnh sửa `leaf` để trao cho nó một reference `Weak<Node>` tới nút cha của nó.
Ta gọi method `borrow_mut` trên `RefCell<Weak<Node>>` trong trường `parent`
của `leaf`, rồi dùng hàm `Rc::downgrade` để tạo một reference `Weak<Node>` tới
`branch` từ `Rc<Node>` trong `branch`.

Khi in ra nút cha của `leaf` thêm lần nữa, lần này chúng ta nhận được variant
`Some` chứa `branch`: giờ đây `leaf` đã có thể truy cập vào nút cha của mình!
Khi in ra `leaf`, chúng ta cũng tránh được chu trình dẫn đến tràn stack như đã
gặp ở Listing 15-26; các reference `Weak<Node>` được in ra là `(Weak)`:

```text
leaf parent = Some(Node { value: 5, parent: RefCell { value: (Weak) },
children: RefCell { value: [Node { value: 3, parent: RefCell { value: (Weak) },
children: RefCell { value: [] } }] } })
```

Việc không bị in lặp vô tận chứng tỏ đoạn code này đã không tạo ra chu trình
tham chiếu. Chúng ta cũng có thể kiểm chứng điều này bằng cách quan sát các
giá trị trả về khi gọi `Rc::strong_count` và `Rc::weak_count`.

<a id="visualizing-changes-to-strong_count-and-weak_count"></a>

#### Trực quan hoá sự thay đổi của `strong_count` và `weak_count`

Hãy xem các giá trị `strong_count` và `weak_count` của những instance `Rc<Node>`
thay đổi ra sao bằng cách tạo một scope mới bên trong và chuyển phần khởi tạo
`branch` vào trong scope đó. Làm vậy, ta có thể quan sát điều gì xảy ra khi
`branch` được tạo ra rồi bị drop khi ra khỏi scope. Các thay đổi được thể hiện
trong Listing 15-29.

<Listing number="15-29" file-name="src/main.rs" caption="Tạo `branch` trong một scope bên trong và kiểm tra bộ đếm tham chiếu mạnh và yếu">

```rust
{{#rustdoc_include ../listings/ch15-smart-pointers/listing-15-29/src/main.rs:here}}
```

</Listing>

Sau khi `leaf` được tạo, `Rc<Node>` của nó có `strong_count` là 1 và
`weak_count` là 0. Trong scope bên trong, ta tạo `branch` và gắn kết nó với
`leaf`; tại thời điểm in các bộ đếm, `Rc<Node>` trong `branch` sẽ có
`strong_count` là 1 và `weak_count` là 1 (do `leaf.parent` trỏ tới `branch`
bằng một `Weak<Node>`). Khi in các bộ đếm ở `leaf`, ta thấy nó có
`strong_count` là 2 vì `branch` lúc này đang giữ một bản clone của `Rc<Node>`
từ `leaf` bên trong `branch.children`, nhưng vẫn có `weak_count` là 0.

Khi scope bên trong kết thúc, `branch` ra khỏi scope và `strong_count` của
`Rc<Node>` giảm về 0, nên `Node` của nó bị drop. Giá trị `weak_count` bằng 1 từ
`leaf.parent` không có ảnh hưởng gì tới việc `Node` có bị drop hay không, vì
vậy chúng ta không bị rò rỉ bộ nhớ nào cả!

Nếu thử truy cập nút cha của `leaf` sau khi kết thúc scope, ta sẽ lại nhận
được `None`. Ở cuối chương trình, `Rc<Node>` trong `leaf` có `strong_count` là 1
và `weak_count` là 0 vì biến `leaf` lúc này một lần nữa là reference duy nhất
tới `Rc<Node>`.

Toàn bộ logic quản lý bộ đếm và giải phóng giá trị được xây dựng sẵn bên trong
`Rc<T>` và `Weak<T>` cùng phần implement trait `Drop` của chúng. Bằng cách chỉ
định trong định nghĩa `Node` rằng mối quan hệ từ con tới cha phải là một
reference `Weak<T>`, bạn có thể để nút cha trỏ tới nút con và ngược lại mà
không tạo ra chu trình tham chiếu hay rò rỉ bộ nhớ.

<a id="summary"></a>

## Tổng kết

Chương này đã trình bày cách sử dụng các smart pointer để tạo ra những bảo đảm
và sự đánh đổi khác với mặc định của Rust khi dùng reference thông thường. Kiểu
`Box<T>` có kích thước xác định và trỏ tới dữ liệu cấp phát trên heap. Kiểu
`Rc<T>` theo dõi số lượng reference tới dữ liệu trên heap để dữ liệu đó có thể
có nhiều owner. Kiểu `RefCell<T>` cùng tính khả biến nội tại của nó cho chúng
ta một kiểu dữ liệu có thể dùng khi cần một kiểu immutable nhưng lại phải thay
đổi giá trị bên trong; nó cũng thực thi các quy tắc borrowing tại runtime thay vì
tại thời điểm biên dịch.

Chúng ta cũng đã thảo luận về hai trait `Deref` và `Drop`, vốn mang lại phần
lớn chức năng của smart pointer. Chúng ta đã tìm hiểu về chu trình tham chiếu có
thể gây rò rỉ bộ nhớ và cách phòng tránh chúng bằng `Weak<T>`.

Nếu chương này đã khơi gợi sự hứng thú của bạn và bạn muốn tự implement smart
pointer cho riêng mình, hãy xem thêm [“The Rustonomicon”][nomicon] để có nhiều
thông tin hữu ích hơn.

Tiếp theo, chúng ta sẽ bàn về *tính đồng thời* (*concurrency*) trong Rust. Bạn
thậm chí sẽ được học thêm về một vài smart pointer mới nữa.

[nomicon]: ../nomicon/index.html
