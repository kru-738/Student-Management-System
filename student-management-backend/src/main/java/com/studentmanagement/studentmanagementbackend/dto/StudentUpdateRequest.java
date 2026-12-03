package com.studentmanagement.studentmanagementbackend.dto;

import java.util.List;

public class StudentUpdateRequest {
    
    private String name;
    private Integer standard;
    private String division;
    private List<MarksRequest> marks;

    public StudentUpdateRequest(){

    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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
