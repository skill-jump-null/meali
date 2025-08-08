import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import clsx from 'clsx';
import Text from '../atoms/Text';
import Icon from '../atoms/Icon';
import Button from '../atoms/Button';
import InputField from '../molecules/InputField';
import TextareaField from '../molecules/TextareaField';
import useAppNavigate, { useRoomParams } from '@/router/hooks';
import {
  useCreateNotice,
  useUpdateNotice,
  useNoticeDetail,
  CreateNoticeRequest,
  UpdateNoticeRequest,
  Notice,
} from '@/api/notice';

export interface NoticeFormProps {
  onSubmit?: (data: NoticeFormData) => void;
  className?: string;
  initialData?: Partial<NoticeFormData>;
  isEditMode?: boolean;
  noticeId?: string;
}

// 공지사항 폼 데이터 타입 정의
export interface NoticeFormData {
  title: string; // 제목
  startDate?: string; // 시작 날짜 (선택)
  endDate?: string; // 종료 날짜 (선택)
  content: string; // 내용
  attachment?: File; // 첨부 파일 (단일 파일)
}

// 커스텀 폼 훅
const useNoticeForm = (initialData?: Partial<NoticeFormData>) => {
  const [formData, setFormData] = useState<NoticeFormData>({
    title: initialData?.title || '',
    startDate: initialData?.startDate || '',
    endDate: initialData?.endDate || '',
    content: initialData?.content || '',
    attachment: initialData?.attachment || undefined,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof NoticeFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof NoticeFormData, boolean>>>({});

  const setValue = useCallback((field: keyof NoticeFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const setFieldTouched = useCallback((field: keyof NoticeFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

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

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof NoticeFormData, string>> = {};

    (Object.keys(formData) as Array<keyof NoticeFormData>).forEach((field) => {
      if (field !== 'attachment') {
        const error = validateField(field, formData[field]);
        if (error) {
          newErrors[field] = error;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const register = useCallback(
    (field: keyof NoticeFormData) => {
      // 파일 필드는 별도 처리
      if (field === 'attachment') {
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
    },
    [formData, setValue, setFieldTouched],
  );

  return {
    formData,
    errors,
    touched,
    setValue,
    validateForm,
    register,
  };
};

const NoticeForm: React.FC<NoticeFormProps> = ({
  onSubmit,
  className,
  initialData,
  isEditMode = false,
  noticeId,
}) => {
  const { goToNotices } = useAppNavigate();
  const { roomId } = useRoomParams();
  const location = useLocation();
  // 데이터 로드 상태 추적
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // location.state에서 공지사항 데이터 가져오기
  const noticeDataFromState = location.state?.noticeData as Notice | undefined;

  // 수정 모드일 때 상세 데이터 조회 (fallback용)
  const shouldFetchDetail = isEditMode && !noticeDataFromState && !isDataLoaded;
  const {
    data: noticeDetail,
    isLoading: isLoadingDetail,
    error: detailError,
  } = useNoticeDetail(
    shouldFetchDetail ? roomId || '' : '',
    shouldFetchDetail ? noticeId || '' : '',
  );

  const { formData, errors, validateForm, register, setValue } = useNoticeForm(initialData);
  const createNoticeMutation = useCreateNotice(roomId || '');
  const updateNoticeMutation = useUpdateNotice(roomId || '', noticeId || '');

  // 수정 모드일 때 원본 데이터 로드
  useEffect(() => {
    if (isEditMode && !isDataLoaded) {
      // state에서 전달된 데이터를 우선적으로 사용
      const notice = noticeDataFromState || noticeDetail?.data;

      if (notice) {
        setValue('title', notice.title);
        setValue('content', notice.content);
        setValue('startDate', notice.startDate || '');
        setValue('endDate', notice.endDate || '');
        setIsDataLoaded(true); // 데이터 로드 완료 표시
      }
    }
  }, [isEditMode, noticeDataFromState, noticeDetail?.data, setValue, isDataLoaded]);

  // 파일 첨부 (단일 파일)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; // 첫 번째 파일만 가져오기
    if (file) {
      setValue('attachment', file);
    }
  };

  // 파일 삭제
  const handleFileRemove = () => {
    setValue('attachment', undefined);
  };

  // 폼 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditMode) {
        // 수정 모드
        const updateData: UpdateNoticeRequest = {
          title: formData.title,
          content: formData.content,
          startDate: formData.startDate || null,
          endDate: formData.endDate || null,
          file: null, // 현재는 파일 업로드 미구현
        };
        // API 호출
        const result = await updateNoticeMutation.mutateAsync(updateData);

        // 성공 시 콜백 호출 (있는 경우)
        onSubmit?.(formData);

        setTimeout(() => {
          goToNotices(roomId, {
            replace: true,
            state: { updatedNoticeId: noticeId }, // 수정된 공지사항 ID 전달
          });
        }, 500);
      } else {
        // 작성 모드
        const noticeData: CreateNoticeRequest = {
          title: formData.title,
          content: formData.content,
          startDate: formData.startDate || null,
          endDate: formData.endDate || null,
          file: null, // 현재는 파일 업로드 미구현, 추후 파일 업로드 API 연동 필요
        };

        // API 호출
        const result = await createNoticeMutation.mutateAsync(noticeData);

        // 성공 시 콜백 호출 (있는 경우)
        onSubmit?.(formData);

        setTimeout(() => {
          const newNoticeId = result.data.noticeId;
          goToNotices(roomId, {
            replace: true,
            state: { newNoticeId }, // 새로 작성된 공지사항 ID 전달
          });
        }, 500);
      }
    } catch (error: any) {
      console.error(`공지사항 ${isEditMode ? '수정' : '작성'} 실패:`, error);
      alert(error.message || `공지사항 ${isEditMode ? '수정' : '작성'}에 실패했습니다.`);
    }
  };

  return (
    <div>
      {/* 수정 모드에서 데이터 로딩 중일 때 */}
      {isEditMode && !noticeDataFromState && !isDataLoaded && isLoadingDetail && (
        <div className="text-center py-8">
          <p className="text-gray-500">공지사항을 불러오는 중...</p>
        </div>
      )}

      {/* 수정 모드에서 에러 발생 시 */}
      {isEditMode && !noticeDataFromState && !isDataLoaded && detailError && (
        <div className="text-center py-8">
          <p className="text-red-500">공지사항을 불러오는데 실패했습니다.</p>
          <p className="text-sm text-gray-500 mt-2">{detailError.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className={clsx('space-y-6', className)}>
        {/* 제목 */}
        <InputField
          labelText="제목"
          inputPlaceholder="제목을 입력해 주세요"
          isRequired
          errorText={errors.title}
          inputProps={register('title')}
        />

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

        {/* 첨부파일 */}
        <InputField
          labelText="첨부파일"
          inputType="file"
          inputProps={{
            onChange: handleFileChange,
            accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif',
          }}
        />

        {/* 선택된 파일 표시 */}
        {formData.attachment && (
          <div className="space-y-2 px-2">
            <Text textVariant="caption">선택된 파일:</Text>
            <div className="flex items-center justify-between p-2">
              <div className="flex items-center space-x-2">
                <Icon iconName="DocumentIcon" iconSize="sm" />
                <Text textVariant="caption">{formData.attachment.name}</Text>
                <Text textVariant="caption">
                  ({(formData.attachment.size / 1024).toFixed(1)} KB)
                </Text>
              </div>
              <button type="button" onClick={handleFileRemove} title="파일 삭제">
                <Icon iconName="XMarkIcon" iconSize="sm" />
              </button>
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
            disabled={createNoticeMutation.isPending || updateNoticeMutation.isPending}
          >
            취소
          </Button>
          <Button
            type="submit"
            buttonVariant="filled"
            buttonSize="lg"
            className="flex-1"
            disabled={
              createNoticeMutation.isPending ||
              updateNoticeMutation.isPending ||
              (isEditMode && !noticeDataFromState && !isDataLoaded && isLoadingDetail)
            }
          >
            {createNoticeMutation.isPending || updateNoticeMutation.isPending
              ? `${isEditMode ? '수정' : '작성'} 중...`
              : `${isEditMode ? '수정하기' : '작성하기'}`}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NoticeForm;
