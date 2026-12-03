package com.studentmanagement.studentmanagementbackend.dto;

import java.util.List;

public class StudentRegistrationRequest
{
    private String name;
    private Integer rollNo;
    private Integer standard;
    private String division;
    private List<MarksRequest> marks;

    public StudentRegistrationRequest() {
    }

    public StudentRegistrationRequest(String name, Integer rollNo, Integer standard, String division, List<MarksRequest> marks) {
        this.name = name;
        this.rollNo = rollNo;
        this.standard = standard;
        this.division = division;
        this.marks = marks;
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

    public List<MarksRequest> getMarks() {
        return marks;
    }

    public void setMarks(List<MarksRequest> marks) {
        this.marks = marks;
    }
}
