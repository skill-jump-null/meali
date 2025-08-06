package com.example.meali.user.dto.request.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

// CSV 행 데이터 DTO

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MentorCsvRowDto {
    private String email;
    private String password;
    private String name;
    private String phoneNumber;
    private String school;
    private String grade;
    private LocalDate birth;
    private String sex;

    public static MentorCsvRowDto from(String[] csvRow) {
        // 필수 필드
        String email = csvRow.length > 0 ? csvRow[0].trim() : "";
        String password = csvRow.length > 1 ? csvRow[1].trim() : "";
        String name = csvRow.length > 2 ? csvRow[2].trim() : "";
        // 선택 필드
        String phoneNumber = csvRow.length > 3 ? csvRow[3].trim() : null;
        String school = csvRow.length > 4 ? csvRow[4].trim() : null;
        String grade = csvRow.length > 5 ? csvRow[5].trim() : null;
        // 생년월일 파싱
        LocalDate birth = null;
        if (csvRow.length > 6 && !csvRow[6].trim().isEmpty()) {
            try {
                birth = LocalDate.parse(csvRow[6].trim());
            } catch (Exception e) {
                birth = null; // 파싱 실패 시 null
            }
        }

        String sex = csvRow.length > 7 ? csvRow[7].trim() : null;

        return new MentorCsvRowDto(email, password, name, phoneNumber, school, grade, birth, sex);
    }

    // 필수 필드 유효성 검사
    public boolean isValid() {
        return email != null && !email.isEmpty() &&
                password != null && !password.isEmpty() &&
                name != null && !name.isEmpty();
    }

}


