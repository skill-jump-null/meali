pipeline {
    agent any
    
    environment {
        BACKUP_DIR = '/home/ubuntu/backup'
        COMPOSE_FILE = 'docker-compose.prod.yml'
        APP_NAME = 'meali_be_app'
        HEALTH_CHECK_URL = 'http://localhost:8080/actuator/health'
    }
    
    stages {
        stage('🔍 Checkout') {
            steps {
                echo '=== Git Checkout ==='
                script {
                    sh 'pwd && ls -la'
                    sh 'git status'
                    echo 'Git checkout completed - using Jenkins workspace'
                }
            }
        }
        
        stage('☕ Java Setup') {
            steps {
                echo '=== Java Setup ==='
                script {
                    sh '''
                        # Java 21 확인
                        if ! java -version 2>&1 | grep -q "21\\."; then
                            echo "Installing Java 21..."
                            cd /tmp
                            
                            # 기존 설치 정리
                            rm -rf /usr/lib/jvm/java-21-oracle
                            rm -f jdk-21_linux-x64_bin.tar.gz
                            
                            # Java 21 다운로드 및 설치
                            curl -L -o jdk-21_linux-x64_bin.tar.gz https://download.oracle.com/java/21/latest/jdk-21_linux-x64_bin.tar.gz
                            tar -xzf jdk-21_linux-x64_bin.tar.gz
                            mkdir -p /usr/lib/jvm
                            mv jdk-21.* /usr/lib/jvm/java-21-oracle
                            update-alternatives --install /usr/bin/java java /usr/lib/jvm/java-21-oracle/bin/java 1
                            update-alternatives --install /usr/bin/javac javac /usr/lib/jvm/java-21-oracle/bin/javac 1
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                        fi
                        java -version
                    '''
                }
            }
        }
        
        stage('🏗️ Build') {
            steps {
                echo '=== Gradle Build ==='
                dir("meali_be") {
                    script {
                        sh 'pwd && ls -la'
                        // Java 21 환경 설정
                        sh '''
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            java -version
                        '''
                        // gradlew 실행 권한 부여
                        sh 'chmod +x ./gradlew'
                        // Gradle 빌드 (Java 21 환경에서)
                        sh '''
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            ./gradlew clean build -x test
                        '''
                        echo 'Build completed successfully'
                    }
                }
            }
        }
        
        stage('📦 Copy to Host') {
            steps {
                echo '=== Copying files to host ==='
                script {
                    sh '''
                        # 호스트 마운트 디렉토리 확인
                        ls -la /host_app/ || echo "Host mount not available"
                        
                        # 빌드된 내용을 호스트로 복사
                        cp -r ${WORKSPACE}/meali_be/* /host_app/meali_be/ || echo "Copy completed with warnings"
                        
                        # 빌드 결과 확인
                        ls -la ${WORKSPACE}/meali_be/build/libs/
                    '''
                }
            }
        }
        
        stage('🐳 Pre-Deploy Setup') {
            steps {
                echo '=== Pre-Deploy Setup ==='
                script {
                    sh '''
                        # 마운트된 호스트 경로 사용
                        cd /host_app/meali_be
                        
                        # 백업 디렉토리 생성
                        mkdir -p /tmp/backup
                        
                        # 현재 실행중인 이미지 백업
                        CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep meali_be_app | head -1)
                        if [ ! -z "$CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $CURRENT_IMAGE meali_be_app:backup_$TIMESTAMP
                            echo "Current image backed up as: meali_be_app:backup_$TIMESTAMP"
                        fi
                    '''
                }
            }
        }
        
        stage('🔄 Blue-Green Deploy') {
            steps {
                echo '=== Blue-Green Deployment ==='
                script {
                    sh '''
                        # 마운트된 호스트 경로 사용
                        cd /host_app/meali_be
                        
                        # 1. 새 이미지 빌드
                        echo 'Building new Docker image...'
                        docker compose -f docker-compose.prod.yml build --no-cache
                        
                        # 2. 새 컨테이너를 다른 포트로 실행 (Green)
                        echo 'Starting new container on port 8082...'
                        sed 's/8080:8080/8082:8080/g' docker-compose.prod.yml > docker-compose.green.yml
                        sed -i 's/meali_be_app_1/meali_be_app_green/g' docker-compose.green.yml
                        
                        # Green 컨테이너 시작
                        docker compose -f docker-compose.green.yml up -d
                        
                        # 3. Health Check (Green)
                        echo 'Performing health check on Green environment...'
                        sleep 15
                        
                        for i in {1..12}; do
                            if curl -f http://localhost:8082/actuator/health; then
                                echo "Health check passed!"
                                break
                            fi
                            if [ $i -eq 12 ]; then
                                echo "Health check failed"
                                exit 1
                            fi
                            echo "Health check attempt $i/12 failed, retrying..."
                            sleep 10
                        done
                        
                        # 4. 트래픽 전환 (Blue -> Green)
                        echo 'Switching traffic from Blue to Green...'
                        docker compose -f docker-compose.prod.yml down
                        
                        # Green을 Blue 포트로 변경
                        docker stop meali_be_app_green || true
                        docker rm meali_be_app_green || true
                        
                        # 새 이미지로 원래 컨테이너 시작
                        docker compose -f docker-compose.prod.yml up -d
                        
                        # 임시 파일 정리
                        rm -f docker-compose.green.yml
                        
                        # 5. 최종 Health Check
                        echo 'Final health check on production port...'
                        sleep 10
                        curl -f http://localhost:8080/actuator/health
                        echo 'Deployment completed successfully!'
                    '''
                }
            }
        }
        
        stage('🧹 Cleanup') {
            steps {
                echo '=== Cleanup Old Images ==='
                script {
                    sh '''
                        # 오래된 백업 이미지 정리 (최근 3개만 유지)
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
                sh '''
                    # 마운트된 호스트 경로 사용
                    cd /host_app/meali_be || exit 0
                    
                    # 롤백 수행
                    LATEST_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep 'meali_be_app:backup_' | head -1)
                    
                    if [ ! -z "$LATEST_BACKUP" ]; then
                        echo "Rolling back to: $LATEST_BACKUP"
                        
                        # 현재 컨테이너 중지
                        docker stop meali_be_app_1 || true
                        docker rm meali_be_app_1 || true
                        
                        # 백업 이미지를 현재 태그로 복원
                        docker tag $LATEST_BACKUP meali_be_app:latest
                        
                        # 롤백된 이미지로 컨테이너 시작
                        docker run -d \\
                            --name meali_be_app_1 \\
                            --env-file .env.prod \\
                            -p 8080:8080 \\
                            --restart unless-stopped \\
                            meali_be_app:latest
                        echo '🔄 Rollback completed'
                    else
                        echo '⚠️ No backup image found for rollback'
                    fi
                '''
            }
        }
        always {
            echo '=== Pipeline Completed ==='
            sh 'docker ps'
        }
    }
}
