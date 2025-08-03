import React, { useState, ChangeEvent } from 'react';
import Text from '../atoms/Text';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import IconButton from '../molecules/IconButton';
import IconText from '../molecules/IconText';
import InputField from '../molecules/InputField';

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
    onSubmit?.({
      startDate,
      endDate,
      mentorList,
      menteeList,
    });
  };

  const handleDeleteMentee = (index: number) => {
    setMenteeList(menteeList.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <IconText
        iconName="PlusCircleIcon"
        textChildren="방 생성"
        textVariant="heading6"
        className="mb-6"
      />

      {/* 날짜 선택 영역 */}
      <div className="flex items-center gap-4">
        <InputField
          labelText="시작 날짜"
          inputType="date"
          inputProps={{
            value: startDate,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value),
            className: 'w-full',
          }}
          className="flex-1"
        />
        <InputField
          labelText="종료 날짜"
          inputType="date"
          inputProps={{
            value: endDate,
            onChange: (e: ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value),
            className: 'w-full',
          }}
          className="flex-1"
        />
      </div>

      {/* 멘토 입력 영역 */}
      <div>
        <div className="flex gap-2">
          <div className="flex-1">
            <InputField
              labelText="멘토"
              inputVariant="defaultText"
              inputPlaceholder="멘토를 검색해 주세요."
              inputProps={{
                value: mentorInput,
                onChange: (e: ChangeEvent<HTMLInputElement>) => setMentorInput(e.target.value),
                className: 'w-full',
              }}
            />
          </div>
          <div className="flex items-end">
            <Button buttonVariant="filled" buttonSize="md" onClick={handleAddMentor}>
              추가
            </Button>
          </div>
        </div>
      </div>

      {/* 멘티 입력 영역 */}
      <div>
        <div className="flex gap-2">
          <div className="flex-1">
            <InputField
              labelText="멘티"
              inputVariant="defaultText"
              inputPlaceholder="멘티를 검색해 주세요."
              inputProps={{
                value: menteeInput,
                onChange: (e: ChangeEvent<HTMLInputElement>) => setMenteeInput(e.target.value),
                className: 'w-full',
              }}
            />
          </div>
          <div className="flex items-end">
            <Button buttonVariant="filled" buttonSize="md" onClick={handleAddMentee}>
              추가
            </Button>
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
        <Button buttonVariant="default" buttonSize="lg" className="flex-1" onClick={onCancel}>
          취소
        </Button>
        <Button buttonVariant="filled" buttonSize="lg" className="flex-1" onClick={handleSubmit}>
          방 생성
        </Button>
      </div>
    </div>
  );
};

export default RoomForm;
