package com.studentmanagement.studentmanagementbackend.dto;

import java.util.List;

public class GradeCardResponse
{
    private String name;
    private Integer rollNo;
    private Integer standard;
    private String division;
    private Integer total;
    private Double percentage;
    private String grade;
    private List<MarksRequest> marks;



    public GradeCardResponse(String name, Integer rollNo, Integer standard, String division, List<MarksRequest> marks,Integer total, Double percentage, String grade) {
        this.name = name;
        this.rollNo = rollNo;
        this.standard = standard;
        this.division = division;
        this.marks = marks;
        this.total = total;
        this.percentage = percentage;
        this.grade = grade;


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

    public Integer getTotal() {
        return total;
    }

    public void setTotal(Integer total) {
        this.total = total;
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
