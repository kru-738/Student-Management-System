package com.studentmanagement.studentmanagementbackend.entity;

import jakarta.persistence.*;

@Entity
public class Marks
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String subjectName;
    private Integer marks;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    public Marks() {
    }

    public Marks(Long id, String subjectName, Integer marks, Student student) {
        this.id = id;
        this.subjectName = subjectName;
        this.marks = marks;
        this.student = student;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSubjectName() {
        return subjectName;
    }

    public void setSubjectName(String subjectName) {
        this.subjectName = subjectName;
    }

    public Integer getMarks() {
        return marks;
    }

    public void setMarks(Integer marks) {
        this.marks = marks;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }
    
    

    
}
