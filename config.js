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

  event: {
    weekday: "Thứ Bảy",
    datePiped: "09 | 01 | 2027",
    // Khi trường chốt giờ chính thức, đổi thành dạng "09:30 - 11:00"
    timeRange: "Ca 2 · Buổi sáng",
    venue: "Hội trường lớn · HCM-UTE",
    address: "01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Truong+Dai+hoc+Su+pham+Ky+thuat+TPHCM+01+Vo+Van+Ngan+Thu+Duc"
  },

  message: {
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
    // Bài hát tiếng Việt mặc định: "Tạm biệt nhé" — Lynk Lee ft. Phúc Bằng (YouTube Official MV)
    youtubeId: "6dbUgMD1vxU",
    title: "Tạm biệt nhé",
    // Nếu muốn dùng file MP3 tự chép vào assets/, điền VD: "assets/music.mp3" (sẽ ưu tiên hơn YouTube)
    customAudioUrl: ""
  }
};
