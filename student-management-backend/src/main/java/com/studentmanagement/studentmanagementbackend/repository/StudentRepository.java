package com.studentmanagement.studentmanagementbackend.repository;

import com.studentmanagement.studentmanagementbackend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student,Long>
 {

  Optional<Student> findByRollNo(Integer rollNo);
 }


