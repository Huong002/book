<a id="fearless-concurrency"></a>

# Lập trình đồng thời không nỗi sợ

Xử lý lập trình đồng thời một cách an toàn và hiệu quả là một mục tiêu lớn khác
của Rust. _Lập trình đồng thời_ (_concurrent programming_), nơi các phần khác
nhau của chương trình thực thi độc lập, và _lập trình song song_ (_parallel
programming_), nơi các phần khác nhau của chương trình thực thi cùng một lúc,
đang ngày càng trở nên quan trọng khi ngày càng nhiều máy tính tận dụng đa bộ
xử lý. Trước đây, việc lập trình trong những bối cảnh này vốn rất khó khăn và
dễ phát sinh lỗi. Rust kỳ vọng sẽ thay đổi điều đó.

Ban đầu, đội ngũ phát triển Rust từng nghĩ rằng việc đảm bảo an toàn bộ nhớ và
ngăn ngừa các vấn đề về *tính đồng thời* (*concurrency*) là hai thách thức tách
biệt cần giải quyết bằng những phương pháp khác nhau. Theo thời gian, nhóm nhận
ra rằng hệ thống ownership và hệ thống kiểu dữ liệu chính là một bộ công cụ mạnh
mẽ giúp kiểm soát cả an toàn bộ nhớ _lẫn_ các bài toán về concurrency! Nhờ tận
dụng ownership và kiểm tra kiểu, nhiều lỗi concurrency trong Rust trở thành lỗi
ở thời điểm biên dịch thay vì lỗi tại runtime. Vì vậy, thay vì phải tốn nhiều
thời gian cố tái hiện đúng hoàn cảnh phát sinh một bug concurrency lúc chạy,
đoạn code sai sẽ bị từ chối biên dịch ngay và kèm theo thông báo lỗi giải
thích nguyên nhân. Nhờ đó, bạn có thể sửa code ngay trong lúc đang phát triển
thay vì để lọt lỗi sau khi đã đưa lên production. Chúng tôi gọi vui khía cạnh
này của Rust là _fearless concurrency_ (*lập trình đồng thời không nỗi sợ*).
Fearless concurrency cho phép bạn viết ra những đoạn code không vướng các bug
tinh vi và dễ dàng refactor mà không làm phát sinh bug mới.

> Note: Để đơn giản, chúng ta sẽ gọi chung nhiều bài toán là _đồng thời_
> (_concurrent_) thay vì phải nói chính xác hơn là _đồng thời và/hoặc song
> song_ (_concurrent and/or parallel_). Trong suốt chương này, bạn hãy ngầm hiểu
> _đồng thời_ là _đồng thời và/hoặc song song_ bất cứ khi nào chúng ta dùng
> thuật ngữ đó. Ở chương tiếp theo, khi sự phân biệt giữa *tính đồng thời*
> (*concurrency*) và *tính song song* (*parallelism*) trở nên quan trọng hơn,
> chúng ta sẽ nói cụ thể hơn.

Nhiều ngôn ngữ khá cứng nhắc về giải pháp mà chúng cung cấp để xử lý các bài
toán đồng thời. Chẳng hạn, Erlang có cơ chế rất tao nhã cho concurrency dựa trên
truyền thông điệp (*message-passing*), nhưng lại chỉ có những cách khá rắc rối
để chia sẻ trạng thái giữa các thread (*luồng*). Việc chỉ hỗ trợ một tập con các
giải pháp khả dĩ là chiến lược hợp lý đối với các ngôn ngữ bậc cao, bởi ngôn
ngữ bậc cao hứa hẹn mang lại lợi ích khi đánh đổi bớt quyền kiểm soát để lấy
các lớp trừu tượng. Tuy nhiên, các ngôn ngữ bậc thấp được kỳ vọng phải cung cấp
giải pháp đạt hiệu năng tốt nhất trong từng tình huống cụ thể và có ít lớp trừu
tượng che phủ phần cứng hơn. Do đó, Rust cung cấp đa dạng công cụ để bạn mô hình
hoá bài toán theo đúng cách phù hợp với hoàn cảnh và yêu cầu của mình.

Dưới đây là các chủ đề chúng ta sẽ tìm hiểu trong chương này:

- Cách tạo các thread để chạy đồng thời nhiều đoạn code cùng lúc
- Concurrency theo kiểu _truyền thông điệp_ (_message-passing_), trong đó các
  channel (*kênh truyền thông điệp*) gửi các thông điệp giữa những thread
- Concurrency theo kiểu _chia sẻ trạng thái_ (_shared-state_), trong đó nhiều
  thread cùng có quyền truy cập vào một phần dữ liệu
- Hai trait `Sync` và `Send`, giúp mở rộng các đảm bảo về concurrency của Rust
  sang các kiểu dữ liệu do người dùng tự định nghĩa cũng như các kiểu do thư
  viện chuẩn cung cấp
