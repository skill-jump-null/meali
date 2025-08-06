package com.example.meali.user.dto.request.admin;

import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

//
@Getter
@NoArgsConstructor
public class CsvUploadRequest {

    // 업로드할 CSV 파일
    private MultipartFile file;

    private String role;  // 사용자 역할 (이에 따라 csv 컬럼 구조가 달라짐)
}
