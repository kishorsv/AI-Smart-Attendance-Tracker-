import React from 'react';
import { AqvinixAiAssistant } from './AqvinixAiAssistant';
import { User } from '../types';

interface AiAssistantDrawerProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab?: (tabId: string) => void;
  onOpenModal?: (modalType: 'qr' | 'geo' | 'face' | 'ai_predict') => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  user,
  isOpen,
  onClose,
  onNavigateTab = () => {},
  onOpenModal = () => {}
}) => {
  return (
    <AqvinixAiAssistant
      user={user}
      isOpen={isOpen}
      onClose={onClose}
      onNavigateTab={onNavigateTab}
      onOpenModal={onOpenModal}
    />
  );
};

