<a id="unrecoverable-errors-with-panic"></a>

## Lỗi không thể phục hồi với `panic!`

Đôi khi có những sự cố xảy ra trong mã nguồn mà bạn không thể làm gì để xử lý tiếp. Trong những trường hợp đó, Rust cung cấp macro `panic!`. Trên thực tế, có hai cách để gây ra panic: thực hiện một thao tác khiến mã nguồn bị panic (chẳng hạn như truy cập vượt quá cuối array) hoặc gọi tường minh macro `panic!`. Trong cả hai trường hợp, chương trình của chúng ta đều sẽ rơi vào trạng thái panic. Mặc định, các panic này sẽ in ra một thông báo lỗi, unwind và dọn dẹp stack, rồi thoát chương trình. Thông qua một biến môi trường, bạn cũng có thể yêu cầu Rust hiển thị call stack khi panic xảy ra để việc truy tìm nguồn gốc của panic trở nên dễ dàng hơn.

<a id="unwinding-the-stack-or-aborting-in-response-to-a-panic"></a>

> ### Unwind stack hay abort khi xảy ra panic
>
> Mặc định, khi panic xảy ra, chương trình bắt đầu quá trình _unwinding_ (thu dọn ngược), nghĩa là Rust lần ngược lên trên stack và dọn dẹp dữ liệu của từng hàm mà nó đi qua. Tuy nhiên, việc lần ngược và dọn dẹp này tốn khá nhiều công sức. Do đó, Rust cho phép bạn chọn phương án thay thế là _aborting_ (dừng ngay lập tức), tức kết thúc chương trình mà không thực hiện dọn dẹp.
>
> Khi đó, phần bộ nhớ mà chương trình đang sử dụng sẽ cần được hệ điều hành thu hồi lại. Nếu trong dự án của bạn, bạn cần thu nhỏ kích thước file binary đầu ra hết mức có thể, bạn có thể chuyển từ unwinding sang aborting khi panic bằng cách thêm `panic = 'abort'` vào các mục `[profile]` phù hợp trong file _Cargo.toml_. Ví dụ, nếu bạn muốn abort khi panic ở chế độ release, hãy thêm đoạn sau:
>
> ```toml
> [profile.release]
> panic = 'abort'
> ```

Hãy thử gọi `panic!` trong một chương trình đơn giản:

<Listing file-name="src/main.rs">

```rust,should_panic,panics
{{#rustdoc_include ../listings/ch09-error-handling/no-listing-01-panic/src/main.rs}}
```

</Listing>

Khi chạy chương trình này, bạn sẽ thấy kết quả tương tự như sau:

```console
{{#include ../listings/ch09-error-handling/no-listing-01-panic/output.txt}}
```

Lời gọi `panic!` tạo ra thông báo lỗi nằm ở hai dòng cuối cùng. Dòng đầu tiên hiển thị thông báo panic của chúng ta cùng vị trí trong mã nguồn nơi panic xảy ra: _src/main.rs:2:5_ cho biết đó là dòng thứ hai, ký tự thứ năm trong file _src/main.rs_.

Trong trường hợp này, dòng được chỉ ra thuộc về mã nguồn của chúng ta, và nếu tìm đến dòng đó, ta sẽ thấy lời gọi macro `panic!`. Trong những trường hợp khác, lời gọi `panic!` có thể nằm trong đoạn mã mà mã nguồn của chúng ta gọi tới, khi đó tên file và số dòng mà thông báo lỗi báo cáo sẽ là mã nguồn của người khác nơi macro `panic!` được gọi, chứ không phải dòng mã của chúng ta vốn gián tiếp dẫn đến lời gọi `panic!`.

<!-- Old headings. Do not remove or links may break. -->

<a id="using-a-panic-backtrace"></a>

Chúng ta có thể dùng backtrace của các hàm dẫn đến lời gọi `panic!` để tìm ra phần mã nguồn đang gây lỗi. Để hiểu cách sử dụng backtrace của `panic!`, hãy xem một ví dụ khác để thấy điều gì xảy ra khi lời gọi `panic!` xuất phát từ một thư viện do bug trong mã nguồn của ta, thay vì từ việc mã nguồn gọi trực tiếp macro này. Listing 9-1 có đoạn mã cố truy cập một chỉ số trong vector nằm ngoài phạm vi chỉ số hợp lệ.

<Listing number="9-1" file-name="src/main.rs" caption="Cố truy cập một phần tử vượt quá cuối của vector, dẫn đến lời gọi `panic!`">

```rust,should_panic,panics
{{#rustdoc_include ../listings/ch09-error-handling/listing-09-01/src/main.rs}}
```

</Listing>

Ở đây, chúng ta đang cố truy cập phần tử thứ 100 của vector (ở chỉ số 99 vì việc đánh chỉ số bắt đầu từ 0), nhưng vector chỉ có ba phần tử. Trong tình huống này, Rust sẽ panic. Phép toán `[]` được thiết kế để trả về một phần tử, nhưng nếu bạn truyền vào một chỉ số không hợp lệ, chẳng có phần tử nào mà Rust có thể trả về một cách đúng đắn cả.

Trong ngôn ngữ C, việc cố đọc vượt quá cuối một cấu trúc dữ liệu là hành vi không xác định (*undefined behavior*). Bạn có thể nhận được bất cứ dữ liệu nào nằm tại vị trí bộ nhớ tương ứng với phần tử đó, ngay cả khi vùng nhớ ấy không thuộc về cấu trúc dữ liệu đó. Hiện tượng này gọi là _buffer overread_ (đọc tràn bộ đệm) và có thể dẫn đến các lỗ hổng bảo mật nếu kẻ tấn công có thể thao túng chỉ số để đọc những dữ liệu mà họ không được phép truy cập nằm ngay phía sau cấu trúc dữ liệu.

Để bảo vệ chương trình của bạn khỏi loại lỗ hổng này, nếu bạn cố đọc một phần tử ở chỉ số không tồn tại, Rust sẽ dừng thực thi và từ chối chạy tiếp. Hãy chạy thử và xem kết quả:

```console
{{#include ../listings/ch09-error-handling/listing-09-01/output.txt}}
```

Thông báo lỗi này trỏ đến dòng 4 trong file _main.rs_, nơi chúng ta cố truy cập chỉ số 99 của vector trong `v`.

Dòng `note:` cho chúng ta biết có thể thiết lập biến môi trường `RUST_BACKTRACE` để nhận được backtrace ghi lại chính xác những gì đã diễn ra dẫn tới lỗi này. _Backtrace_ là danh sách toàn bộ các hàm đã được gọi để đi đến điểm hiện tại. Backtrace trong Rust hoạt động tương tự như ở các ngôn ngữ khác: bí quyết để đọc backtrace là bắt đầu từ trên xuống dưới và đọc cho đến khi bạn thấy những file do chính mình viết. Đó chính là nơi vấn đề bắt nguồn. Các dòng phía trên điểm đó là mã nguồn mà mã của bạn đã gọi; các dòng phía dưới là mã nguồn đã gọi tới mã của bạn. Những dòng trước và sau đó có thể bao gồm mã lõi của Rust, mã thư viện chuẩn, hoặc các crate mà bạn đang sử dụng. Hãy thử lấy backtrace bằng cách đặt biến môi trường `RUST_BACKTRACE` thành bất kỳ giá trị nào khác `0`. Listing 9-2 minh hoạ kết quả tương tự như những gì bạn sẽ thấy.

<!-- manual-regeneration
cd listings/ch09-error-handling/listing-09-01
RUST_BACKTRACE=1 cargo run
copy the backtrace output below
check the backtrace number mentioned in the text below the listing
-->

<Listing number="9-2" caption="Backtrace được sinh ra bởi lời gọi `panic!` và hiển thị khi biến môi trường `RUST_BACKTRACE` được thiết lập">

```console
$ RUST_BACKTRACE=1 cargo run
thread 'main' panicked at src/main.rs:4:6:
index out of bounds: the len is 3 but the index is 99
stack backtrace:
   0: rust_begin_unwind
             at /rustc/4d91de4e48198da2e33413efdcd9cd2cc0c46688/library/std/src/panicking.rs:692:5
   1: core::panicking::panic_fmt
             at /rustc/4d91de4e48198da2e33413efdcd9cd2cc0c46688/library/core/src/panicking.rs:75:14
   2: core::panicking::panic_bounds_check
             at /rustc/4d91de4e48198da2e33413efdcd9cd2cc0c46688/library/core/src/panicking.rs:273:5
   3: <usize as core::slice::index::SliceIndex<[T]>>::index
             at file:///home/.rustup/toolchains/1.85/lib/rustlib/src/rust/library/core/src/slice/index.rs:274:10
   4: core::slice::index::<impl core::ops::index::Index<I> for [T]>::index
             at file:///home/.rustup/toolchains/1.85/lib/rustlib/src/rust/library/core/src/slice/index.rs:16:9
   5: <alloc::vec::Vec<T,A> as core::ops::index::Index<I>>::index
             at file:///home/.rustup/toolchains/1.85/lib/rustlib/src/rust/library/alloc/src/vec/mod.rs:3361:9
   6: panic::main
             at ./src/main.rs:4:6
   7: core::ops::function::FnOnce::call_once
             at file:///home/.rustup/toolchains/1.85/lib/rustlib/src/rust/library/core/src/ops/function.rs:250:5
note: Some details are omitted, run with `RUST_BACKTRACE=full` for a verbose backtrace.
```

</Listing>

Thật nhiều thông tin! Kết quả chính xác mà bạn nhìn thấy có thể khác đôi chút tuỳ thuộc vào hệ điều hành và phiên bản Rust của bạn. Để có được backtrace chứa đầy đủ thông tin như thế này, các debug symbol phải được bật. Debug symbol được bật mặc định khi sử dụng `cargo build` hoặc `cargo run` mà không kèm cờ `--release`, như trường hợp chúng ta vừa chạy ở đây.

Trong kết quả ở Listing 9-2, dòng số 6 của backtrace trỏ đến dòng mã trong dự án của chúng ta đang gây ra sự cố: dòng 4 của file _src/main.rs_. Nếu không muốn chương trình bị panic, chúng ta nên bắt đầu điều tra từ vị trí được chỉ ra ở dòng đầu tiên nhắc tới một file do chính ta viết. Trong Listing 9-1, nơi chúng ta cố tình viết đoạn mã gây panic, cách sửa panic là không yêu cầu truy cập một phần tử vượt quá phạm vi chỉ số của vector. Sau này khi mã của bạn bị panic, bạn sẽ cần tìm hiểu xem đoạn mã đang thực hiện thao tác gì với những giá trị nào để gây ra panic, và đáng lẽ nó nên làm gì thay vào đó.

Chúng ta sẽ quay lại với `panic!` và thời điểm nên hay không nên dùng `panic!` để xử lý các tình huống lỗi trong mục [“Nên `panic!` hay không nên `panic!`”][to-panic-or-not-to-panic]<!-- ignore --> ở phần sau của chương này. Tiếp theo, hãy tìm hiểu cách phục hồi từ lỗi bằng `Result`.

[to-panic-or-not-to-panic]: ch09-03-to-panic-or-not-to-panic.html#to-panic-or-not-to-panic
