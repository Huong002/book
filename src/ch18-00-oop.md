<a id="object-oriented-programming-features"></a>

# Các tính năng lập trình hướng đối tượng

<!-- Old headings. Do not remove or links may break. -->

<a id="object-oriented-programming-features-of-rust"></a>

Lập trình hướng đối tượng (*object-oriented programming* — OOP) là một phương
pháp mô hình hoá chương trình. Khái niệm đối tượng (*object*) trong lập trình
được giới thiệu lần đầu trong ngôn ngữ Simula vào thập niên 1960. Những đối
tượng đó đã ảnh hưởng đến kiến trúc lập trình của Alan Kay, trong đó các đối
tượng truyền thông điệp qua lại với nhau. Để mô tả kiến trúc này, ông đã đặt ra
thuật ngữ _lập trình hướng đối tượng_ vào năm 1967. Có nhiều định nghĩa cạnh
tranh nhau về bản chất của OOP; theo một số định nghĩa, Rust là ngôn ngữ hướng
đối tượng, nhưng theo những định nghĩa khác thì không. Trong chương này, chúng
ta sẽ khám phá một số đặc trưng thường được xem là hướng đối tượng và xem chúng
được chuyển hoá sang Rust theo phong cách tự nhiên (*idiomatic Rust*) như thế
nào. Sau đó, chúng ta sẽ cùng triển khai một design pattern hướng đối tượng
trong Rust và thảo luận về sự đánh đổi giữa cách làm này với việc tận dụng các
điểm mạnh vốn có của Rust.
