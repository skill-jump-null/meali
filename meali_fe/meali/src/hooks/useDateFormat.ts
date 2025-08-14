/**
 * 날짜 포맷팅을 위한 커스텀 훅 (깔끔하게 재작성)
 */
export const useDateFormat = () => {
  // 한국 시간대 설정
  const KOREAN_TIMEZONE = 'Asia/Seoul';
  const KOREAN_LOCALE = 'ko-KR';

  /**
   * 현재 시간을 ISO 문자열로 반환 (메시지 생성용)
   */
  const getCurrentTimeForMessage = (): string => {
    return new Date().toISOString();
  };

  /**
   * 시간을 한국 시간 기준 HH:MM 형식으로 표시
   * 서버에서 오는 시간을 UTC로 간주하고 한국 시간으로 변환
   */
  const formatTimeToKorean = (timeString: string): string => {
    try {
      // 서버 시간을 명시적으로 UTC로 처리
      const utcDate = new Date(timeString + (timeString.includes('Z') ? '' : 'Z'));

      if (isNaN(utcDate.getTime())) {
        console.warn('Invalid date:', timeString);
        return '시간 오류';
      }

      // UTC 시간에 9시간을 더해서 한국 시간으로 변환
      const koreanTime = new Date(utcDate.getTime() + 9 * 60 * 60 * 1000);

      const hours = koreanTime.getUTCHours().toString().padStart(2, '0');
      const minutes = koreanTime.getUTCMinutes().toString().padStart(2, '0');

      console.log('🕐 UTC → 한국시간 변환:', {
        입력: timeString,
        UTC처리: utcDate.toISOString(),
        한국시간변환: koreanTime.toISOString(),
        최종표시: `${hours}:${minutes}`,
        설명: 'UTC + 9시간',
      });

      console.log('🕐 UTC → 한국시간 변환:', {
        입력: timeString,
        UTC처리: utcDate.toISOString(),
        한국시간변환: koreanTime.toISOString(),
        최종표시: `${hours}:${minutes}`,
        설명: 'UTC + 9시간',
      });

      return `${hours}:${minutes}`;
    } catch (error) {
      console.error('Time formatting error:', error);
      return '시간 오류';
    }
  };

  /**
   * ISO 날짜 문자열을 "YYYY년 MM월 DD일" 형식으로 변환
   */
  const formatToKoreanDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return '날짜 오류';
      }

      return date.toLocaleDateString(KOREAN_LOCALE, {
        timeZone: KOREAN_TIMEZONE,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (error) {
      console.error('Date formatting error:', error);
      return '날짜 오류';
    }
  };

  /**
   * ISO 날짜 문자열을 "YYYY-MM-DD" 형식으로 변환
   */
  const formatToISODate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return '';
      }

      return date.toISOString().split('T')[0];
    } catch (error) {
      console.error('Date formatting error:', error);
      return '';
    }
  };

  /**
   * 날짜 문자열을 Date 객체로 변환
   */
  const parseDate = (dateString: string): Date | null => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date;
    } catch (error) {
      console.error('Date parsing error:', error);
      return null;
    }
  };

  return {
    // 메시지 관련 함수들
    getCurrentTimeForMessage,
    formatTimeToKorean,

    // 기존 날짜 관련 함수들
    formatToKoreanDate,
    formatToISODate,
    parseDate,

    // 상수들
    KOREAN_TIMEZONE,
    KOREAN_LOCALE,
  };
};
