import React, { useState } from 'react';
import clsx from 'clsx';
import IconText from '../molecules/IconText';
import IconButton from '../molecules/IconButton';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import { useUploadImage, useGenerateProblem } from '../../api/problem';

export interface AIModalProps {
  className?: string;
  roomId: string;
  onClose?: () => void;
  onStart?: () => void;
  onSuccess?: (imageUrl: string) => void;
}

const baseStyles =
  'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background rounded-lg p-6 shadow-lg w-[500px]';

const AIModal: React.FC<AIModalProps> = ({ 
  className, 
  roomId,
  onClose, 
  onStart,
  onSuccess 
}) => {
  console.log('🔍 AIModal roomId:', roomId);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const uploadImageMutation = useUploadImage();
  const generateProblemMutation = useGenerateProblem();

  const isGenerating = uploadImageMutation.isPending || generateProblemMutation.isPending;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // 미리보기 URL 생성
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubject(e.target.value);
  };

  const handleGenerate = async () => {
    console.log('🔍 handleGenerate roomId:', roomId);
    
    if (!roomId) {
      alert('roomId가 없습니다.');
      return;
    }
    
    if (!selectedFile || !selectedSubject) {
      alert('이미지와 과목을 모두 선택해주세요.');
      return;
    }

    // 1. 문제 생성 시작 알림 및 모달 닫기
    if (onStart) {
      onStart();
    }
    if (onClose) {
      onClose();
    }

    try {
      // 2. 이미지 업로드
      const uploadResult = await uploadImageMutation.mutateAsync({
        roomId,
        imageFile: selectedFile
      });

      // 3. 이미지 업로드 성공 시, 문제 생성 API 호출
      if (uploadResult.success) {
        const generateData = {
          imagePath: uploadResult.data.imageUrl, // S3 경로를 imagePath로 전달
          subject: selectedSubject
        };
        
        console.log('🔍 문제 생성 API 요청 데이터:', generateData);
        
        const generateResult = await generateProblemMutation.mutateAsync({
          roomId,
          data: generateData
        });

        // 4. 문제 생성 성공 시 onSuccess 콜백 호출
        if (generateResult.success && onSuccess) {
          onSuccess(uploadResult.data.imageUrl);
        }
      }
    } catch (error) {
      console.error('처리 실패:', error);
      alert('처리에 실패했습니다.');
    }
  };

  return (
    <>
      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal Content */}
      <div className={clsx(baseStyles, className)}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <IconText
            iconName="PencilSquareIcon"
            iconSize="lg"
            textVariant="heading6"
            textChildren="AI로 문제를 생성해보세요"
          />
        </div>

        {/* Content */}
        <div className="space-y-4">
          {/* 파일 업로드 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              문제 이미지 업로드
            </label>
            <Input
              type="file"
              accept="image/*"
              className="w-full file:mr-4 file:py-3 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-gray file:text-black hover:file:bg-gray"
              onChange={handleFileChange}
            />
            {previewUrl && (
              <div className="mt-2">
                <img 
                  src={previewUrl} 
                  alt="미리보기" 
                  className="w-full h-32 object-cover rounded-md border"
                />
              </div>
            )}
          </div>

          {/* 과목 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              과목 선택
            </label>
            <select
              value={selectedSubject}
              onChange={handleSubjectChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">과목을 선택해주세요</option>
              <option value="math">수학</option>
              <option value="english">영어</option>
              <option value="korean">국어</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6">
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            buttonWeight="semibold"
            className="w-full"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? '처리 중...' : '문제 생성하기'}
          </Button>
        </div>
      </div>
    </>
  );
};

export default AIModal;
