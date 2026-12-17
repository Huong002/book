<a id="common-programming-concepts"></a>

# Các khái niệm lập trình phổ biến

Chương này đề cập đến những khái niệm xuất hiện trong hầu hết mọi ngôn ngữ lập trình và cách chúng hoạt động trong Rust. Nhiều ngôn ngữ lập trình có rất nhiều điểm tương đồng ở phần cốt lõi. Không có khái niệm nào được trình bày trong chương này là độc nhất của riêng Rust, nhưng chúng ta sẽ thảo luận chúng trong ngữ cảnh của Rust và giải thích các quy ước khi sử dụng chúng.

Cụ thể, bạn sẽ tìm hiểu về biến, các kiểu dữ liệu cơ bản, hàm, chú thích (*comment*) và luồng điều khiển (*control flow*). Những nền tảng này xuất hiện trong mọi chương trình Rust, và việc nắm vững chúng từ sớm sẽ mang lại cho bạn một nền tảng vững chắc để bắt đầu.

<a id="keywords"></a>

> #### Từ khoá
>
> Tương tự nhiều ngôn ngữ khác, ngôn ngữ Rust có một tập hợp các _từ khoá_ (_keyword_) được dành riêng cho ngôn ngữ sử dụng. Hãy lưu ý rằng bạn không thể dùng các từ này làm tên biến hoặc tên hàm. Phần lớn các từ khoá đều mang ý nghĩa đặc biệt và bạn sẽ dùng chúng để thực hiện nhiều tác vụ khác nhau trong chương trình Rust của mình; một vài từ khoá hiện chưa gắn với chức năng nào nhưng đã được giữ chỗ cho các tính năng có thể được bổ sung vào Rust trong tương lai. Bạn có thể xem danh sách các từ khoá tại [Phụ lục A][appendix_a]<!-- ignore -->.

[appendix_a]: appendix-01-keywords.md
