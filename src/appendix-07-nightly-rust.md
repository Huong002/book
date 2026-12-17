<a id="appendix-g---how-rust-is-made-and-nightly-rust"></a>

## Phụ lục G - Cách Rust được phát triển và “Nightly Rust”

Phụ lục này nói về cách Rust được phát triển và điều đó ảnh hưởng như thế nào
đến bạn với tư cách là một lập trình viên Rust.

<a id="stability-without-stagnation"></a>

### Ổn định nhưng không trì trệ

Là một ngôn ngữ lập trình, Rust _rất_ coi trọng tính ổn định cho mã nguồn của
bạn. Chúng tôi muốn Rust trở thành một nền tảng vững như bàn thạch để bạn xây
dựng trên đó, và nếu mọi thứ liên tục thay đổi, điều đó sẽ là bất khả thi.
Đồng thời, nếu không thể thử nghiệm các tính năng mới, chúng tôi có thể không
phát hiện ra những khiếm khuyết quan trọng cho tới sau khi chúng đã được phát
hành — lúc mà ta không thể thay đổi được nữa.

Giải pháp của chúng tôi cho bài toán này là thứ chúng tôi gọi là “ổn định nhưng
không trì trệ” (*stability without stagnation*), và nguyên tắc chỉ đạo của chúng
tôi là: bạn không bao giờ phải e ngại khi nâng cấp lên một phiên bản Rust stable
mới. Mỗi lần nâng cấp phải diễn ra suôn sẻ, nhưng đồng thời cũng mang lại cho
bạn những tính năng mới, ít bug hơn, và thời gian biên dịch nhanh hơn.

<a id="choo-choo-release-channels-and-riding-the-trains"></a>

### Tu tu! Các kênh phát hành và mô hình đoàn tàu

Quá trình phát triển Rust vận hành theo một _lịch trình đoàn tàu_ (_train
schedule_). Tức là, toàn bộ quá trình phát triển được thực hiện trên nhánh
`main` của kho lưu trữ Rust. Các bản phát hành tuân theo mô hình tàu phát hành
phần mềm (software release train), từng được Cisco IOS và nhiều dự án phần mềm
khác sử dụng. Rust có ba _kênh phát hành_ (_release channel_):

- Nightly
- Beta
- Stable

Hầu hết lập trình viên Rust chủ yếu dùng kênh stable, nhưng những ai muốn dùng
thử các tính năng thử nghiệm mới có thể dùng nightly hoặc beta.

Dưới đây là một ví dụ về cách quy trình phát triển và phát hành hoạt động: giả
sử đội ngũ Rust đang chuẩn bị cho bản phát hành Rust 1.5. Phiên bản đó thực tế
đã ra mắt vào tháng 12 năm 2015, nhưng nó sẽ cho chúng ta các số phiên bản sát
thực tế để minh hoạ. Một tính năng mới được thêm vào Rust: một commit mới được
đưa lên nhánh `main`. Mỗi đêm, một phiên bản Rust nightly mới được tạo ra. Ngày
nào cũng là ngày phát hành, và các bản phát hành này được hạ tầng phát hành của
chúng tôi tạo ra tự động. Vì vậy theo thời gian, các bản phát hành hàng đêm của
chúng ta trông như thế này:

```text
nightly: * - - * - - *
```

Cứ mỗi sáu tuần, đã đến lúc chuẩn bị một bản phát hành mới! Nhánh `beta` của
kho lưu trữ Rust được tách ra từ nhánh `main` vốn đang dùng cho nightly. Lúc
này, có hai nhánh phát hành:

```text
nightly: * - - * - - *
                     |
beta:                *
```

Hầu hết người dùng Rust không sử dụng các bản phát hành beta một cách thường
xuyên, nhưng họ chạy kiểm thử trên beta trong hệ thống CI của mình để giúp Rust
phát hiện các lỗi hồi quy (regression) có thể xảy ra. Trong lúc đó, vẫn có một
bản phát hành nightly mới mỗi đêm:

```text
nightly: * - - * - - * - - * - - *
                     |
beta:                *
```

Giả sử một lỗi hồi quy được phát hiện. Thật may là chúng ta đã có khoảng thời
gian thử nghiệm bản phát hành beta trước khi lỗi hồi quy đó lọt vào bản phát
hành stable! Bản sửa lỗi được áp dụng lên nhánh `main` để nightly được sửa, sau
đó bản sửa lỗi được đưa ngược (backport) về nhánh `beta`, và một bản phát hành
beta mới được tạo ra:

```text
nightly: * - - * - - * - - * - - * - - *
                     |
beta:                * - - - - - - - - *
```

Sáu tuần sau khi bản beta đầu tiên được tạo, đã đến lúc ra mắt bản phát hành
stable! Nhánh `stable` được tạo ra từ nhánh `beta`:

```text
nightly: * - - * - - * - - * - - * - - * - * - *
                     |
beta:                * - - - - - - - - *
                                       |
stable:                                *
```

Hoan hô! Rust 1.5 đã hoàn tất! Tuy nhiên, chúng ta còn quên một việc: vì sáu
tuần đã trôi qua, chúng ta cũng cần một bản beta mới cho phiên bản _tiếp theo_
của Rust là 1.6. Vì vậy sau khi `stable` tách ra từ `beta`, phiên bản tiếp theo
của `beta` lại tách ra từ `nightly`:

```text
nightly: * - - * - - * - - * - - * - - * - * - *
                     |                         |
beta:                * - - - - - - - - *       *
                                       |
stable:                                *
```

Mô hình này được gọi là “mô hình đoàn tàu” (*train model*) vì cứ mỗi sáu tuần,
một bản phát hành lại “rời ga”, nhưng vẫn phải đi qua một hành trình ở kênh beta
trước khi cập bến thành bản phát hành stable.

Rust phát hành đều đặn mỗi sáu tuần, chính xác như đồng hồ. Nếu bạn biết ngày
phát hành của một phiên bản Rust, bạn có thể biết ngày của phiên bản tiếp theo:
đúng sáu tuần sau đó. Một điểm rất hay của việc lên lịch phát hành sáu tuần một
lần là chuyến tàu tiếp theo luôn sắp tới gần. Nếu một tính năng chẳng may lỡ mất
một kỳ phát hành cụ thể, chẳng có gì phải lo: một chuyến tàu khác sẽ khởi hành
trong thời gian ngắn! Điều này giúp giảm áp lực phải nhồi nhét những tính năng có
thể chưa được trau chuốt kỹ khi sát hạn phát hành.

Nhờ quy trình này, bạn luôn có thể kiểm tra trước bản build sắp tới của Rust và
tự mình xác nhận rằng việc nâng cấp rất dễ dàng: nếu một bản phát hành beta
không hoạt động như mong đợi, bạn có thể báo lại cho đội ngũ phát triển và lỗi
sẽ được sửa trước khi bản phát hành stable tiếp theo ra mắt! Việc hỏng hóc trên
bản phát hành beta khá hiếm gặp, nhưng `rustc` suy cho cùng vẫn là một phần mềm,
và bug vẫn có thể tồn tại.

<a id="maintenance-time"></a>

### Thời gian bảo trì

Dự án Rust chỉ hỗ trợ phiên bản stable gần nhất. Khi một phiên bản stable mới
được phát hành, phiên bản cũ sẽ kết thúc vòng đời hỗ trợ (end of life — EOL).
Điều này có nghĩa là mỗi phiên bản được hỗ trợ trong vòng sáu tuần.

<a id="unstable-features"></a>

### Các tính năng Unstable

Vẫn còn một điểm cần lưu ý với mô hình phát hành này: các tính năng unstable
(chưa ổn định). Rust sử dụng một kỹ thuật gọi là “feature flag” (cờ bật/tắt
tính năng) để xác định những tính năng nào được kích hoạt trong một bản phát
hành cụ thể. Nếu một tính năng mới đang được tích cực phát triển, nó sẽ hạ cánh
xuống nhánh `main`, và do đó có mặt trong nightly, nhưng nằm sau một _feature
flag_. Nếu bạn, với tư cách người dùng, muốn dùng thử tính năng đang trong quá
trình phát triển này, bạn hoàn toàn có thể, nhưng bạn phải dùng bản phát hành
nightly của Rust và chú thích mã nguồn của mình bằng flag thích hợp để chủ động
kích hoạt nó.

Nếu bạn đang dùng bản phát hành beta hoặc stable của Rust, bạn sẽ không thể sử
dụng bất kỳ feature flag nào. Đây là mấu chốt cho phép chúng tôi thu nhận phản
hồi sử dụng thực tế cho các tính năng mới trước khi tuyên bố ổn định chúng vĩnh
viễn. Những ai muốn trải nghiệm công nghệ mới nhất đều có thể làm vậy, còn những
ai muốn sự ổn định vững chắc có thể gắn bó với kênh stable và yên tâm rằng mã
nguồn của mình sẽ không bị phá vỡ. Ổn định nhưng không trì trệ.

Cuốn sách này chỉ trình bày thông tin về các tính năng stable, vì các tính năng
đang phát triển vẫn liên tục thay đổi, và chắc chắn chúng sẽ khác đi trong
khoảng thời gian từ lúc cuốn sách này được viết cho tới khi chúng được bật trong
các bản build stable. Bạn có thể tìm tài liệu cho các tính năng chỉ có trên
nightly ở trên mạng.

<a id="rustup-and-the-role-of-rust-nightly"></a>

### Rustup và vai trò của Rust Nightly

Rustup giúp bạn dễ dàng chuyển đổi qua lại giữa các kênh phát hành khác nhau
của Rust, trên phạm vi toàn hệ thống hoặc theo từng dự án. Theo mặc định, bạn sẽ
có sẵn bản Rust stable được cài đặt. Chẳng hạn, để cài đặt nightly, hãy chạy:

```console
$ rustup toolchain install nightly
```

Bạn cũng có thể xem toàn bộ các _toolchain_ (các bản phát hành của Rust cùng
những thành phần đi kèm) mà bạn đã cài đặt bằng `rustup`. Dưới đây là một ví dụ
trên máy tính Windows của một trong các tác giả cuốn sách:

```powershell
> rustup toolchain list
stable-x86_64-pc-windows-msvc (default)
beta-x86_64-pc-windows-msvc
nightly-x86_64-pc-windows-msvc
```

Như bạn có thể thấy, toolchain stable là mặc định. Hầu hết người dùng Rust sử
dụng bản stable trong phần lớn thời gian. Có thể bạn muốn dùng stable cho hầu
hết công việc, nhưng lại cần dùng nightly cho một dự án cụ thể vì bạn quan tâm
đến một tính năng tiên tiến mới. Để làm vậy, bạn có thể dùng `rustup override`
trong thư mục của dự án đó nhằm thiết lập toolchain nightly làm phiên bản mà
`rustup` sẽ dùng mỗi khi bạn làm việc trong thư mục ấy:

```console
$ cd ~/projects/needs-nightly
$ rustup override set nightly
```

Giờ đây, mỗi khi bạn gọi `rustc` hoặc `cargo` bên trong
_~/projects/needs-nightly_, `rustup` sẽ đảm bảo rằng bạn đang sử dụng Rust
nightly, thay vì Rust stable mặc định. Điều này cực kỳ tiện lợi khi bạn có
nhiều dự án Rust khác nhau!

<a id="the-rfc-process-and-teams"></a>

### Quy trình RFC và các nhóm phát triển

Vậy làm thế nào để bạn tìm hiểu về những tính năng mới này? Mô hình phát triển
của Rust tuân theo một _quy trình Request For Comments (RFC)_. Nếu bạn muốn đề
xuất một cải tiến cho Rust, bạn có thể viết một bản đề xuất gọi là RFC.

Bất kỳ ai cũng có thể viết RFC để cải thiện Rust, và các đề xuất này sẽ được
đội ngũ Rust xem xét và thảo luận; đội ngũ này bao gồm nhiều nhóm chuyên trách
theo từng chủ đề. Có một danh sách đầy đủ các nhóm [trên trang web của
Rust](https://www.rust-lang.org/governance), bao gồm các nhóm phụ trách từng
mảng của dự án: thiết kế ngôn ngữ, triển khai compiler, hạ tầng, tài liệu, và
nhiều mảng khác nữa. Nhóm phụ trách tương ứng sẽ đọc bản đề xuất cùng các bình
luận, viết thêm nhận xét của riêng họ, và cuối cùng đi đến đồng thuận để chấp
nhận hoặc từ chối tính năng đó.

Nếu tính năng được chấp nhận, một issue sẽ được mở trên kho lưu trữ của Rust, và
ai đó có thể bắt tay vào triển khai nó. Người triển khai nó rất có thể không
phải là người đã đề xuất tính năng ban đầu! Khi phần triển khai hoàn tất, nó sẽ
được đưa vào nhánh `main` phía sau một feature gate, như chúng ta đã thảo luận ở
mục [“Các tính năng Unstable”](#unstable-features)<!-- ignore -->.

Sau một thời gian, khi các lập trình viên Rust sử dụng bản phát hành nightly đã
có cơ hội dùng thử tính năng mới, các thành viên trong nhóm sẽ thảo luận về tính
năng đó, xem nó hoạt động ra sao trên nightly, và quyết định xem có nên đưa nó
vào Rust stable hay không. Nếu quyết định là tiếp tục tiến tới, feature gate sẽ
được gỡ bỏ, và tính năng đó nay được coi là ổn định! Nó sẽ lên chuyến tàu tiến
vào một bản phát hành stable mới của Rust.
