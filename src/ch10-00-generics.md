<a id="generic-types-traits-and-lifetimes"></a>

# Kiểu Generic, Trait và Lifetime

Mọi ngôn ngữ lập trình đều có những công cụ để xử lý hiệu quả sự trùng lặp về mặt
khái niệm. Trong Rust, một trong các công cụ đó là _generic_: những thành phần
đại diện trừu tượng cho các kiểu cụ thể hoặc các thuộc tính khác. Chúng ta có thể
diễn đạt hành vi của generic hoặc mối quan hệ giữa chúng với các generic khác mà
không cần biết chính xác thứ gì sẽ thay vào vị trí đó khi biên dịch và chạy code.

Các hàm có thể nhận tham số thuộc một kiểu generic nào đó, thay vì một kiểu cụ
thể như `i32` hay `String`, tương tự như cách chúng nhận các tham số có giá trị
chưa biết trước để chạy cùng một đoạn code trên nhiều giá trị cụ thể khác nhau.
Thực ra, chúng ta đã sử dụng generic ở Chương 6 với `Option<T>`, ở Chương 8 với
`Vec<T>` và `HashMap<K, V>`, và ở Chương 9 với `Result<T, E>`. Trong chương này,
bạn sẽ khám phá cách tự định nghĩa các kiểu, hàm và method của riêng mình bằng
generic!

Đầu tiên, chúng ta sẽ ôn lại cách tách một hàm để giảm trùng lặp code. Sau đó, ta
sẽ áp dụng chính kỹ thuật đó để tạo ra một hàm generic từ hai hàm chỉ khác nhau ở
kiểu tham số. Chúng ta cũng sẽ giải thích cách dùng kiểu generic trong định nghĩa
struct và enum.

Tiếp theo, bạn sẽ học cách dùng trait để định nghĩa hành vi theo hướng generic.
Bạn có thể kết hợp trait với kiểu generic để ràng buộc một kiểu generic chỉ chấp
nhận những kiểu có hành vi nhất định, thay vì bất kỳ kiểu nào.

Cuối cùng, chúng ta sẽ thảo luận về _lifetime_: một dạng generic cung cấp cho
compiler thông tin về cách các reference liên hệ với nhau. Lifetime cho phép
chúng ta cung cấp đủ thông tin cho compiler về các giá trị được mượn để nó đảm
bảo các reference luôn hợp lệ trong nhiều tình huống hơn so với khi không có sự
trợ giúp của ta.

<a id="removing-duplication-by-extracting-a-function"></a>

## Loại bỏ trùng lặp bằng cách tách hàm

Generic cho phép chúng ta thay thế các kiểu cụ thể bằng một thành phần giữ chỗ
đại diện cho nhiều kiểu nhằm loại bỏ sự trùng lặp code. Trước khi đi sâu vào cú
pháp của generic, hãy xem trước cách loại bỏ trùng lặp không dùng kiểu generic,
bằng cách tách thành một hàm thay thế các giá trị cụ thể bằng một tham số đại
diện cho nhiều giá trị. Sau đó, ta sẽ áp dụng chính kỹ thuật ấy để tách ra một
hàm generic! Khi biết cách nhận diện đoạn code trùng lặp có thể tách thành hàm,
bạn cũng sẽ bắt đầu nhận ra được những đoạn code trùng lặp có thể dùng generic.

Chúng ta sẽ bắt đầu với chương trình ngắn ở Listing 10-1 dùng để tìm số lớn nhất
trong một danh sách.

<Listing number="10-1" file-name="src/main.rs" caption="Tìm số lớn nhất trong một danh sách các số">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-01/src/main.rs:here}}
```

</Listing>

Chúng ta lưu một danh sách số nguyên vào biến `number_list` và đặt một reference
tới số đầu tiên trong danh sách vào biến tên là `largest`. Sau đó, ta duyệt qua
tất cả các số trong danh sách; nếu số hiện tại lớn hơn số đang được lưu trong
`largest`, ta thay thế reference trong biến đó. Tuy nhiên, nếu số hiện tại nhỏ
hơn hoặc bằng số lớn nhất gặp được tính đến lúc đó, biến này không thay đổi và
code chuyển sang số tiếp theo trong danh sách. Sau khi xét hết toàn bộ các số
trong danh sách, `largest` sẽ trỏ tới số lớn nhất, trong trường hợp này là 100.

Giờ chúng ta được giao nhiệm vụ tìm số lớn nhất trong hai danh sách số khác
nhau. Để làm vậy, ta có thể chọn cách nhân bản đoạn code trong Listing 10-1 và
dùng cùng một logic ở hai nơi khác nhau trong chương trình, như minh hoạ ở
Listing 10-2.

<Listing number="10-2" file-name="src/main.rs" caption="Code tìm số lớn nhất trong *hai* danh sách các số">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-02/src/main.rs}}
```

</Listing>

Dù đoạn code này chạy được, việc nhân bản code rất tẻ nhạt và dễ gây lỗi. Chúng
ta cũng phải nhớ cập nhật code ở nhiều nơi mỗi khi muốn thay đổi nó.

Để loại bỏ sự trùng lặp này, chúng ta sẽ tạo một lớp trừu tượng bằng cách định
nghĩa một hàm hoạt động trên bất kỳ danh sách số nguyên nào được truyền vào qua
tham số. Giải pháp này làm code rõ ràng hơn và cho phép ta diễn đạt khái niệm
tìm số lớn nhất trong một danh sách một cách trừu tượng.

Trong Listing 10-3, ta tách phần code tìm số lớn nhất ra thành một hàm tên là
`largest`. Sau đó, ta gọi hàm này để tìm số lớn nhất trong hai danh sách từ
Listing 10-2. Ta cũng có thể dùng hàm này cho bất kỳ danh sách giá trị `i32` nào
khác trong tương lai.

<Listing number="10-3" file-name="src/main.rs" caption="Code được trừu tượng hoá để tìm số lớn nhất trong hai danh sách">

```rust
{{#rustdoc_include ../listings/ch10-generic-types-traits-and-lifetimes/listing-10-03/src/main.rs:here}}
```

</Listing>

Hàm `largest` có một tham số tên là `list`, đại diện cho bất kỳ slice giá trị
`i32` cụ thể nào mà ta truyền vào hàm. Nhờ vậy, khi ta gọi hàm, đoạn code sẽ
chạy trên chính những giá trị cụ thể đã truyền vào.

Tóm lại, đây là các bước chúng ta đã thực hiện để chuyển code từ Listing 10-2
sang Listing 10-3:

1. Xác định đoạn code bị trùng lặp.
1. Tách đoạn code trùng lặp vào phần thân hàm, rồi chỉ định các đầu vào và giá
   trị trả về của đoạn code đó trong chữ ký (*signature*) của hàm.
1. Cập nhật cả hai chỗ có code trùng lặp để chuyển sang gọi hàm.

Tiếp theo, chúng ta sẽ áp dụng chính các bước này cùng với generic để giảm trùng
lặp code. Giống như cách thân hàm có thể thao tác trên một tham số `list` trừu
tượng thay vì các giá trị cụ thể, generic cho phép code thao tác trên các kiểu
trừu tượng.

Ví dụ, giả sử chúng ta có hai hàm: một hàm tìm phần tử lớn nhất trong một slice
các giá trị `i32` và một hàm tìm phần tử lớn nhất trong một slice các giá trị
`char`. Chúng ta sẽ loại bỏ sự trùng lặp đó như thế nào? Hãy cùng tìm hiểu!
