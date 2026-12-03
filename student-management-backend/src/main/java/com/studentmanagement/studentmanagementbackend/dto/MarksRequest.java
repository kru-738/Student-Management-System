package com.studentmanagement.studentmanagementbackend.dto;

public class MarksRequest
{
    private String subjectName;
    private Integer marks;

    public MarksRequest() {
    }

    public MarksRequest(String subjectName, Integer marks) {
        this.subjectName = subjectName;
        this.marks = marks;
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
}
