# LLM · Agent News

매일 아침 LLM과 AI 에이전트 분야에서 가장 화제가 된 기술 토픽 20개를 화제 순으로 보여주는 정적 사이트입니다.

- `index.html` — 페이지 (폰트·셰이더 포함, 빌드 결과물)
- `news.json` — 오늘의 카드 데이터. 페이지는 이 파일을 불러와 카드를 그립니다.
- `api/preview.js` — 카드 미리보기 이미지. 링크된 글의 `og:image`를 찾아 리다이렉트합니다 (news.json에 있는 URL만 허용).
- `src/` — 페이지 원본. `python3 src/build.py`로 `index.html`을 다시 만듭니다.

## news.json 항목

| 필드 | 뜻 |
|---|---|
| `cat` | `llm` · `agent` · `open` · `research` |
| `kind` | 카드 배지 (모델, 논문, 벤치마크 …) |
| `title`, `summary` | 제목과 2문장 요약 |
| `metric` | `{v, l}` 미리보기에 크게 보일 수치와 설명 |
| `bars`, `barsLabel`, `me` | 선택. 비교 막대 |
| `url` | 공식 소개 글 또는 잘 정리한 해설 글 |
| `image` | 선택. 미리보기 이미지를 직접 지정 (없으면 `/api/preview`가 og:image를 찾음) |

## 배포

배포 주소: https://llm-agent-news.vercel.app/

Vercel에서 이 저장소를 Import하면 설정 없이 배포됩니다 (Framework Preset: Other).
