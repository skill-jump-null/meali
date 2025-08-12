import React from 'react';
import clsx from 'clsx';
import Avatar from '../atoms/Avatar';
import { useProfile } from '@/api/user';

export interface Participant {
  id: string;
  name: string;
  avatarSrc?: string;
  isSpeaking?: boolean;
}

export interface AvatarGroupProps {
  participants: Participant[];
  className?: string;
}

const AvatarGroup: React.FC<AvatarGroupProps> = ({ participants = [], className }) => {
  const { data: profileData } = useProfile();
  const profile = profileData?.data?.user;

  const sortedParticipants = [...participants].sort((a, b) => {
    if (a.isSpeaking && !b.isSpeaking) return -1;
    if (!a.isSpeaking && b.isSpeaking) return 1;
    return 0;
  });

  const visibleParticipants = sortedParticipants.slice(0, 5);
  const remainingCount = participants.length - 5;

  return (
    <div className={clsx('flex items-center', className)}>
      {/* 참여자 아바타들 */}
      <div className="flex items-center">
        {visibleParticipants.map((participant, index) => (
          <div
            key={participant.id}
            className={clsx('relative', index > 0 && '-ml-2', participant.isSpeaking && 'z-10')}
          >
            {/* 발화자 링 */}
            {participant.isSpeaking && (
              <div className="absolute inset-0 rounded-full border-2 border-primary" />
            )}

            {/* 아바타 */}
            <Avatar
              key={participant.id}
              avatarName={participant.name}
              avatarSrc={participant.avatarSrc || profile?.profileImage || undefined}
            />
          </div>
        ))}

        {/* 추가 참여자 수 표시 */}
        {remainingCount > 0 && (
          <div className="relative -ml-3">
            <div className="flex items-center justify-center text-primary font-medium">
              +{remainingCount}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AvatarGroup;
