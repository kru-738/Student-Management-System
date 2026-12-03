package com.studentmanagement.studentmanagementbackend.Controller;

import com.studentmanagement.studentmanagementbackend.dto.StudentRegistrationRequest;
import com.studentmanagement.studentmanagementbackend.dto.StudentResponse;
import com.studentmanagement.studentmanagementbackend.service.AiRemarkService;
import com.studentmanagement.studentmanagementbackend.service.StudentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.studentmanagement.studentmanagementbackend.dto.StudentUpdateRequest;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
  

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;
    private final AiRemarkService aiRemarkService;

    public StudentController(StudentService studentService, AiRemarkService aiRemarkService) {
        this.studentService = studentService;
        this.aiRemarkService = aiRemarkService;
    }

    @GetMapping
    public List<StudentResponse> getAllStudents(){
        return studentService.getAllStudents();
    }

    @PostMapping
    public StudentResponse registerStudent(@RequestBody StudentRegistrationRequest studentRequest) {
        return studentService.saveStudent(studentRequest);  
    }   

    @DeleteMapping("/{id}")
    public String deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return "Student Deleted Succesfully";
    }

    @DeleteMapping("/roll/{rollNo}")
public ResponseEntity<Void> deleteStudentByRollNo(@PathVariable Integer rollNo) {
    studentService.deleteStudentByRollNo(rollNo);
    return ResponseEntity.noContent().build();
}



    @GetMapping("/roll/{rollNo}")
    public StudentResponse getStudentByRollNp(@PathVariable Integer rollNo) {
        return studentService.getStudentByRollNo(rollNo);
    }

    @PutMapping("/roll/{rollNo}")
    public StudentResponse updateStudent(
                    @PathVariable Integer rollNo,
                    @RequestBody StudentUpdateRequest request){

                        return studentService.updateStudent(rollNo, request);
                    }

    @GetMapping("/roll/{rollNo}/remark")
    public Map<String, String> getRemark(@PathVariable Integer rollNo) {
        return Map.of("remark", aiRemarkService.generateRemark(rollNo));
    }
    
}