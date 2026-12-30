package vn.edu.nguyentrai.rooms.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import vn.edu.nguyentrai.rooms.entity.Booking;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // ROOMS-FEATURE: BOOKING_APPROVAL, BOOKING_HISTORY_CANCEL - khóa lượt đặt trước khi cập nhật trạng thái.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Booking b where b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);

    // ROOMS-FEATURE: BOOKING_CREATE - đếm lượt đang giữ phòng có thời gian chồng lấn.
    @Query("""
        select count(b) from Booking b
        where b.room.id = :roomId
          and b.bookingDate = :date
          and b.status in :statuses
          and b.startTime < :endTime
          and b.endTime > :startTime
        """)
    long countOverlapping(@Param("roomId") Long roomId,
                          @Param("date") LocalDate date,
                          @Param("startTime") LocalTime startTime,
                          @Param("endTime") LocalTime endTime,
                          @Param("statuses") Collection<BookingStatus> statuses);
    // ROOMS-FEATURE: BOOKING_HISTORY_CANCEL - truy vấn lượt đặt của người dùng.
    List<Booking> findByUserUsernameOrderByBookingDateDescStartTimeDesc(String username);
    // ROOMS-FEATURE: BOOKING_APPROVAL - truy vấn danh sách yêu cầu theo trạng thái.
    List<Booking> findByStatusOrderByBookingDateAscStartTimeAsc(BookingStatus status);

    // ROOMS-FEATURE: BOOKING_MANAGEMENT - truy vấn lượt đặt với các bộ lọc quản lý.
    @Query("""
        select b from Booking b
        where (:fromDate is null or b.bookingDate >= :fromDate)
          and (:toDate is null or b.bookingDate <= :toDate)
          and (:roomId is null or b.room.id = :roomId)
          and (:status is null or b.status = :status)
          and (:requester is null
               or lower(b.user.username) like lower(concat('%', :requester, '%'))
               or lower(b.user.fullName) like lower(concat('%', :requester, '%')))
        order by b.bookingDate desc, b.startTime desc
        """)
    List<Booking> findForManagement(@Param("fromDate") LocalDate fromDate,
                                    @Param("toDate") LocalDate toDate,
                                    @Param("roomId") Long roomId,
                                    @Param("status") BookingStatus status,
                                    @Param("requester") String requester);

    // ROOMS-FEATURE: ROOM_SEARCH - lấy lịch giữ phòng để xác định phòng còn trống.
    @Query("""
        select b from Booking b
        where b.room.id = :roomId
          and b.bookingDate between :from and :to
          and b.status in :statuses
        order by b.bookingDate, b.startTime
        """)
    List<Booking> findForCalendar(@Param("roomId") Long roomId,
                                  @Param("from") LocalDate from,
                                  @Param("to") LocalDate to,
                                  @Param("statuses") Collection<BookingStatus> statuses);

    // ROOMS-FEATURE: STATISTICS - đếm số lượt đặt theo trạng thái.
    long countByStatus(BookingStatus status);

    @Query("""
        select b.room.roomCode, b.room.name, count(b)
        from Booking b
        where b.status in :statuses
        group by b.room.id, b.room.roomCode, b.room.name
        order by count(b) desc
        """)
    // ROOMS-FEATURE: STATISTICS - tổng hợp các phòng có lượt đặt nhiều nhất.
    List<Object[]> topRooms(@Param("statuses") Collection<BookingStatus> statuses);
}
