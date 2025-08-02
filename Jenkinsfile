pipeline {
    agent any
    
    environment {
        BACKUP_DIR = '/tmp/backup'
        APP_NAME = 'meali_be_app'
        HEALTH_CHECK_URL = 'http://localhost:8080/actuator/health'
    }
    
    stages {
        stage('🔍 Checkout') {
            steps {
                echo '=== Git Checkout Completed ==='
                script {
                    sh 'pwd && ls -la'
                    sh 'git status'
                    echo 'Using Jenkins workspace for build'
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
                        fi
                        
                        # Java 21 환경 설정
                        export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                        export PATH=$JAVA_HOME/bin:$PATH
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
                        sh '''
                            # Java 21 환경 설정
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            
                            # gradlew 권한 설정 및 빌드
                            chmod +x ./gradlew
                            ./gradlew clean build -x test
                            
                            # 빌드 결과 확인
                            ls -la build/libs/
                        '''
                        echo 'Build completed successfully'
                    }
                }
            }
        }
        
        stage('📦 Copy to Host') {
            steps {
                echo '=== Copying build files to host ==='
                script {
                    sh '''
                        # 호스트 마운트 확인
                        ls -la /host_app/
                        
                        # 빌드된 파일들을 호스트로 복사
                        cp -r ${WORKSPACE}/meali_be/* /host_app/meali_be/
                        
                        # 복사 완료 확인
                        ls -la /host_app/meali_be/build/libs/
                    '''
                }
            }
        }
        
        stage('🐳 Pre-Deploy Setup') {
            steps {
                echo '=== Pre-Deploy Setup ==='
                script {
                    sh '''
                        cd /host_app/meali_be
                        
                        # 백업 디렉토리 생성
                        mkdir -p ${BACKUP_DIR}
                        
                        # 현재 실행중인 이미지 백업
                        CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep ${APP_NAME} | head -1)
                        if [ ! -z "$CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $CURRENT_IMAGE ${APP_NAME}:backup_$TIMESTAMP
                            echo "Current image backed up as: ${APP_NAME}:backup_$TIMESTAMP"
                        else
                            echo "No existing image found to backup"
                        fi
                    '''
                }
            }
        }
        
        stage('🚀 Deploy') {
            steps {
                echo '=== Docker Deployment ==='
                script {
                    sh '''
                        cd /host_app/meali_be
                        
                        # 1. 새 Docker 이미지 빌드
                        echo "Building new Docker image..."
                        docker build -t ${APP_NAME}:latest .
                        
                        # 2. 기존 컨테이너 중지 및 제거
                        echo "Stopping existing container..."
                        docker stop ${APP_NAME}_1 || true
                        docker rm ${APP_NAME}_1 || true
                        
                        # 3. 새 컨테이너 시작
                        echo "Starting new container..."
                        docker run -d \\
                            --name ${APP_NAME}_1 \\
                            --env-file .env.prod \\
                            -p 8080:8080 \\
                            --restart unless-stopped \\
                            ${APP_NAME}:latest
                        
                        echo "Container started successfully"
                    '''
                }
            }
        }
        
        stage('🔍 Health Check') {
            steps {
                echo '=== Health Check ==='
                script {
                    sh '''
                        echo "Waiting for application to start..."
                        sleep 20
                        
                        # Health Check 반복 (최대 2분)
                        for i in {1..12}; do
                            # 먼저 기본 경로 시도
                            if curl -f http://localhost:8080/health; then
                                echo "✅ Health check passed!"
                                echo "🎉 Deployment completed successfully!"
                                exit 0
                            # actuator 경로 시도
                            elif curl -f http://localhost:8080/actuator/health; then
                                echo "✅ Health check passed!"
                                echo "🎉 Deployment completed successfully!"
                                exit 0
                            # 루트 경로 시도
                            elif curl -f http://localhost:8080/; then
                                echo "✅ Health check passed!"
                                echo "🎉 Deployment completed successfully!"
                                exit 0
                            fi
                            echo "Health check attempt $i/12 failed, retrying in 10 seconds..."
                            sleep 10
                        done
                        
                        echo "❌ Health check failed after 2 minutes"
                        exit 1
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
                        OLD_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "${APP_NAME}:backup_" | tail -n +4)
                        if [ ! -z "$OLD_IMAGES" ]; then
                            echo "Removing old backup images..."
                            echo "$OLD_IMAGES" | xargs docker rmi || true
                        fi
                        
                        # dangling 이미지 정리
                        docker image prune -f
                        
                        echo "Cleanup completed"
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
                    cd /host_app/meali_be || exit 0
                    
                    # 최신 백업 이미지 찾기
                    LATEST_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep '${APP_NAME}:backup_' | head -1)
                    
                    if [ ! -z "$LATEST_BACKUP" ]; then
                        echo "🔄 Rolling back to: $LATEST_BACKUP"
                        
                        # 현재 컨테이너 중지 및 제거
                        docker stop ${APP_NAME}_1 || true
                        docker rm ${APP_NAME}_1 || true
                        
                        # 백업 이미지를 현재 태그로 복원
                        docker tag $LATEST_BACKUP ${APP_NAME}:latest
                        
                        # 롤백된 이미지로 컨테이너 시작 (MySQL 네트워크 연결)
                        docker run -d \\
                            --name ${APP_NAME}_1 \\
                            --env-file .env.prod \\
                            --network meali_be_default \\
                            -p 8080:8080 \\
                            --restart unless-stopped \\
                            ${APP_NAME}:latest
                        
                        echo "🔄 Rollback completed successfully"
                    else
                        echo "⚠️ No backup image found for rollback"
                    fi
                '''
            }
        }
        
        always {
            echo '=== Pipeline Completed ==='
            sh 'docker ps'
            sh 'docker images | grep ${APP_NAME} | head -5'
        }
    }
}
