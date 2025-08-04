import React, { useState, ChangeEvent } from 'react';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Icon from '../atoms/Icon';

export interface SearchModalProps {
  className?: string;
  onSelect?: (selectedUsers: UserData[]) => void;
  onCancel?: () => void;
  isOpen?: boolean;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
}

const SearchModal: React.FC<SearchModalProps> = ({ 
  className, 
  onSelect, 
  onCancel, 
  isOpen = true
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<UserData[]>([]);
  
  // 임시 검색 결과 데이터 (실제로는 API에서 가져올 데이터)
  const [searchResults] = useState<UserData[]>([
    { id: '1', name: '심은우', email: 'hellopark@gmail.com' },
    { id: '2', name: '심은우', email: 'hellopark@gmail.com' },
    { id: '3', name: '심은우', email: 'hellopark@gmail.com' },
    { id: '4', name: '심은우', email: 'hellopark@gmail.com' },
    { id: '5', name: '심은우', email: 'hellopark@gmail.com' },
  ]);

  const handleUserSelect = (user: UserData) => {
    const isAlreadySelected = selectedUsers.some(u => u.id === user.id);
    
    if (isAlreadySelected) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleSubmit = () => {
    onSelect?.(selectedUsers);
  };

  const handleCancel = () => {
    setSelectedUsers([]);
    setSearchQuery('');
    onCancel?.();
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 배경 클릭 시에만 모달 닫기 (모달 내부 클릭은 제외)
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleBackgroundClick}
    >
      <div className="bg-background rounded-lg p-8 w-full max-w-md mx-4 space-y-6">
        <div className="text-center">
          <Text
            textVariant="heading6"
            className="mb-6 text-dark"
          >
            멘토 & 멘티 추가
          </Text>
        </div>

        {/* 검색 입력 영역 */}
        <div className="space-y-1">
          <div className="relative">
            <Input
              inputVariant="defaultText"
              inputPlaceholder="이름을 검색하세요"
              className="w-full pr-10"
              value={searchQuery}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <Icon iconName="MagnifyingGlassIcon" className="w-5 h-5 text-text-secondary" />
            </div>
          </div>
        </div>

        {/* 검색 결과 리스트 */}
        <div className="border border-stroke rounded-lg overflow-hidden max-h-60 overflow-y-auto">
          {searchResults
            .filter(user => 
              user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              user.email.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((user, index, filteredArray) => {
              const isSelected = selectedUsers.some(u => u.id === user.id);
              const isLast = index === filteredArray.length - 1;
              return (
                <div
                  key={user.id}
                  onClick={() => handleUserSelect(user)}
                  className={`
                    flex items-center justify-between p-3 cursor-pointer transition-colors
                    ${!isLast ? 'border-b border-stroke' : ''}
                    ${isSelected 
                      ? 'bg-tertiary' 
                      : 'bg-white hover:bg-gray'
                    }
                  `}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-5">
                      <span className="font-medium text-text-primary">{user.name}</span>
                      <span className="text-sm text-text-secondary">{user.email}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <Icon iconName="CheckIcon" className="w-5 h-5 text-primary" />
                  )}
                </div>
              );
            })}
        </div>

        {/* 버튼 영역 */}
        <div className="flex gap-4 pt-4">
          <Button 
            buttonVariant="filled" 
            buttonSize="lg" 
            className="flex-1 bg-primary hover:bg-primaryDark text-white" 
            onClick={handleSubmit}
            disabled={selectedUsers.length === 0}
          >
            {selectedUsers.length > 0 ? `${selectedUsers.length}명 추가하기` : '추가하기'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
