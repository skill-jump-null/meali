import React, { useState } from 'react';
import clsx from 'clsx';
import IconText from './IconText';
import InputField from './InputField';
import Button from '../atoms/Button';
import { Text } from '../atoms/Text';

export interface AutomationFieldProps {
  onFileUpload?: (file: File) => void;
  onGenerate?: () => void;
  disabled?: boolean;
  className?: string;
}

const AutomationField: React.FC<AutomationFieldProps> = ({
  onFileUpload,
  onGenerate,
  disabled = false,
  className,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileUpload?.(file);
    }
  };

  const handleGenerateClick = () => {
    if (selectedFile) {
      onGenerate?.();
    }
  };

  return (
    <div className={clsx('bg-white p-6', className)}>
      {/* 헤더 */}
      <div className="mb-6">
        <IconText iconName="Cog6ToothIcon" textChildren="방 생성 자동화" textVariant="heading6" />
      </div>

      {/* 파일 업로드 영역 */}
      <div className="mb-2">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <InputField
              labelText="파일 업로드"
              inputType="file"
              inputPlaceholder="파일을 업로드 해주세요."
              inputProps={{
                accept: '.csv,.xlsx,.xls',
                onChange: handleFileChange,
                disabled: disabled,
              }}
            />
          </div>
          <div className="flex-shrink-0">
            <Button
              buttonVariant="filled"
              buttonSize="lg"
              onClick={handleGenerateClick}
              disabled={disabled || !selectedFile}
              className="min-w-[100px]"
            >
              자동 생성
            </Button>
          </div>
        </div>
      </div>

      {/* 파일 선택 상태 또는 설명 텍스트 */}
      <div className="pb-6 border-b border-stroke">
        {selectedFile ? (
          <Text textVariant="caption" className="pl-2">
            선택된 파일: {selectedFile.name}
          </Text>
        ) : (
          <Text textVariant="caption" className="pl-2">
            csv, xlsx 형식의 파일만 업로드 가능합니다.
          </Text>
        )}
      </div>
    </div>
  );
};

export default AutomationField;
