package com.studentmanagement.studentmanagementbackend.dto;

public class StudentRequest
{
    private String name;
    private Integer rollNo;
    private Integer standard;
    private String division;

    public StudentRequest() {

    }

    public StudentRequest(String name, Integer rollNo, Integer standard, String division) {
        this.name = name;
        this.rollNo = rollNo;
        this.standard = standard;
        this.division = division;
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
}
