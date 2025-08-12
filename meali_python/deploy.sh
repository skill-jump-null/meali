echo "🚀 Python AI 모듈 배포 시작..."

# .env 파일 존재 확인
if [ ! -f .env ]; then
    echo "❌ .env 파일이 없습니다. 환경변수를 설정해주세요."
    exit 1
fi

# 기존 컨테이너 중지 및 제거
echo "📦 기존 컨테이너 정리 중..."
docker-compose -f docker-compose.prod.yml down

# 이미지 빌드
echo "🔨 Docker 이미지 빌드 중..."
docker-compose -f docker-compose.prod.yml build --no-cache

# 컨테이너 시작
echo "▶️ 컨테이너 시작 중..."
docker-compose -f docker-compose.prod.yml up -d

# 컨테이너 상태 확인
echo "🔍 배포 상태 확인 중..."
sleep 10

if docker-compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    echo "✅ 배포 성공! 서비스가 실행 중입니다."
    echo "🌐 Health Check: http://localhost:8000/health"
else
    echo "❌ 배포 실패! 로그를 확인해주세요."
    docker-compose -f docker-compose.prod.yml logs
    exit 1
fi