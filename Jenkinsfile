pipeline {
    agent any
    
    environment {
        BACKUP_DIR = '/tmp/backup'
        BE_APP_NAME = 'meali_be_app'
        WS_APP_NAME = 'meali_websocket_app'
        FE_APP_NAME = 'meali-fe'
        BE_DEPLOY_DIR = '/host_app/jenkins_deploy/meali_be'
        WS_DEPLOY_DIR = '/host_app/jenkins_deploy/meali_websocket'
        FE_DEPLOY_DIR = '/host_app/jenkins_deploy/meali_fe'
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

        stage('📦 Node.js Setup') {
            steps {
                echo '=== Node.js Setup ==='
                script {
                    sh '''
                        if ! node --version 2>&1 | grep -q "v20\\."; then
                            echo "Installing Node.js 20..."
                            curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
                            apt-get install -y nodejs
                        fi
                        node --version
                        npm --version
                    '''
                }
            }
        }

        stage('🏗️ Build Backend') {
            steps {
                echo '=== Building meali_be ==='
                dir("meali_be") {
                    script {
                        sh '''
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            chmod +x ./gradlew
                            ./gradlew clean build -x test --no-daemon
                            ls -la build/libs/
                        '''
                    }
                }
            }
        }

        stage('🏗️ Build WebSocket') {
            steps {
                echo '=== Building meali_websocket ==='
                dir("meali_websocket/chat-service") {
                    script {
                        sh '''
                            export JAVA_HOME=/usr/lib/jvm/java-21-oracle
                            export PATH=$JAVA_HOME/bin:$PATH
                            chmod +x ./gradlew
                            ./gradlew clean build -x test --no-daemon
                            ls -la build/libs/
                        '''
                    }
                }
            }
        }

        stage('🏗️ Build Frontend') {
            steps {
                echo '=== Building meali_fe ==='
                dir("meali_fe/meali") {
                    script {
                        sh '''
                            echo "Installing dependencies..."
                            npm ci
                            
                            echo "Building frontend..."
                            npm run build
                            
                            echo "Build output:"
                            ls -la dist/
                        '''
                    }
                }
            }
        }

        stage('📦 Copy to Deployment Directories') {
            parallel {
                stage('Copy Backend') {
                    steps {
                        echo '=== Copying meali_be to deployment directory ==='
                        script {
                            sh '''
                                rm -rf ${BE_DEPLOY_DIR}/*
                                cp -r ${WORKSPACE}/meali_be/* ${BE_DEPLOY_DIR}/
                                chown -R 1000:1000 ${BE_DEPLOY_DIR}/
                                chmod -R 755 ${BE_DEPLOY_DIR}/
                                echo "=== Backend deployment directory contents ==="
                                ls -la ${BE_DEPLOY_DIR}/
                            '''
                        }
                    }
                }
                stage('Copy WebSocket') {
                    steps {
                        echo '=== Copying meali_websocket to deployment directory ==='
                        script {
                            sh '''
                                mkdir -p ${WS_DEPLOY_DIR}
                                rm -rf ${WS_DEPLOY_DIR}/*
                                cp -r ${WORKSPACE}/meali_websocket/chat-service/* ${WS_DEPLOY_DIR}/
                                chown -R 1000:1000 ${WS_DEPLOY_DIR}/
                                chmod -R 755 ${WS_DEPLOY_DIR}/
                                echo "=== WebSocket deployment directory contents ==="
                                ls -la ${WS_DEPLOY_DIR}/
                            '''
                        }
                    }
                }
                stage('Copy Frontend') {
                    steps {
                        echo '=== Copying meali_fe to deployment directory ==='
                        script {
                            sh '''
                                mkdir -p ${FE_DEPLOY_DIR}
                                rm -rf ${FE_DEPLOY_DIR}/*
                                cp -r ${WORKSPACE}/meali_fe/meali/* ${FE_DEPLOY_DIR}/
                                chown -R 1000:1000 ${FE_DEPLOY_DIR}/
                                chmod -R 755 ${FE_DEPLOY_DIR}/
                                echo "=== Frontend deployment directory contents ==="
                                ls -la ${FE_DEPLOY_DIR}/
                            '''
                        }
                    }
                }
            }
        }

        stage('🐳 Pre-Deploy Setup') {
            steps {
                echo '=== Pre-Deploy Setup ==='
                script {
                    sh '''
                        mkdir -p ${BACKUP_DIR}

                        # Backup BE image
                        BE_CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep ${BE_APP_NAME} | head -1)
                        if [ ! -z "$BE_CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $BE_CURRENT_IMAGE ${BE_APP_NAME}:backup_$TIMESTAMP
                            echo "Backend image backed up as: ${BE_APP_NAME}:backup_$TIMESTAMP"
                        fi

                        # Backup WS image
                        WS_CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep ${WS_APP_NAME} | head -1)
                        if [ ! -z "$WS_CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $WS_CURRENT_IMAGE ${WS_APP_NAME}:backup_$TIMESTAMP
                            echo "WebSocket image backed up as: ${WS_APP_NAME}:backup_$TIMESTAMP"
                        fi

                        # Backup FE image
                        FE_CURRENT_IMAGE=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep ${FE_APP_NAME} | head -1)
                        if [ ! -z "$FE_CURRENT_IMAGE" ]; then
                            TIMESTAMP=$(date +%Y%m%d_%H%M%S)
                            docker tag $FE_CURRENT_IMAGE ${FE_APP_NAME}:backup_$TIMESTAMP
                            echo "Frontend image backed up as: ${FE_APP_NAME}:backup_$TIMESTAMP"
                        fi
                    '''
                }
            }
        }

//        stage('🔧 Setup Infrastructure') {
//            steps {
//                script {
//                    echo "🚀 Starting infrastructure services..."
//
//                    // 인프라 서비스 실행 (Redis, Kafka)
//                    sh '''
//                        cd ${WORKSPACE}
//
//                        # 네트워크 생성 (없으면 생성)
//                        docker network create meali_network || true
//
//                        # 인프라 서비스 실행
//                        COMPOSE_FILE=docker-compose.infra.yml docker compose up --detach
//
//                        # 서비스 헬스체크 대기
//                        echo "⏳ Waiting for services to be healthy..."
//                        sleep 30
//
//                        # Redis 연결 테스트
//                        docker exec meali_redis redis-cli ping
//
//                        # Kafka 연결 테스트
//                        docker exec meali_kafka kafka-broker-api-versions --bootstrap-server localhost:9092 | head -1
//                    '''
//                }
//            }
//       }

        stage('🚀 Deploy Applications') {
            parallel {
                stage('Deploy Backend') {
                    steps {
                        echo '=== Deploying meali_be ==='
                        script {
                            sh '''
                                cd ${BE_DEPLOY_DIR}
                                echo "Building new Backend Docker image..."
                                docker build -t ${BE_APP_NAME}:latest .

                                echo "Stopping existing Backend container..."
                                docker stop ${BE_APP_NAME}_1 || true
                                docker rm ${BE_APP_NAME}_1 || true

                                echo "Starting new Backend container..."
                                docker run -d \\
                                    --name ${BE_APP_NAME}_1 \\
                                    --env-file .env.prod \\
                                    --network host \\
                                    --restart unless-stopped \\
                                    ${BE_APP_NAME}:latest

                                echo "Backend container started successfully"
                            '''
                        }
                    }
                }
                stage('Deploy WebSocket') {
                    steps {
                        echo '=== Deploying meali_websocket ==='
                        script {
                            sh '''
                                cd ${WS_DEPLOY_DIR}
                                echo "Building new WebSocket Docker image..."
                                docker build -t ${WS_APP_NAME}:latest .

                                echo "Stopping existing WebSocket container..."
                                docker stop ${WS_APP_NAME}_1 || true
                                docker rm ${WS_APP_NAME}_1 || true

                                echo "Starting new WebSocket container..."
                                docker run -d \\
                                    --name ${WS_APP_NAME}_1 \\
                                    --env-file .env.prod \\
                                    --network host \\
                                    --restart unless-stopped \\
                                    ${WS_APP_NAME}:latest

                                echo "WebSocket container started successfully"
                            '''
                        }
                    }
                }
                stage('Deploy Frontend') {
                    steps {
                        echo '=== Deploying meali_fe ==='
                        script {
                            sh '''
                                cd ${FE_DEPLOY_DIR}
                                echo "Building new Frontend Docker image..."
                                docker build --no-cache -t ${FE_APP_NAME}:latest .

                                echo "Stopping existing Frontend container..."
                                docker stop ${FE_APP_NAME} || true
                                docker rm ${FE_APP_NAME} || true

                                echo "Starting new Frontend container..."
                                docker run -d \\
                                    --name ${FE_APP_NAME} \\
                                    --network host \\
                                    --restart unless-stopped \\
                                    ${FE_APP_NAME}:latest

                                echo "Frontend container started successfully"
                            '''
                        }
                    }
                }
            }
        }

        stage('🔍 Health Check') {
            parallel {
                stage('Backend Health Check') {
                    steps {
                        echo '=== Backend Health Check ==='
                        script {
                            sh '''
                                echo "Waiting for Backend application to start..."
                                sleep 30

                                for i in {1..12}; do
                                    echo "Backend health check attempt $i/12..."
                                    if docker exec meali_be_app_1 curl -f http://localhost:8080/actuator/health 2>/dev/null; then
                                        echo "✅ Backend health check passed!"
                                        exit 0
                                    fi
                                    echo "Retrying in 10 seconds..."
                                    sleep 10
                                done

                                echo "❌ Backend health check failed"
                                docker logs --tail 20 meali_be_app_1
                                exit 1
                            '''
                        }
                    }
                }
                stage('WebSocket Health Check') {
                    steps {
                        echo '=== WebSocket Health Check ==='
                        script {
                            sh '''
                                echo "Waiting for WebSocket application to start..."
                                sleep 30

                                for i in {1..12}; do
                                    echo "WebSocket health check attempt $i/12..."
                                if docker exec meali_websocket_app_1 echo "Container is running"; then
                                    echo "✅ WebSocket health check passed!"
                                    exit 0
                                fi
                                    echo "Retrying in 10 seconds..."
                                    sleep 10
                                done

                                echo "❌ WebSocket health check failed"
                                docker logs --tail 20 meali_websocket_app_1
                                exit 1
                            '''
                        }
                    }
                }
//                stage('Frontend Health Check') {
//                    steps {
//                        echo '=== Frontend Health Check ==='
//                        script {
//                            sh '''
//                                echo "Waiting for Frontend application to start..."
//                                sleep 20
//
//                                for i in {1..12}; do
//                                    echo "Frontend health check attempt $i/12..."
//                                    if curl -f http://localhost:80 2>/dev/null; then
//                                        echo "✅ Frontend health check passed!"
//                                        exit 0
//                                    fi
//                                    echo "Retrying in 10 seconds..."
//                                    sleep 10
//                                done
//
//                                echo "❌ Frontend health check failed"
//                                docker logs --tail 20 ${FE_APP_NAME}
//                                exit 1
//                            '''
//                        }
//                    }
//                }
            }
        }

        stage('🧹 Cleanup') {
            steps {
                echo '=== Cleanup ==='
                script {
                    sh '''
                        # Cleanup old backend images
                        OLD_BE_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "${BE_APP_NAME}:backup_" | tail -n +4)
                        if [ ! -z "$OLD_BE_IMAGES" ]; then
                            echo "Removing old backend backup images..."
                            echo "$OLD_BE_IMAGES" | xargs docker rmi || true
                        fi

                        # Cleanup old websocket images
                        OLD_WS_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "${WS_APP_NAME}:backup_" | tail -n +4)
                        if [ ! -z "$OLD_WS_IMAGES" ]; then
                            echo "Removing old websocket backup images..."
                            echo "$OLD_WS_IMAGES" | xargs docker rmi || true
                        fi

                        # Cleanup old frontend images
                        OLD_FE_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep "${FE_APP_NAME}:backup_" | tail -n +4)
                        if [ ! -z "$OLD_FE_IMAGES" ]; then
                            echo "Removing old frontend backup images..."
                            echo "$OLD_FE_IMAGES" | xargs docker rmi || true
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
                    # Rollback Backend
                    cd ${BE_DEPLOY_DIR} || exit 0
                    LATEST_BE_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep '${BE_APP_NAME}:backup_' | head -1)
                    if [ ! -z "$LATEST_BE_BACKUP" ]; then
                        echo "🔄 Rolling back Backend to: $LATEST_BE_BACKUP"
                        docker stop ${BE_APP_NAME}_1 || true
                        docker rm ${BE_APP_NAME}_1 || true
                        docker tag $LATEST_BE_BACKUP ${BE_APP_NAME}:latest
                        docker run -d \\
                            --name ${BE_APP_NAME}_1 \\
                            --env-file .env.prod \\
                            --network host \\
                            --restart unless-stopped \\
                            ${BE_APP_NAME}:latest
                    fi

                    # Rollback WebSocket
                    cd ${WS_DEPLOY_DIR} || exit 0
                    LATEST_WS_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep '${WS_APP_NAME}:backup_' | head -1)
                    if [ ! -z "$LATEST_WS_BACKUP" ]; then
                        echo "🔄 Rolling back WebSocket to: $LATEST_WS_BACKUP"
                        docker stop ${WS_APP_NAME}_1 || true
                        docker rm ${WS_APP_NAME}_1 || true
                        docker tag $LATEST_WS_BACKUP ${WS_APP_NAME}:latest
                        docker run -d \\
                            --name ${WS_APP_NAME}_1 \\
                            --env-file ~/app/meali_websocket/.env.prod \\
                            --network host \\
                            --restart unless-stopped \\
                            ${WS_APP_NAME}:latest
                    fi

                    # Rollback Frontend
                    cd ${FE_DEPLOY_DIR} || exit 0
                    LATEST_FE_BACKUP=$(docker images --format '{{.Repository}}:{{.Tag}}' | grep '${FE_APP_NAME}:backup_' | head -1)
                    if [ ! -z "$LATEST_FE_BACKUP" ]; then
                        echo "🔄 Rolling back Frontend to: $LATEST_FE_BACKUP"
                        docker stop ${FE_APP_NAME} || true
                        docker rm ${FE_APP_NAME} || true
                        docker tag $LATEST_FE_BACKUP ${FE_APP_NAME}:latest
                        docker run -d \\
                            --name ${FE_APP_NAME} \\
                            --network host \\
                            --restart unless-stopped \\
                            ${FE_APP_NAME}:latest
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