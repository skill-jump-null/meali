package com.example.meali.user.dto.request.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

// 멘티 CSV 행 데이터 DTO
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MenteeCsvRowDto {
    // 필수
    private String email;        // 필수: 이메일
    private String password;     // 필수: 비밀번호
    private String name;         // 필수: 이름
    // 선택
    private String phoneNumber;  // 선택: 전화번호
    private String school;       // 선택: 학교명
    private String grade;        // 선택: 학년
    private LocalDate birth;     // 선택: 생년월일
    private String sex;          // 선택: 성별
    // 보호자 정보
    private String parentName;     // 필수: 보호자 이름
    private String parentPhone;    // 필수: 보호자 전화번호
    private String parentRelation; // 필수: 보호자 관계 (부모, 조부모 등)
    // 교사 정보 (멘티만 필요)
    private String teacherName;    // 필수: 담당 교사 이름
    private String teacherPhone;   // 필수: 담당 교사 전화번호

    // CSV 문자열 배열을 DTO로 변환하는 정적 메서드
    public static MenteeCsvRowDto from(String[] csvRow) {
        // 사용자 기본 정보 (인덱스 0~7)
        String email = csvRow.length > 0 ? csvRow[0].trim() : "";
        String password = csvRow.length > 1 ? csvRow[1].trim() : "";
        String name = csvRow.length > 2 ? csvRow[2].trim() : "";
        String phoneNumber = csvRow.length > 3 ? csvRow[3].trim() : null;
        String school = csvRow.length > 4 ? csvRow[4].trim() : null;
        String grade = csvRow.length > 5 ? csvRow[5].trim() : null;
        LocalDate birth = null;
        if (csvRow.length > 6 && !csvRow[6].trim().isEmpty()) {
            try {
                birth = LocalDate.parse(csvRow[6].trim());
            } catch (Exception e) {
                birth = null;
            }
        }
        String sex = csvRow.length > 7 ? csvRow[7].trim() : null;

        // 보호자 정보 (인덱스 8~10)
        String parentName = csvRow.length > 8 ? csvRow[8].trim() : "";
        String parentPhone = csvRow.length > 9 ? csvRow[9].trim() : "";
        String parentRelation = csvRow.length > 10 ? csvRow[10].trim() : "";

        // 교사 정보 (인덱스 11~12)
        String teacherName = csvRow.length > 11 ? csvRow[11].trim() : "";
        String teacherPhone = csvRow.length > 12 ? csvRow[12].trim() : "";

        return new MenteeCsvRowDto(
                email, password, name, phoneNumber, school, grade, birth, sex,
                parentName, parentPhone, parentRelation, teacherName, teacherPhone
        );
    }

    // 필수 필드 유효성 검사
    public boolean isValid() {
        return email != null && !email.isEmpty() &&
                password != null && !password.isEmpty() &&
                name != null && !name.isEmpty() &&
                parentName != null && !parentName.isEmpty() &&
                parentPhone != null && !parentPhone.isEmpty() &&
                parentRelation != null && !parentRelation.isEmpty() &&
                teacherName != null && !teacherName.isEmpty() &&
                teacherPhone != null && !teacherPhone.isEmpty();
    }
}
