import React from 'react';
import { useNavigate } from 'react-router-dom';
import { QuickStudentPickerModal } from '../components/tools/QuickStudentPickerModal';

export const QuickStudentPickerPage = () => {
  const navigate = useNavigate();

  return (
    <QuickStudentPickerModal
      isOpen
      onClose={() => navigate('/teacher')}
    />
  );
};
