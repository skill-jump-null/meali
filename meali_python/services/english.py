import json
from openai import OpenAI
from config import Config

# OpenAI 클라이언트 초기화
client = OpenAI(api_key=Config.OPENAI_API_KEY)

def generate_english_problem(text: str) -> dict:
    prompt = f"""
다음 영어 지문의 유형(문법, 독해, 어휘 등)을 분석하고, 같은 유형의 새로운 영어 문제를 하나 만들어주세요.

원문:
{text}

응답은 반드시 다음 JSON 형식으로만 제공해주세요:
{{
    "problem": "생성된 영어 문제 (아래 형식 참고)",
    "answer": "정답 + 해설 (아래 형식 참고)"
}}

problem 필드 작성 규칙:
1. 반드시 문제 지문을 먼저 제시하세요
2. 문제 지문과 선택지 사이에는 반드시 빈 줄(개행문자 2개)을 넣어주세요
3. 선택지가 있는 경우 ①, ②, ③, ④, ⑤ 형태로 제시하세요
4. 각 선택지는 새 줄에 작성하세요

answer 필드 작성 규칙:
1. 먼저 정답을 명시하세요 (예: ③)
2. 개행문자 2개 후 해설을 작성하세요
3. 해설은 왜 그 답이 정답인지, 다른 선택지가 왜 틀렸는지 설명하세요

예시 형식:
"problem": "다음 문장에서 빈 칸에 들어갈 가장 적절한 것을 고르시오.\\n\\nI have been _____ for this job interview for weeks.\\n\\n① prepare\\n② prepared\\n③ preparing\\n④ preparation\\n⑤ preparatory"

"answer": "③\\n\\n현재완료진행형(have been + -ing)의 구조에서 빈 칸에는 동사의 현재분사형이 와야 합니다. 'prepare'의 현재분사는 'preparing'이므로 ③번이 정답입니다. ①번은 동사원형, ②번은 과거분사, ④번과 ⑤번은 명사와 형용사로 문법적으로 맞지 않습니다."

주의사항:
- 문제 지문은 반드시 포함해야 합니다
- 해설은 구체적이고 교육적으로 작성하세요
- JSON 형식을 정확히 지켜주세요
- 개행문자는 \\n으로 표현해주세요
"""
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "당신은 영어 문제 생성 전문가입니다. 응답은 반드시 유효한 JSON 형식으로만 제공하세요."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,  # 0.3 → 0.7로 증가
            max_tokens=1500,  # 새로 추가
            top_p=0.9,        # 새로 추가
            frequency_penalty=0.3,  # 새로 추가
            presence_penalty=0.1    # 새로 추가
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
