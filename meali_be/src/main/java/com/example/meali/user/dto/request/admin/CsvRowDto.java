package com.example.meali.user.dto.request.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;// 1. 통합 CSV DTO 생성

import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CsvRowDto {
    // 공통 필드
    private String role;         // MENTOR 또는 MENTEE
    private String email;
    private String password;
    private String name;
    private String phoneNumber;
    private String school;
    private String grade;
    private LocalDate birth;
    private String sex;

    // 멘티 전용 필드 (멘토인 경우 null)
    private String parentName;
    private String parentPhone;
    private String parentRelation;
    private String teacherName;
    private String teacherPhone;

    public static CsvRowDto from(String[] csvRow) {
        // 첫 번째 컬럼이 역할을 나타냄
        String role = csvRow.length > 0 ? csvRow[0].trim().toUpperCase() : "";
        String email = csvRow.length > 1 ? csvRow[1].trim() : "";
        String password = csvRow.length > 2 ? csvRow[2].trim() : "";
        String name = csvRow.length > 3 ? csvRow[3].trim() : "";
        String phoneNumber = csvRow.length > 4 ? csvRow[4].trim() : null;
        String school = csvRow.length > 5 ? csvRow[5].trim() : null;
        String grade = csvRow.length > 6 ? csvRow[6].trim() : null;

        LocalDate birth = null;
        if (csvRow.length > 7 && !csvRow[7].trim().isEmpty()) {
            try {
                birth = LocalDate.parse(csvRow[7].trim());
            } catch (Exception e) {
                birth = null;
            }
        }
        // sex 필드 처리 (길이 제한 1글자)
        String sex = null;
        if (csvRow.length > 8 && !csvRow[8].trim().isEmpty()) {
            String rawSex = csvRow[8].trim();
            // "남성" -> "M", "여성" -> "F", "M"/"F" 그대로 유지
            if ("남성".equals(rawSex) || "남".equals(rawSex) || "M".equalsIgnoreCase(rawSex)) {
                sex = "M";
            } else if ("여성".equals(rawSex) || "여".equals(rawSex) || "F".equalsIgnoreCase(rawSex)) {
                sex = "F";
            } else {
                // 첫 글자만 사용 (길이 제한 대응)
                sex = rawSex.substring(0, 1).toUpperCase();
            }
        }

        // 멘티 전용 필드들 (멘토인 경우 빈 값)
        String parentName = csvRow.length > 9 ? csvRow[9].trim() : null;
        String parentPhone = csvRow.length > 10 ? csvRow[10].trim() : null;
        String parentRelation = csvRow.length > 11 ? csvRow[11].trim() : null;
        String teacherName = csvRow.length > 12 ? csvRow[12].trim() : null;
        String teacherPhone = csvRow.length > 13 ? csvRow[13].trim() : null;

        return new CsvRowDto(role, email, password, name, phoneNumber,
                school, grade, birth, sex, parentName,
                parentPhone, parentRelation, teacherName, teacherPhone);
    }

    public boolean isValid() {
        // 기본 필드 검증
        if (role == null || role.isEmpty() ||
                email == null || email.isEmpty() ||
                password == null || password.isEmpty() ||
                name == null || name.isEmpty()) {
            return false;
        }

        // 역할별 추가 검증
        if ("MENTEE".equals(role)) {
            return parentName != null && !parentName.isEmpty() &&
                    parentPhone != null && !parentPhone.isEmpty() &&
                    parentRelation != null && !parentRelation.isEmpty() &&
                    teacherName != null && !teacherName.isEmpty() &&
                    teacherPhone != null && !teacherPhone.isEmpty();
        }

        return true; // 멘토는 기본 필드만 검증
    }

    public boolean isMentor() {
        return "MENTOR".equals(role);
    }

    public boolean isMentee() {
        return "MENTEE".equals(role);
    }
}
