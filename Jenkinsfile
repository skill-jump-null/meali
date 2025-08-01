pipeline {
    agent any
    
    environment {
        PROJECT_DIR = '/home/ubuntu/app'
        BACKUP_DIR = '/home/ubuntu/backup'
        COMPOSE_FILE = 'docker-compose.prod.yml'
        APP_NAME = 'meali_be_app'
        HEALTH_CHECK_URL = 'http://localhost:8080/actuator/health'
    }
    
    stages {
        stage('🔍 Checkout') {
            steps {
                echo '=== Git Checkout ==='
                dir("${PROJECT_DIR}") {
                    script {
                        sh 'pwd && ls -la'
                        sh 'git status'
                        sh 'git pull origin master'
                        echo 'Git pull completed successfully'
                    }
                }
            }
        }
        
        stage('🏗️ Build') {
            steps {
                echo '=== Gradle Build ==='
                dir("${PROJECT_DIR}/meali_be") {
                    script {
                        sh 'pwd && ls -la'
                        sh './gradlew clean build -x test'
                        echo 'Build completed successfully'
                    }
                }
            }
        }
        
        stage('🐳 Pre-Deploy Setup') {
            steps {
                echo '=== Pre-Deploy Setup ==='
                script {
                    // 백업 디렉토리 생성
                    sh "mkdir -p ${BACKUP_DIR}"
                    
                    // 현재 실행중인 이미지 백업
                    def currentImage = sh(
                        script: "docker images --format '{{.Repository}}:{{.Tag}}' | grep meali_be_app | head -1",
                        returnStdout: true
                    ).trim()
                    
                    if (currentImage) {
                        def timestamp = sh(script: 'date +%Y%m%d_%H%M%S', returnStdout: true).trim()
                        sh "docker tag ${currentImage} meali_be_app:backup_${timestamp}"
                        echo "Current image backed up as: meali_be_app:backup_${timestamp}"
                    }
                }
            }
        }
        
        stage('🔄 Blue-Green Deploy') {
            steps {
                echo '=== Blue-Green Deployment ==='
                dir("${PROJECT_DIR}/meali_be") {
                    script {
                        try {
                            // 1. 새 이미지 빌드
                            echo 'Building new Docker image...'
                            sh "docker-compose -f ${COMPOSE_FILE} build --no-cache"
                            
                            // 2. 새 컨테이너를 다른 포트로 실행 (Green)
                            echo 'Starting new container on port 8081...'
                            sh '''
                                # Green 환경용 임시 compose 파일 생성
                                sed 's/8080:8080/8081:8080/g' docker-compose.prod.yml > docker-compose.green.yml
                                sed -i 's/meali_be_app_1/meali_be_app_green/g' docker-compose.green.yml
                                
                                # Green 컨테이너 시작
                                docker-compose -f docker-compose.green.yml up -d
                            '''
                            
                            // 3. Health Check (Green)
                            echo 'Performing health check on Green environment...'
                            def healthCheckPassed = false
                            def maxRetries = 12 // 2분 대기 (10초 * 12)
                            
                            for (int i = 0; i < maxRetries; i++) {
                                sleep(10)
                                def exitCode = sh(
                                    script: 'curl -f http://localhost:8081/actuator/health || exit 1',
                                    returnStatus: true
                                )
                                if (exitCode == 0) {
                                    healthCheckPassed = true
                                    echo 'Health check passed!'
                                    break
                                }
                                echo "Health check attempt ${i+1}/${maxRetries} failed, retrying..."
                            }
                            
                            if (!healthCheckPassed) {
                                error('Health check failed on Green environment')
                            }
                            
                            // 4. 트래픽 전환 (Blue -> Green)
                            echo 'Switching traffic from Blue to Green...'
                            sh '''
                                # Blue 컨테이너 중지
                                docker-compose -f docker-compose.prod.yml down
                                
                                # Green을 Blue 포트로 변경
                                docker stop meali_be_app_green || true
                                docker rm meali_be_app_green || true
                                
                                # 새 이미지로 원래 컨테이너 시작
                                docker-compose -f docker-compose.prod.yml up -d
                                
                                # 임시 파일 정리
                                rm -f docker-compose.green.yml
                            '''
                            
                            // 5. 최종 Health Check
                            echo 'Final health check on production port...'
                            sleep(10)
                            sh 'curl -f http://localhost:8080/actuator/health'
                            echo 'Deployment completed successfully!'
                            
                        } catch (Exception e) {
                            echo "Deployment failed: ${e.getMessage()}"
                            throw e
                        }
                    }
                }
            }
        }
        
        stage('🧹 Cleanup') {
            steps {
                echo '=== Cleanup Old Images ==='
                script {
                    // 오래된 백업 이미지 정리 (최근 3개만 유지)
                    sh '''
                        OLD_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "meali_be_app:backup_" | tail -n +4)
                        if [ ! -z "$OLD_IMAGES" ]; then
                            echo "Removing old backup images: $OLD_IMAGES"
                            echo "$OLD_IMAGES" | xargs docker rmi || true
                        fi
                        
                        # dangling 이미지 정리
                        docker image prune -f
                    '''
                }
            }
        }
    }
    
    post {
        success {
            echo '🎉 Deployment completed successfully!'
            script {
                def commitHash = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                def commitMsg = sh(script: 'git log -1 --pretty=%B', returnStdout: true).trim()
                echo "✅ Successfully deployed commit: ${commitHash}"
                echo "📝 Commit message: ${commitMsg}"
            }
        }
        failure {
            echo '❌ Deployment failed! Starting rollback...'
            script {
                dir("${PROJECT_DIR}/meali_be") {
                    // 롤백 수행
                    def latestBackup = sh(
                        script: "docker images --format '{{.Repository}}:{{.Tag}}' | grep 'meali_be_app:backup_' | head -1",
                        returnStdout: true
                    ).trim()
                    
                    if (latestBackup) {
                        echo "Rolling back to: ${latestBackup}"
                        sh """
                            # 현재 컨테이너 중지
                            docker-compose -f ${COMPOSE_FILE} down || true
                            
                            # 백업 이미지를 현재 태그로 복원
                            docker tag ${latestBackup} meali_be_app:latest
                            
                            # 롤백된 이미지로 컨테이너 시작
                            docker-compose -f ${COMPOSE_FILE} up -d
                        """
                        echo '🔄 Rollback completed'
                    } else {
                        echo '⚠️ No backup image found for rollback'
                    }
                }
            }
        }
        always {
            echo '=== Pipeline Completed ==='
            sh 'docker ps'
        }
    }
}
