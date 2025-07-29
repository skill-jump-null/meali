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

    // 기존 코드는 그대로 두고, 아래 메서드들만 추가하세요

    // 추가: @Valid 검증 실패 처리
    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        // 첫 번째 에러 메시지 추출
        String errorMessage = ex.getBindingResult().getAllErrors().get(0).getDefaultMessage();

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.fail("USER_002", errorMessage));
    }

    // 추가: RequestBody 바인딩 에러 처리
    @ExceptionHandler(org.springframework.validation.BindException.class)
    public ResponseEntity<?> handleBindException(org.springframework.validation.BindException ex) {
        String errorMessage = ex.getBindingResult().getAllErrors().get(0).getDefaultMessage();

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.fail("USER_002", errorMessage));
    }

}