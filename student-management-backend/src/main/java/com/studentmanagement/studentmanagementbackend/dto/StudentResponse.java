package com.studentmanagement.studentmanagementbackend.dto;

import java.util.List;

public class StudentResponse
{
    private Long id;
    private String name;
    private Integer rollNo;
    private Integer standard;
    private String division;
    private Integer totalMarks;
    private Double percentage;
    private String grade;
    private List<MarksResponse> marks;

    public StudentResponse(){

    }

    public StudentResponse(Long id, String name, Integer rollNo,
         Integer standard, String division, 
         List<MarksResponse> marks, Integer totalMarks, Double percentage, 
        String grade) {
        this.id = id;
        this.name = name;
        this.rollNo = rollNo;
        this.standard = standard;
        this.division = division;
        this.marks = marks;
        this.totalMarks = totalMarks;
        this.percentage = percentage;
        this.grade = grade;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getRollNo() {
        return rollNo;
    }

    public void setRollNo(Integer rollNo) {
        this.rollNo = rollNo;
    }

    public Integer getStandard() {
        return standard;
    }

    public void setStandard(Integer standard) {
        this.standard = standard;
    }

    public String getDivision() {
        return division;
    }

    public void setDivision(String division) {
        this.division = division;
    }

    public List<MarksResponse> getMarks() {
        return marks;
    }

    public void setMarks(List<MarksResponse> marks) {
        this.marks = marks;
    }

    public Integer getTotalMarks() {
    return totalMarks;
}

public void setTotalMarks(Integer totalMarks) {
    this.totalMarks = totalMarks;
}

public Double getPercentage() {
    return percentage;
}

public void setPercentage(Double percentage) {
    this.percentage = percentage;
}

public String getGrade() {
    return grade;
}

public void setGrade(String grade) {
    this.grade = grade;
}

}
