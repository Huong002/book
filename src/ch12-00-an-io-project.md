<a id="an-io-project-building-a-command-line-program"></a>

# Dự án I/O: Xây dựng chương trình dòng lệnh

Chương này sẽ ôn lại nhiều kỹ năng bạn đã học từ đầu sách đến giờ, đồng thời
khám phá thêm một vài tính năng của thư viện chuẩn. Chúng ta sẽ xây dựng một
công cụ dòng lệnh tương tác với dữ liệu vào/ra trên file và dòng lệnh để thực
hành một số khái niệm Rust mà bạn đã nắm được.

Tốc độ, tính an toàn, đầu ra là một binary duy nhất và khả năng hỗ trợ đa nền
tảng khiến Rust trở thành ngôn ngữ lý tưởng để tạo các công cụ dòng lệnh. Vì
vậy, trong dự án này, chúng ta sẽ tự viết phiên bản riêng cho công cụ tìm kiếm
dòng lệnh kinh điển `grep` (**g**lobally search a **r**egular **e**xpression
and **p**rint). Ở trường hợp sử dụng đơn giản nhất, `grep` tìm kiếm một chuỗi
được chỉ định trong một file cụ thể. Để làm được điều đó, `grep` nhận hai đối số
là đường dẫn file và chuỗi cần tìm. Sau đó, nó đọc file, tìm các dòng trong
file có chứa chuỗi đối số đó rồi in chúng ra.

Trong quá trình đó, chúng ta sẽ minh hoạ cách giúp công cụ dòng lệnh tận dụng
các tính năng terminal quen thuộc như nhiều công cụ dòng lệnh khác. Chúng ta sẽ
đọc giá trị của một biến môi trường để người dùng tuỳ chỉnh hành vi của công
cụ. Chúng ta cũng sẽ in thông báo lỗi ra standard error (`stderr`) trên console
thay vì standard output (`stdout`), nhờ vậy người dùng có thể chuyển hướng kết
quả thành công vào một file mà vẫn thấy thông báo lỗi hiển thị trên màn hình.

Một thành viên trong cộng đồng Rust là Andrew Gallant đã tạo ra một phiên bản
`grep` đầy đủ tính năng và cực kỳ nhanh có tên `ripgrep`. So với nó, phiên bản
của chúng ta sẽ khá đơn giản, nhưng chương này sẽ cung cấp cho bạn những kiến
thức nền tảng cần thiết để hiểu một dự án thực tế như `ripgrep`.

Dự án `grep` của chúng ta sẽ kết hợp nhiều khái niệm bạn đã học đến lúc này:

- Tổ chức code ([Chương 7][ch7]<!-- ignore -->)
- Sử dụng vector và chuỗi ([Chương 8][ch8]<!-- ignore -->)
- Xử lý lỗi ([Chương 9][ch9]<!-- ignore -->)
- Sử dụng trait và lifetime khi phù hợp ([Chương 10][ch10]<!-- ignore -->)
- Viết test ([Chương 11][ch11]<!-- ignore -->)

Chúng ta cũng sẽ giới thiệu ngắn gọn về closure, iterator và trait object —
những chủ đề sẽ được trình bày chi tiết trong [Chương 13][ch13]<!-- ignore --> và
[Chương 18][ch18]<!-- ignore -->.

[ch7]: ch07-00-managing-growing-projects-with-packages-crates-and-modules.html
[ch8]: ch08-00-common-collections.html
[ch9]: ch09-00-error-handling.html
[ch10]: ch10-00-generics.html
[ch11]: ch11-00-testing.html
[ch13]: ch13-00-functional-features.html
[ch18]: ch18-00-oop.html
