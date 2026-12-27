/**
 * =============================================================================
 * CẤU HÌNH THIỆP MỜI LỄ TỐT NGHIỆP — NGUYỄN VĂN THẮNG (HCM-UTE 2027)
 * =============================================================================
 * Dùng {name} ở bất kỳ đoạn chữ nào để tự thay bằng tên người nhận.
 */
window.INVITATION_CONFIG = {
  graduate: {
    fullName: "Nguyễn Văn Thắng",
    shortName: "Thắng",
    major: "Kỹ thuật Dữ liệu",
    faculty: "Khoa Công nghệ Thông tin",
    university: "HCM-UTE"
  },

  // Số điện thoại in trực tiếp lên thiệp
  contact: {
    phone: "0369 945 674"
  },

  event: {
    weekday: "Thứ Bảy",
    datePiped: "09 | 01 | 2027",
    timeRange: "11h - 12h",
    venue: "Hội trường lớn · HCM-UTE",
    address: "01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM",
    parkingNote: "Gửi xe: Vào cổng chính rẽ phải, bãi gửi xe ngay sân bóng.",
    mapsUrl:
      "https://www.google.com/maps?q=H%E1%BB%99i+Tr%C6%B0%E1%BB%9Dng+L%E1%BB%9Bn+-+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+S%C6%B0+ph%E1%BA%A1m+K%E1%BB%B9+thu%E1%BA%ADt+Tp.+H%E1%BB%93+Ch%C3%AD+Minh,+tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+h%E1%BB%8Dc+C%C3%B4ng+ngh%E1%BB%87+K%E1%BB%B9+thu%E1%BA%ADt,+01+%C4%90.+V%C3%B5+V%C4%83n+Ng%C3%A2n,+Khu+A,+Th%E1%BB%A7+%C4%90%E1%BB%A9c,+H%E1%BB%93+Ch%C3%AD+Minh&ftid=0x317527754091cfb5:0x743bb42bd7631d80"
  },

  message: {
    // Hiển thị mặc định khi mở link gốc không có ?to=
    defaultCoverName: "Gia đình, Thầy Cô & Các bạn",
    defaultPronoun: "mọi người",
    body:
      "Đây là một dấu mốc đẹp mà Thắng muốn lưu giữ ở tuổi thanh xuân. Sẽ thật hạnh phúc nếu trong khoảnh khắc đáng nhớ ấy có sự hiện diện của {name}.",
    quote:
      "Đi chậm một chút cũng không sao, miễn là không dừng lại, vì không bước chân nào là lãng phí.",
    closing: "~ Trân trọng cảm ơn ~"
  },

  timeline: [
    {
      date: "09 · 2022",
      title: "Ngày đầu đến HCM-UTE",
      text: "Bỡ ngỡ bước vào giảng đường Khoa Công nghệ Thông tin, mang theo thật nhiều háo hức của tuổi mười tám."
    },
    {
      date: "2023",
      title: "Tìm thấy con đường",
      text: "Chọn gắn bó với Kỹ thuật Dữ liệu — những dòng code, những con số và bao đêm thức khuya cùng bạn bè."
    },
    {
      date: "2024 – 2025",
      title: "Trưởng thành từng ngày",
      text: "Đồ án, deadline, những mùa thi và những người bạn đã cùng nhau đi qua tất cả. Có lúc chững lại, nhưng chưa bao giờ dừng bước."
    },
    {
      date: "2026",
      title: "Chặng cuối",
      text: "Khép lại những năm tháng sinh viên đầy ắp kỷ niệm — biết ơn sự dạy dỗ của Thầy Cô và tình thương của gia đình."
    },
    {
      date: "09 · 01 · 2027",
      title: "Lễ Tốt Nghiệp",
      text: "Và đây là cột mốc Thắng mong được chia sẻ cùng {name}.",
      final: true
    }
  ],

  music: {
    // "A Million Dreams" — The Greatest Showman Cast (Official Audio, vào thẳng điệp khúc 1:04)
    youtubeId: "pSQk-4fddDI",
    startSeconds: 64,
    title: "A Million Dreams",
    // Để phát đúng bài hát này trên iPhone (không bật màn hình video): chép file MP3/M4A vào assets/ và điền vào đây (VD: "assets/a-million-dreams.mp3")
    customAudioUrl: "",
    // Giây bắt đầu cho file MP3/M4A ở trên (để 64 nếu là bản gốc chưa cắt để vào thẳng điệp khúc, để 0 nếu đã cắt sẵn)
    customAudioStartSeconds: 64
  }
};
