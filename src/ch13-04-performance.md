<!-- Old headings. Do not remove or links may break. -->

<a id="comparing-performance-loops-vs-iterators"></a>
<a id="performance-in-loops-vs-iterators"></a>

## Hiệu năng giữa vòng lặp và Iterator

Để xác định nên dùng vòng lặp hay iterator, bạn cần biết phần triển khai nào
chạy nhanh hơn: phiên bản hàm `search` với vòng lặp `for` tường minh hay phiên
bản dùng iterator.

Chúng tôi đã chạy một bài đo hiệu năng (*benchmark*) bằng cách nạp toàn bộ nội
dung tác phẩm _The Adventures of Sherlock Holmes_ của Sir Arthur Conan Doyle
vào một `String` và tìm từ _the_ trong nội dung đó. Dưới đây là kết quả đo
hiệu năng trên phiên bản `search` dùng vòng lặp `for` và phiên bản dùng
iterator:

```text
test bench_search_for  ... bench:  19,620,300 ns/iter (+/- 915,700)
test bench_search_iter ... bench:  19,234,900 ns/iter (+/- 657,200)
```

Hai phần triển khai có hiệu năng tương đương nhau! Chúng ta sẽ không giải thích
code benchmark ở đây vì mục tiêu không phải là chứng minh hai phiên bản hoàn
toàn tương đương nhau mà là để có cái nhìn tổng quan về cách hai phần triển
khai này so sánh với nhau về mặt hiệu năng.

Để có bài đo hiệu năng toàn diện hơn, bạn nên kiểm tra với nhiều văn bản có
kích thước khác nhau làm `contents`, các từ khác nhau và độ dài từ khác nhau
làm `query`, cùng đủ loại biến thể khác. Điểm cốt lõi là: dù là một lớp trừu
tượng bậc cao, iterator khi biên dịch lại cho ra mã máy gần như giống hệt với
khi bạn tự viết code bậc thấp. Iterator là một trong những _zero-cost
abstraction_ (*trừu tượng hoá không chi phí phụ trội*) của Rust, tức là việc
sử dụng lớp trừu tượng đó không gây ra thêm bất kỳ chi phí phụ trội nào tại
runtime. Điều này tương đồng với cách Bjarne Stroustrup, tác giả thiết kế và
triển khai ban đầu của C++, định nghĩa khái niệm zero-overhead trong bài thuyết
trình chính tại ETAPS năm 2012 có tựa đề “Foundations of C++”:

> Nhìn chung, các bản triển khai C++ tuân theo nguyên lý zero-overhead: Cái gì
> bạn không dùng, bạn không phải trả giá cho nó. Và xa hơn nữa: Cái gì bạn có
> dùng, bạn cũng không thể tự viết tay tốt hơn được nữa.

Trong nhiều trường hợp, code Rust sử dụng iterator biên dịch ra đúng phần mã
assembly mà bạn sẽ tự viết bằng tay. Các bước tối ưu như trải vòng lặp (*loop
unrolling*) và loại bỏ kiểm tra biên (*bounds checking*) khi truy cập mảng đều
được áp dụng, giúp mã sinh ra cực kỳ hiệu quả. Giờ bạn đã biết điều này, bạn
có thể yên tâm sử dụng iterator và closure mà không phải e ngại! Chúng giúp
code trông như ở mức trừu tượng cao hơn nhưng lại không hề chịu thiệt hại nào
về hiệu năng tại runtime.

<a id="summary"></a>

## Tổng kết

Closure và iterator là những tính năng của Rust lấy cảm hứng từ các ý tưởng của
ngôn ngữ lập trình hàm. Chúng góp phần tạo nên khả năng diễn đạt rõ ràng những
ý tưởng ở mức cao của Rust với hiệu năng ở mức thấp. Cách triển khai của
closure và iterator đảm bảo hiệu năng tại runtime không bị ảnh hưởng. Đây là
một phần trong mục tiêu của Rust nhằm hướng tới việc cung cấp các zero-cost
abstraction.

Giờ chúng ta đã cải thiện tính biểu cảm cho dự án I/O của mình, hãy cùng tìm
hiểu thêm một số tính năng của `cargo` sẽ giúp chúng ta chia sẻ dự án này với
mọi người.
