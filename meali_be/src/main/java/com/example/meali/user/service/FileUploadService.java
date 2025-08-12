package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.ObjectCannedACL;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * 파일 업로드 서비스 (로컬/S3 통합)
 * 설정값(file.storage.type)에 따라 로컬 스토리지 또는 S3를 선택적으로 사용
 */
@Slf4j
@Service
public class FileUploadService {

    // ========== 기존 설정값 유지 ==========
    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList("jpg", "jpeg", "png", "gif", "webp");
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    @Value("${file.upload.directory:uploads}")
    private String uploadDirectory;

    @Value("${file.upload.base-url:http://localhost:8080}")
    private String baseUrl;

    // ========== S3 관련 설정 추가 ==========
    @Value("${file.storage.type:local}")
    private String storageType; // local 또는 s3

    @Value("${aws.s3.bucket:}")
    private String s3BucketName;

    @Value("${aws.s3.region:}")
    private String s3Region;

    // S3Client는 S3Config에서 조건부로 생성 (required=false로 에러 방지)
    @Autowired(required = false)
    private S3Client s3Client;

    /** 프로필 이미지 업로드 (storageType 설정값에 따라 로컬 또는 S3에 업로드) */
    public String uploadProfileImage(MultipartFile file, String userId) {
        log.info("프로필 이미지 업로드 시작: userId={}, fileName={}, size={}, storage={}",
                userId, file.getOriginalFilename(), file.getSize(), storageType);

        // 기존 입력값 검증 로직 유지
        validateInputs(file, userId);
        validateImageFile(file);

        // 스토리지 타입에 따라 분기 처리
        String imageUrl;
        if ("s3".equals(storageType)) {
            imageUrl = uploadProfileImageToS3(file, userId);
        } else {
            imageUrl = uploadProfileImageToLocal(file, userId);
        }

        log.info("프로필 이미지 업로드 완료: userId={}, url={}", userId, imageUrl);
        return imageUrl;
    }

    /** S3에 프로필 이미지 업로드 (공개 읽기 권한으로 업로드하여 직접 URL 접근 가능) */
    private String uploadProfileImageToS3(MultipartFile file, String userId) {
        // S3Client 사용 가능 여부 확인
        if (s3Client == null) {
            log.error("S3Client가 초기화되지 않았습니다. S3 설정을 확인하세요.");
            throw new CustomException(ErrorCode.S3_001);
        }

        // 버킷 설정 확인
        if (s3BucketName == null || s3BucketName.trim().isEmpty()) {
            log.error("S3 버킷 이름이 설정되지 않았습니다.");
            throw new CustomException(ErrorCode.S3_005);
        }

        String fileName = generateUniqueFileName(file.getOriginalFilename(), userId);
        String key = "profiles/users/" + fileName; // S3 객체 키 (경로)

        try {
            // S3 업로드 요청 생성
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(s3BucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .acl(ObjectCannedACL.PUBLIC_READ) // 프로필 이미지는 공개
                    .build();

            // S3에 파일 업로드
            s3Client.putObject(putRequest,
                    RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

            // 공개 URL 생성 및 반환
            String publicUrl = String.format("https://%s.s3.%s.amazonaws.com/%s",
                    s3BucketName, s3Region, key);

            log.info("S3 업로드 성공: key={}", key);
            return publicUrl;

        } catch (IOException e) {
            log.error("파일 읽기 실패: userId={}", userId, e);
            throw new CustomException(ErrorCode.FILE_004);
        } catch (Exception e) {
            log.error("S3 업로드 실패: userId={}, key={}", userId, key, e);
            throw new CustomException(ErrorCode.S3_002);
        }
    }

    /** 로컬에 프로필 이미지 업로드 */
    private String uploadProfileImageToLocal(MultipartFile file, String userId) {
        // 업로드 디렉토리 생성
        Path uploadPath = createUploadDirectory();
        if (uploadPath == null) {
            log.error("업로드 디렉토리 생성 실패");
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 고유한 파일명 생성
        String fileName = generateUniqueFileName(file.getOriginalFilename(), userId);
        Path filePath = uploadPath.resolve(fileName);

        // 파일 저장
        if (!saveFile(file, filePath)) {
            log.error("파일 저장 실패: userId={}, filePath={}", userId, filePath);
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 접근 URL 생성
        String fileUrl = baseUrl + "/uploads/profile/" + fileName;
        log.info("로컬 업로드 성공: fileName={}", fileName);

        return fileUrl;
    }

    /** 파일 삭제 (로컬/S3 공통) - S3 URL도 처리 가능 */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            return;
        }

        // S3 URL인지 확인 (https://버킷명.s3.리전.amazonaws.com/키)
        if (fileUrl.contains(".s3.") && fileUrl.contains(".amazonaws.com/")) {
            deleteFileFromS3(fileUrl);
        } else if (fileUrl.startsWith(baseUrl)) {
            deleteFileFromLocal(fileUrl);
        } else {
            log.warn("알 수 없는 파일 URL 형식: {}", fileUrl);
        }
    }

    /** S3에서 파일 삭제 */
    private void deleteFileFromS3(String fileUrl) {
        if (s3Client == null) {
            throw new CustomException(ErrorCode.S3_001);
        }

        try {
            // URL에서 S3 키 추출 (https://bucket.s3.region.amazonaws.com/key → key)
            String key = fileUrl.substring(fileUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length());

            s3Client.deleteObject(builder -> builder.bucket(s3BucketName).key(key));
            log.info("S3 파일 삭제 완료: key={}", key);

        } catch (Exception e) {
            log.warn("S3 파일 삭제 실패: url={}", fileUrl, e);
            throw new CustomException(ErrorCode.S3_003);
        }
    }

    /** 로컬에서 파일 삭제 */
    private void deleteFileFromLocal(String fileUrl) {
        String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        if (fileName.trim().isEmpty()) {
            log.warn("파일명 추출 실패: url={}", fileUrl);
            return;
        }

        Path filePath = Paths.get(uploadDirectory, "profile", fileName);
        if (Files.exists(filePath)) {
            if (!deleteFileFromPath(filePath)) {
                log.error("로컬 파일 삭제 실패: {}", fileName);
                throw new CustomException(ErrorCode.FILE_005);
            } else {
                log.info("로컬 파일 삭제 완료: {}", fileName);
            }
        }
    }

    /** 파일 존재 여부 확인 */
    public boolean fileExists(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            return false;
        }

        // S3 URL인지 로컬 URL인지 확인하여 분기
        if (fileUrl.contains(".s3.") && fileUrl.contains(".amazonaws.com/")) {
            return fileExistsInS3(fileUrl);
        } else if (fileUrl.startsWith(baseUrl)) {
            return fileExistsInLocal(fileUrl);
        }

        return false;
    }

    /** S3에서 파일 존재 여부 확인 */
    private boolean fileExistsInS3(String fileUrl) {
        if (s3Client == null) {
            return false;
        }

        try {
            String key = fileUrl.substring(fileUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length());
            s3Client.headObject(builder -> builder.bucket(s3BucketName).key(key));
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** 로컬에서 파일 존재 여부 확인 */
    private boolean fileExistsInLocal(String fileUrl) {
        String fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
        if (fileName.trim().isEmpty()) {
            return false;
        }

        Path filePath = Paths.get(uploadDirectory, "profile", fileName);
        return Files.exists(filePath);
    }

    // ========== 헬퍼 메서드 ===============

    // 입력값 검증 (파일과 사용자 ID)
    private void validateInputs(MultipartFile file, String userId) {
        if (file == null) {
            throw new CustomException(ErrorCode.FILE_001);
        }
        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
    }

    // 이미지 파일 검증
    private void validateImageFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new CustomException(ErrorCode.FILE_001);
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new CustomException(ErrorCode.FILE_003);
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            throw new CustomException(ErrorCode.FILE_008);
        }

        if (!isValidImageFile(originalFilename)) {
            throw new CustomException(ErrorCode.FILE_002);
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new CustomException(ErrorCode.USER_004);
        }
    }

    // 유효한 이미지 파일인지 확인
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

    // 파일 확장자 추출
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

    // 업로드 디렉토리 생성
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

    // 디렉토리 생성 헬퍼 메서드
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

    // 고유한 파일명 생성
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

    // 파일 저장 헬퍼 메서드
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

    // 파일 삭제 헬퍼 메서드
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
}