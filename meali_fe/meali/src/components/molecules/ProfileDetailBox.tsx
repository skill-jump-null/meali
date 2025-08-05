import React from 'react';
import clsx from 'clsx';
import ProfileBox from './ProfileBox';
import LabelText from './LabelText';
import IconButton from './IconButton';

export interface ProfileDetailBoxProps {
  // 프로필 정보
  avatarName?: string;
  avatarAlt?: string;
  avatarSrc?: string;
  nameText: string;
  emailText?: string;

  // 프로필 상세 정보
  school?: string;
  grade?: string;
  birthDate?: string;
  gender?: string;
  phoneNumber?: string;

  // 액션 버튼들
  onSettingsClick?: () => void;
  onLogoutClick?: () => void;

  // 스타일 관련
  className?: string;
}

const ProfileDetailBox: React.FC<ProfileDetailBoxProps> = ({
  avatarName,
  avatarAlt,
  avatarSrc,
  nameText,
  emailText,
  school,
  grade,
  birthDate,
  gender,
  phoneNumber,
  onSettingsClick,
  onLogoutClick,
  className,
}) => {
  return (
    <div className={clsx('bg-white rounded-lg p-6 shadow-lg', className)}>
      {/* 프로필 영역 */}
      <div className="flex flex-col items-center mb-8">
        <ProfileBox
          avatarName={avatarName}
          avatarAlt={avatarAlt}
          avatarSrc={avatarSrc}
          avatarSize="lg"
          nameText={nameText}
          emailText={emailText}
          layout="vertical"
          className="text-center"
        />
      </div>

      {/* 프로필 상세 영역 */}
      <div className="flex flex-col items-center border-t border-stroke">
        <div className="space-y-3 mb-8 pt-8">
          {school && <LabelText labelChildren="학교" textChildren={school} />}

          {grade && <LabelText labelChildren="학년" textChildren={grade} />}

          {birthDate && <LabelText labelChildren="생년월일" textChildren={birthDate} />}

          {gender && <LabelText labelChildren="성별" textChildren={gender} />}

          {phoneNumber && <LabelText labelChildren="휴대전화" textChildren={phoneNumber} />}
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="border-t border-stroke pt-6 space-y-3">
        <IconButton
          iconName="Cog6ToothIcon"
          buttonVariant="ghost"
          buttonSize="md"
          buttonJustify="start"
          onClick={onSettingsClick}
          className="w-full"
        >
          설정
        </IconButton>

        <IconButton
          iconName="ArrowRightOnRectangleIcon"
          buttonVariant="ghost"
          buttonSize="md"
          buttonJustify="start"
          onClick={onLogoutClick}
          className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
        >
          로그아웃
        </IconButton>
      </div>
    </div>
  );
};

export default ProfileDetailBox;
