package vn.edu.nguyentrai.rooms.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyentrai.rooms.dto.BookingRequest;
import vn.edu.nguyentrai.rooms.entity.Booking;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;
import vn.edu.nguyentrai.rooms.entity.Room;
import vn.edu.nguyentrai.rooms.entity.User;
import vn.edu.nguyentrai.rooms.repository.BookingRepository;
import vn.edu.nguyentrai.rooms.repository.RoomRepository;
import vn.edu.nguyentrai.rooms.repository.UserRepository;


@Service
public class BookingService {

    private static final List<BookingStatus> HOLDING = List.of(BookingStatus.PENDING, BookingStatus.APPROVED);

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public BookingService(BookingRepository bookingRepository, RoomRepository roomRepository,
                          UserRepository userRepository, EmailService emailService,
                          AuditService auditService, NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    // ROOMS-FEATURE: BOOKING_CREATE - kiểm tra hợp lệ, phòng trống, vai trò rồi lưu lượt đặt.
    @Transactional
    public Booking create(String username, BookingRequest req) {
        // 1. Kiểm tra giờ hợp lệ
        if (!req.getStartTime().isBefore(req.getEndTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }
        if (req.getBookingDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đặt phòng cho ngày đã qua");
        }
        if (req.getBookingDate().isEqual(LocalDate.now()) && req.getStartTime().isBefore(LocalTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ bắt đầu đã qua");
        }

        // 2. Khóa dòng phòng: các yêu cầu đặt cùng phòng phải xếp hàng
        Room room = roomRepository.findByIdForUpdate(req.getRoomId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng"));
        if (!"ACTIVE".equals(room.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phòng đang bảo trì, không thể đặt");
        }

        // 3. Kiểm tra trùng lịch (đã nằm trong khóa nên kết quả đáng tin cậy)
        long overlap = bookingRepository.countOverlapping(
                room.getId(), req.getBookingDate(), req.getStartTime(), req.getEndTime(), HOLDING);
        if (overlap > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phòng đã có người đặt trong khung giờ này");
        }

        // 4. Quy tắc duyệt: giảng viên, quản lý, admin tự duyệt; sinh viên chờ duyệt
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy người dùng"));
        String role = user.getRole().getName();

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setUser(user);
        booking.setBookingDate(req.getBookingDate());
        booking.setStartTime(req.getStartTime());
        booking.setEndTime(req.getEndTime());
        booking.setPurpose(req.getPurpose());
        booking.setStatus("STUDENT".equals(role) ? BookingStatus.PENDING : BookingStatus.APPROVED);
        Booking saved = bookingRepository.save(booking);
        auditService.log(username, "BOOKING_CREATE", "Phòng " + room.getRoomCode() + " ngày "
                + req.getBookingDate() + " " + req.getStartTime() + "-" + req.getEndTime()
                + " (" + saved.getStatus() + ")");
        // ROOMS-FEATURE: NOTIFICATIONS - báo quản lý và admin khi sinh viên tạo yêu cầu chờ duyệt.
        if (saved.getStatus() == BookingStatus.PENDING) {
            for (User m : userRepository.findByRoleNameIn(List.of("ROOM_MANAGER", "ADMIN"))) {
                notificationService.notify(m, user.getFullName() + " đặt phòng " + room.getRoomCode()
                        + " ngày " + req.getBookingDate() + " (" + req.getStartTime() + "-"
                        + req.getEndTime() + "), đang chờ duyệt");
            }
        }
        emailService.sendBookingMail(saved, saved.getStatus() == BookingStatus.PENDING
                ? "Yêu cầu đặt phòng đã được ghi nhận, đang chờ duyệt"
                : "Đặt phòng thành công");
        return saved;
    }

    // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - lấy lịch sử đặt của một người dùng.
    @Transactional(readOnly = true)
    public List<Booking> findMine(String username) {
        return bookingRepository.findByUserUsernameOrderByBookingDateDescStartTimeDesc(username);
    }

    @Transactional(readOnly = true)
    public List<Booking> findByStatus(BookingStatus status) {
        return bookingRepository.findByStatusOrderByBookingDateAscStartTimeAsc(status);
    }

    // ROOMS-FEATURE: BOOKING_MANAGEMENT - lọc lượt đặt theo ngày, phòng, trạng thái và người đặt.
    @Transactional(readOnly = true)
    public List<Booking> findForManagement(LocalDate fromDate, LocalDate toDate, Long roomId,
                                          BookingStatus status, String requester) {
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Ngày bắt đầu không được sau ngày kết thúc");
        }

        String requesterFilter = requester == null ? null : requester.trim();
        if (requesterFilter != null && requesterFilter.isEmpty()) {
            requesterFilter = null;
        }

        return bookingRepository.findForManagement(fromDate, toDate, roomId, status, requesterFilter);
    }

    // ROOMS-FEATURE: BOOKING_APPROVAL - chỉ cho xử lý yêu cầu PENDING, sau đó thông báo người đặt.
    @Transactional
    public Booking decide(Long id, boolean approve, String username) {
        Booking booking = bookingRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lượt đặt"));
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ xử lý được lượt đang chờ duyệt");
        }
        booking.setStatus(approve ? BookingStatus.APPROVED : BookingStatus.REJECTED);
        Booking saved = bookingRepository.save(booking);
        auditService.log(username, approve ? "BOOKING_APPROVE" : "BOOKING_REJECT",
                "Lượt #" + id + " phòng " + booking.getRoom().getRoomCode() + " của " + booking.getUser().getUsername());
        // ROOMS-FEATURE: NOTIFICATIONS - báo người đặt khi yêu cầu được duyệt hoặc từ chối.
        notificationService.notify(booking.getUser(), "Yêu cầu đặt phòng " + booking.getRoom().getRoomCode()
                + " ngày " + booking.getBookingDate() + (approve ? " đã được duyệt" : " bị từ chối"));
        emailService.sendBookingMail(saved, approve ? "Yêu cầu đặt phòng đã được duyệt"
                : "Yêu cầu đặt phòng bị từ chối");
        return saved;
    }

    // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - kiểm tra quyền và điều kiện trước khi hủy.
    @Transactional
    public Booking cancel(Long id, String username, String reason) {
        Booking booking = bookingRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lượt đặt"));

        User actor = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy người dùng"));
        String role = actor.getRole().getName();
        boolean isManager = "ADMIN".equals(role) || "ROOM_MANAGER".equals(role);
        boolean isOwner = booking.getUser().getId().equals(actor.getId());

        if (!isOwner && !isManager) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền hủy lượt đặt này");
        }
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lượt đặt này không thể hủy");
        }

        LocalDate today = LocalDate.now();
        boolean bookingHasStarted = booking.getBookingDate().isBefore(today)
                || (booking.getBookingDate().isEqual(today)
                && !booking.getStartTime().isAfter(LocalTime.now()));
        if (bookingHasStarted) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không thể hủy lượt đặt đã đến giờ bắt đầu hoặc đã qua");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(reason.trim());
        Booking saved = bookingRepository.save(booking);
        auditService.log(username, "BOOKING_CANCEL",
                "Lượt #" + id + " phòng " + booking.getRoom().getRoomCode() + " của "
                        + booking.getUser().getUsername() + " đã hủy; lý do được lưu trong lượt đặt");
        if (!isOwner) {
            notificationService.notify(booking.getUser(), "Lượt đặt phòng " + booking.getRoom().getRoomCode()
                    + " ngày " + booking.getBookingDate()
                    + " đã bị quản lý hủy. Mở Lịch của tôi để xem lý do.");
        }
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Booking> calendar(Long roomId, LocalDate from, LocalDate to) {
        return bookingRepository.findForCalendar(roomId, from, to, HOLDING);
    }
}
