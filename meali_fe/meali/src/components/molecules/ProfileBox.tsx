import React from 'react';
import clsx from 'clsx';
import Avatar from '../atoms/Avatar';
import Text, { TextVariant } from '../atoms/Text';

export interface ProfileBoxProps {
  avatarName?: string;
  avatarAlt?: string;
  avatarSrc?: string;
  nameText: string;
  emailText?: string;
  className?: string;
}

const baseStyles = 'flex items-center gap-[20px]';

const ProfileBox: React.FC<ProfileBoxProps> = ({
  avatarName,
  avatarAlt,
  avatarSrc,
  nameText,
  emailText,
  className,
  ...props
}) => {
  if (emailText) {
    return (
      <div className={clsx(baseStyles, className)} {...props}>
        <Avatar avatarName={avatarName} avatarAlt={avatarAlt} avatarSrc={avatarSrc} />
        <div className="flex flex-col gap-[5px]">
          <Text textVariant="title">{nameText}</Text>
          <Text textVariant="body">{emailText}</Text>
        </div>
      </div>
    );
  }
  return (
    <div className="gap-[10px]">
      <Avatar
        avatarName={avatarName}
        avatarAlt={avatarAlt}
        avatarSrc={avatarSrc}
        className="mb-2"
      />
      <Text textVariant="title">{nameText}</Text>
    </div>
  );
};

export default ProfileBox;
