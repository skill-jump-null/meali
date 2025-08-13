package com.example.meali.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {

    /* ============================
       AUTH (인증 관련)
       ============================ */
    AUTH_001(HttpStatus.UNAUTHORIZED, "AUTH_001", "인증이 필요합니다."),
    AUTH_002(HttpStatus.FORBIDDEN, "AUTH_002", "접근 권한이 없습니다."),
    AUTH_005(HttpStatus.UNAUTHORIZED, "AUTH_005", "이메일 또는 비밀번호가 일치하지 않습니다."),
    AUTH_009(HttpStatus.UNAUTHORIZED, "AUTH_009", "유효하지 않은 토큰입니다."),
    AUTH_010(HttpStatus.UNAUTHORIZED, "AUTH_010", "리프레시 토큰이 만료되었습니다."),
    AUTH_011(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH_011", "토큰 생성에 실패했습니다."),
    AUTH_012(HttpStatus.INTERNAL_SERVER_ERROR, "AUTH_012", "토큰 갱신에 실패했습니다."),

    /* ============================
       USER (사용자 관련)
       ============================ */
    USER_001(HttpStatus.UNAUTHORIZED, "USER_001", "인증이 필요합니다."),
    USER_002(HttpStatus.BAD_REQUEST, "USER_002", "잘못된 입력값입니다."),
    USER_003(HttpStatus.BAD_REQUEST, "USER_003", "파일 크기가 너무 큽니다."),
    USER_004(HttpStatus.BAD_REQUEST, "USER_004", "지원하지 않는 파일 형식입니다."),
    USER_005(HttpStatus.BAD_REQUEST, "USER_005", "현재 비밀번호가 일치하지 않습니다."),
    USER_006(HttpStatus.BAD_REQUEST, "USER_006", "비밀번호는 8자 이상, 영문/숫자/특수문자를 포함해야 합니다."),
    USER_007(HttpStatus.CONFLICT, "USER_007", "이미 사용중인 이메일입니다."),
    USER_008(HttpStatus.BAD_REQUEST, "USER_008", "멘티는 보호자 정보가 필요합니다."),
    USER_009(HttpStatus.BAD_REQUEST, "USER_009", "멘티는 담당교사 정보가 필요합니다."),
    USER_010(HttpStatus.BAD_REQUEST, "USER_010", "사용자 ID가 존재하지 않습니다."),
    USER_011(HttpStatus.BAD_REQUEST, "USER_011", "사용자 역할이 존재하지 않습니다."),

    /* ============================
       ADMIN (관리자 관련)
       ============================ */
    ADMIN_001(HttpStatus.FORBIDDEN, "ADMIN_001", "관리자 권한이 필요합니다."),
    ADMIN_002(HttpStatus.NOT_FOUND, "ADMIN_002", "존재하지 않는 멘토입니다."),
    ADMIN_003(HttpStatus.NOT_FOUND, "ADMIN_003", "존재하지 않는 멘티입니다."),
    ADMIN_004(HttpStatus.BAD_REQUEST, "ADMIN_004", "대학생이 아닌 사용자를 멘토로 지정할 수 없습니다."),
    ADMIN_005(HttpStatus.CONFLICT, "ADMIN_005", "이미 방에 참여 중인 사용자입니다."),
    ADMIN_006(HttpStatus.NOT_FOUND, "ADMIN_006", "방에 참여하지 않은 사용자입니다."),

    /* ============================
       FILE (파일 관련) - S3 추가
       ============================ */
    FILE_001(HttpStatus.BAD_REQUEST, "FILE_001", "파일이 비어있습니다."),
    FILE_002(HttpStatus.BAD_REQUEST, "FILE_002", "지원하지 않는 파일 형식입니다."),
    FILE_003(HttpStatus.BAD_REQUEST, "FILE_003", "파일 크기가 너무 큽니다."),
    FILE_004(HttpStatus.INTERNAL_SERVER_ERROR, "FILE_004", "파일 업로드에 실패했습니다."),
    FILE_005(HttpStatus.INTERNAL_SERVER_ERROR, "FILE_005", "파일 삭제에 실패했습니다."),
    FILE_006(HttpStatus.NOT_FOUND, "FILE_006", "파일을 찾을 수 없습니다."),
    FILE_007(HttpStatus.INTERNAL_SERVER_ERROR, "FILE_007", "파일 URL 생성에 실패했습니다."),
    FILE_008(HttpStatus.BAD_REQUEST, "FILE_008", "유효하지 않은 파일명입니다."),

    /* ============================
       S3 (S3 스토리지 관련)
       ============================ */
    S3_001(HttpStatus.INTERNAL_SERVER_ERROR, "S3_001", "S3 연결에 실패했습니다."),
    S3_002(HttpStatus.INTERNAL_SERVER_ERROR, "S3_002", "S3 파일 업로드에 실패했습니다."),
    S3_003(HttpStatus.INTERNAL_SERVER_ERROR, "S3_003", "S3 파일 삭제에 실패했습니다."),
    S3_004(HttpStatus.INTERNAL_SERVER_ERROR, "S3_004", "S3 URL 생성에 실패했습니다."),
    S3_005(HttpStatus.BAD_REQUEST, "S3_005", "S3 버킷 정보가 올바르지 않습니다."),

    /* ============================
       ROOM (방 관련)
       ============================ */
    ROOM_001(HttpStatus.NOT_FOUND, "ROOM_001", "해당 방을 찾을 수 없습니다."),
    ROOM_002(HttpStatus.FORBIDDEN, "ROOM_002", "해당 방의 멤버가 아닙니다."),

    /* ============================
       NOTICE (공지사항 관련)
       ============================ */
    NOTICE_001(HttpStatus.BAD_REQUEST, "NOTICE_001", "필수 입력 값이 누락되었습니다."),
    NOTICE_002(HttpStatus.NOT_FOUND, "NOTICE_002", "해당 공지사항을 찾을 수 없습니다."),
    NOTICE_003(HttpStatus.FORBIDDEN, "NOTICE_003", "공지사항 삭제를 수행할 수 없습니다."),

    /* ============================
       CHAT (채팅 관련)
       ============================ */
    CHAT_001(HttpStatus.NOT_FOUND, "CHAT_001", "답글 대상 메시지를 찾을 수 없습니다."),
    CHAT_002(HttpStatus.BAD_REQUEST, "CHAT_002", "메시지 내용을 입력해주세요."),
    CHAT_003(HttpStatus.FORBIDDEN, "CHAT_003", "본인의 채팅만 수정할 수 있습니다."),
    CHAT_004(HttpStatus.BAD_REQUEST, "CHAT_004", "검색어는 최소 2자 이상 입력해주세요."),
    CHAT_005(HttpStatus.BAD_REQUEST, "CHAT_005", "날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)"),
    CHAT_006(HttpStatus.BAD_REQUEST, "CHAT_006", "미래 날짜는 조회할 수 없습니다."),
    CHAT_007(HttpStatus.BAD_REQUEST, "CHAT_007", "limit은 1-100 사이여야 합니다."),
    CHAT_008(HttpStatus.BAD_REQUEST, "CHAT_008", "유효하지 않은 커서입니다."),

    /* ============================
       PROBLEM (문제 관련)
       ============================ */
    PROBLEM_001(HttpStatus.BAD_REQUEST, "PROBLEM_001", "지원하지 않는 이미지 형식입니다."),
    PROBLEM_002(HttpStatus.INTERNAL_SERVER_ERROR, "PROBLEM_002", "문제를 생성할 수 없습니다."),
    PROBLEM_003(HttpStatus.FORBIDDEN, "PROBLEM_003", "멘토만 문제를 생성할 수 있습니다."),
    PROBLEM_004(HttpStatus.BAD_REQUEST, "PROBLEM_004", "이미지 크기가 너무 큽니다."),
    PROBLEM_005(HttpStatus.NOT_FOUND, "PROBLEM_005", "존재하지 않는 문제입니다."),
    PROBLEM_006(HttpStatus.FORBIDDEN, "PROBLEM_006", "멘토만 문제를 삭제할 수 있습니다."),
    PROBLEM_007(HttpStatus.FORBIDDEN, "PROBLEM_007", "아직 공개되지 않은 해설입니다."),
    PROBLEM_008(HttpStatus.NOT_FOUND, "PROBLEM_008", "해설이 존재하지 않습니다."),
    PROBLEM_009(HttpStatus.BAD_REQUEST, "PROBLEM_009", "해설 내용은 필수입니다."),
    PROBLEM_010(HttpStatus.FORBIDDEN, "PROBLEM_010", "멘토만 해설을 수정할 수 있습니다."),
    PROBLEM_011(HttpStatus.FORBIDDEN, "PROBLEM_011", "멘토만 해설 공개 설정을 변경할 수 있습니다."),

    /* ============================
       STUDYROOM (공부방 관련)
       ============================ */
    STUDYROOM_001(HttpStatus.FORBIDDEN,"STUDYROOM_001","공부방 멤버가 아닙니다."),
    STUDYROOM_002(HttpStatus.NOT_FOUND,"STUDYROOM_002","존재하지 않는 공부방입니다."),
    STUDYROOM_003(HttpStatus.BAD_REQUEST,"STUDYROOM_003","화상회의 참여자가 가득 찼습니다."),
    STUDYROOM_004(HttpStatus.BAD_REQUEST,"STUDYROOM_004","화상회의에 참여하지 않았습니다."),
    STUDYROOM_005(HttpStatus.BAD_REQUEST,"STUDYROOM_005","이미 화상회의를 나갔습니다."),
    STUDYROOM_006(HttpStatus.FORBIDDEN,"STUDYROOM_006","권한이 없습니다."),
    STUDYROOM_007(HttpStatus.NOT_FOUND,"STUDYROOM_007","대상이 화상회의에 없습니다."),

    /* ============================
       SCREEN (화면 공유 관련)
       ============================ */
    SCREEN_001(HttpStatus.BAD_REQUEST, "SCREEN_001", "유효하지 않은 좌표입니다."),
    SCREEN_002(HttpStatus.BAD_REQUEST, "SCREEN_002", "활성화된 화면 공유가 없습니다."),

    /* ============================
   MEETING (미팅 관련) - STUDYROOM을 MEETING으로 통일
   ============================ */
    MEETING_001(HttpStatus.FORBIDDEN,"MEETING_001", "해당 미팅의 멤버가 아닙니다."),
    MEETING_002(HttpStatus.NOT_FOUND,"MEETING_002", "존재하지 않는 미팅입니다."),
    MEETING_003(HttpStatus.BAD_REQUEST,"MEETING_003", "이미 화면공유가 진행 중입니다."),
    MEETING_004(HttpStatus.FORBIDDEN,"MEETING_004", "화면공유 권한이 없습니다."),
    MEETING_005(HttpStatus.FORBIDDEN,"MEETING_005", "오디오 제어 권한이 없습니다."),
    MEETING_006(HttpStatus.FORBIDDEN,"MEETING_006", "권한이 없습니다."),
    MEETING_007(HttpStatus.BAD_REQUEST,"MEETING_007", "화상회의 참여자가 가득 찼습니다."),
    MEETING_008(HttpStatus.BAD_REQUEST,"MEETING_008", "이미 미팅에 참여 중입니다."),
    MEETING_009(HttpStatus.BAD_REQUEST,"MEETING_009", "미팅 최대 인원을 초과했습니다."),

    /* ============================
       ANNOTATION (주석 관련) - 새로 추가
       ============================ */
    ANNOTATION_001(HttpStatus.FORBIDDEN,"ANNOTATION_001", "주석을 추가할 권한이 없습니다."),
    ANNOTATION_002(HttpStatus.NOT_FOUND,"ANNOTATION_002", "존재하지 않는 주석입니다."),
    ANNOTATION_003(HttpStatus.FORBIDDEN,"ANNOTATION_003", "본인이 작성한 주석만 삭제할 수 있습니다."),
    ANNOTATION_004(HttpStatus.BAD_REQUEST,"ANNOTATION_004", "주석 데이터가 올바르지 않습니다."),
    ANNOTATION_005(HttpStatus.BAD_REQUEST,"ANNOTATION_005", "화면 해상도 정보가 필요합니다."),
    /* ============================
       SERVER ERROR (서버 내부 오류)
       ============================ */
    SERVER_001(HttpStatus.INTERNAL_SERVER_ERROR, "SERVER_001", "서버 내부 오류가 발생했습니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;

    ErrorCode(HttpStatus status, String code, String message) {
        this.status = status;
        this.code = code;
        this.message = message;
    }
}
