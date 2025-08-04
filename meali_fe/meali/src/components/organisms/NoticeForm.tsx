import React, { useState } from 'react';
import clsx from 'clsx';
import InputField from '../molecules/InputField';
import TextareaField from '../molecules/TextareaField';
import Button from '../atoms/Button';

export interface NoticeFormProps {
  onSubmit?: (data: NoticeFormData) => void;
  onCancel?: () => void;
  className?: string;
  initialData?: Partial<NoticeFormData>;
}

export interface NoticeFormData {
  title: string;
  startDate: string;
  endDate: string;
  content: string;
  attachments?: File[];
}

const NoticeForm: React.FC<NoticeFormProps> = ({ onSubmit, onCancel, className, initialData }) => {
  const [formData, setFormData] = useState<NoticeFormData>({
    title: initialData?.title || '',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    content: initialData?.content || '',
    attachments: initialData?.attachments || [],
  });

  const [errors, setErrors] = useState<Partial<Record<keyof NoticeFormData, string>>>({});

  const handleInputChange = (field: keyof NoticeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // 입력 시 해당 필드의 에러 메시지 제거
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setFormData((prev) => ({ ...prev, attachments: files }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof NoticeFormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = '제목을 입력해 주세요.';
    }

    if (!formData.startDate) {
      newErrors.startDate = '시작 날짜를 선택해 주세요.';
    }

    if (!formData.endDate) {
      newErrors.endDate = '종료 날짜를 선택해 주세요.';
    }

    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      newErrors.endDate = '종료 날짜는 시작 날짜보다 늦어야 합니다.';
    }

    if (!formData.content.trim()) {
      newErrors.content = '내용을 입력해 주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit?.(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={clsx('space-y-6 p-6', className)}>
      {/* 제목 */}
      <InputField
        labelText="제목"
        inputPlaceholder="제목을 입력해 주세요"
        isRequired
        errorText={errors.title}
        inputProps={{
          value: formData.title,
          onChange: (e) => handleInputChange('title', e.target.value),
        }}
      />

      {/* 날짜 영역 */}
      <div className="grid grid-cols-2 gap-4">
        <InputField
          labelText="시작 날짜"
          inputType="date"
          isRequired
          errorText={errors.startDate}
          inputProps={{
            value: formData.startDate,
            onChange: (e) => handleInputChange('startDate', e.target.value),
          }}
        />

        <InputField
          labelText="종료 날짜"
          inputType="date"
          isRequired
          errorText={errors.endDate}
          inputProps={{
            value: formData.endDate,
            onChange: (e) => handleInputChange('endDate', e.target.value),
          }}
        />
      </div>

      {/* 내용 */}
      <TextareaField
        labelText="내용"
        placeholder="내용을 입력해 주세요"
        isRequired
        errorText={errors.content}
        textareaProps={{
          value: formData.content,
          onChange: (e) => handleInputChange('content', e.target.value),
          rows: 8,
          className: 'min-h-[200px]',
        }}
      />

      {/* 첨부파일 */}
      <InputField
        labelText="첨부파일(선택)"
        inputType="file"
        inputProps={{
          multiple: true,
          onChange: handleFileChange,
          accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif',
        }}
      />

      {/* 선택된 파일 목록 */}
      {formData.attachments && formData.attachments.length > 0 && (
        <div className="text-sm text-gray-600 pl-1">
          선택된 파일: {formData.attachments.map((file) => file.name).join(', ')}
        </div>
      )}

      {/* 버튼 영역 */}
      <div className="flex justify-center pt-4 space-x-6">
        <Button type="submit" buttonVariant="default" buttonSize="lg" className="px-12">
          취소
        </Button>
        <Button type="submit" buttonVariant="filled" buttonSize="lg" className="px-12">
          글 작성
        </Button>
      </div>
    </form>
  );
};

export default NoticeForm;
