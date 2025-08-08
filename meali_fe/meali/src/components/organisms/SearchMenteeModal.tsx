import React, { useState, ChangeEvent } from 'react';
import Text from '../atoms/Text';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Icon from '../atoms/Icon';
import { UserData, searchMenteesApi } from '../../api/user';

export interface SearchMenteeModalProps {
  className?: string;
  onSelect?: (selectedUsers: UserData[]) => void;
  onCancel?: () => void;
  isOpen?: boolean;
  existingMentees?: { id: string; name: string }[]; // 이미 추가된 멘티 목록
}

const SearchMenteeModal: React.FC<SearchMenteeModalProps> = ({
  className,
  onSelect,
  onCancel,
  isOpen = true,
  existingMentees = [], // 기본값으로 빈 배열
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<UserData[]>([]);
  const [searchResults, setSearchResults] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 검색 API 호출 함수
  const performSearch = async () => {
    if (!searchQuery.trim()) {
      setError('검색어를 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const results = await searchMenteesApi(searchQuery, 'name');
      setSearchResults(results);
    } catch (err) {
      console.error('멘티 검색 오류:', err);
      setError('멘티 검색 중 오류가 발생했습니다.');
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserSelect = (user: UserData) => {
    const isAlreadySelected = selectedUsers.some((u) => u.id === user.id);

    if (isAlreadySelected) {
      setSelectedUsers(selectedUsers.filter((u) => u.id !== user.id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleSubmit = () => {
    // 이미 추가된 멘티를 제외한 새로운 멘티만 필터링
    const newMentees = selectedUsers.filter(
      (user) => !existingMentees.some((existing) => existing.id === user.id),
    );
    onSelect?.(newMentees);
  };

  const handleCancel = () => {
    setSelectedUsers([]);
    setSearchQuery('');
    setSearchResults([]);
    setError(null);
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
          <Text textVariant="heading6" className="mb-6 text-dark">
            멘티 추가
          </Text>
        </div>

        {/* 검색 입력 영역 */}
        <div className="space-y-1">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                inputVariant="defaultText"
                inputPlaceholder="멘티 이름을 검색하세요"
                className="w-full pr-10"
                value={searchQuery}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    performSearch();
                  }
                }}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Icon iconName="MagnifyingGlassIcon" className="w-5 h-5 text-text-secondary" />
              </div>
            </div>
            <Button
              buttonVariant="filled"
              buttonSize="md"
              className="bg-primary hover:bg-primaryDark text-white px-4"
              onClick={performSearch}
              disabled={isLoading}
            >
              {isLoading ? '검색 중...' : '검색'}
            </Button>
          </div>
        </div>

        {/* 검색 결과 리스트 */}
        <div className="border border-stroke rounded-lg overflow-hidden max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center">
              <Text textVariant="body" className="text-text-secondary">
                검색 중...
              </Text>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <Text textVariant="body" className="text-red-500">
                {error}
              </Text>
            </div>
          ) : searchResults.length === 0 && searchQuery ? (
            <div className="p-8 text-center">
              <Text textVariant="body" className="text-text-secondary">
                검색 결과가 없습니다.
              </Text>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="p-8 text-center">
              <Text textVariant="body" className="text-text-secondary">
                검색 버튼을 눌러 멘티를 검색해주세요.
              </Text>
            </div>
          ) : (
            searchResults.map((user) => {
              const isSelected = selectedUsers.some((u) => u.id === user.id);
              const isAlreadyAdded = existingMentees.some((existing) => existing.id === user.id);
              return (
                <div
                  key={user.id}
                  className={`p-4 border-b border-stroke last:border-b-0 transition-colors ${
                    isAlreadyAdded
                      ? 'bg-gray-100 cursor-not-allowed opacity-60'
                      : `cursor-pointer hover:bg-gray ${isSelected ? 'bg-primary bg-opacity-10' : ''}`
                  }`}
                  onClick={() => !isAlreadyAdded && handleUserSelect(user)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <Text textVariant="body" className="font-medium text-dark truncate">
                        {user.name} {isAlreadyAdded && '(이미 추가됨)'}
                      </Text>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                      <Text textVariant="caption" className="text-text-secondary truncate">
                        {user.email}
                      </Text>
                      <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 ml-4">
                        {isSelected && !isAlreadyAdded && (
                          <Icon iconName="CheckIcon" className="w-5 h-5 text-primary" />
                        )}
                        {isAlreadyAdded && (
                          <Icon iconName="CheckIcon" className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 선택된 사용자 수 표시 */}
        {selectedUsers.length > 0 && (
          <div className="text-center">
            <Text textVariant="caption" className="text-text-secondary">
              {selectedUsers.length}명의 멘티가 선택되었습니다
            </Text>
          </div>
        )}

        {/* 버튼 영역 */}
        <div className="flex gap-4">
          <Button
            buttonVariant="default"
            buttonSize="lg"
            className="flex-1 bg-gray hover:bg-stroke text-text-primary"
            onClick={handleCancel}
          >
            취소
          </Button>
          <Button
            buttonVariant="filled"
            buttonSize="lg"
            className="flex-1 bg-primary hover:bg-primaryDark text-white whitespace-nowrap"
            onClick={handleSubmit}
            disabled={selectedUsers.length === 0}
          >
            추가하기
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SearchMenteeModal;
