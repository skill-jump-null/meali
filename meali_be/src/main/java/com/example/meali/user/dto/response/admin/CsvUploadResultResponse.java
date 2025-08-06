package com.example.meali.user.dto.response.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CsvUploadResultResponse {
    // 총 처리된 행 수
    private int totalRows;

    // 성공적으로 가입된 사용자 수
    private  int successCount;

    // 실패한 행 수
    private int failureCount;

    // 새로 가입된 사용자 목록
    private List<CreatedUserInfo> createdUsers;

    // 실패한 행들의 상세 정보 -> 필요할까?
    private List<FailedRowInfo> failedRows;

    // 처리 요약 메시지
    private String message;

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreatedUserInfo{
        private String userId;
        private String email;
        private String name;
        private String role;
        private String phoneNumber;
        private String school;
        private String grade;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FailedRowInfo {
        private int rowNumber;      // CSV 파일에서의 행 번호
        private String email;       // 실패한 이메일
        private String reason;      // 실패 사유
//        private String errorDetail; // 상세 오류 메시지 -> 필요 없을듯
    }

}
