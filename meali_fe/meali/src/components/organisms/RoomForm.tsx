import React, { useState, ChangeEvent, useEffect } from 'react';
import Text from '../atoms/Text';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import IconButton from '../molecules/IconButton';
import IconText from '../molecules/IconText';
import InputButton from '../molecules/InputButton';
import SearchMentorModal from './SearchMentorModal';
import SearchMenteeModal from './SearchMenteeModal';
import { UserData } from '../../api/user';
import { RoomFormData, SelectedUser } from '../../api/room';

export interface RoomFormProps {
  className?: string;
  onSubmit?: (data: RoomFormData) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  mode?: 'create' | 'edit'; // 생성/수정 모드 구분
  initialData?: {
    startDate: string;
    endDate: string;
    mentorList: SelectedUser[];
    menteeList: SelectedUser[];
  };
}

const RoomForm: React.FC<RoomFormProps> = ({
  className,
  onSubmit,
  onCancel,
  isLoading = false,
  mode = 'create', // 기본값은 생성 모드
  initialData,
}) => {
  const [mentorList, setMentorList] = useState<SelectedUser[]>(initialData?.mentorList || []);
  const [menteeList, setMenteeList] = useState<SelectedUser[]>(initialData?.menteeList || []);
  const [startDate, setStartDate] = useState(initialData?.startDate || '');
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [isMentorModalOpen, setIsMentorModalOpen] = useState(false);
  const [isMenteeModalOpen, setIsMenteeModalOpen] = useState(false);
  const [errors, setErrors] = useState({
    startDate: false,
    endDate: false,
    mentorList: false,
    menteeList: false,
  });

  // initialData가 변경될 때 state 업데이트
  useEffect(() => {
    if (initialData) {
      setMentorList(initialData.mentorList || []);
      setMenteeList(initialData.menteeList || []);
      setStartDate(initialData.startDate || '');
      setEndDate(initialData.endDate || '');
    }
  }, [initialData]);

  const handleAddMentor = () => {
    setIsMentorModalOpen(true);
  };

  const handleAddMentee = () => {
    setIsMenteeModalOpen(true);
  };

  const handleMentorSelect = (selectedUser: UserData) => {
    const selectedMentor = {
      id: selectedUser.id,
      name: selectedUser.name,
    };
    setMentorList([selectedMentor]); // 기존 멘토를 대체 (한 명만 선택 가능)
    setIsMentorModalOpen(false);
  };

  const handleMenteeSelect = (selectedUsers: UserData[]) => {
    const selectedMentees = selectedUsers.map((user) => ({
      id: user.id,
      name: user.name,
    }));
    setMenteeList([...menteeList, ...selectedMentees]);
    setIsMenteeModalOpen(false);
  };

  const handleMentorCancel = () => {
    setIsMentorModalOpen(false);
  };

  const handleMenteeCancel = () => {
    setIsMenteeModalOpen(false);
  };

  const handleSubmit = () => {
    const newErrors = {
      startDate: !startDate,
      endDate: !endDate,
      mentorList: mentorList.length !== 1, // 정확히 한 명의 멘토가 있어야 함
      menteeList: menteeList.length === 0,
    };

    setErrors(newErrors);

    // 에러가 없는 경우에만 submit
    if (!Object.values(newErrors).some((error) => error)) {
      onSubmit?.({
        startDate,
        endDate,
        mentorList,
        menteeList,
      });
    }
  };

  const handleDeleteMentee = (index: number) => {
    setMenteeList(menteeList.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full p-6 space-y-6">
      <IconText
        iconName="UserIcon"
        textChildren={mode === 'create' ? '방 생성' : '방 수정'}
        textVariant="heading6"
        className="mb-6"
      />

      {/* 날짜 선택 영역 */}
      <div className="flex items-center gap-4">
        <div className="flex-1 space-y-1">
          <label className="block font-medium text-text-primary">
            시작 날짜<span className="text-red ml-1">*</span>
          </label>
          <Input
            type="date"
            className="w-full"
            value={startDate}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
          />
          {errors.startDate && <p className="text-red text-sm">시작 날짜를 선택해주세요.</p>}
        </div>
        <div className="flex-1 space-y-1">
          <label className="block font-medium text-text-primary">
            종료 날짜<span className="text-red ml-1">*</span>
          </label>
          <Input
            type="date"
            className="w-full"
            value={endDate}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
          />
          {errors.endDate && <p className="text-red text-sm">종료 날짜를 선택해주세요.</p>}
        </div>
      </div>

      {/* 멘토 입력 영역 */}
      <div>
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <label className="block font-medium text-text-primary">
              멘토<span className="text-red ml-1">*</span>
            </label>
            <div className="flex gap-2">
              <div className="flex-1 cursor-pointer" onClick={handleAddMentor}>
                <Input
                  inputVariant="defaultText"
                  inputPlaceholder="멘토를 검색해 주세요"
                  className="w-full cursor-pointer"
                  type="text"
                  value=""
                  readOnly
                />
              </div>
              <Button
                buttonVariant="filled"
                buttonSize="md"
                className="whitespace-nowrap"
                onClick={handleAddMentor}
              >
                추가
              </Button>
            </div>
            {errors.mentorList && <p className="text-red text-sm">멘토를 한 명 선택해주세요.</p>}
          </div>
        </div>
        {/* 멘토 리스트 */}
        <div className="mt-2">
          {mentorList.length > 0 && (
            <div className="min-h-[42px] p-3 flex flex-wrap gap-2 items-center">
              {mentorList.map((mentor, index) => (
                <div
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-primary bg-opacity-10 text-primary rounded-lg text-base font-medium"
                >
                  <span>{mentor.name}</span>
                  <button
                    type="button"
                    onClick={() => setMentorList(mentorList.filter((_, i) => i !== index))}
                    className="hover:bg-primary hover:bg-opacity-20 rounded-full p-1 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 멘티 입력 영역 */}
      <div>
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <label className="block font-medium text-text-primary">
              멘티<span className="text-red ml-1">*</span>
            </label>
            <div className="flex gap-2">
              <div className="flex-1 cursor-pointer" onClick={handleAddMentee}>
                <Input
                  inputVariant="defaultText"
                  inputPlaceholder="멘티를 검색해 주세요"
                  className="w-full cursor-pointer"
                  type="text"
                  value=""
                  readOnly
                />
              </div>
              <Button
                buttonVariant="filled"
                buttonSize="md"
                className="whitespace-nowrap"
                onClick={handleAddMentee}
              >
                추가
              </Button>
            </div>
            {errors.menteeList && (
              <p className="text-red text-sm">멘티를 한 명 이상 추가해주세요.</p>
            )}
          </div>
        </div>
        {/* 멘티 리스트 */}
        <div className="mt-2">
          {menteeList.length > 0 && (
            <div className="min-h-[42px] p-3 flex flex-wrap gap-2 items-center">
              {menteeList.map((mentee, index) => (
                <div
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-primary bg-opacity-10 text-primary rounded-lg text-base font-medium"
                >
                  <span>{mentee.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteMentee(index)}
                    className="hover:bg-primary hover:bg-opacity-20 rounded-full p-1 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="flex gap-4 pt-4">
        <Button
          buttonVariant="default"
          buttonSize="lg"
          className="flex-1 bg-gray hover:bg-stroke text-text-primary"
          onClick={onCancel}
        >
          취소
        </Button>
        <Button
          buttonVariant="filled"
          buttonSize="lg"
          className="flex-1 bg-primary hover:bg-primaryDark text-white"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading
            ? mode === 'create'
              ? '방 생성 중...'
              : '방 수정 중...'
            : mode === 'create'
              ? '방 생성'
              : '방 수정'}
        </Button>
      </div>

      {/* 검색 모달들 */}
      <SearchMentorModal
        isOpen={isMentorModalOpen}
        onSelect={handleMentorSelect}
        onCancel={handleMentorCancel}
      />
      <SearchMenteeModal
        isOpen={isMenteeModalOpen}
        onSelect={handleMenteeSelect}
        onCancel={handleMenteeCancel}
        existingMentees={menteeList}
      />
    </div>
  );
};

export default RoomForm;
