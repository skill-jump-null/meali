import React, { useState } from 'react';
import clsx from 'clsx';
import Text from '../atoms/Text';
import Icon from '../atoms/Icon';
import Button from '../atoms/Button';
import InputField from '../molecules/InputField';
import TextareaField from '../molecules/TextareaField';
import useAppNavigate, { useRoomParams } from '@/router/hooks';

export interface NoticeFormProps {
  onSubmit?: (data: NoticeFormData) => void;
  className?: string;
  initialData?: Partial<NoticeFormData>;
}

// 공지사항 폼 데이터 타입 정의
export interface NoticeFormData {
  title: string; // 제목
  startDate?: string; // 시작 날짜 (선택)
  endDate?: string; // 종료 날짜 (선택)
  content: string; // 내용
  attachments?: File[]; // 첨부 파일
}

// 커스텀 폼 훅
const useNoticeForm = (initialData?: Partial<NoticeFormData>) => {
  const [formData, setFormData] = useState<NoticeFormData>({
    title: initialData?.title || '',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    content: initialData?.content || '',
    attachments: initialData?.attachments || [],
  });

  const [errors, setErrors] = useState<Partial<Record<keyof NoticeFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof NoticeFormData, boolean>>>({});

  const setValue = (field: keyof NoticeFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const setFieldTouched = (field: keyof NoticeFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // 필드 유효성 검사 함수
  const validateField = (field: keyof NoticeFormData, value: any): string | undefined => {
    switch (field) {
      case 'title':
        return !value?.trim() ? '제목을 입력해 주세요.' : undefined;
      case 'startDate':
        return undefined;
      case 'endDate':
        // 종료 날짜가 있고 시작 날짜도 있을 때만 비교
        if (value && formData.startDate && value < formData.startDate) {
          return '종료 날짜는 시작 날짜보다 늦어야 합니다.';
        }
        return undefined;
      case 'content':
        return !value?.trim() ? '내용을 입력해 주세요.' : undefined;
      default:
        return undefined;
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof NoticeFormData, string>> = {};

    (Object.keys(formData) as Array<keyof NoticeFormData>).forEach((field) => {
      if (field !== 'attachments') {
        const error = validateField(field, formData[field]);
        if (error) {
          newErrors[field] = error;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const register = (field: keyof NoticeFormData) => {
    // 파일 필드는 별도 처리
    if (field === 'attachments') {
      return {};
    }

    return {
      value: formData[field] as string,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setValue(field, e.target.value);
      },
      onBlur: () => {
        setFieldTouched(field);
        const error = validateField(field, formData[field]);
        if (error) {
          setErrors((prev) => ({ ...prev, [field]: error }));
        }
      },
    };
  };

  return {
    formData,
    errors,
    touched,
    setValue,
    validateForm,
    register,
  };
};

const NoticeForm: React.FC<NoticeFormProps> = ({ onSubmit, className, initialData }) => {
  const { goToNotices } = useAppNavigate();
  const { roomId } = useRoomParams();
  const { formData, errors, validateForm, register, setValue } = useNoticeForm(initialData);

  // 파일 첨부
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    if (newFiles.length > 0) {
      setValue('attachments', [...(formData.attachments || []), ...newFiles]);
    }
  };

  // 파일 삭제
  const handleFileRemove = (indexToRemove: number) => {
    const updatedFiles = (formData.attachments || []).filter((_, index) => index !== indexToRemove);
    setValue('attachments', updatedFiles);
  };

  // 폼 제출
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      console.log('제출된 공지사항 데이터:', formData);
      onSubmit?.(formData);
      goToNotices(roomId);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={clsx('space-y-6', className)}>
      {/* 제목 */}
      <InputField
        labelText="제목"
        inputPlaceholder="제목을 입력해 주세요"
        isRequired
        errorText={errors.title}
        inputProps={register('title')}
      />

      {/* 날짜 영역 */}
      <div className="grid grid-cols-2 gap-4">
        <InputField
          labelText="시작 날짜"
          inputType="date"
          errorText={errors.startDate}
          inputProps={register('startDate')}
        />

        <InputField
          labelText="종료 날짜"
          inputType="date"
          errorText={errors.endDate}
          inputProps={register('endDate')}
        />
      </div>

      {/* 내용 */}
      <TextareaField
        labelText="내용"
        placeholder="내용을 입력해 주세요"
        isRequired
        errorText={errors.content}
        textareaProps={{
          ...register('content'),
          rows: 4,
          className: 'min-h-[120px]',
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
        <div className="space-y-2 px-2">
          <Text textVariant="caption">선택된 파일:</Text>
          <div className="space-y-1">
            {formData.attachments.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2">
                <div className="flex items-center space-x-2">
                  <Icon iconName="DocumentIcon" iconSize="sm" />
                  <Text textVariant="caption">{file.name}</Text>
                  <Text textVariant="caption">({(file.size / 1024).toFixed(1)} KB)</Text>
                </div>
                <button type="button" onClick={() => handleFileRemove(index)} title="파일 삭제">
                  <Icon iconName="XMarkIcon" iconSize="sm" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 버튼 영역 */}
      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          onClick={() => goToNotices(roomId)}
          buttonSize="lg"
          className="flex-1"
        >
          취소
        </Button>
        <Button type="submit" buttonVariant="filled" buttonSize="lg" className="flex-1">
          작성하기
        </Button>
      </div>
    </form>
  );
};

export default NoticeForm;
