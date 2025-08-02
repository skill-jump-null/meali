pipeline {
    agent any
    
    environment {
        BACKUP_DIR = '/tmp/backup'
        APP_NAME = 'meali_be_app'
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
        
        stage('⚙️ Environment Setup') {
            steps {
                echo '=== Database Environment Setup ==='
                script {
                    sh '''
                        cd /host_app/meali_be
                        
                        # 완전한 .env.prod 파일 생성
                        cat > .env.prod << 'EOF'
# ==============================
# 운영환경 MySQL 설정
# ==============================
MYSQL_ROOT_PASSWORD=HfdGMQh9PFEk2CB7/7LHKt3+4mxOLWV+wqOemcSwPM8=
MYSQL_DATABASE=meali_db

# ==============================
# Spring Boot Database 설정
# ==============================
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/meali_db
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=HfdGMQh9PFEk2CB7/7LHKt3+4mxOLWV+wqOemcSwPM8=
SPRING_DATASOURCE_DRIVER_CLASS_NAME=com.mysql.cj.jdbc.Driver

# ==============================
# JPA/Hibernate 설정
# ==============================
SPRING_JPA_HIBERNATE_DDL_AUTO=update
SPRING_JPA_SHOW_SQL=false
SPRING_JPA_DATABASE_PLATFORM=org.hibernate.dialect.MySQL8Dialect

# ==============================
# 운영환경 JWT 설정
# ==============================
JWT_SECRET=KBbqHe/c64ap1EAp8ta703Qh3VQYAjwxvt2MnvuL/cCxBjGkmwCs0t+8qTIGqmw+n0LFwn0vEDVdZRhJOxkmxA==

# ==============================
# 기타 설정
# ==============================
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8080
