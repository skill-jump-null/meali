import json
from openai import OpenAI
from config import Config

# OpenAI 클라이언트 초기화
client = OpenAI(api_key=Config.OPENAI_API_KEY)

def generate_english_problem(text: str) -> dict:
    """영어 문제 생성"""
    prompt = f"""
    다음 영어 지문의 유형(문법, 독해, 어휘 등)을 분석하고, 같은 유형의 새로운 영어 문제를 하나 만들어주세요.

    원문:
    {text}

    응답은 반드시 다음 JSON 형식으로만 제공해주세요:
    {{
        "problem": "생성된 영어 문제 (문제 지문 + 선택지 포함)",
        "answer": "정답 (예: ① 또는 1번 또는 구체적인 답)"
    }}

    주의사항:
    - problem 필드에는 문제 지문과 선택지를 모두 포함해주세요
    - answer 필드에는 명확한 정답을 제시해주세요
    - JSON 형식을 정확히 지켜주세요
    """

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "당신은 영어 문제 생성 전문가입니다. 응답은 반드시 유효한 JSON 형식으로만 제공하세요."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )

        result_text = response.choices[0].message.content.strip()
        print(f"영어 GPT 응답: {result_text}")

        # 🔧 수정: 마크다운 코드블록 제거
        if result_text.startswith('```json'):
            result_text = result_text.replace('```json', '').replace('```', '').strip()
        elif result_text.startswith('```'):
            result_text = result_text.replace('```', '').strip()

        # JSON 파싱 시도
        result = json.loads(result_text)

        # 필수 필드 확인
        if "problem" not in result or "answer" not in result:
            raise ValueError("필수 필드가 없습니다")

        return result

    except json.JSONDecodeError as e:
        print(f"JSON 파싱 실패: {e}")
        return {
            "problem": f"영어 문제 생성 중 JSON 파싱 오류가 발생했습니다. 원본 응답: {result_text[:200]}...",
            "answer": "파싱 오류로 인해 답안을 확인할 수 없습니다."
        }
    except Exception as e:
        print(f"영어 문제 생성 실패: {e}")
        return {
            "problem": "영어 문제 생성 중 오류가 발생했습니다.",
            "answer": "오류로 인해 답안을 확인할 수 없습니다."
        }
