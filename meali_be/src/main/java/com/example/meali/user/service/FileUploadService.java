package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * 파일 업로드 처리 서비스
 * - 프로필 이미지 업로드 및 관리
 */
@Slf4j
@Service
public class FileUploadService {

    // 허용되는 이미지 파일 확장자
    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList("jpg", "jpeg", "png", "gif", "webp");

    // 최대 파일 크기 (5MB)
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    @Value("${file.upload.directory:${user.home}/meali/uploads}")
    private String uploadDirectory;

    @Value("${file.upload.base-url:http://localhost:8080/uploads}")
    private String baseUrl;

    /**
     * 프로필 이미지 업로드
     *
     * @param file 업로드할 이미지 파일
     * @param userId 사용자 ID
     * @return 업로드된 파일의 접근 URL
     */
    public String uploadProfileImage(MultipartFile file, String userId) {
        log.info("프로필 이미지 업로드 시작: userId={}, fileName={}, size={}",
                userId, file.getOriginalFilename(), file.getSize());

        // 파일 검증
        validateFile(file);

        try {
            // 업로드 디렉토리 생성
            Path uploadPath = createUploadDirectory();

            // 고유한 파일명 생성
            String fileName = generateUniqueFileName(file.getOriginalFilename(), userId);
            Path filePath = uploadPath.resolve(fileName);

            // 파일 저장
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // 접근 URL 생성
            String fileUrl = baseUrl + "/profile/" + fileName;

            log.info("프로필 이미지 업로드 완료: userId={}, fileName={}, url={}",
                    userId, fileName, fileUrl);

            return fileUrl;

        } catch (IOException e) {
            log.error("파일 업로드 실패: userId={}, error={}", userId, e.getMessage());
            throw new CustomException(ErrorCode.SERVER_001);
        }
    }

    /**
     * 파일 검증
     */
    private void validateFile(MultipartFile file) {
        // 파일이 비어있는지 확인
        if (file.isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        // 파일 크기 확인
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new CustomException(ErrorCode.USER_003);
        }

        // 파일 확장자 확인
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !isValidImageFile(originalFilename)) {
            throw new CustomException(ErrorCode.USER_004);
        }

        // Content-Type 확인
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new CustomException(ErrorCode.USER_004);
        }
    }

    /**
     * 유효한 이미지 파일인지 확인
     */
    private boolean isValidImageFile(String filename) {
        String extension = getFileExtension(filename).toLowerCase();
        return ALLOWED_EXTENSIONS.contains(extension);
    }

    /**
     * 파일 확장자 추출
     */
    private String getFileExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf('.');
        if (lastDotIndex == -1) {
            return "";
        }
        return filename.substring(lastDotIndex + 1);
    }

    /**
     * 업로드 디렉토리 생성
     */
    private Path createUploadDirectory() throws IOException {
        Path uploadPath = Paths.get(uploadDirectory, "profile");

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
            log.info("업로드 디렉토리 생성: {}", uploadPath.toAbsolutePath());
        }

        return uploadPath;
    }

    /**
     * 고유한 파일명 생성
     * 형식: userId_timestamp_uuid.확장자
     */
    private String generateUniqueFileName(String originalFilename, String userId) {
        String extension = getFileExtension(originalFilename);
        String uuid = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();

        return String.format("%s_%d_%s.%s", userId, timestamp, uuid, extension);
    }

    /**
     * 파일 삭제 (기존 프로필 이미지 교체 시 사용)
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith(baseUrl)) {
            return;
        }

        try {
            // URL에서 파일명 추출
            String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
            Path filePath = Paths.get(uploadDirectory, "profile", fileName);

            if (Files.exists(filePath)) {
                Files.delete(filePath);
                log.info("파일 삭제 완료: {}", fileName);
            }

        } catch (IOException e) {
            log.warn("파일 삭제 실패: url={}, error={}", fileUrl, e.getMessage());
            // 파일 삭제 실패는 치명적이지 않으므로 예외를 던지지 않음
        }
    }

    /**
     * 업로드된 파일이 실제로 존재하는지 확인
     */
    public boolean fileExists(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith(baseUrl)) {
            return false;
        }

        try {
            String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
            Path filePath = Paths.get(uploadDirectory, "profile", fileName);
            return Files.exists(filePath);
        } catch (Exception e) {
            log.warn("파일 존재 확인 실패: url={}, error={}", fileUrl, e.getMessage());
            return false;
        }
    }
}