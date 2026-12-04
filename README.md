# Student Management System

A full-stack web application designed to manage student records, process academic marks, calculate grades deterministically, and generate personalized report card remarks using AI.

## Features

- **Student Profile Management:** Complete CRUD (Create, Read, Update, Delete) operations for managing student records and profiles.
- **Automated Grade Calculation:** Deterministic grade logic based on subject marks and predefined academic performance thresholds to automatically generate individual grade cards.
- **AI-Powered Report Card Remarks:** Integrates the Gemini API to generate personalized performance feedback based on subject marks.
- **Privacy-First & Fault-Tolerant AI:** Sends only anonymized marks (no student identity/PII) to the LLM and handles API failures gracefully so grade cards remain fully functional if the AI service is unavailable.
- **Responsive UI:** Clean, intuitive administrative interface built with React.js for streamlined data entry and workflow management.

## Tech Stack

- **Frontend:** React.js
- **Backend:** Java, Spring Boot, REST API
- **Database & ORM:** MySQL, Hibernate / JPA
- **AI Integration:** Google Gemini API

## Architecture & Workflow

1. **Data Entry:** Administrators add or update student profiles and subject marks through the React.js frontend.
2. **Persistence:** The Spring Boot backend validates and stores records in a MySQL relational database via Hibernate/JPA.
3. **Grade Processing:** Core grade calculations execute strictly in deterministic Java code to guarantee accuracy.
4. **AI Remarks:** A dedicated REST endpoint sends anonymized marks to the Gemini API to fetch personalized remarks, falling back smoothly if the external service times out or errors.

## Getting Started

### Prerequisites
- Java 17+ & Maven
- Node.js & npm
- MySQL Server
- Google Gemini API Key

### Backend Setup
1. Clone the repository:
   https://github.com/kru-738/Student-Management-System
