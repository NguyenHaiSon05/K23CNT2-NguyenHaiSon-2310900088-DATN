package vn.edu.nguyentrai.rooms.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyentrai.rooms.dto.StatsResponse;
import vn.edu.nguyentrai.rooms.service.StatsService;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    // ROOMS-FEATURE: STATISTICS - API trả số liệu thống kê cho dashboard.
    @GetMapping
    public StatsResponse stats() {
        return statsService.getStats();
    }
}
