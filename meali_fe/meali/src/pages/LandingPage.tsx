import React from 'react';
import LandingLayout from '../components/templates/LandingLayout';

const LandingPageContent: React.FC = () => {
  return (
    <LandingLayout>
      {/* 여기에 페이지 내용 추가 */}
      <div></div>
    </LandingLayout>
  );
};

const LandingPage: React.FC = () => {
  return <LandingPageContent />;
};

export default LandingPage;
