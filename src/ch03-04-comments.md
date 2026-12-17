<a id="comments"></a>

## Chú thích

Mọi lập trình viên đều cố gắng viết mã nguồn sao cho dễ hiểu, nhưng đôi khi vẫn cần thêm lời giải thích bổ sung. Trong những trường hợp như vậy, lập trình viên sẽ để lại các _chú thích_ (_comment_) trong mã nguồn; compiler sẽ bỏ qua chúng nhưng những người đọc mã nguồn lại thấy chúng rất hữu ích.

Đây là một chú thích đơn giản:

```rust
// hello, world
```

Trong Rust, phong cách viết chú thích theo quy ước là bắt đầu một chú thích bằng hai dấu gạch chéo (`//`), và phần chú thích kéo dài cho đến hết dòng. Với những chú thích dài hơn một dòng, bạn sẽ cần thêm `//` vào đầu mỗi dòng, như sau:

```rust
// So we're doing something complicated here, long enough that we need
// multiple lines of comments to do it! Whew! Hopefully, this comment will
// explain what's going on.
```

Chú thích cũng có thể được đặt ở cuối những dòng có chứa mã lệnh:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-24-comments-end-of-line/src/main.rs}}
```

Tuy nhiên, bạn sẽ thường thấy chúng được dùng theo định dạng dưới đây hơn, với chú thích nằm trên một dòng riêng ngay phía trên đoạn mã mà nó giải thích:

<span class="filename">Filename: src/main.rs</span>

```rust
{{#rustdoc_include ../listings/ch03-common-programming-concepts/no-listing-25-comments-above-line/src/main.rs}}
```

Rust còn có một loại chú thích khác nữa là chú thích tài liệu (*documentation comment*), mà chúng ta sẽ thảo luận trong mục [“Xuất bản một crate lên Crates.io”][publishing]<!-- ignore --> của Chương 14.

[publishing]: ch14-02-publishing-to-crates-io.html
