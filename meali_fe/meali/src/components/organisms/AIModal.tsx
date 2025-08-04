import React from 'react';
import clsx from 'clsx';
import IconText from '../molecules/IconText';
import IconButton from '../molecules/IconButton';
import Button from '../atoms/Button';
import Input from '../atoms/Input';

export interface AIModalProps {
  className?: string;
  onClose?: () => void;
  onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerate?: () => void;
}

const baseStyles =
  'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background rounded-lg p-6 shadow-lg w-[500px]';

const AIModal: React.FC<AIModalProps> = ({ className, onClose, onFileChange, onGenerate }) => {
  return (
    <>
      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal Content */}
      <div className={clsx(baseStyles, className)}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <IconText
            iconName="ComputerDesktopIcon"
            iconSize="sm"
            textVariant="heading6"
            textChildren="AI로 문제를 생성해보세요"
          />
          <div className="w-9">
            <IconButton
              iconName="XMarkIcon"
              buttonVariant="ghost"
              buttonSize="xs"
              onClick={onClose}
              className="hover:bg-gray rounded-full"
            />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <Input
            type="file"
            accept="image/*"
            // inputPlaceholder="사진을 업로드 해주세요"
            // 이거 구현하는거 너무 어렵습니다. 차라리 안하는게 나을 정도
            // 방법은 MDN input type=file에 잘나와있음
            className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-gray file:text-black hover:file:bg-gray"
            onChange={onFileChange}
          />
        </div>

        {/* Footer */}
        <div className="mt-6">
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            buttonWeight="semibold"
            className="w-full"
            onClick={onGenerate}
          >
            생성하기
          </Button>
        </div>
      </div>
    </>
  );
};

export default AIModal;
