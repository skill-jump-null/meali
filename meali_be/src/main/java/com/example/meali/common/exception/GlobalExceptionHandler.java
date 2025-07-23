package com.example.meali.common.exception;

import com.example.meali.common.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import static com.example.meali.common.exception.ErrorCode.SERVER_001;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CustomException.class)
    public ResponseEntity<?> handleCustomException(CustomException ex) {
        ErrorCode errorCode = ex.getErrorCode();

        return ResponseEntity
                .status(errorCode.getStatus())  // ErrorCode에 매핑된 HTTP Status 사용
                .body(ApiResponse.fail(errorCode.getCode(), errorCode.getMessage()));
    }

    //  추가: 서버에러
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneralException(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.fail(SERVER_001.getCode(), SERVER_001.getMessage()));
    }
}