<a id="fundamentals-of-asynchronous-programming-async-await-futures-and-streams"></a>

# Nền tảng Lập trình Bất đồng bộ: Async, Await, Futures và Streams

Nhiều tác vụ mà chúng ta yêu cầu máy tính thực hiện có thể mất một khoảng thời
gian mới hoàn thành. Sẽ thật tuyệt nếu chúng ta có thể làm việc khác trong lúc
chờ những tiến trình chạy lâu đó kết thúc. Máy tính hiện đại cung cấp hai kỹ
thuật để xử lý nhiều hơn một tác vụ tại cùng một thời điểm: *tính song song*
(*parallelism*) và *tính đồng thời* (*concurrency*). Tuy nhiên, logic chương
trình của chúng ta phần lớn được viết theo cách tuyến tính. Chúng ta muốn có
thể chỉ rõ những thao tác mà chương trình cần thực hiện và những điểm mà tại đó
một hàm có thể tạm dừng để một phần khác của chương trình chạy thay thế, mà
không cần phải quy định trước chính xác thứ tự và cách thức từng đoạn code phải
chạy. _Lập trình bất đồng bộ_ (_asynchronous programming_) là một lớp trừu tượng
cho phép chúng ta diễn đạt code dưới dạng các điểm có thể tạm dừng và các kết quả
sẽ có về sau, đồng thời tự động lo liệu các chi tiết điều phối giúp chúng ta.

Chương này tiếp nối chủ đề dùng thread cho parallelism và concurrency ở Chương
16 bằng cách giới thiệu một hướng tiếp cận khác để viết code: `future`, `stream`,
cùng cú pháp `async` và `await` của Rust giúp chúng ta diễn đạt cách các tác vụ
có thể chạy bất đồng bộ, và các crate bên thứ ba triển khai async runtime — tức
phần code quản lý và điều phối việc thực thi các tác vụ bất đồng bộ.

Hãy xét một ví dụ. Giả sử bạn đang xuất một video mà bạn đã dựng cho buổi tiệc
gia đình, một tác vụ có thể mất từ vài phút đến hàng giờ. Quá trình xuất video
sẽ tận dụng tối đa sức mạnh của CPU và GPU. Nếu máy tính chỉ có một nhân CPU và
hệ điều hành không tạm dừng quá trình xuất video đó cho tới khi nó hoàn tất — tức
là thực thi quá trình xuất video một cách _đồng bộ_ (_synchronously_) — bạn sẽ
không thể làm bất kỳ việc gì khác trên máy tính trong khi tác vụ đó đang chạy.
Đó hẳn sẽ là một trải nghiệm khá khó chịu. May mắn thay, hệ điều hành trên máy
tính của bạn có thể, và thực tế vẫn thường xuyên, âm thầm ngắt quãng quá trình
xuất video đủ nhiều để bạn làm được những việc khác cùng lúc.

Bây giờ giả sử bạn đang tải xuống một video do người khác chia sẻ, việc này
cũng có thể mất một lúc nhưng không chiếm nhiều thời gian của CPU. Trong trường
hợp này, CPU phải chờ dữ liệu gửi tới qua mạng. Dù bạn có thể bắt đầu đọc dữ
liệu ngay khi nó bắt đầu đến, nhưng có thể mất một lúc để toàn bộ dữ liệu xuất
hiện. Ngay cả khi dữ liệu đã có đủ, nếu video khá lớn, việc nạp toàn bộ dữ liệu
cũng có thể mất ít nhất một hoặc hai giây. Nghe có vẻ không lâu, nhưng đó là một
khoảng thời gian rất dài đối với bộ xử lý hiện đại vốn có thể thực hiện hàng tỷ
phép tính mỗi giây. Một lần nữa, hệ điều hành sẽ âm thầm ngắt quãng chương trình
của bạn để CPU có thể thực hiện các công việc khác trong lúc chờ lời gọi mạng
hoàn tất.

Quá trình xuất video là một ví dụ về tác vụ _CPU-bound_ (*giới hạn bởi CPU*) hay
_compute-bound_ (*giới hạn bởi tính toán*). Nó bị giới hạn bởi tốc độ xử lý dữ
liệu tiềm năng của máy tính bên trong CPU hoặc GPU, và mức tài nguyên tốc độ mà
máy có thể dành cho tác vụ đó. Việc tải video là một ví dụ về tác vụ _I/O-bound_
(*giới hạn bởi nhập/xuất*), vì nó bị giới hạn bởi tốc độ _nhập và xuất_ (_input
and output_) của máy tính; nó chỉ có thể chạy nhanh tối đa bằng tốc độ dữ liệu
được gửi qua mạng.

Trong cả hai ví dụ này, các lần ngắt âm thầm của hệ điều hành mang lại một dạng
concurrency. Tuy nhiên, concurrency đó chỉ diễn ra ở cấp độ toàn bộ chương
trình: hệ điều hành ngắt một chương trình để nhường cho các chương trình khác
hoàn thành công việc. Trong nhiều trường hợp, vì chúng ta hiểu chương trình của
mình ở mức độ chi tiết hơn nhiều so với hệ điều hành, nên ta có thể nhận ra
những cơ hội cho concurrency mà hệ điều hành không thể thấy.

Ví dụ, nếu đang xây dựng một công cụ quản lý tải file, chúng ta nên viết chương
trình sao cho việc bắt đầu tải một file không làm treo giao diện người dùng (UI),
và người dùng có thể bắt đầu nhiều lượt tải cùng một lúc. Tuy nhiên, nhiều API
của hệ điều hành dùng để tương tác với mạng lại có tính _blocking_ (*chặn luồng*);
nghĩa là chúng chặn tiến trình của chương trình cho đến khi dữ liệu mà chúng
đang xử lý sẵn sàng hoàn toàn.

> Note: Nếu nghĩ kỹ thì _hầu hết_ các lời gọi hàm đều hoạt động theo cách này.
> Tuy nhiên, thuật ngữ _blocking_ thường được dùng riêng cho các lời gọi hàm
> tương tác với file, mạng, hoặc các tài nguyên khác trên máy tính, bởi đó là
> những trường hợp mà một chương trình riêng lẻ sẽ hưởng lợi nếu thao tác đó là
> _non_-blocking (*không chặn*).

Chúng ta có thể tránh làm chặn main thread (*thread chính*) bằng cách tạo riêng
một thread cho mỗi file cần tải xuống. Tuy nhiên, chi phí tài nguyên hệ thống mà
những thread đó sử dụng rốt cuộc sẽ trở thành vấn đề. Sẽ tốt hơn nhiều nếu lời
gọi đó không bị chặn ngay từ đầu, và thay vào đó ta có thể định nghĩa một tập
các tác vụ mà chương trình cần hoàn thành rồi để runtime chọn thứ tự và cách thức
tối ưu nhất để chạy chúng.

Đó chính xác là những gì lớp trừu tượng _async_ (viết tắt của _asynchronous_ —
*bất đồng bộ*) của Rust mang lại cho chúng ta. Trong chương này, bạn sẽ tìm
hiểu toàn diện về async qua các chủ đề sau:

- Cách sử dụng cú pháp `async` và `await` của Rust và thực thi các hàm bất đồng
  bộ với một runtime
- Cách dùng mô hình async để giải quyết một số bài toán tương tự như những gì
  chúng ta đã xem ở Chương 16
- Cách lập trình đa luồng (*multithreading*) và async bổ trợ cho nhau để bạn có
  thể kết hợp trong nhiều tình huống

Tuy nhiên, trước khi xem async hoạt động trong thực tế như thế nào, chúng ta cần
rẽ ngang một chút để bàn về sự khác biệt giữa parallelism và concurrency.

<a id="parallelism-and-concurrency"></a>

## Parallelism và Concurrency

Cho đến giờ, chúng ta vẫn coi parallelism và concurrency gần như có thể thay
thế cho nhau. Bây giờ ta cần phân biệt chúng chính xác hơn, vì sự khác biệt này
sẽ bộc lộ rõ khi chúng ta bắt đầu thực hành.

Hãy xem xét những cách khác nhau mà một nhóm có thể phân chia công việc trong
một dự án phần mềm. Bạn có thể giao cho một thành viên nhiều tác vụ, giao cho
mỗi thành viên một tác vụ, hoặc kết hợp cả hai cách tiếp cận.

Khi một cá nhân làm việc trên nhiều tác vụ khác nhau trước khi bất kỳ tác vụ nào
trong số đó hoàn thành, đó là _concurrency_ (*tính đồng thời*). Một cách để
triển khai concurrency giống như việc bạn checkout sẵn hai dự án khác nhau trên
máy tính, và khi thấy chán hoặc bị kẹt ở dự án này thì bạn chuyển sang dự án
kia. Bạn chỉ là một người nên không thể tạo ra tiến triển trên cả hai tác vụ
tại cùng một thời điểm chính xác, nhưng bạn có thể làm đa nhiệm, thúc đẩy từng
việc một bằng cách chuyển đổi qua lại giữa chúng (xem Hình 17-1).

<figure>

<img src="img/trpl17-01.svg" class="center" alt="Sơ đồ gồm các hộp xếp chồng mang nhãn Task A và Task B, bên trong có các hình thoi đại diện cho các tác vụ con. Các mũi tên chỉ từ A1 đến B1, B1 đến A2, A2 đến B2, B2 đến A3, A3 đến A4 và A4 đến B3. Các mũi tên nối giữa các tác vụ con đi xuyên qua ranh giới giữa hộp Task A và hộp Task B." />

<figcaption>Hình 17-1: Quy trình làm việc đồng thời (concurrent), chuyển đổi qua lại giữa Task A và Task B</figcaption>

</figure>

Khi cả nhóm chia nhỏ một tập hợp tác vụ bằng cách để mỗi thành viên nhận một tác
vụ và làm độc lập, đó là _parallelism_ (*tính song song*). Mỗi người trong nhóm
có thể tạo ra tiến triển tại cùng một thời điểm chính xác (xem Hình 17-2).

<figure>

<img src="img/trpl17-02.svg" class="center" alt="Sơ đồ gồm các hộp xếp chồng mang nhãn Task A và Task B, bên trong có các hình thoi đại diện cho các tác vụ con. Các mũi tên chỉ từ A1 đến A2, A2 đến A3, A3 đến A4, B1 đến B2 và B2 đến B3. Không có mũi tên nào cắt qua giữa hai hộp Task A và Task B." />

<figcaption>Hình 17-2: Quy trình làm việc song song (parallel), nơi công việc trên Task A và Task B diễn ra độc lập</figcaption>

</figure>

Trong cả hai quy trình trên, bạn có thể phải phối hợp giữa các tác vụ khác nhau.
Có thể bạn từng nghĩ tác vụ giao cho một người hoàn toàn độc lập với công việc
của mọi người khác, nhưng thực ra nó lại đòi hỏi một người khác trong nhóm phải
hoàn thành tác vụ của họ trước. Một phần công việc có thể được thực hiện song
song, nhưng một phần khác thực chất lại mang tính _tuần tự_ (_serial_): nó chỉ
có thể diễn ra thành một chuỗi, tác vụ này nối tiếp tác vụ kia, như trong Hình
17-3.

<figure>

<img src="img/trpl17-03.svg" class="center" alt="Sơ đồ gồm các hộp xếp chồng mang nhãn Task A và Task B, bên trong có các hình thoi đại diện cho các tác vụ con. Trong Task A, các mũi tên chỉ từ A1 đến A2, từ A2 đến một cặp vạch dọc dày giống ký hiệu “tạm dừng”, và từ ký hiệu đó đến A3. Trong Task B, các mũi tên chỉ từ B1 đến B2, B2 đến B3, B3 đến A3 và B3 đến B4." />

<figcaption>Hình 17-3: Quy trình làm việc song song một phần, nơi công việc trên Task A và Task B diễn ra độc lập cho đến khi Task A3 bị chặn bởi kết quả của Task B3.</figcaption>

</figure>

Tương tự, bạn có thể nhận ra một tác vụ của chính mình phụ thuộc vào một tác vụ
khác cũng của chính bạn. Lúc đó, công việc đồng thời của bạn cũng trở thành tuần
tự.

Parallelism và concurrency cũng có thể giao thoa với nhau. Nếu bạn biết một đồng
nghiệp đang bị kẹt cho đến khi bạn làm xong một tác vụ của mình, nhiều khả năng
bạn sẽ dồn toàn lực vào tác vụ đó để “gỡ chặn” cho đồng nghiệp. Bạn và đồng
nghiệp không còn làm việc song song được nữa, và bạn cũng không còn làm việc đồng
thời trên các tác vụ của riêng mình được nữa.

Những động lực cơ bản tương tự cũng áp dụng với phần mềm và phần cứng. Trên một
máy chỉ có một nhân CPU, CPU tại một thời điểm chỉ có thể thực hiện một thao tác
duy nhất, nhưng nó vẫn có thể làm việc đồng thời. Bằng các công cụ như thread,
process và async, máy tính có thể tạm dừng một hoạt động và chuyển sang các hoạt
động khác trước khi quay vòng trở lại hoạt động đầu tiên. Trên một máy có nhiều
nhân CPU, nó còn có thể làm việc song song. Một nhân có thể đang thực hiện tác
vụ này trong khi nhân khác thực hiện một tác vụ hoàn toàn không liên quan, và
các thao tác đó thực sự diễn ra vào cùng một thời điểm.

Việc chạy code async trong Rust thường diễn ra theo kiểu đồng thời
(concurrently). Tuỳ thuộc vào phần cứng, hệ điều hành và async runtime mà chúng
ta đang dùng (sẽ nói kỹ hơn về async runtime ngay sau đây), concurrency đó cũng
có thể tận dụng parallelism bên dưới.

Bây giờ, hãy đi sâu vào cách lập trình bất đồng bộ trong Rust thực sự vận hành.
