import React from 'react';
import clsx from 'clsx';
import Avatar, { AvatarSize } from '../atoms/Avatar';
import Text, { TextVariant } from '../atoms/Text';

export interface ProfileBoxProps {
  avatarName?: string;
  avatarAlt?: string;
  avatarSrc?: string;
  avatarSize?: AvatarSize;
  nameText: string;
  nameTextVariant?: TextVariant;
  emailText?: string;
  layout?: 'horizontal' | 'vertical'; // 레이아웃 옵션 추가
  className?: string;
}

const baseStyles = 'flex items-center gap-[20px]';

const ProfileBox: React.FC<ProfileBoxProps> = ({
  avatarName,
  avatarAlt,
  avatarSrc,
  avatarSize = 'md',
  nameText,
  nameTextVariant = 'title',
  emailText,
  layout = 'horizontal', // 기본값은 horizontal (기존 동작)
  className,
  ...props
}) => {
  const src = avatarSrc || undefined;

  // vertical 레이아웃인 경우
  if (layout === 'vertical') {
    return (
      <div className={clsx('flex flex-col items-center gap-[15px]', className)} {...props}>
        <Avatar
          avatarName={avatarName}
          avatarAlt={avatarAlt}
          avatarSrc={src}
          avatarSize={avatarSize}
        />
        <div className="flex flex-col items-center gap-[5px]">
          <Text textVariant={nameTextVariant}>{nameText}</Text>
          {emailText && <Text textVariant="body">{emailText}</Text>}
        </div>
      </div>
    );
  }

  // horizontal 레이아웃인 경우 (기존 로직)
  if (emailText) {
    return (
      <div className={clsx(baseStyles, className)} {...props}>
        <Avatar
          avatarName={avatarName}
          avatarAlt={avatarAlt}
          avatarSrc={src}
          avatarSize={avatarSize}
        />
        <div className="flex flex-col gap-[5px] justify-center">
          <Text textVariant={nameTextVariant}>{nameText}</Text>
          <Text textVariant="caption">{emailText}</Text>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-[10px]">
      <Avatar
        avatarName={avatarName}
        avatarAlt={avatarAlt}
        avatarSrc={src}
        avatarSize={avatarSize}
      />
      <Text textVariant={nameTextVariant}>{nameText}</Text>
    </div>
  );
};

export default ProfileBox;
