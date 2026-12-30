package vn.edu.nguyentrai.rooms.service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import vn.edu.nguyentrai.rooms.dto.StatsResponse;
import vn.edu.nguyentrai.rooms.entity.BookingStatus;
import vn.edu.nguyentrai.rooms.repository.BookingRepository;
import vn.edu.nguyentrai.rooms.repository.RoomRepository;

@Service
public class StatsService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    public StatsService(BookingRepository bookingRepository, RoomRepository roomRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional(readOnly = true)
    // ROOMS-FEATURE: STATISTICS - tổng hợp số phòng, lượt đặt và phòng được dùng nhiều.
    public StatsResponse getStats() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (BookingStatus status : BookingStatus.values()) {
            byStatus.put(status.name(), bookingRepository.countByStatus(status));
        }

        List<StatsResponse.TopRoom> topRooms = bookingRepository
                .topRooms(List.of(BookingStatus.PENDING, BookingStatus.APPROVED)).stream()
                .limit(5)
                .map(row -> new StatsResponse.TopRoom((String) row[0], (String) row[1], (Long) row[2]))
                .toList();

        return new StatsResponse(roomRepository.count(), bookingRepository.count(), byStatus, topRooms);
    }
}
