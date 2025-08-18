import React from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import TitleBox from '@/components/molecules/TitleBox';
import AccordionBox from '@/components/organisms/AccordionBox';
import Text from '@/components/atoms/Text';
import { useProblemDetail } from '@/api/problem';
import { useRoomParams } from '@/router/hooks';

const AIProblemDetailPage: React.FC = () => {
  const { roomId, problemId } = useRoomParams();
  
  // 문제 상세 조회 API 호출
  const { data: problemDetailData, isLoading, error } = useProblemDetail(roomId, problemId);

  // 로딩 상태
  if (isLoading) {
    return (
      <RoomLayout userRole="member">
        <div className="sm:px-8 md:px-12 space-y-6">
          <div className="text-center py-8">
            <p>문제를 불러오는 중...</p>
          </div>
        </div>
      </RoomLayout>
    );
  }

  // 에러 상태
  if (error || !problemDetailData?.success) {
    return (
      <RoomLayout userRole="member">
        <div className="sm:px-8 md:px-12 space-y-6">
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">문제를 불러오는데 실패했습니다.</p>
            <p className="text-sm text-gray-600">{error?.message}</p>
          </div>
        </div>
      </RoomLayout>
    );
  }

  const problemData = problemDetailData.data;

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12 space-y-6">
        {/* 제목 */}
        <TitleBox 
          iconName="PencilSquareIcon" 
          titleText={problemData.title}
        />

        {/* 문제 내용 */}
        <div className="bg-white rounded-lg border border-stroke p-8 shadow-sm">
          {/* 문제 이미지 (있는 경우) */}
          {problemData.subject === 'math' && (
            <div className="mb-6">
              <img 
                src={problemData.thumbnailUrl} 
                alt={problemData.title}
                className="w-full max-h-96 object-contain rounded-lg"
              />
            </div>
          )}

          {/* 문제 텍스트 */}
          {problemData.subject !== 'math' && (
          <div className="mb-8">
            <Text textVariant="body" className="leading-relaxed whitespace-pre-wrap">
              {problemData.problem}
            </Text>
          </div>
          )}
        </div>
        

        {/* 해설 */}
        <AccordionBox
          iconName="DocumentTextIcon"
          titleText="해설"
          answerText={problemData.answer}
          descriptionText={problemData.error}
          defaultExpanded={false}
        />
      </div>
    </RoomLayout>
  );
};

export default AIProblemDetailPage;
