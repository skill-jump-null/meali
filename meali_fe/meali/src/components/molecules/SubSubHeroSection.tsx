import React from 'react';
import { Text } from '../atoms/Text';
import SubHeroImage from '@/asset/SubSubHeroImage.png';

interface SubSubHeroSectionProps {
  className?: string;
  imageSrc?: string;
}

// 구조/스타일은 HeroSection과 동일하게, 이미지는 왼쪽/텍스트는 오른쪽
const SubSubHeroSection: React.FC<SubSubHeroSectionProps> = ({ className, imageSrc }) => {
  const src = imageSrc ?? SubHeroImage; // 기본 이미지 대체(자산 준비 전에도 동작)

  return (
    <section className={['py-20', className].filter(Boolean).join(' ')}>
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          {/* 왼쪽 이미지 - 3/5 (60%) */}
          <div className="lg:col-span-3">
            <img src={src} alt="SubSubHeroImage" className="w-full" />
          </div>

          {/* 오른쪽 텍스트 - 2/5 (40%) */}
          <div className="lg:col-span-2 text-center lg:min-w-0 lg:pr-2 xl:pr-3 2xl:pr-4">
            {/* 메인 타이틀 */}
            <div className="mb-12">
              <div className="mb-6">
                <Text
                  textVariant="heading1"
                  className="text-dark font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  한 번의 <span className="text-primary">질문</span>,
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading1"
                  className="text-dark font-bold lg:whitespace-nowrap lg:text-[36px] lg:leading-[44px] xl:text-[44px] xl:leading-[52px] 2xl:text-[50px] 2xl:leading-[60px]"
                >
                  열 배의 <span className="text-primary">깨우침</span>을 줍니다
                </Text>
              </div>
            </div>
            <div className="mb-12">
              <Text
                textVariant="heading4"
                className="text-dark lg:whitespace-nowrap lg:text-[22px] lg:leading-[28px] xl:text-[28px] xl:leading-[34px] 2xl:text-[30px] 2xl:leading-[30px]"
              >
                AI를 이용한 자기주도학습의 확장
              </Text>
            </div>
            <div className="mb-8">
              <div className="mb-4">
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  모르는 문제를 사진으로 찍으면,
                </Text>
              </div>
              <div className="mb-4">
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  AI가 맞춤형 유사 문제와 해설을 생성하여
                </Text>
              </div>
              <div>
                <Text
                  textVariant="heading6"
                  className="text-dark lg:whitespace-nowrap lg:text-[18px] lg:leading-[24px] xl:text-[22px] xl:leading-[28px] 2xl:text-[24px] 2xl:leading-[24px]"
                >
                  스스로 공부할 수 있습니다.
                </Text>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubSubHeroSection;
