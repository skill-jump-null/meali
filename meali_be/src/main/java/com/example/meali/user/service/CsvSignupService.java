package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.user.dto.request.admin.CsvRowDto;
import com.example.meali.user.dto.request.admin.MenteeCsvRowDto;
import com.example.meali.user.dto.request.admin.MentorCsvRowDto;
import com.example.meali.user.dto.response.admin.CsvUploadResultResponse;
import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.Teacher;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.TeacherRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CsvSignupService {

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final PasswordEncoder passwordEncoder;
    private final TeacherRepository teacherRepository;

    // CSV 파일을 처리하여 일괄 회원가입을 수행하는 메인 메서드
    @Transactional
    public CsvUploadResultResponse processCsvSignup(MultipartFile csvFile) {
        log.info("CSV 파일 기반 회원가입 처리 시작 - 파일명: {}", csvFile.getOriginalFilename());
        // 파일과 역할 유효성 검사
        validateCsvFile(csvFile);

        // 결과 저장용 리스트
        List<CsvUploadResultResponse.CreatedUserInfo> createdUsers = new ArrayList<>();
        List<CsvUploadResultResponse.FailedRowInfo> failedRows = new ArrayList<>();

        int totalRows = 0;
        int successCount = 0;
        int failureCount = 0;

        // 입력받기 (다중 인코딩 지원)
        BufferedReader reader = createReaderWithEncoding(csvFile);
        try {
            String line;
            int rowNumber = 0;
            boolean isHeaderRow = true;

            while ((line = reader.readLine()) != null) {
                rowNumber++;
                // 첫 번째 줄(헤더)은 건너뛰기 및 BOM 제거
                if (isHeaderRow) {
                    isHeaderRow = false;
                    // UTF-8 BOM 제거 (첫 번째 줄에서)
                    if (line.startsWith("\uFEFF")) {
                        line = line.substring(1);
                    }
                    log.info("CSV 헤더 행 건너뛰기: {}", line);
                    continue;
                }
                totalRows++;

                // CSV 행을 콤마로 분할
                String[] csvRows = line.split(",");
                CsvRowDto dto = CsvRowDto.from(csvRows);

                // 역할에 따라 다른 처리 로직 호출
//                boolean success = processRowByRole(csvRows,role,rowNumber,createdUsers,failedRows);
                boolean success = false;
                if (dto.isMentor()) {
                    success = processMentorRow(dto, rowNumber, createdUsers, failedRows);
                } else if (dto.isMentee()) {
                    success = processMenteeRow(dto, rowNumber, createdUsers, failedRows);
                } else {
                    failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                            rowNumber, dto.getEmail(), "역할이 MENTEE or MENTOR에만 대상임"
                    ));
                }

                if (success) {
                    successCount++;
                } else {
                    failureCount++;
                }
            }
        } catch (Exception e) {
            log.error("CSV 파일 읽기 중 오류 발생", e);
            throw new CustomException(ErrorCode.SERVER_001);
        } finally {
            try {
                if (reader != null) {
                    reader.close();
                }
            } catch (IOException e) {
                log.warn("BufferedReader 닫기 실패", e);
            }
        }

        // 결과 메시지 생성
        String message = String.format("총 %d개 행 처리 완료 - 성공: %d개, 실패: %d개",
                totalRows, successCount, failureCount);
        log.info("CSV 파일 처리 성공 - {}", message);

        return new CsvUploadResultResponse(
                totalRows, successCount, failureCount, createdUsers, failedRows, message
        );
    }

    // CSV 파일 유효성 검사
    public void validateCsvFile(MultipartFile csvFile) {
        if (csvFile == null || csvFile.isEmpty()) {  // 파일 자체가 있는지
            throw new CustomException(ErrorCode.USER_002);
        }
        String originalFilename = csvFile.getOriginalFilename();  // 파일 형식 체크
        if (originalFilename == null || !originalFilename.endsWith(".csv")) {
            throw new CustomException(ErrorCode.USER_004);
        }
        long maxFileSize = 10 * 1024 * 1024;  // 파일 크기 제한 (10MB)
        if (csvFile.getSize() > maxFileSize) {
            throw new CustomException(ErrorCode.USER_003);
        }

        log.info("CSV 파일 유효성 검사 통과 - 파일명: {}, 크기: {}bytes", originalFilename, csvFile.getSize());
    }

    // 역할 유효성 검사
    public void validateRole(String role) {
        if (role == null || role.isEmpty()) {
            throw new CustomException(ErrorCode.USER_011);
        }

        String upperCaseRole = role.toUpperCase();
        if (!upperCaseRole.equals("MENTEE") && !upperCaseRole.equals("MENTOR")) {
            throw new CustomException(ErrorCode.USER_011);
        }

        log.info("역할 유효성 검사 통과 - 역할: {}", role);
    }

    /* // legacy
    // CSV 행을 역할에 따라 다르게 처리하는 메서드
    private boolean processRowByRole(String[] csvRows, String role, int rowNumber,
                                     List<CsvUploadResultResponse.CreatedUserInfo> createdUsers,
                                     List<CsvUploadResultResponse.FailedRowInfo> failedRows) {
        switch (role.toUpperCase()) {
            case "MENTOR":
                return processMentorRow(csvRows, rowNumber, createdUsers, failedRows);
            case "MENTEE":
                return processMenteeRow(csvRows, rowNumber, createdUsers, failedRows);
            default:
                failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                        rowNumber, "알 수 없음", "역할은 MENTEE, MENTOR 중 한개여야 함"
                ));
                return false;
        }
    }



    private boolean processMentorRow(String[] csvRow, int rowNumber,
                                     List<CsvUploadResultResponse.CreatedUserInfo> createdUsers,
                                     List<CsvUploadResultResponse.FailedRowInfo> failedRows) {
        // CSV 행을 DTO로 변환
        MentorCsvRowDto mentorDto = MentorCsvRowDto.from(csvRow);
        // 유효성 검사
        if (!mentorDto.isValid()) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNumber, mentorDto.getEmail(), "필수 필드 누락"
            ));
            return false;
        }
        // 이메일 중복 체크
        if (userRepository.existsByEmail(mentorDto.getEmail())) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNumber, mentorDto.getEmail(), "이미 가입된 이메일임"
            ));
            return false;
        }

        // 멘토 사용자 생성 및 저장
        User mentor = User.createMentor(
                mentorDto.getEmail(),
                passwordEncoder.encode(mentorDto.getPassword()),
                mentorDto.getName(),
                mentorDto.getBirth(),
                mentorDto.getSex(),
                mentorDto.getPhoneNumber(),
                mentorDto.getSchool(),
                mentorDto.getGrade()
        );

        User savedMentor = userRepository.save(mentor);

        createdUsers.add(new CsvUploadResultResponse.CreatedUserInfo(
                savedMentor.getId(),
                savedMentor.getEmail(),
                savedMentor.getName(),
                savedMentor.getRole(),
                savedMentor.getPhoneNumber(),
                savedMentor.getSchool(),
                savedMentor.getGrade()
        ));

        log.info("멘토 회원가입 성공 - 이메일: {}, 이름: {}", savedMentor.getEmail(), savedMentor.getName());
        return true;
    }

    // 멘티 CSV 행 처리 (보호자, 교사 정보도 함께 처리)
    private boolean processMenteeRow(String[] csvRow, int rowNumber, 
                                     List<CsvUploadResultResponse.CreatedUserInfo> createdUsers,
                                     List<CsvUploadResultResponse.FailedRowInfo> failedRows) {
        // CSV 행을 DTO로 변환
        MenteeCsvRowDto menteeDto = MenteeCsvRowDto.from(csvRow);
        // 유효성 검사
        if (!menteeDto.isValid()) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNumber, menteeDto.getEmail(), "필수 필드 누락"
            ));
            return false;
        }
        // 이메일 중복 체크
        if (userRepository.existsByEmail(menteeDto.getEmail())) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNumber, menteeDto.getEmail(), "이미 가입된 이메일임"
            ));
            return false;
        }

        // 보호자 정보 처리
        Parent parent = findOrCreateParent(
                menteeDto.getParentName(),
                menteeDto.getParentPhone(),
                menteeDto.getParentRelation()
        );

        // 교사 정보 처리
        Teacher teacher = findOrCreateTeacher(
                menteeDto.getTeacherName(),
                menteeDto.getTeacherPhone()
        );

        User mentee = User.createMentee(
                menteeDto.getEmail(),
                passwordEncoder.encode(menteeDto.getPassword()),
                menteeDto.getName(),
                menteeDto.getBirth(),
                menteeDto.getSex(),
                menteeDto.getPhoneNumber(),
                menteeDto.getSchool(),
                menteeDto.getGrade(),
                parent.getId(),    // 보호자 ID
                teacher.getId()    // 교사 ID
        );

        User savedMentee = userRepository.save(mentee);

        // 성공 결과에 추가
        createdUsers.add(new CsvUploadResultResponse.CreatedUserInfo(
                savedMentee.getId(),
                savedMentee.getEmail(),
                savedMentee.getName(),
                savedMentee.getRole(),
                savedMentee.getPhoneNumber(),
                savedMentee.getSchool(),
                savedMentee.getGrade()
        ));

        log.info("멘티 회원가입 성공 - 이메일: {}, 이름: {}, 보호자: {}, 교사: {}",
                savedMentee.getEmail(), savedMentee.getName(), parent.getName(), teacher.getName());
        return true;
    }
*/
    // 보호자 정보를 찾거나 새로 생성하는 메서드 - 같은 전화번호를 가진 보호자가 있우면 재사용
    private Parent findOrCreateParent(String name, String phoneNumber, String relation) {
        // 기존 보호자 검색 (이름과 전화번호로)
        Optional<Parent> existingParent = parentRepository.findByPhoneNumber(phoneNumber);

//        Optional<Parent> existingParent = parentRepository.findAll().stream()
//                .filter(p -> p.getPhoneNumber().equals(phoneNumber))
//                .findFirst();

        if (existingParent.isPresent()) {
            log.info("기존 보호자 재사용 - 이름: {}, 전화번호: {}", name, phoneNumber);
            return existingParent.get();
        }

        // 새로운 보호자 생성
        Parent newParent = Parent.builder()
                .name(name)
                .phoneNumber(phoneNumber)
                .relation(relation)
                .build();

        Parent savedParent = parentRepository.save(newParent);
        log.info("새로운 보호자 생성 - 이름: {}, 전화번호: {}, 관계: {}", name, phoneNumber, relation);
        return savedParent;
    }

    // 교사 정보를 찾거나 새로 생성하는 메서드 - 같은 전화번호를 가진 교사가 있으면 재사용
    private Teacher findOrCreateTeacher(String name, String phoneNumber) {
        // 기존 교사 검색
        Optional<Teacher> existingTeacher = teacherRepository.findByPhoneNumber(phoneNumber);

//        Optional<Teacher> existingTeacher = teacherRepository.findAll().stream()
//                .filter(t -> t.getPhoneNumber().equals(phoneNumber))
//                .findFirst();

        if (existingTeacher.isPresent()) {
            log.info("기존 교사 재사용 - 이름: {}, 전화번호: {}", name, phoneNumber);
            return existingTeacher.get();
        }

        // 새로운 교사 생성
        Teacher newTeacher = Teacher.builder()
                .name(name)
                .phoneNumber(phoneNumber)
                .build();

        Teacher savedTeacher = teacherRepository.save(newTeacher);
        log.info("새로운 교사 생성 - 이름: {}, 전화번호: {}", name, phoneNumber);
        return savedTeacher;
    }

    // CSV에서 멘토 행을 처리하는 메서드
    private boolean processMentorRow(CsvRowDto dto, int rowNum,
                                     List<CsvUploadResultResponse.CreatedUserInfo> createdUsers,
                                     List<CsvUploadResultResponse.FailedRowInfo> failedRows) {
        // 유효성 검사
        if (!dto.isValid()) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNum, dto.getEmail(), "필수 필드 누락"
            ));
            return false;
        }

        // 이메일 중복 체크
        if (userRepository.existsByEmail(dto.getEmail())) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNum, dto.getEmail(), "이미 가입된 이메일임"
            ));
            return false;
        }

        User mentor = User.createMentor(
                dto.getEmail(),
                passwordEncoder.encode(dto.getPassword()),
                dto.getName(),
                dto.getBirth(),
                dto.getSex(),
                dto.getPhoneNumber(),
                dto.getSchool(),
                dto.getGrade()
        );

        User savedMentor = userRepository.save(mentor);

        createdUsers.add(new CsvUploadResultResponse.CreatedUserInfo(
                savedMentor.getId(),
                savedMentor.getEmail(),
                savedMentor.getName(),
                savedMentor.getRole(),
                savedMentor.getPhoneNumber(),
                savedMentor.getSchool(),
                savedMentor.getGrade()
        ));

        log.info("통합CSV 멘토 회원가입 성공 - 이메일: {}, 이름: {}",
                savedMentor.getEmail(), savedMentor.getName());
        return true;
    }

    // CSV에서 멘티 행을 처리하는 메서드
    private boolean processMenteeRow(CsvRowDto dto, int rowNum,
                                     List<CsvUploadResultResponse.CreatedUserInfo> createdUsers,
                                     List<CsvUploadResultResponse.FailedRowInfo> failedRows) {

        // 유효성 검사
        if (!dto.isValid()) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNum, dto.getEmail(), "필수 필드 누락"
            ));
            return false;
        }

        // 이메일 중복 체크
        if (userRepository.existsByEmail(dto.getEmail())) {
            failedRows.add(new CsvUploadResultResponse.FailedRowInfo(
                    rowNum, dto.getEmail(), "이미 가입된 이메일임"
            ));
            return false;
        }

        // 보호자 정보 처리 (기존 findOrCreateParent 메서드 재사용)
        Parent parent = findOrCreateParent(
                dto.getParentName(),
                dto.getParentPhone(),
                dto.getParentRelation()
        );

        // 교사 정보 처리 (기존 findOrCreateTeacher 메서드 재사용)
        Teacher teacher = findOrCreateTeacher(
                dto.getTeacherName(),
                dto.getTeacherPhone()
        );

        // 멘티 사용자 생성 및 저장
        User mentee = User.createMentee(
                dto.getEmail(),
                passwordEncoder.encode(dto.getPassword()),
                dto.getName(),
                dto.getBirth(),
                dto.getSex(),
                dto.getPhoneNumber(),
                dto.getSchool(),
                dto.getGrade(),
                parent.getId(),    // 보호자 ID
                teacher.getId()    // 교사 ID
        );

        User savedMentee = userRepository.save(mentee);

        // 성공 결과에 추가
        createdUsers.add(new CsvUploadResultResponse.CreatedUserInfo(
                savedMentee.getId(),
                savedMentee.getEmail(),
                savedMentee.getName(),
                savedMentee.getRole(),
                savedMentee.getPhoneNumber(),
                savedMentee.getSchool(),
                savedMentee.getGrade()
        ));

        log.info("통합CSV 멘티 회원가입 성공 - 이메일: {}, 이름: {}, 보호자: {}, 교사: {}",
                savedMentee.getEmail(), savedMentee.getName(), parent.getName(), teacher.getName());
        return true;

    }

    // 다중 인코딩을 지원하는 BufferedReader 생성
    private BufferedReader createReaderWithEncoding(MultipartFile csvFile) {
        try {
            // 먼저 UTF-8로 시도
            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(csvFile.getInputStream(), StandardCharsets.UTF_8));
            
            // 첫 번째 줄을 읽어서 한글 깨짐 확인
            reader.mark(8192); // 8KB 정도 마크
            String firstLine = reader.readLine();
            
            if (firstLine != null && containsGarbledText(firstLine)) {
                log.info("UTF-8로 읽었을 때 한글 깨짐 감지, CP949(EUC-KR)로 재시도");
                reader.close();
                
                // CP949(Windows 기본 인코딩)로 다시 시도
                reader = new BufferedReader(
                        new InputStreamReader(csvFile.getInputStream(), Charset.forName("CP949")));
                reader.mark(8192);
                String retryFirstLine = reader.readLine();
                
                if (retryFirstLine != null && containsGarbledText(retryFirstLine)) {
                    // CP949도 실패하면 ISO-8859-1로 시도
                    log.info("CP949로도 깨짐 감지, ISO-8859-1로 재시도");
                    reader.close();
                    reader = new BufferedReader(
                            new InputStreamReader(csvFile.getInputStream(), StandardCharsets.ISO_8859_1));
                } else {
                    log.info("CP949 인코딩 사용");
                }
            } else {
                log.info("UTF-8 인코딩 사용");
            }
            
            reader.reset(); // 마크된 위치로 되돌림
            return reader;
            
        } catch (IOException e) {
            log.error("CSV 파일 인코딩 감지 실패, UTF-8 기본 사용", e);
            try {
                return new BufferedReader(
                        new InputStreamReader(csvFile.getInputStream(), StandardCharsets.UTF_8));
            } catch (IOException ex) {
                throw new CustomException(ErrorCode.SERVER_001);
            }
        }
    }

    // 깨진 문자 감지 (한글 문자 범위 확인)
    private boolean containsGarbledText(String text) {
        if (text == null) return false;
        
        // 한글이 포함된 CSV인데 한글 유니코드 범위에 없는 문자들이 많으면 깨진 것으로 판단
        int koreanCount = 0;
        int garbledCount = 0;
        
        for (char c : text.toCharArray()) {
            if (c >= 0xAC00 && c <= 0xD7AF) { // 한글 완성형 범위
                koreanCount++;
            } else if (c >= 0x3130 && c <= 0x318F) { // 한글 자모 범위
                koreanCount++;
            } else if ((c >= 0x80 && c <= 0xFF) || c == 0xFFFD) { // 깨진 문자 범위
                garbledCount++;
            }
        }
        
        // 깨진 문자가 한글보다 많으면 인코딩 문제로 판단
        return garbledCount > 0 && garbledCount > koreanCount;
    }


}
