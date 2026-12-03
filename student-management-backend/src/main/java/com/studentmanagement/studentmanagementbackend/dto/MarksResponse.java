package com.studentmanagement.studentmanagementbackend.dto;

public class MarksResponse
{
    private String subjectName;
    private Integer marks;

    public MarksResponse() {

    }

    public MarksResponse(String subjectName, Integer marks) {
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
