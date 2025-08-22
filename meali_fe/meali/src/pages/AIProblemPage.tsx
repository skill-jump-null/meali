import React, { useState } from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import AIModal from '@/components/organisms/AIModal';
import InformationBox from '@/components/organisms/InformationBox';
import NotificationBox from '@/components/organisms/NotificationBox';
import IconButton from '@/components/molecules/IconButton';
import TitleBox from '@/components/molecules/TitleBox';
import { useProblemsHealth, useProblems } from '@/api/problem';
import { useAppNavigate, useRoomParams } from '@/router/hooks';

const AIProblemPage: React.FC = () => {
  const { roomId } = useRoomParams();
  const { goToAIProblemDetail } = useAppNavigate();
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'progress' | 'success';
    title: string;
    description: string;
  } | null>(null);

  // 문제 생성 서비스 상태 확인 훅 사용
  const {
    data: healthData,
    isLoading: isLoadingHealth,
    error: healthError,
  } = useProblemsHealth(roomId);

  // 문제 전체 조회 훅 사용
  const {
    data: problemsData,
    isLoading: isLoadingProblems,
    error: problemsError,
  } = useProblems(roomId);

  const openAIModal = () => setIsAIModalOpen(true);
  const closeAIModal = () => {
    setIsAIModalOpen(false);
  };

  const handleProblemClick = (problemId: string) => {
    goToAIProblemDetail(problemId, roomId);
  };

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12 space-y-6">
        <TitleBox iconName="PencilSquareIcon" titleText="AI 문제" />

        {/* 문제 생성 서비스 상태 표시 */}
        {/* <span className="text-sm text-gray-600">
          {isLoadingHealth ? (
            <span className="text-blue-500">서비스 상태 확인 중...</span>
          ) : healthError ? (
            <span className="text-red-500">서비스 상태 확인 중 오류가 발생했습니다.</span>
          ) : (
            <span className={healthData?.data?.includes('정상') ? 'text-green-500' : 'text-red-500'}>
              {healthData?.data || '서비스 상태 확인 실패'}
            </span>
          )}
        </span> */}

        {/* 로딩 상태 */}
        {isLoadingProblems && (
          <div className="text-center py-8">
            <p>문제 목록을 불러오는 중...</p>
          </div>
        )}

        {/* 에러 상태 */}
        {problemsError && (
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">문제 목록을 불러오는데 실패했습니다.</p>
          </div>
        )}

        {/* AI 문제 안내 정보 박스 - 문제가 없을 때만 표시 */}
        {!isLoadingProblems &&
          !problemsError &&
          (!problemsData?.data || problemsData.data.length === 0) && (
            <InformationBox
              iconName="SparklesIcon"
              titleText="AI 문제를 생성해 보세요."
              descriptionText="취약한 문제나 어려운 문제를 업로드하고 비슷한 유형의 문제를 생성해 보세요."
              informationVariant="warning"
            />
          )}

        {/* 생성된 문제 목록 */}
        {problemsData?.data && problemsData.data.length > 0 && (
          <div className="space-y-4">
            {problemsData.data.map((problem) => (
              <div
                key={problem.id}
                className="bg-white rounded-lg border border-stroke p-6 shadow-sm cursor-pointer hover:shadow-md hover:border-primary transition-all duration-200"
                onClick={() => handleProblemClick(problem.id)}
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{problem.title}</h3>
                {problem.thumbnail && (
                  <div className="mb-4">
                    <img
                      src={problem.thumbnail}
                      alt={problem.title}
                      className="w-full h-auto object-cover rounded-lg"
                    />
                  </div>
                )}
                <p className="text-sm text-gray-400">
                  생성일: {new Date(problem.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 문제 생성 플로팅 버튼 */}
      <div className="fixed bottom-12 right-12 z-0">
        <IconButton
          iconName="PlusIcon"
          onClick={openAIModal}
          buttonVariant="filled"
          buttonSize="md"
        >
          문제 생성
        </IconButton>
      </div>

      {/* AI 문제 생성 모달 */}
      {isAIModalOpen && roomId && (
        <AIModal
          roomId={roomId}
          onClose={closeAIModal}
          onStart={() => {
            setNotification({
              type: 'progress',
              title: 'AI 문제 생성중',
              description: '문제를 생성하고 있습니다. 잠시만 기다려주세요.',
            });
          }}
          onSuccess={(imageUrl) => {
            console.log('✅ 문제 생성 완료, 이미지 URL:', imageUrl);
            setNotification({
              type: 'success',
              title: 'AI 문제 생성완료',
              description: '문제가 생성되었습니다. 지금 확인해 보세요!',
            });
          }}
        />
      )}

      {/* 알림 */}
      {notification && (
        <NotificationBox
          iconName={notification.type === 'progress' ? 'ArrowPathIcon' : 'CheckCircleIcon'}
          titleText={notification.title}
          descriptionText={notification.description}
          notificationVariant={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </RoomLayout>
  );
};

export default AIProblemPage;
