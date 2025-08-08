import React, { useState } from 'react';
import RoomLayout from '@/components/templates/RoomLayout';
import AIModal from '@/components/organisms/AIModal';
import InformationBox from '@/components/organisms/InformationBox';
import IconButton from '@/components/molecules/IconButton';
import TitleBox from '@/components/molecules/TitleBox';

const AIProblemPage: React.FC = () => {
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [generatedProblems, setGeneratedProblems] = useState<any[]>([]); // 생성된 문제 목록

  const openAIModal = () => setIsAIModalOpen(true);
  const closeAIModal = () => {
    setIsAIModalOpen(false);
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleGenerate = () => {
    // TODO: AI 문제 생성 API 호출
    console.log('AI 문제 생성 요청:', selectedFile);

    // 임시로 생성된 문제 추가 (실제로는 API 응답으로 대체)
    const newProblem = {
      id: Date.now(),
      title: `생성된 문제 ${generatedProblems.length + 1}`,
      content: '이것은 AI가 생성한 샘플 문제입니다.',
      createdAt: new Date().toISOString(),
    };
    setGeneratedProblems((prev) => [newProblem, ...prev]);

    closeAIModal();
  };

  return (
    <RoomLayout userRole="member">
      <div className="sm:px-8 md:px-12 space-y-6">
        <TitleBox iconName="PencilSquareIcon" titleText="AI 문제" />

        {/* AI 문제 안내 정보 박스 - 생성된 문제가 없을 때만 표시 */}
        {generatedProblems.length === 0 && (
          <InformationBox
            iconName="SparklesIcon"
            titleText="AI 문제를 생성해 보세요."
            descriptionText="취약한 문제나 어려운 문제를 업로드하고 비슷한 유형의 문제를 생성해 보세요."
            informationVariant="warning"
          />
        )}

        {/* 생성된 문제 목록 */}
        {generatedProblems.length > 0 && (
          <div className="space-y-4">
            {generatedProblems.map((problem) => (
              <div
                key={problem.id}
                className="bg-white rounded-lg border border-stroke p-6 shadow-sm"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{problem.title}</h3>
                <p className="text-gray-600 mb-4">{problem.content}</p>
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
      {isAIModalOpen && (
        <AIModal
          onClose={closeAIModal}
          onFileChange={handleFileChange}
          onGenerate={handleGenerate}
        />
      )}
    </RoomLayout>
  );
};

export default AIProblemPage;
