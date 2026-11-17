# AIDEN Lab 홈페이지

성신여자대학교 AI융합학부 **AIDEN Lab** (Artificial Intelligence Development and ENgineering Lab) 홈페이지의 소스입니다.

- 사이트: <https://jangmino.github.io>
- `main` 브랜치에 push하면 GitHub Pages가 Jekyll로 자동 빌드·배포합니다. 별도 빌드 작업은 필요 없습니다.

## 내용 수정하기

화면에 보이는 내용은 대부분 `_data/` 폴더의 YAML 파일에 있습니다. HTML을 건드리지 않고 이 파일들만 고치면 됩니다.

| 바꾸고 싶은 것 | 고칠 파일 |
| --- | --- |
| 구성원 (대학원생 · 학부연구생 · 졸업생) | `_data/members.yml` |
| 논문 · 학술대회 · 저서 · 기고 | `_data/publications.yml` |
| 연구 과제 · 자문 · 대외 활동 · 홈 화면 "최근 소식" | `_data/projects.yml` |
| 강의 (학기 · 과목 · 분반) | `_data/teaching.yml` |
| 연구 분야 소개 · "How we work" | `_data/research.yml` |
| 지도교수 소개 · 학력 · 경력 | `_data/professor.yml` |
| 연락처 · 연구실 호수 · Google Scholar 등 링크 | `_config.yml` 의 `pi:` 항목 |
| 상단 메뉴 | `_data/nav.yml` |
| 버튼·제목 등 화면 문구 (한국어 / 영어) | `_data/i18n.yml` |

각 파일 맨 위에 작성 방법이 주석으로 적혀 있습니다. 목록은 모두 **최신 항목을 맨 위에** 둡니다.

예) 학부연구생 한 명 추가 — `_data/members.yml`

```yaml
undergraduate:
  - name: 홍길동
```

예) 논문 한 편 추가 — `_data/publications.yml`

```yaml
journals:
  - year: 2026
    authors: Gildong Hong and Jangmin Oh
    title: 논문 제목
    venue: 학술지 이름
    detail: 1(2), pp. 3–4
    doi: 10.0000/xxxxx
    index: SCIE        # SCIE 또는 KCI
    area: recsys       # 연구 분야와 연결 (선택): recsys | finance | language | multimodal
    featured: true     # 홈 화면 "대표 논문"에 노출 (선택)
```

홈 화면의 숫자(SCIE 논문 수, 과제 수, 진학 졸업생 수)는 위 데이터에서 자동으로 계산됩니다.

## 한국어 / 영어

- 한국어 페이지는 `/`, `/research/` …, 영어 페이지는 `/en/`, `/en/research/` … 에 만들어집니다. 헤더의 `EN` / `KO` 버튼으로 같은 페이지의 다른 언어판으로 이동합니다.
- 템플릿은 하나이고, 언어에 따라 읽는 값만 달라집니다.
  - **내용**(멤버·논문·과제 등): 같은 데이터 파일에 `_en`으로 끝나는 항목을 덧붙입니다. 예) `title` → `title_en`, `name` → `name_en`. **영어 항목을 비워 두면 한국어가 그대로 나오므로**, 한국어만 먼저 올리고 영어는 나중에 채워도 됩니다.
  - **화면 문구**(제목, 버튼, 안내문): `_data/i18n.yml` 의 `ko:` 와 `en:` 에 같은 구조로 들어 있습니다.
  - **페이지 머리말**(큰 제목과 소개 문장): 한국어는 `research.html` 등, 영어는 `en/research.html` 등의 맨 위 설정 부분에 있습니다.
- 한국어로 된 논문·기고는 영어 페이지에서도 원제목을 그대로 보여 주고, `title_en`을 적으면 그 아래에 번역 제목이 붙습니다.

예) 과제 한 건을 두 언어로

```yaml
projects:
  - period: 2027.03 –
    ongoing: true
    title: 과제 이름
    title_en: Project title
    partner: 협력 기관
    partner_en: Partner organization
    type: 산업 자문
    type_en: Industry advisory
```

## 폴더 구조

```
_config.yml        사이트 설정, 지도교수 연락처
_data/             내용 (YAML)
_layouts/          페이지 뼈대
_includes/         머리글 · 바닥글 · 논문 항목 · 모집 배너 · 아이콘
_includes/pages/   각 페이지의 본문 (한국어 · 영어 공용)
en/                영어 페이지 (머리말만 있고 본문은 _includes/pages/ 를 불러온다)
assets/css/        스타일 (색상 등 디자인 값은 main.css 맨 위 "Tokens")
assets/js/         테마 전환, 모바일 메뉴, 첫 화면 애니메이션
assets/img/        사진, 파비콘, 링크 미리보기 이미지
index.html         홈 (한국어)
research.html · members.html · publications.html · teaching.html · professor.html
```

## 내 컴퓨터에서 미리 보기 (선택)

Ruby가 설치되어 있다면:

```bash
bundle install
bundle exec jekyll serve
# http://localhost:4000
```

## 주의

`references/` 폴더는 개인정보가 담긴 원본 자료 보관용이며 `.gitignore`로 제외되어 있습니다. 공개 저장소에 올리지 않습니다.
