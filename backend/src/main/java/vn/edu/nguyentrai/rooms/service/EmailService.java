package vn.edu.nguyentrai.rooms.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import vn.edu.nguyentrai.rooms.entity.Booking;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Value("${app.mail.from:}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    @Async
    // ROOMS-FEATURE: BOOKING_CREATE, BOOKING_APPROVAL - gửi email về kết quả lượt đặt.
    public void sendBookingMail(Booking b, String title) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(b.getUser().getEmail());
            msg.setSubject("[RoomS] " + title);
            msg.setText("Xin chào " + b.getUser().getFullName() + ",\n\n"
                    + title + "\n"
                    + "Phòng: " + b.getRoom().getRoomCode() + " - " + b.getRoom().getName() + "\n"
                    + "Ngày: " + b.getBookingDate() + "\n"
                    + "Giờ: " + b.getStartTime() + " - " + b.getEndTime() + "\n"
                    + "Trạng thái: " + b.getStatus() + "\n\n"
                    + "Hệ thống RoomS - Trường Đại học Nguyễn Trãi");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Không gửi được email: {}", e.getMessage());
        }
    }

    @Async
    // ROOMS-FEATURE: PASSWORD_RESET - gửi liên kết đặt mật khẩu mới.
    public void sendPasswordResetLink(String to, String fullName, String resetUrl) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject("[RoomS] Khôi phục mật khẩu");
            msg.setText("Xin chào " + fullName + ",\n\n"
                    + "Hệ thống nhận được yêu cầu khôi phục mật khẩu cho tài khoản RoomS của bạn.\n"
                    + "Mở liên kết sau để đặt mật khẩu mới (liên kết hết hạn sau 30 phút):\n"
                    + resetUrl + "\n\n"
                    + "Nếu bạn không yêu cầu, hãy bỏ qua email này.\n"
                    + "Hệ thống RoomS - Trường Đại học Nguyễn Trãi");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Không gửi được email khôi phục mật khẩu: {}", e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetConfirmation(String to, String fullName) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject("[RoomS] Mật khẩu đã được thay đổi");
            msg.setText("Xin chào " + fullName + ",\n\n"
                    + "Mật khẩu RoomS của bạn vừa được đặt lại.\n"
                    + "Nếu bạn không thực hiện thao tác này, hãy liên hệ quản trị viên nhà trường.\n\n"
                    + "Hệ thống RoomS - Trường Đại học Nguyễn Trãi");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Không gửi được email xác nhận đổi mật khẩu: {}", e.getMessage());
        }
    }

    @Async
    // ROOMS-FEATURE: EMAIL_CHANGE - gửi liên kết xác minh email mới.
    public void sendEmailChangeVerification(String to, String fullName, String verificationUrl) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject("[RoomS] Xác minh email khôi phục mới");
            msg.setText("Xin chào " + fullName + ",\n\n"
                    + "Hệ thống nhận được yêu cầu đổi email khôi phục tài khoản RoomS.\n"
                    + "Mở liên kết sau để xác minh email mới (liên kết hết hạn sau 30 phút):\n"
                    + verificationUrl + "\n\n"
                    + "Email hiện tại chỉ được đổi sau khi xác minh liên kết này.\n"
                    + "Nếu bạn không yêu cầu, hãy bỏ qua email này.\n"
                    + "Hệ thống RoomS - Trường Đại học Nguyễn Trãi");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Không gửi được email xác minh email mới: {}", e.getMessage());
        }
    }

    @Async
    public void sendEmailChangedNotice(String to, String fullName) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject("[RoomS] Email khôi phục đã được thay đổi");
            msg.setText("Xin chào " + fullName + ",\n\n"
                    + "Email khôi phục tài khoản RoomS vừa được thay đổi.\n"
                    + "Nếu bạn không thực hiện thao tác này, hãy liên hệ quản trị viên nhà trường.\n\n"
                    + "Hệ thống RoomS - Trường Đại học Nguyễn Trãi");
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Không gửi được thông báo đổi email: {}", e.getMessage());
        }
    }
}
