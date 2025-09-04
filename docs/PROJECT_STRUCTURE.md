# 📁 IAM 프로젝트 구조

## 전체 구조

```
IAM/
├── backend/                    # Python FastAPI 백엔드
│   ├── app/
│   │   ├── api/               # API 라우터 및 엔드포인트
│   │   │   ├── endpoints/
│   │   │   │   ├── datasets.py      # 데이터셋 관련 API
│   │   │   │   ├── models.py        # 모델 관련 API
│   │   │   │   ├── projects.py      # 프로젝트 관련 API
│   │   │   │   └── training.py      # 훈련 관련 API (NEW!)
│   │   │   └── routes.py            # 메인 라우터
│   │   ├── models/            # 데이터베이스 모델
│   │   │   ├── dataset.py           # 데이터셋 모델
│   │   │   └── project.py           # 프로젝트 모델
│   │   ├── services/          # 비즈니스 로직 서비스
│   │   │   ├── dataset_service.py   # 데이터셋 서비스
│   │   │   ├── model_service.py     # 모델 서비스
│   │   │   └── training_service.py  # 훈련 서비스 (NEW!)
│   │   └── utils/
│   │       └── database.py          # 데이터베이스 유틸리티
│   ├── checkpoints/           # 모델 체크포인트 저장소
│   ├── datasets/              # 업로드된 데이터셋 저장소
│   ├── logs/                  # 로그 파일
│   ├── models/                # 훈련된 모델 저장소
│   ├── static/                # 정적 파일
│   ├── venv/                  # Python 가상환경
│   ├── main.py                # FastAPI 애플리케이션 진입점
│   ├── requirements.txt       # Python 의존성
│   └── iam.db                 # SQLite 데이터베이스
├── frontend/                   # React + Electron 프론트엔드
│   ├── src/
│   │   ├── components/        # 재사용 가능한 컴포넌트
│   │   │   ├── Navbar.js            # 상단 네비게이션 바
│   │   │   └── Sidebar.js           # 사이드바 (다크 테마 적용)
│   │   ├── pages/             # 페이지 컴포넌트
│   │   │   ├── Dashboard.js         # 대시보드
│   │   │   ├── DatasetDetail.js     # 데이터셋 상세
│   │   │   ├── Datasets.js          # 데이터셋 목록 (Focoos AI 스타일)
│   │   │   ├── ProjectDetail.js     # 프로젝트 상세
│   │   │   ├── Projects.js          # 프로젝트 목록
│   │   │   ├── TrainMonitor.js      # 훈련 모니터링 (NEW!)
│   │   │   └── Settings.js          # 설정
│   │   ├── services/          # API 서비스
│   │   │   └── api.js               # API 호출 서비스 (NEW!)
│   │   ├── styles/
│   │   │   └── index.css            # 글로벌 스타일
│   │   ├── utils/             # 유틸리티 함수
│   │   ├── App.js             # 메인 앱 컴포넌트
│   │   └── index.js           # React 진입점
│   ├── public/                # 정적 자산
│   ├── assets/                # 애플리케이션 자산
│   ├── node_modules/          # Node.js 의존성
│   ├── main.js                # Electron 메인 프로세스
│   ├── preload.js             # Electron 프리로드 스크립트
│   ├── package.json           # Node.js 패키지 설정
│   └── package-lock.json      # 의존성 잠금 파일
├── docs/                       # 문서
│   ├── ARCHITECTURE.md              # 아키텍처 문서
│   └── PROJECT_STRUCTURE.md         # 프로젝트 구조 문서 (이 파일)
├── scripts/                    # 유틸리티 스크립트
├── CHANGELOG.md               # 변경 로그
├── README.md                  # 프로젝트 README
└── TODO.md                    # 할 일 목록
```

## 주요 새로운 기능

### 🎯 Train & Monitor 페이지
- **위치**: `frontend/src/pages/TrainMonitor.js`
- **기능**: 
  - 실시간 훈련 모니터링
  - 메트릭 시각화 (Loss, Accuracy, Precision, Recall, F1-Score)
  - 훈련 제어 (시작/중지)
  - 진행률 표시
  - 모델 테스트 인터페이스

### 📊 데이터셋 리스팅 페이지 (개선)
- **위치**: `frontend/src/pages/Datasets.js`
- **기능**:
  - Focoos AI 스타일 다크 테마
  - 카드 기반 데이터셋 표시
  - 검색 및 필터링
  - 상태별 배지 표시
  - 액션 버튼 (보기, 다운로드, 삭제)

### 🔧 훈련 API 엔드포인트
- **위치**: `backend/app/api/endpoints/training.py`
- **기능**:
  - 훈련 시작/중지/일시정지/재개
  - 실시간 상태 조회
  - 훈련 로그 관리
  - 메트릭 데이터 제공
  - 라이브 업데이트 지원

### 🛠️ 훈련 서비스
- **위치**: `backend/app/services/training_service.py`
- **기능**:
  - 훈련 프로세스 관리
  - 메트릭 시뮬레이션
  - 진행률 추적
  - 상태 관리

### 🌐 API 서비스
- **위치**: `frontend/src/services/api.js`
- **기능**:
  - 모든 백엔드 API 호출 통합
  - 에러 처리
  - 실시간 업데이트 지원
  - WebSocket 연결 관리

## 데이터베이스 구조

### Projects 테이블
- `id`: 프로젝트 ID
- `name`: 프로젝트 이름
- `description`: 설명
- `model_type`: 모델 타입 (yolov8n, yolov8s, etc.)
- `dataset_id`: 연결된 데이터셋 ID
- `config`: 설정 JSON
- `status`: 상태 (created, training, completed, failed, stopped)
- `created_at`: 생성 시간
- `updated_at`: 수정 시간

### Datasets 테이블
- `id`: 데이터셋 ID
- `name`: 데이터셋 이름
- `description`: 설명
- `path`: 파일 경로
- `total_images`: 총 이미지 수
- `train_split`: 훈련 데이터 비율
- `val_split`: 검증 데이터 비율
- `test_split`: 테스트 데이터 비율
- `status`: 상태 (created, processing, ready, error)
- `created_at`: 생성 시간
- `updated_at`: 수정 시간

### Training Logs 테이블 (NEW!)
- `id`: 로그 ID
- `project_id`: 프로젝트 ID
- `epoch`: 에포크 번호
- `loss`: 손실값
- `accuracy`: 정확도
- `precision`: 정밀도
- `recall`: 재현율
- `f1_score`: F1 스코어
- `timestamp`: 기록 시간

## API 엔드포인트

### 데이터셋 API
- `GET /api/datasets`: 데이터셋 목록 조회
- `POST /api/datasets`: 새 데이터셋 생성
- `GET /api/datasets/{id}`: 특정 데이터셋 조회
- `PUT /api/datasets/{id}`: 데이터셋 수정
- `DELETE /api/datasets/{id}`: 데이터셋 삭제
- `POST /api/datasets/{id}/upload`: 이미지 업로드

### 프로젝트 API
- `GET /api/projects`: 프로젝트 목록 조회
- `POST /api/projects`: 새 프로젝트 생성
- `GET /api/projects/{id}`: 특정 프로젝트 조회
- `PUT /api/projects/{id}`: 프로젝트 수정
- `DELETE /api/projects/{id}`: 프로젝트 삭제

### 훈련 API (NEW!)
- `POST /api/training/start/{project_id}`: 훈련 시작
- `POST /api/training/stop/{project_id}`: 훈련 중지
- `GET /api/training/status/{project_id}`: 훈련 상태 조회
- `GET /api/training/logs/{project_id}`: 훈련 로그 조회
- `POST /api/training/logs/{project_id}`: 훈련 로그 추가
- `GET /api/training/metrics/{project_id}`: 훈련 메트릭 조회
- `GET /api/training/live/{project_id}`: 실시간 메트릭 조회

### 모델 API
- `GET /api/models/available`: 사용 가능한 모델 목록
- `POST /api/models/predict`: 이미지 예측
- `POST /api/models/export/{project_id}`: 모델 내보내기

## 스타일링

### 테마
- **다크 테마**: Focoos AI 스타일의 어두운 배경 (#0a0a0a, #1a1a1a)
- **액센트 컬러**: 파란색 (#3b82f6), 초록색 (#10b981)
- **텍스트**: 흰색 (#ffffff), 회색 (#9ca3af, #6b7280)

### 컴포넌트 스타일
- **카드**: 둥근 모서리 (12px), 어두운 배경, 미묘한 테두리
- **버튼**: 둥근 모서리 (8px), 호버 효과, 상태별 색상
- **입력 필드**: 어두운 배경, 포커스 시 파란색 테두리
- **프로그레스 바**: 둥근 모서리, 애니메이션 효과

## 개발 환경 설정

### 백엔드
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### 프론트엔드
```bash
cd frontend
npm install
npm start
```

## 향후 개선 사항

1. **실시간 차트**: Chart.js 또는 D3.js를 사용한 실시간 메트릭 차트
2. **WebSocket**: 실시간 업데이트를 위한 WebSocket 연결
3. **모델 비교**: 여러 모델의 성능 비교 기능
4. **자동 저장**: 최고 성능 모델 자동 저장
5. **알림 시스템**: 훈련 완료 시 알림 기능
