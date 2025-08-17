import React, { useState } from 'react';
import { Text } from '../atoms/Text';
import Button from '../atoms/Button';
import HeroImage from '@/asset/HeroImage.png';
import LoginModal from '../organisms/LoginModal';
import { useAuthStore } from '@/store/authStore';
import { useAppNavigate } from '@/router/hooks';

interface HeroSectionProps {
  className?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({ className }) => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user } = useAuthStore();
  const { goToDashboard } = useAppNavigate();

  const isLoggedIn = !!user;

  const handleButtonClick = () => {
    if (isLoggedIn) {
      // 로그인된 경우 대시보드로 이동
      goToDashboard();
    } else {
      // 로그인되지 않은 경우 로그인 모달 열기
      setIsLoginModalOpen(true);
    }
  };

  const handleLoginModalClose = () => setIsLoginModalOpen(false);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          {/* 왼쪽 이미지 - 3/5 (60%) */}
          <div className="lg:col-span-3">
            <img src={HeroImage} alt="HeroImage" className="w-full" />
          </div>

          {/* 오른쪽 텍스트 - 2/5 (40%) */}
          <div className="lg:col-span-2 text-center lg:min-w-0 lg:pr-2 xl:pr-3 2xl:pr-4">
            {/* 메인 타이틀 */}
            <div className="mb-12">
              <div className="mb-6">
                <Text
                  textVariant="heading1"
                  className="text-primary font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  메아리, <span className="text-dark">배움은</span>
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading1"
                  className="text-dark font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  더욱더 <span className="text-primary">울려 퍼집니다</span>
                </Text>
              </div>
            </div>
            <div className="mb-12">
              <Text
                textVariant="heading4"
                className="text-dark lg:whitespace-nowrap lg:text-[22px] lg:leading-[28px] xl:text-[28px] xl:leading-[34px] 2xl:text-[30px] 2xl:leading-[30px]"
              >
                가르침이 번져나가는 선순환 교육 플랫폼
              </Text>
            </div>
            <div className="mb-8">
              <div className="mb-4">
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  당신의 재능이 필요한 멘티들을 비대면으로 만나
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  재능을 기부해주세요.
                </Text>
              </div>
            </div>
            <div className="flex justify-center">
              <Button
                buttonVariant="filled"
                buttonSize="xl"
                className="text-lg font-semibold"
                onClick={handleButtonClick}
              >
                {isLoggedIn ? '시작하기' : '로그인'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* 로그인 모달 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={handleLoginModalClose}
        onSuccess={handleLoginModalClose}
      />
    </section>
  );
};

export default HeroSection;
