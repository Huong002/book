<a id="reading-a-file"></a>

## Đọc một file

Giờ chúng ta sẽ thêm chức năng đọc file được chỉ định trong đối số `file_path`.
Trước hết, chúng ta cần một file mẫu để thử nghiệm: hãy dùng một file có lượng
văn bản nhỏ trải qua nhiều dòng với một số từ lặp lại. Listing 12-3 có một bài
thơ của Emily Dickinson rất phù hợp! Hãy tạo một file tên là _poem.txt_ ở thư
mục gốc của dự án và nhập bài thơ “I’m Nobody! Who are you?” vào đó.

<Listing number="12-3" file-name="poem.txt" caption="Một bài thơ của Emily Dickinson là dữ liệu kiểm thử rất phù hợp.">

```text
{{#include ../listings/ch12-an-io-project/listing-12-03/poem.txt}}
```

</Listing>

Khi đã có sẵn văn bản mẫu, hãy chỉnh sửa _src/main.rs_ và thêm đoạn code đọc
file như trong Listing 12-4.

<Listing number="12-4" file-name="src/main.rs" caption="Đọc nội dung của file được chỉ định bởi đối số thứ hai">

```rust,should_panic,noplayground
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-04/src/main.rs:here}}
```

</Listing>

Đầu tiên, chúng ta đưa phần liên quan của thư viện chuẩn vào scope bằng câu
lệnh `use`: ta cần `std::fs` để làm việc với file.

Trong `main`, câu lệnh mới `fs::read_to_string` nhận `file_path`, mở file đó và
trả về một giá trị kiểu `std::io::Result<String>` chứa nội dung của file.

Sau đó, chúng ta lại thêm một câu lệnh `println!` tạm thời để in giá trị của
`contents` sau khi đọc file nhằm kiểm tra xem chương trình đến bước này đã hoạt
động chưa.

Hãy chạy đoạn code này với một chuỗi bất kỳ làm đối số dòng lệnh đầu tiên (vì
chúng ta chưa cài đặt phần tìm kiếm) và file _poem.txt_ làm đối số thứ hai:

```console
{{#rustdoc_include ../listings/ch12-an-io-project/listing-12-04/output.txt}}
```

Tuyệt! Code đã đọc rồi in ra nội dung của file. Tuy nhiên, đoạn code này vẫn
còn vài hạn chế. Hiện tại, hàm `main` đang đảm nhiệm nhiều trách nhiệm: nhìn
chung, các hàm sẽ rõ ràng và dễ bảo trì hơn nếu mỗi hàm chỉ chịu trách nhiệm cho
một ý tưởng duy nhất. Vấn đề khác là chúng ta chưa xử lý lỗi tốt như mong muốn.
Chương trình vẫn còn nhỏ nên những thiếu sót này chưa phải vấn đề lớn, nhưng khi
chương trình phình to ra, việc sửa chúng một cách gọn gàng sẽ khó khăn hơn nhiều.
Một thói quen tốt là bắt đầu tái cấu trúc sớm khi phát triển chương trình, vì
tái cấu trúc trên lượng code nhỏ dễ hơn rất nhiều. Chúng ta sẽ làm điều đó ngay
tiếp theo.
