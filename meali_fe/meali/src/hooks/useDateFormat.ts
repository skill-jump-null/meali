/**
 * 날짜 포맷팅을 위한 커스텀 훅
 */
export const useDateFormat = () => {
  /**
   * ISO 날짜 문자열을 "YYYY년 MM월 DD일" 형식으로 변환
   * @param dateString - ISO 형식의 날짜 문자열
   * @returns 포맷된 날짜 문자열
   */
  const formatToKoreanDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);

      // 유효한 날짜인지 확인
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return '날짜 오류';
      }

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${year}년 ${month}월 ${day}일`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return '날짜 오류';
    }
  };

  /**
   * ISO 날짜 문자열을 "YYYY-MM-DD" 형식으로 변환
   * @param dateString - ISO 형식의 날짜 문자열
   * @returns 포맷된 날짜 문자열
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
   * @param dateString - 날짜 문자열
   * @returns Date 객체 또는 null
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
    formatToKoreanDate,
    formatToISODate,
    parseDate,
  };
};

export default useDateFormat;
