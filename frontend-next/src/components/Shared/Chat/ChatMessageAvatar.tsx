'use client';

import { type FC } from 'react';
import { Avatar } from '@/components/ui';
import type { AvatarColor, AvatarSize } from '@/components/ui/Avatar/Avatar';

interface ChatMessageAvatarProps {
  name: string;
  variant?: 'normal' | 'condensed';
}

// Avatar colors based on name hash for consistency
const getAvatarColor = (name: string): AvatarColor => {
  const colors: AvatarColor[] = ['blue', 'green', 'orange', 'purple', 'red', 'teal'];
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

export const ChatMessageAvatar: FC<ChatMessageAvatarProps> = ({ name, variant = 'normal' }) => {
  const avatarLetter = name.charAt(0).toUpperCase();
  const size: AvatarSize = variant === 'condensed' ? 'small' : 'medium';
  const color = getAvatarColor(name);

  return (
    <Avatar size={size} color={color} variant='contained' radius='full'>
      {avatarLetter}
    </Avatar>
  );
};
