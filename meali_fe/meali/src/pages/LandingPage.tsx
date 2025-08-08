import React from 'react';
import LandingLayout from '../components/templates/LandingLayout';
import HeroSection from '@/components/molecules/HeroSection';
import SubHeroSection from '@/components/molecules/SubHeroSection';
import SubSubHeroSection from '@/components/molecules/SubSubHeroSection';

const LandingPageContent: React.FC = () => {
  return (
    <LandingLayout>
      {/* 섹션 간 간격 증가: 작은 화면 24, 중간 32, 큰 화면 40 */}
      <div className="space-y-24 md:space-y-32 lg:space-y-40">
        <div>
          <HeroSection></HeroSection>
        </div>
        <div>
          <SubHeroSection></SubHeroSection>
        </div>
        <div>
          <SubSubHeroSection></SubSubHeroSection>
        </div>
      </div>
    </LandingLayout>
  );
};

const LandingPage: React.FC = () => {
  return <LandingPageContent />;
};

export default LandingPage;
