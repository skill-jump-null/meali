import React from 'react';
import { Text } from '../atoms/Text';
import Button from '../atoms/Button';
import SubHeroImage from '@/asset/SubHeroImage.png';

interface SubHeroSectionProps {
  className?: string;
}

const SubHeroSection: React.FC<SubHeroSectionProps> = ({ className }) => {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          {/* 왼쪽 텍스트 - 2/5 (40%) */}
          <div className="lg:col-span-2 text-center lg:min-w-0 lg:pl-2 xl:pl-3 2xl:pl-4">
            {/* 메인 타이틀 */}
            <div className="mb-12">
              <div className="mb-6">
                <Text
                  textVariant="heading1"
                  className="text-primary font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  <span className="text-dark">오늘의</span> 생동감
                  <span className="text-dark">과</span> 몰입,
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading1"
                  className="text-dark font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  내일의 <span className="text-primary">나눔</span>이 됩니다
                </Text>
              </div>
            </div>
            <div className="mb-12">
              <Text
                textVariant="heading4"
                className="text-dark lg:whitespace-nowrap lg:text-[22px] lg:leading-[28px] xl:text-[28px] xl:leading-[34px] 2xl:text-[30px] 2xl:leading-[30px]"
              >
                기술과 함께하는 학습의 힘
              </Text>
            </div>
            <div className="mb-8">
              <div className="mb-4">
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  마치 같은 책상에 앉은 듯,
                </Text>
              </div>
              <div className="mb-4">
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  함께 화면에 쓰고 그리며 학습하는
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  공동 주석 기능으로 수업의 생동감을 살립니다.
                </Text>
              </div>
            </div>
          </div>

          {/* 오른쪽 이미지 - 3/5 (60%) */}
          <div className="lg:col-span-3 flex justify-center lg:block">
            <img src={SubHeroImage} alt="SubHeroImage" className="h-auto max-w-full lg:w-full" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubHeroSection;
