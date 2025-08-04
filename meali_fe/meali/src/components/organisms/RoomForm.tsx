import React, { useState, ChangeEvent } from 'react';
import Text from '../atoms/Text';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import IconButton from '../molecules/IconButton';
import IconText from '../molecules/IconText';
import InputButton from '../molecules/InputButton';

export interface RoomFormProps {
  className?: string;
  onSubmit?: (data: RoomFormData) => void;
  onCancel?: () => void;
}

export interface RoomFormData {
  startDate: string;
  endDate: string;
  mentorList: string[];
  menteeList: string[];
}

const RoomForm: React.FC<RoomFormProps> = ({ className, onSubmit, onCancel }) => {
  const [mentorList, setMentorList] = useState<string[]>([]);
  const [menteeList, setMenteeList] = useState<string[]>([]);
  const [mentorInput, setMentorInput] = useState('');
  const [menteeInput, setMenteeInput] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState({
    startDate: false,
    endDate: false,
    mentorList: false,
    menteeList: false,
  });

  const handleAddMentor = () => {
    if (mentorInput.trim()) {
      setMentorList([...mentorList, mentorInput.trim()]);
      setMentorInput('');
    }
  };

  const handleAddMentee = () => {
    if (menteeInput.trim()) {
      setMenteeList([...menteeList, menteeInput.trim()]);
      setMenteeInput('');
    }
  };

  const handleSubmit = () => {
    const newErrors = {
      startDate: !startDate,
      endDate: !endDate,
      mentorList: mentorList.length === 0,
      menteeList: menteeList.length === 0,
    };
    
    setErrors(newErrors);

    // 에러가 없는 경우에만 submit
    if (!Object.values(newErrors).some(error => error)) {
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
        textChildren="방 생성"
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
            <InputButton
              inputVariant="defaultText"
              inputPlaceholder="멘토를 검색해 주세요"
              inputClassName="flex-1"
              buttonVariant="filled"
              buttonSize="md"
              buttonChildren="추가"
              buttonClassName="whitespace-nowrap"
              className="w-full"
              type="text"
              value={mentorInput}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setMentorInput(e.target.value)}
              onButtonClick={handleAddMentor}
            />
            {errors.mentorList && (
              <p className="text-red text-sm">멘토를 한 명 이상 추가해주세요.</p>
            )}
          </div>
        </div>
        {/* 멘토 리스트 */}
        <div className="mt-2">
          {mentorList.map((mentor, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b">
              <Text textVariant="body">{mentor}</Text>
              <div className="w-9">
                <IconButton
                  iconName="XMarkIcon"
                  buttonVariant="ghost"
                  buttonSize="xs"
                  onClick={() => setMentorList(mentorList.filter((_, i) => i !== index))}
                  className="hover:bg-gray rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 멘티 입력 영역 */}
      <div>
        <div className="flex gap-2">
          <div className="flex-1 space-y-1">
            <label className="block font-medium text-text-primary">
              멘티<span className="text-red ml-1">*</span>
            </label>
            <InputButton
              inputVariant="defaultText"
              inputPlaceholder="멘티를 검색해 주세요"
              inputClassName="flex-1"
              buttonVariant="filled"
              buttonSize="md"
              buttonChildren="추가"
              buttonClassName="whitespace-nowrap"
              className="w-full"
              type="text"
              value={menteeInput}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setMenteeInput(e.target.value)}
              onButtonClick={handleAddMentee}
            />
            {errors.menteeList && (
              <p className="text-red text-sm">멘티를 한 명 이상 추가해주세요.</p>
            )}
          </div>
        </div>
        {/* 멘티 리스트 */}
        <div className="mt-2">
          {menteeList.map((mentee, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b">
              <Text textVariant="body">{mentee}</Text>
              <div className="w-9">
                <IconButton
                  iconName="XMarkIcon"
                  buttonVariant="ghost"
                  buttonSize="xs"
                  onClick={() => handleDeleteMentee(index)}
                  className="hover:bg-gray rounded-full"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="flex gap-4 pt-4">
        <Button buttonVariant="default" buttonSize="lg" className="flex-1 bg-gray hover:bg-stroke text-text-primary" onClick={onCancel}>
          취소
        </Button>
        <Button buttonVariant="filled" buttonSize="lg" className="flex-1 bg-primary hover:bg-primaryDark text-white" onClick={handleSubmit}>
          방 생성
        </Button>
      </div>
    </div>
  );
};

export default RoomForm;
