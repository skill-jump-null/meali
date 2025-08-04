pipeline {
    agent any
    
    environment {
        JAVA_HOME = tool('Java21')
        PATH = "${JAVA_HOME}/bin:${PATH}"
    }
    
    stages {
        stage('🔍 Checkout') {
            steps {
                checkout scm
                echo "Git 코드 체크아웃 완료"
            }
        }
        
        stage('☕ Java Setup') {
            steps {
                script {
                    def javaInstaller = tool name: 'Java21', type: 'jdk'
                    env.JAVA_HOME = javaInstaller
                    env.PATH = "${javaInstaller}/bin:${env.PATH}"
                }
                sh 'java -version'
                echo "Java 21 환경 설정 완료"
            }
        }
        
        stage('🏗️ Build') {
            steps {
                dir('meali_be') {
                    sh './gradlew clean build -x test'
                    echo "Gradle 빌드 완료"
                }
            }
        }
        
        stage('📦 Copy to Host') {
            steps {
                script {
                    // 기존 파일 백업
                    sh '''
                        if [ -d "/home/ubuntu/app/meali_be" ]; then
                            sudo rm -rf /home/ubuntu/app/meali_be_backup
                            sudo cp -r /home/ubuntu/app/meali_be /home/ubuntu/app/meali_be_backup
                        fi
                    '''
                    
                    // workspace 파일을 host로 복사
                    sh '''
                        sudo rm -rf /home/ubuntu/app/meali_be
                        sudo cp -r ${WORKSPACE}/meali_be /home/ubuntu/app/
                    '''
                    
                    // 🔧 소유권 수정 (핵심 추가 부분)
                    sh '''
                        sudo chown -R ubuntu:ubuntu /home/ubuntu/app/meali_be
                        sudo chmod -R 755 /home/ubuntu/app/meali_be
                    '''
                    
                    echo "파일 복사 및 소유권 설정 완료"
                }
            }
        }
        
        stage('🐳 Pre-Deploy Setup') {
            steps {
                script {
                    // 현재 실행 중인 이미지 백업
                    sh '''
                        if docker images | grep -q "meali_be_app:latest"; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag meali_be_app:latest meali_be_app:backup-${TIMESTAMP}
                            echo "현재 이미지를 backup-${TIMESTAMP}로 백업"
                        fi
                    '''
                }
            }
        }
        
        stage('🚀 Deploy') {
            steps {
                dir('/home/ubuntu/app/meali_be') {
                    script {
                        try {
                            // 기존 컨테이너 정지 및 제거
                            sh '''
                                if docker ps -q -f name=meali_be_app_1; then
                                    docker stop meali_be_app_1 || true
                                    docker rm meali_be_app_1 || true
                                fi
                            '''
                            
                            // Docker 빌드 및 실행
                            sh '''
                                docker-compose -f docker-compose.prod.yml build --no-cache
                                docker-compose -f docker-compose.prod.yml up -d
                            '''
                            
                            echo "Docker 배포 완료"
                        } catch (Exception e) {
                            echo "배포 실패: ${e.getMessage()}"
                            throw e
                        }
                    }
                }
            }
        }
        
        stage('🔍 Health Check') {
            steps {
                script {
                    // Health Check
                    def maxRetries = 12
                    def retryCount = 0
                    def healthCheckPassed = false
                    
                    while (retryCount < maxRetries && !healthCheckPassed) {
                        try {
                            sleep(10)
                            def response = sh(
                                script: 'curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/actuator/health',
                                returnStdout: true
                            ).trim()
                            
                            if (response == '200') {
                                echo "Health Check 성공 (응답 코드: ${response})"
                                healthCheckPassed = true
                            } else {
                                echo "Health Check 대기 중... (응답 코드: ${response}, 시도: ${retryCount + 1}/${maxRetries})"
                            }
                        } catch (Exception e) {
                            echo "Health Check 대기 중... (시도: ${retryCount + 1}/${maxRetries})"
                        }
                        retryCount++
                    }
                    
                    if (!healthCheckPassed) {
                        error "Health Check 실패 - 애플리케이션이 정상적으로 시작되지 않았습니다"
                    }
                }
            }
        }
        
        stage('🧹 Cleanup') {
            steps {
                script {
                    // 오래된 백업 이미지 정리 (최근 3개만 보관)
                    sh '''
                        BACKUP_IMAGES=$(docker images | grep "meali_be_app:backup-" | wc -l)
                        if [ $BACKUP_IMAGES -gt 3 ]; then
                            docker images | grep "meali_be_app:backup-" | tail -n +4 | awk '{print $1":"$2}' | xargs -r docker rmi
                            echo "오래된 백업 이미지 정리 완료"
                        fi
                    '''
                }
            }
        }
    }
    
    post {
        failure {
            script {
                echo "배포 실패 - 이전 버전으로 롤백 시도"
                
                // 최신 백업 이미지로 롤백
                sh '''
                    LATEST_BACKUP=$(docker images | grep "meali_be_app:backup-" | head -n 1 | awk '{print $1":"$2}')
                    if [ ! -z "$LATEST_BACKUP" ]; then
                        echo "롤백 대상: $LATEST_BACKUP"
                        
                        # 실패한 컨테이너 정리
                        docker stop meali_be_app_1 || true
                        docker rm meali_be_app_1 || true
                        
                        # 백업 이미지를 latest로 태깅
                        docker tag $LATEST_BACKUP meali_be_app:latest
                        
                        # 컨테이너 재시작
                        cd /home/ubuntu/app/meali_be
                        docker-compose -f docker-compose.prod.yml up -d
                        
                        echo "이전 버전으로 롤백 완료"
                    else
                        echo "롤백할 백업 이미지가 없습니다"
                    fi
                '''
            }
        }
        always {
            echo "빌드 파이프라인 완료"
        }
    }
}
