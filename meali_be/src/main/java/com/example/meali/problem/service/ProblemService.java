package com.example.meali.problem.service;

import com.example.meali.problem.dto.request.ProblemRequest;
import com.example.meali.problem.dto.response.ProblemResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.ResourceAccessException;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProblemService {
    
    @Value("${python.module.url:http://localhost:8000}")
    private String pythonModuleUrl;
    
    private final RestTemplate restTemplate;
    
    /**
     * S3 이미지 경로와 과목을 받아서 파이썬 모듈에 전달하여 문제를 생성합니다.
     * 
     * @param request 이미지 경로와 과목 정보
     * @return 생성된 문제 정보
     */
    public ProblemResponse generateProblem(ProblemRequest request) {
        try {
            log.info("문제 생성 요청: 이미지 경로={}, 과목={}", request.getImagePath(), request.getSubject());
            
            // 파이썬 모듈에 전달할 요청 데이터 구성
            Map<String, String> requestBody = new HashMap<>();
            requestBody.put("image_path", request.getImagePath());
            requestBody.put("subject", request.getSubject());
            
            // HTTP 헤더 설정
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            // HTTP 엔티티 생성
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);
            
            // 파이썬 모듈에 POST 요청
            String url = pythonModuleUrl + "/generate";
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                
                // 에러가 있는지 확인
                if (responseBody.containsKey("error")) {
                    log.error("파이썬 모듈에서 에러 발생: {}", responseBody.get("error"));
                    return ProblemResponse.error("문제 생성 중 오류가 발생했습니다: " + responseBody.get("error"));
                }
                
                // 성공 응답 처리
                String subject = (String) responseBody.get("subject");
                String problem = (String) responseBody.get("problem");
                
                log.info("문제 생성 성공: 과목={}", subject);
                return ProblemResponse.success(subject, problem);
                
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
}
