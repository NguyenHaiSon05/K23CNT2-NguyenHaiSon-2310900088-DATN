package vn.edu.nguyentrai.rooms.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import vn.edu.nguyentrai.rooms.dto.BookingCancelRequest;
import vn.edu.nguyentrai.rooms.dto.BookingRequest;
import vn.edu.nguyentrai.rooms.dto.BookingResponse;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;
import vn.edu.nguyentrai.rooms.service.BookingService;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // ROOMS-FEATURE: BOOKING_CREATE - nhận yêu cầu đặt phòng từ giao diện.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse create(@Valid @RequestBody BookingRequest req, Authentication auth) {
        return BookingResponse.from(bookingService.create(auth.getName(), req));
    }

    // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - lấy lượt đặt của người đang đăng nhập.
    @GetMapping("/my")
    public List<BookingResponse> myBookings(Authentication auth) {
        return bookingService.findMine(auth.getName()).stream()
                .map(BookingResponse::from).toList();
    }

    // ROOMS-FEATURE: BOOKING_APPROVAL - lấy danh sách đang chờ duyệt.
    @GetMapping("/pending")
    public List<BookingResponse> pending() {
        return bookingService.findByStatus(BookingStatus.PENDING).stream()
                .map(BookingResponse::from).toList();
    }

    // ROOMS-FEATURE: BOOKING_MANAGEMENT - lọc và tra cứu toàn bộ lượt đặt.
    @GetMapping("/manage")
    public List<BookingResponse> manage(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false) String requester) {
        return bookingService.findForManagement(from, to, roomId, status, requester).stream()
                .map(BookingResponse::from).toList();
    }

    @GetMapping("/calendar")
    public List<BookingResponse> calendar(
            @RequestParam Long roomId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return bookingService.calendar(roomId, from, to).stream()
                .map(BookingResponse::from).toList();
    }

    // ROOMS-FEATURE: BOOKING_APPROVAL - duyệt một yêu cầu đang chờ.
    @PutMapping("/{id}/approve")
    public BookingResponse approve(@PathVariable Long id, Authentication auth) {
        return BookingResponse.from(bookingService.decide(id, true, auth.getName()));
    }

    // ROOMS-FEATURE: BOOKING_APPROVAL - từ chối một yêu cầu đang chờ.
    @PutMapping("/{id}/reject")
    public BookingResponse reject(@PathVariable Long id, Authentication auth) {
        return BookingResponse.from(bookingService.decide(id, false, auth.getName()));
    }

    // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - nhận yêu cầu hủy lượt đặt.
    @PutMapping("/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id, @Valid @RequestBody BookingCancelRequest request,
                                  Authentication auth) {
        return BookingResponse.from(bookingService.cancel(id, auth.getName(), request.getReason()));
    }
}
