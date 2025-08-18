package com.example.meali.problem.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.problem.Repository.ProblemRepository;
import com.example.meali.problem.dto.request.ProblemRequest;
import com.example.meali.problem.dto.response.ProblemInfo;
import com.example.meali.problem.dto.response.ProblemResponse;
import com.example.meali.problem.entity.Problem;
import com.example.meali.problem.entity.Subject;
import com.example.meali.room.service.RoomValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.ObjectCannedACL;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProblemService {

    @Value("${python.module.url:http://localhost:8000}")
    private String pythonModuleUrl;

    @Value("${aws.s3.bucket}")
    private String s3BucketName;
    @Value("${aws.s3.region}")
    private String s3Region;
    @Autowired
    private S3Client s3Client;

    private final RestTemplate restTemplate;
    private final ProblemRepository problemRepository;
    private final RoomValidator roomValidator;

    @Transactional
    public ProblemResponse generateProblem(String roomId, ProblemRequest request, String userId) {
        try {
            log.info("문제 생성 요청: 이미지 경로={}, 과목={}", request.getImagePath(), request.getSubject());

            roomValidator.validateRoomMember(roomId, userId);

            // 파이썬 모듈에 전달할 요청 데이터 구성
            Map<String, String> requestBody = new HashMap<>();
            requestBody.put("image_path", request.getImagePath());
            requestBody.put("subject", request.getSubject());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);

            String url = pythonModuleUrl + "/generate";
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();

                if (responseBody.containsKey("error")) {
                    log.error("파이썬 모듈에서 에러 발생: {}", responseBody.get("error"));
                    return ProblemResponse.error("문제 생성 중 오류가 발생했습니다: " + responseBody.get("error"));
                }

                Subject subject = Subject.findByName((String) responseBody.get("subject"));
                String title = generateProblemTitle(subject);
                log.info("문제 생성 성공: 과목={}", subject);
                Problem problem = Problem.builder()
                        .subject(subject)
                        .title(title)
                        .thumbnailUrl((String) responseBody.get("thumbnailUrl"))
                        .question((String) responseBody.get("problem"))
                        .answer("math".equals(subject.getName()) ? null : (String) responseBody.get("answer"))
                        .userId(userId)
                        .roomId(roomId)
                        .build();
                problemRepository.save(problem);
                log.info("문제 저장 성공: 과목={}", subject);
                return ProblemResponse.success(problem);

            } else {
                log.error("파이썬 모듈 응답 실패: 상태 코드={}", response.getStatusCode());
                return ProblemResponse.error("파이썬 모듈 응답에 실패했습니다.");
            }

        } catch (ResourceAccessException e) {
            log.error("파이썬 모듈 연결 실패: {}", e.getMessage());
            return ProblemResponse.error("파이썬 모듈에 연결할 수 없습니다. 모듈이 실행 중인지 확인해주세요.");

        } catch (Exception e) {
            log.error("문제 생성 중 예외 발생: {}", e.getMessage(), e);
            return ProblemResponse.error("문제 생성 중 예상치 못한 오류가 발생했습니다.");
        }
    }

    @Transactional(readOnly = true)
    public List<ProblemInfo> getAllProblems(String roomId, String userId) {
        roomValidator.validateRoomMember(roomId, userId);

        List<Problem> problems = problemRepository.findAllByUserIdAndRoomIdOrderByCreatedAtDesc(userId, roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.SERVER_001));

        return problems.stream()
                .map(problem ->
                    ProblemInfo.builder()
                            .id(problem.getId())
                            .title(problem.getTitle())
                            .thumbnail(problem.getThumbnailUrl())
                            .createdAt(problem.getCreatedAt().toString())
                            .build()
                ).toList();
    }

    @Transactional(readOnly = true)
    public ProblemResponse getProblem(String roomId, String problemId, String userId) {
        roomValidator.validateRoomMember(roomId, userId);

        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        return ProblemResponse.success(problem);
    }

    private String generateProblemTitle(Subject subject) {
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
        String formattedDate = now.format(formatter);

        return String.format("%s 문제 (%s)", subject.getKoreanName(), formattedDate);
    }

    public String uploadProblemImage(String roomId, MultipartFile image) {
        // 기본 검증
        if (image == null || image.isEmpty()) {
            throw new CustomException(ErrorCode.FILE_001);
        }

        String fileName = UUID.randomUUID().toString() + "_" + image.getOriginalFilename();
        String key = "problem/rooms/" + roomId + "/" + fileName;

        try {
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(s3BucketName)
                    .key(key)
                    .contentType(image.getContentType())
                    .acl(ObjectCannedACL.PUBLIC_READ)
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromInputStream(image.getInputStream(), image.getSize()));

            String publicUrl = String.format("https://%s.s3.%s.amazonaws.com/%s", s3BucketName, s3Region, key);

            log.info("S3 업로드 성공: {}", publicUrl);
            return publicUrl;

        } catch (Exception e) {
            log.error("S3 업로드 실패", e);
            throw new CustomException(ErrorCode.S3_002);
        }
    }
}