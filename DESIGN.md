---
name: 쌓이는 이력
colors:
  bg: "#10142b"
  ink: "#ffffff"
  accent: "#ffc83d"
  muted: "#c9cde6"
  card: "#1a2042"
  rule: "#343b66"
  link: "#8fd0ff"
  work: "#ff6b4a"
  school: "#2fd3a5"
  lead: "#b78bff"
  tving: "#5ab4ff"
  bid: "#ff8fc3"
  kong: "#c6e65a"
  text: "#7fe3ee"
typography:
  display: "Black Han Sans"
  body: "Pretendard"
---
# Design

## Overview
이력이 맞물리는 블록이 되어 아래(가장 오래된 일)부터 위로 쌓입니다. 평평한 색면, 각진 모서리, 그림자 없음.

## Colors
기본은 남색 바탕이며 밝은 테마는 전환 버튼으로 선택합니다(`:root[data-theme="light"]`). 블록 색은 항목마다 하나이고 같은 색이 해당 프로젝트 제목 띠에 쓰입니다. 색 블록 위 글자는 항상 `#10142b`입니다.

## Typography
`h1`, `h2`, 블록 이름, 프로젝트 제목은 Black Han Sans(400 고정), 나머지는 Pretendard입니다.

## Components
- 블록: 폭 64rem 이상은 8×9 격자의 다각형, 미만은 한 줄씩 쌓는 막대
- 낙하: 블록당 0.42초, 간격 0.33초. `prefers-reduced-motion`에서는 정지
- 삭제 연출: 5초 시점에 블록이 번쩍이며 사라집니다(`What's next?` 칸과 고양이는 남음). 동작 줄이기 설정에서는 사라지지 않습니다.
- 다음 칸: 맨 위에 둔 점선 테두리의 빈 블록 `What's next?` (누를 수 없음)
- 장 제목: 블록 세 칸 표시
- 고양이: `What's next?` 칸 위에 한 마리. 마지막에 내려앉고 누르면 점프

## Do's and Don'ts
- 블록에는 이름, 날짜, 한 줄만 넣습니다.
- 블록 크기를 기간이나 중요도의 수치로 설명하지 않습니다.
- Tetris의 이름이나 고유 블록 색 체계를 쓰지 않습니다.
