package com.studentmanagement.studentmanagementbackend.Controller;

import com.studentmanagement.studentmanagementbackend.dto.GradeCardResponse;
import com.studentmanagement.studentmanagementbackend.service.GradeCardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/grade-card")
public class GradeCardController
{
    private final GradeCardService gradeCardService;


    public GradeCardController(GradeCardService gradeCardService) {
        this.gradeCardService = gradeCardService;
    }

    @GetMapping("/{rollNo}")
    public GradeCardResponse getGradeCard(@PathVariable Integer rollNo) {
        return gradeCardService.getGradeCard(rollNo);
    }
}
