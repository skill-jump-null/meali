package com.example.meali.common.validation;

import jakarta.validation.Constraint;

import java.lang.annotation.Documented;

@Documented
@Constraint(validatedBy = CsvFileValidator.class)


public @interface ValidCsvFile {
    String message() default "유효하지 않은 CSV 파일입니다";


}
