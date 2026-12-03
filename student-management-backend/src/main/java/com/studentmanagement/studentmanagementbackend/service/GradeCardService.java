package com.studentmanagement.studentmanagementbackend.service;

import com.studentmanagement.studentmanagementbackend.dto.GradeCardResponse;
import com.studentmanagement.studentmanagementbackend.dto.MarksRequest;
import com.studentmanagement.studentmanagementbackend.entity.Marks;
import com.studentmanagement.studentmanagementbackend.entity.Student;
import com.studentmanagement.studentmanagementbackend.repository.MarksRepository;
import com.studentmanagement.studentmanagementbackend.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GradeCardService
{
    private final StudentRepository studentRepository;
    private final MarksRepository marksRepository;

    public GradeCardService(StudentRepository studentRepository, MarksRepository marksRepository) {
        this.studentRepository = studentRepository;
        this.marksRepository = marksRepository;
    }

    public GradeCardResponse getGradeCard(Integer rollNo) {

        Student student = studentRepository.findByRollNo(rollNo)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Marks> marks = marksRepository.findByStudentRollNo(rollNo);

        List<MarksRequest> markResponses = marks.stream()
                .map(mark -> new MarksRequest(
                        mark.getSubjectName(),
                        mark.getMarks()
                ))
                .toList();

        int total = marks.stream()
                .mapToInt(Marks :: getMarks)
                .sum();

        double percentage = (total / 500.0) * 100;

        String grade;

        if (percentage>=90){
            grade = "A+";
        }else if(percentage>=80){
            grade="A";
        } else if(percentage>=70) {
            grade = "B+";
        }else if(percentage>=60){
            grade = "C";
        }else if(percentage>=50){
            grade = "D";
        }else{
            grade = "F";
        }

        return new GradeCardResponse(
                student.getName(),
                student.getRollNo(),
                student.getStandard(),
                student.getDivision(),
                markResponses,
                total,
                percentage,
                grade
        );
    }
}
