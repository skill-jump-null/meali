pipeline {
    agent any
    
    environment {
        BACKUP_DIR = '/tmp/backup'
        APP_NAME = 'meali_be_app'
        DEPLOY_DIR = '/host_app/jenkins_deploy/meali_be'
    }
    
    stages {
        stage('🔍 Checkout') {
            steps {
                echo '=== Git Checkout Completed ==='
                script {
                    sh 'pwd && ls -la'
                    sh 'git status'
                }
            }
        }
        
        stage('☕ Java Setup') {
            steps {
                echo '=== Java Setup ==='
                script {
                    sh '''
                        if ! java -version 2>&1 | grep -q "21\\."; then
                            echo "Installing Java 21..."
                            cd /tmp
                            rm -rf /usr/lib/jvm/java-21-oracle
                            rm -f jdk-21_linux-x64_bin.tar.gz
                            curl -L -o jdk-21_linux-x64_bin.tar.gz https://download.oracle.com/java/21/latest/jdk-21_linux-x64_bin.tar.gz
                            tar -xzf jdk-21_linux-x64_bin.tar.gz
                            mkdir -p /usr/lib/jvm
                            mv jdk-21.* /usr/lib/jvm/java-21-oracle
                            update-alternatives --install /usr/bin/java java /usr/lib/jvm/java-21-oracle/bin/java 1
                            update-alternatives --install /usr/bin/javac javac /usr/lib/jvm/java-21-oracle/bin/javac 1
                        fi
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
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            chmod +x ./gradlew
                            ./gradlew clean build -x test
                            ls -la build/libs/
                        '''
                    }
                }
            }
        }
        
        stage('📦 Copy to Deployment Directory') {
            steps {
                echo '=== Copying build files to deployment directory ==='
                script {
                    sh '''
                        # Git 저장소와 완전히 분리된 배포 디렉토리 사용
                        rm -rf ${DEPLOY_DIR}/*
                        cp -r ${WORKSPACE}/meali_be/* ${DEPLOY_DIR}/
                        
                        # 소유권 설정 (1000:1000은 ubuntu UID:GID)
                        chown -R 1000:1000 ${DEPLOY_DIR}/
                        chmod -R 755 ${DEPLOY_DIR}/
                        
                        echo "=== Deployment directory contents ==="
                        ls -la ${DEPLOY_DIR}/
                        ls -la ${DEPLOY_DIR}/build/libs/
                    '''
                }
            }
        }
        
        stage('🐳 Pre-Deploy Setup') {
            steps {
                echo '=== Pre-Deploy Setup ==='
                script {
                    sh '''
                        cd ${DEPLOY_DIR}
                        mkdir -p ${BACKUP_DIR}
                        CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep ${APP_NAME} | head -1)
                        if [ ! -z "$CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $CURRENT_IMAGE ${APP_NAME}:backup_$TIMESTAMP
                            echo "Current image backed up as: ${APP_NAME}:backup_$TIMESTAMP"
                        fi
                    '''
                }
            }
        }

//         stage('🔧 Setup Infrastructure') {
//             steps {
//                 script {
//                     echo "🚀 Starting infrastructure services..."
//
//                     // 인프라 서비스 실행 (Redis, Kafka)
//                     sh '''
//                         cd ${WORKSPACE}
//
//                         # 네트워크 생성 (없으면 생성)
//                         docker network create meali_network || true
//
//                         # 인프라 서비스 실행
//                         COMPOSE_FILE=docker-compose.infra.yml docker compose up --detach
//
//                         # 서비스 헬스체크 대기
//                         echo "⏳ Waiting for services to be healthy..."
//                         sleep 30
//
//                         # Redis 연결 테스트
//                         docker exec meali_redis redis-cli ping
//
//                         # Kafka 연결 테스트
//                         docker exec meali_kafka kafka-broker-api-versions --bootstrap-server localhost:9092 | head -1
//                     '''
//                 }
//             }
//        }

        stage('🚀 Deploy') {
            steps {
                echo '=== Docker Deployment ==='
                script {
                    sh '''
                        cd ${DEPLOY_DIR}
                        echo "Building new Docker image..."
                        docker build -t ${APP_NAME}:latest .
                        
                        echo "Stopping existing container..."
                        docker stop ${APP_NAME}_1 || true
                        docker rm ${APP_NAME}_1 || true
                        
                        echo "Starting new container with host network..."
                        docker run -d \\
                            --name ${APP_NAME}_1 \\
                            --env-file .env.prod \\
                            --network host \\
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
                        sleep 30
                        
                        for i in {1..12}; do
                            echo "Health check attempt $i/12..."
                            if curl -f http://localhost:8080/actuator/health 2>/dev/null; then
                                echo "✅ Health check passed!"
                                echo "🎉 Deployment completed successfully!"
                                exit 0
                            elif curl -s http://localhost:8080/ 2>/dev/null; then
                                echo "✅ Application is responding!"
                                echo "🎉 Deployment completed successfully!"
                                exit 0
                            fi
                            echo "Retrying in 10 seconds..."
                            sleep 10
                        done
                        
                        echo "❌ Health check failed"
                        docker logs --tail 20 ${APP_NAME}_1
                        exit 1
                    '''
                }
            }
        }
        
        stage('🧹 Cleanup') {
            steps {
                echo '=== Cleanup ==='
                script {
                    sh '''
                        OLD_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "${APP_NAME}:backup_" | tail -n +4)
                        if [ ! -z "$OLD_IMAGES" ]; then
                            echo "Removing old backup images..."
                            echo "$OLD_IMAGES" | xargs docker rmi || true
                        fi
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
                    cd ${DEPLOY_DIR} || exit 0
                    LATEST_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep '${APP_NAME}:backup_' | head -1)
                    if [ ! -z "$LATEST_BACKUP" ]; then
                        echo "🔄 Rolling back to: $LATEST_BACKUP"
                        docker stop ${APP_NAME}_1 || true
                        docker rm ${APP_NAME}_1 || true
                        docker tag $LATEST_BACKUP ${APP_NAME}:latest
                        docker run -d \\
                            --name ${APP_NAME}_1 \\
                            --env-file .env.prod \\
                            --network host \\
                            --restart unless-stopped \\
                            ${APP_NAME}:latest
                        echo "🔄 Rollback completed"
                    else
                        echo "⚠️ No backup image found"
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
