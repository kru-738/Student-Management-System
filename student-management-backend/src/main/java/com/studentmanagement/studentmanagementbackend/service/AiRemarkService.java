package com.studentmanagement.studentmanagementbackend.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.studentmanagement.studentmanagementbackend.dto.StudentResponse;

import tools.jackson.databind.JsonNode;

@Service
public class AiRemarkService {

    private static final Logger log = LoggerFactory.getLogger(AiRemarkService.class);

    private final StudentService studentService;
    private final RestClient restClient;
    private final String model;

    public AiRemarkService(StudentService studentService,
                           @Value("${gemini.api.key}") String apiKey,
                           @Value("${gemini.model}") String model) {
        this.studentService = studentService;
        this.model = model;
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .defaultHeader("x-goog-api-key", apiKey)
                .build();
    }

    public String generateRemark(Integer rollNo) {

        StudentResponse student = studentService.getStudentByRollNo(rollNo);

        if (student.getMarks().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student has no marks yet");
        }

        String subjects = student.getMarks().stream()
                .map(mark -> mark.getSubjectName() + ": " + mark.getMarks() + "/100")
                .collect(Collectors.joining(", "));

        String prompt = "Write a 3-sentence remark for a school report card. "
                + "Subject marks: " + subjects + ". "
                + "Percentage: " + String.format("%.1f", student.getPercentage()) + "%. "
                + "Grade: " + student.getGrade() + ". "
                + "Mention one strength and one subject to improve. "
                + "Do not mention any name. Return only the remark text.";

        return callAi(prompt);
    }

    private String callAi(String prompt) {

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));

        try {
            JsonNode response = restClient.post()
                    .uri("/v1beta/models/" + model + ":generateContent")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            return response.path("candidates").path(0).path("content")
                    .path("parts").path(0).path("text").asString();

        } catch (RestClientException e) {
            log.error("Gemini call failed", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI service unavailable");
        }
    }
}