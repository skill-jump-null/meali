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
            iconName="PencilSquareIcon"
            iconSize="lg"
            textVariant="heading6"
            textChildren="AI로 문제를 생성해보세요"
          />
        </div>

        {/* Content */}
        <div className="space-y-4">
          <Input
            type="file"
            accept="image/*"
            className="w-full file:mr-4 file:py-3 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-gray file:text-black hover:file:bg-gray"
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
