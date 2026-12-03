 package com.studentmanagement.studentmanagementbackend.service;

import com.studentmanagement.studentmanagementbackend.dto.MarksRequest;
import com.studentmanagement.studentmanagementbackend.dto.MarksResponse;
import com.studentmanagement.studentmanagementbackend.dto.StudentRegistrationRequest;
import com.studentmanagement.studentmanagementbackend.dto.StudentResponse;
import com.studentmanagement.studentmanagementbackend.entity.Marks;
import com.studentmanagement.studentmanagementbackend.entity.Student;
import com.studentmanagement.studentmanagementbackend.repository.MarksRepository;
import com.studentmanagement.studentmanagementbackend.repository.StudentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

import com.studentmanagement.studentmanagementbackend.dto.StudentUpdateRequest;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final MarksRepository marksRepository;

    public StudentService(StudentRepository studentRepository,
                          MarksRepository marksRepository) {

        this.studentRepository = studentRepository;
        this.marksRepository = marksRepository;
    }

    // POST - StudentRegistrationRequest → Student + Marks

    @Transactional 
    public StudentResponse saveStudent(StudentRegistrationRequest request) {

        // 1. Create Student entity
        Student student = new Student();

        student.setName(request.getName());
        student.setRollNo(request.getRollNo());
        student.setStandard(request.getStandard());
        student.setDivision(request.getDivision());

        // 2. Save Student first
        Student savedStudent = studentRepository.save(student);

        // 3. Get marks list from request
        List<Marks> markList = new ArrayList<>();
 
        // 4. Convert each MarksRequest into Marks entity
        for (MarksRequest markRequest : request.getMarks()) {

            Marks marks = new Marks();

            marks.setSubjectName(markRequest.getSubjectName());
            marks.setMarks(markRequest.getMarks());

            // Connect Marks with the saved Student
            marks.setStudent(savedStudent);
            markList.add(marks);           
        }

        marksRepository.saveAll(markList);

        return buildResponse(savedStudent, markList);

    }



    // GET - Student → StudentResponse

    public List<StudentResponse> getAllStudents() {

        return studentRepository.findAll().stream()
                .map(student -> {
                    List<Marks> marksList = marksRepository.findByStudentRollNo(student.getRollNo());
                    return buildResponse(student, marksList);
                })
                .toList();
    }


    public StudentResponse updateStudent(Integer rollNo, StudentUpdateRequest request){

        Student student = studentRepository.findByRollNo(rollNo)
                        .orElseThrow(() -> new RuntimeException("Student Not Found"));

        student.setName(request.getName());
        student.setStandard(request.getStandard());
        student.setDivision(request.getDivision());

        Student updatedStudent = studentRepository.save(student);


        List<Marks> existingMarks = marksRepository.findByStudentRollNo(rollNo);

         for (MarksRequest marksRequest : request.getMarks()) {

        for (Marks existingMark : existingMarks) {

            if (existingMark.getSubjectName()
                    .equals(marksRequest.getSubjectName())) {

                existingMark.setMarks(marksRequest.getMarks());

                marksRepository.save(existingMark);
            }
        }
    }

        List<Marks> marksList = marksRepository.findByStudentRollNo(rollNo);

        return buildResponse(updatedStudent, marksList);

    }



    public StudentResponse getStudentByRollNo(Integer rollNo) {

        Student student = studentRepository.findByRollNo(rollNo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));

        List<Marks> marksList = marksRepository.findByStudentRollNo(rollNo);

        return buildResponse(student, marksList);
}

    // DELETE - Delete student
    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }

    // DELETE - Delete student by roll number (marks first, then the student)
@Transactional
public void deleteStudentByRollNo(Integer rollNo) {

    Student student = studentRepository.findByRollNo(rollNo)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));

    marksRepository.deleteAll(marksRepository.findByStudentRollNo(rollNo));

    studentRepository.delete(student);
}


        public String calculateGrade(double percentage)
        {
                if(percentage>=90) return "A+";
                else if(percentage>=80) return "A";
                else if(percentage>=70) return "B";
                else if(percentage>=60) return "C";
                else if(percentage>=50) return "D";
                else return "F";
        }

        private StudentResponse buildResponse(Student student, List<Marks> marksList) {
            List<MarksResponse> marksResponse = marksList.stream()
                    .map(mark -> new MarksResponse(
                            mark.getSubjectName(),
                            mark.getMarks()
                    ))
                    .toList();

            int totalMarks = marksList.stream()
                    .mapToInt(Marks::getMarks)
                    .sum();

            double percentage = marksList.isEmpty()
                        ? 0.0
                        : (double)(totalMarks / (marksList.size() * 100.00)) * 100.00;       

            String grade = calculateGrade(percentage);

            return new StudentResponse(
                    student.getId(),
                    student.getName(),
                    student.getRollNo(),
                    student.getStandard(),
                    student.getDivision(),
                    marksResponse,
                    totalMarks,
                    percentage,
                    grade
            );
        }

}

