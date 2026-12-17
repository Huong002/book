<a id="understanding-ownership"></a>

# Hiểu về Ownership

Ownership là tính năng độc đáo nhất của Rust và có ảnh hưởng sâu rộng đến phần
còn lại của ngôn ngữ. Nó cho phép Rust đưa ra các đảm bảo về an toàn bộ nhớ mà
không cần bộ thu gom rác (*garbage collector*), vì vậy việc hiểu rõ cách
ownership hoạt động là rất quan trọng. Trong chương này, chúng ta sẽ tìm hiểu về
ownership cũng như một số tính năng liên quan: borrowing, slice và cách Rust bố
trí dữ liệu trong bộ nhớ.
