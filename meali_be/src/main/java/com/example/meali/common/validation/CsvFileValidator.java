package com.example.meali.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.springframework.web.multipart.MultipartFile;

public class CsvFileValidator implements ConstraintValidator<ValidCsvFile, MultipartFile> {

    @Override
    public boolean isValid(MultipartFile file, ConstraintValidatorContext context) {
        if(file==null || file.isEmpty()) {
            setErrorMessage(context,"CSV 파일이 없습니다");
            return false;
        }

        // 파일 크기 검증 (10MB)
        if (file.getSize() > 10 * 1024 * 1024) {
            setErrorMessage(context, "파일 크기는 10MB를 초과할 수 없습니다");
            return false;
        }

        // 파일 확장자 검증
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".csv")) {
            setErrorMessage(context, "CSV 파일만 업로드 가능합니다");
            return false;
        }

        // Content-Type 검증
        String contentType = file.getContentType();
        if (contentType == null ||
                (!contentType.equals("text/csv") && !contentType.equals("application/vnd.ms-excel"))) {
            setErrorMessage(context, "올바른 CSV 파일 형식이 아닙니다");
            return false;
        }

        return true;
    }

    private void setErrorMessage(ConstraintValidatorContext context, String message) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(message).addConstraintViolation();
    }

}
