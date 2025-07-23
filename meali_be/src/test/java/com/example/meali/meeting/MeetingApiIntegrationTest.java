package com.example.meali.meeting;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.meeting.dto.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.*;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class MeetingApiIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    private String baseUrl;

    @BeforeEach
    void setUp() {
        baseUrl = "http://localhost:" + port + "/api/meetings";
    }

    @Test
    void 미팅_입장_테스트() throws Exception {
        // Given
        String meetingId = "test-meeting-001";
        MeetingEnterRequest request = new MeetingEnterRequest();
        request.setUserId("user001");
        request.setUserName("테스트유저1");
        request.setAudioEnabled(true);
        request.setVideoEnabled(false);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> entity = new HttpEntity<>(request, headers);

        // When
        ResponseEntity<String> response = restTemplate.postForEntity(
            baseUrl + "/" + meetingId + "/enter", entity, String.class);

        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        
        ApiResponse<MeetingEnterResponse> apiResponse = objectMapper.readValue(
            response.getBody(), new TypeReference<ApiResponse<MeetingEnterResponse>>() {});
        
        assertTrue(apiResponse.isSuccess());
        assertEquals("미팅에 성공적으로 입장했습니다.", apiResponse.getMessage());
        assertEquals(meetingId, apiResponse.getData().getMeetingId());
        assertEquals(1, apiResponse.getData().getCurrentMembers().size());
        
        System.out.println("✅ 미팅 입장 테스트 성공!");
    }

    @Test
    void 미팅_상태_조회_테스트() throws Exception {
        // Given - 먼저 미팅에 입장
        String meetingId = "test-meeting-002";
        MeetingEnterRequest enterRequest = new MeetingEnterRequest();
        enterRequest.setUserId("user002");
        enterRequest.setUserName("테스트유저2");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> enterEntity = new HttpEntity<>(enterRequest, headers);
        
        restTemplate.postForEntity(baseUrl + "/" + meetingId + "/enter", enterEntity, String.class);

        // When - 미팅 상태 조회
        ResponseEntity<String> response = restTemplate.getForEntity(
            baseUrl + "/" + meetingId + "/status", String.class);

        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        
        ApiResponse<MeetingStatusResponse> apiResponse = objectMapper.readValue(
            response.getBody(), new TypeReference<ApiResponse<MeetingStatusResponse>>() {});
        
        assertTrue(apiResponse.isSuccess());
        assertEquals(meetingId, apiResponse.getData().getMeetingId());
        assertEquals(1, apiResponse.getData().getMemberCount());
        
        System.out.println("✅ 미팅 상태 조회 테스트 성공!");
    }

    @Test
    void 화면공유_시작_종료_테스트() throws Exception {
        // Given - 미팅 입장
        String meetingId = "test-meeting-003";
        String userId = "user003";
        
        MeetingEnterRequest enterRequest = new MeetingEnterRequest();
        enterRequest.setUserId(userId);
        enterRequest.setUserName("화면공유테스터");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> enterEntity = new HttpEntity<>(enterRequest, headers);
        
        restTemplate.postForEntity(baseUrl + "/" + meetingId + "/enter", enterEntity, String.class);

        // When - 화면공유 시작
        ResponseEntity<String> startResponse = restTemplate.postForEntity(
            baseUrl + "/" + meetingId + "/screen-share/start?userId=" + userId, 
            null, String.class);

        // Then - 화면공유 시작 확인
        assertEquals(HttpStatus.OK, startResponse.getStatusCode());
        
        ApiResponse<Void> startApiResponse = objectMapper.readValue(
            startResponse.getBody(), new TypeReference<ApiResponse<Void>>() {});
        assertTrue(startApiResponse.isSuccess());
        assertEquals("화면공유가 시작되었습니다.", startApiResponse.getMessage());

        // When - 화면공유 상태 조회
        ResponseEntity<String> statusResponse = restTemplate.getForEntity(
            baseUrl + "/" + meetingId + "/screen-share", String.class);
        
        // Then - 화면공유 활성 상태 확인
        assertEquals(HttpStatus.OK, statusResponse.getStatusCode());
        
        ApiResponse<ScreenShareStatus> statusApiResponse = objectMapper.readValue(
            statusResponse.getBody(), new TypeReference<ApiResponse<ScreenShareStatus>>() {});
        assertTrue(statusApiResponse.getData().isActive());
        assertEquals(userId, statusApiResponse.getData().getSharerUserId());

        // When - 화면공유 종료
        ResponseEntity<String> stopResponse = restTemplate.postForEntity(
            baseUrl + "/" + meetingId + "/screen-share/stop?userId=" + userId, 
            null, String.class);

        // Then - 화면공유 종료 확인
        assertEquals(HttpStatus.OK, stopResponse.getStatusCode());
        
        ApiResponse<Void> stopApiResponse = objectMapper.readValue(
            stopResponse.getBody(), new TypeReference<ApiResponse<Void>>() {});
        assertTrue(stopApiResponse.isSuccess());
        assertEquals("화면공유가 종료되었습니다.", stopApiResponse.getMessage());
        
        System.out.println("✅ 화면공유 시작/종료 테스트 성공!");
    }

    @Test
    void 오디오_제어_테스트() throws Exception {
        // Given - 미팅 입장
        String meetingId = "test-meeting-004";
        String userId = "user004";
        
        MeetingEnterRequest enterRequest = new MeetingEnterRequest();
        enterRequest.setUserId(userId);
        enterRequest.setUserName("오디오테스터");
        enterRequest.setAudioEnabled(true);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> enterEntity = new HttpEntity<>(enterRequest, headers);
        
        restTemplate.postForEntity(baseUrl + "/" + meetingId + "/enter", enterEntity, String.class);

        // When - 오디오 끄기
        AudioControlRequest audioRequest = new AudioControlRequest();
        audioRequest.setEnabled(false);
        
        HttpEntity<AudioControlRequest> audioEntity = new HttpEntity<>(audioRequest, headers);
        
        ResponseEntity<String> response = restTemplate.exchange(
            baseUrl + "/" + meetingId + "/members/" + userId + "/audio",
            HttpMethod.PUT, audioEntity, String.class);

        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        
        ApiResponse<Void> apiResponse = objectMapper.readValue(
            response.getBody(), new TypeReference<ApiResponse<Void>>() {});
        assertTrue(apiResponse.isSuccess());
        assertEquals("음성 설정이 변경되었습니다.", apiResponse.getMessage());
        
        System.out.println("✅ 오디오 제어 테스트 성공!");
    }

    @Test
    void 다중_사용자_미팅_테스트() throws Exception {
        // Given
        String meetingId = "test-meeting-005";
        
        // 첫 번째 사용자 입장
        MeetingEnterRequest user1Request = new MeetingEnterRequest();
        user1Request.setUserId("user005-1");
        user1Request.setUserName("첫번째사용자");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> user1Entity = new HttpEntity<>(user1Request, headers);
        
        restTemplate.postForEntity(baseUrl + "/" + meetingId + "/enter", user1Entity, String.class);

        // 두 번째 사용자 입장
        MeetingEnterRequest user2Request = new MeetingEnterRequest();
        user2Request.setUserId("user005-2");
        user2Request.setUserName("두번째사용자");

        HttpEntity<MeetingEnterRequest> user2Entity = new HttpEntity<>(user2Request, headers);
        
        ResponseEntity<String> user2Response = restTemplate.postForEntity(
            baseUrl + "/" + meetingId + "/enter", user2Entity, String.class);

        // Then - 두 번째 사용자 입장 시 기존 사용자 정보도 받아야 함
        assertEquals(HttpStatus.OK, user2Response.getStatusCode());
        
        ApiResponse<MeetingEnterResponse> apiResponse = objectMapper.readValue(
            user2Response.getBody(), new TypeReference<ApiResponse<MeetingEnterResponse>>() {});
        
        assertEquals(2, apiResponse.getData().getCurrentMembers().size());

        // When - 미팅 상태 조회로 확인
        ResponseEntity<String> statusResponse = restTemplate.getForEntity(
            baseUrl + "/" + meetingId + "/status", String.class);
        
        ApiResponse<MeetingStatusResponse> statusApiResponse = objectMapper.readValue(
            statusResponse.getBody(), new TypeReference<ApiResponse<MeetingStatusResponse>>() {});
        
        assertEquals(2, statusApiResponse.getData().getMemberCount());
        assertEquals(2, statusApiResponse.getData().getMembers().size());
        
        System.out.println("✅ 다중 사용자 미팅 테스트 성공!");
    }

    @Test
    void 미팅_나가기_테스트() throws Exception {
        // Given - 미팅 입장
        String meetingId = "test-meeting-006";
        String userId = "user006";
        
        MeetingEnterRequest enterRequest = new MeetingEnterRequest();
        enterRequest.setUserId(userId);
        enterRequest.setUserName("나가기테스터");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<MeetingEnterRequest> enterEntity = new HttpEntity<>(enterRequest, headers);
        
        restTemplate.postForEntity(baseUrl + "/" + meetingId + "/enter", enterEntity, String.class);

        // When - 미팅 나가기
        ResponseEntity<String> leaveResponse = restTemplate.postForEntity(
            baseUrl + "/" + meetingId + "/leave?userId=" + userId, 
            null, String.class);

        // Then
        assertEquals(HttpStatus.OK, leaveResponse.getStatusCode());
        
        ApiResponse<Void> apiResponse = objectMapper.readValue(
            leaveResponse.getBody(), new TypeReference<ApiResponse<Void>>() {});
        assertTrue(apiResponse.isSuccess());
        assertEquals("미팅에서 성공적으로 나갔습니다.", apiResponse.getMessage());
        
        System.out.println("✅ 미팅 나가기 테스트 성공!");
    }
}