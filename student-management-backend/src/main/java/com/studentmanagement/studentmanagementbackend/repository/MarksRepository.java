package com.studentmanagement.studentmanagementbackend.repository;

import com.studentmanagement.studentmanagementbackend.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MarksRepository extends JpaRepository<Marks, Long>
{


    List<Marks> findByStudentRollNo(Integer rollNo);
}
