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
     * 프로필 이미지 업로드 - if문 패턴
     */
    public String uploadProfileImage(MultipartFile file, String userId) {
        log.info("프로필 이미지 업로드 시작: userId={}, fileName={}, size={}",
                userId, file.getOriginalFilename(), file.getSize());

        // 입력값 검증
        if (file == null) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        // 파일 검증
        validateFile(file);

        // 업로드 디렉토리 생성
        Path uploadPath = createUploadDirectory();
        if (uploadPath == null) {
            log.error("업로드 디렉토리 생성 실패");
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 고유한 파일명 생성
        String fileName = generateUniqueFileName(file.getOriginalFilename(), userId);
        if (fileName == null || fileName.trim().isEmpty()) {
            log.error("파일명 생성 실패: userId={}", userId);
            throw new CustomException(ErrorCode.SERVER_001);
        }

        Path filePath = uploadPath.resolve(fileName);

        // 파일 저장
        if (!saveFile(file, filePath)) {
            log.error("파일 저장 실패: userId={}, filePath={}", userId, filePath);
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 접근 URL 생성
        String fileUrl = baseUrl + "/profile/" + fileName;

        log.info("프로필 이미지 업로드 완료: userId={}, fileName={}, url={}",
                userId, fileName, fileUrl);

        return fileUrl;
    }

    /**
     * 파일 검증 - if문 패턴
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

        // 파일명 확인
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_004);
        }

        // 파일 확장자 확인
        if (!isValidImageFile(originalFilename)) {
            throw new CustomException(ErrorCode.USER_004);
        }

        // Content-Type 확인
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new CustomException(ErrorCode.USER_004);
        }
    }

    /**
     * 유효한 이미지 파일인지 확인 - if문 패턴
     */
    private boolean isValidImageFile(String filename) {
        if (filename == null || filename.trim().isEmpty()) {
            return false;
        }

        String extension = getFileExtension(filename).toLowerCase();
        if (extension == null || extension.trim().isEmpty()) {
            return false;
        }

        return ALLOWED_EXTENSIONS.contains(extension);
    }

    /**
     * 파일 확장자 추출 - if문 패턴
     */
    private String getFileExtension(String filename) {
        if (filename == null || filename.trim().isEmpty()) {
            return "";
        }

        int lastDotIndex = filename.lastIndexOf('.');
        if (lastDotIndex == -1 || lastDotIndex == filename.length() - 1) {
            return "";
        }

        return filename.substring(lastDotIndex + 1);
    }

    /**
     * 업로드 디렉토리 생성 - if문 패턴
     */
    private Path createUploadDirectory() {
        if (uploadDirectory == null || uploadDirectory.trim().isEmpty()) {
            log.error("업로드 디렉토리 설정이 없음");
            throw new CustomException(ErrorCode.SERVER_001);
        }

        Path uploadPath = Paths.get(uploadDirectory, "profile");

        if (!Files.exists(uploadPath)) {
            if (!createDirectories(uploadPath)) {
                log.error("업로드 디렉토리 생성 실패: {}", uploadPath.toAbsolutePath());
                throw new CustomException(ErrorCode.SERVER_001);
            }
            log.info("업로드 디렉토리 생성: {}", uploadPath.toAbsolutePath());
        }

        return uploadPath;
    }

    /**
     * 디렉토리 생성 헬퍼 메서드
     */
    private boolean createDirectories(Path path) {
        if (path == null) {
            return false;
        }

        if (Files.exists(path)) {
            return true;
        }

        try {
            Files.createDirectories(path);
            return Files.exists(path);
        } catch (IOException e) {
            log.error("디렉토리 생성 중 IOException 발생: {}, error={}", path, e.getMessage());
            return false;
        }
    }

    /**
     * 고유한 파일명 생성 - if문 패턴
     */
    private String generateUniqueFileName(String originalFilename, String userId) {
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            log.error("원본 파일명이 없음");
            return null;
        }
        if (userId == null || userId.trim().isEmpty()) {
            log.error("사용자 ID가 없음");
            return null;
        }

        String extension = getFileExtension(originalFilename);
        if (extension == null || extension.trim().isEmpty()) {
            log.error("파일 확장자를 찾을 수 없음: {}", originalFilename);
            return null;
        }

        String uuid = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();

        return String.format("%s_%d_%s.%s", userId, timestamp, uuid, extension);
    }

    /**
     * 파일 저장 헬퍼 메서드 - if문 패턴
     */
    private boolean saveFile(MultipartFile file, Path filePath) {
        if (file == null || filePath == null) {
            return false;
        }

        try {
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return Files.exists(filePath);
        } catch (IOException e) {
            log.error("파일 저장 중 IOException 발생: {}, error={}", filePath, e.getMessage());
            return false;
        }
    }

    /**
     * 파일 삭제 - if문 패턴
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            return;
        }

        if (!fileUrl.startsWith(baseUrl)) {
            return;
        }

        String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        if (fileName == null || fileName.trim().isEmpty()) {
            log.warn("파일명 추출 실패: url={}", fileUrl);
            return;
        }

        Path filePath = Paths.get(uploadDirectory, "profile", fileName);

        if (Files.exists(filePath)) {
            if (!deleteFileFromPath(filePath)) {
                log.warn("파일 삭제 실패: {}", fileName);
            } else {
                log.info("파일 삭제 완료: {}", fileName);
            }
        }
    }

    /**
     * 파일 삭제 헬퍼 메서드
     */
    private boolean deleteFileFromPath(Path filePath) {
        if (filePath == null || !Files.exists(filePath)) {
            return false;
        }

        try {
            Files.delete(filePath);
            return !Files.exists(filePath);
        } catch (IOException e) {
            log.warn("파일 삭제 중 IOException 발생: {}, error={}", filePath, e.getMessage());
            return false;
        }
    }

    /**
     * 업로드된 파일이 실제로 존재하는지 확인 - if문 패턴
     */
    public boolean fileExists(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            return false;
        }

        if (!fileUrl.startsWith(baseUrl)) {
            return false;
        }

        String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        if (fileName == null || fileName.trim().isEmpty()) {
            return false;
        }

        Path filePath = Paths.get(uploadDirectory, "profile", fileName);
        return Files.exists(filePath);
    }
}