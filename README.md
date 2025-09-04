# IAM (Intelligent AI Manager)

## 개요

IAM은 YOLO 계열 모델(YOLOv8, YOLO World 등)을 학습하고 검증하는 올인원 플랫폼입니다. 
직관적인 워크플로우를 통해 비전 모델을 구축, 학습, 테스트, 비교, 모니터링 및 실행할 수 있어 AI 개발을 가속화합니다.

## 주요 기능

### 🏠 대시보드
- 프로젝트 및 데이터셋 리스트 관리
- 프로젝트/데이터셋 요약 정보 표시
- 빠른 생성 및 접근 기능

### 📁 프로젝트 관리
- **Model Config Setup**: 모델 설정 및 하이퍼파라미터 조정
- **Dataset Load and Viewer**: 데이터셋 로드 및 시각화, 학습/검증 태깅
- **Train and Monitor**: 실시간 학습 모니터링 및 진행 상황 추적
- **Deploy**: 학습된 모델 배포 및 테스트

### 📊 데이터셋 관리
- **Upload Folder**: 로컬 데이터셋 업로드 및 관리
- **Split**: 학습/검증/테스트 데이터 분할
- **Dataset Listing**: Focoos AI 스타일의 다크 테마 데이터셋 카드 뷰
- **Search & Filter**: 데이터셋 검색 및 필터링 기능

### 🎯 Train & Monitor (NEW!)
- **Real-time Training Monitoring**: 실시간 훈련 진행 상황 모니터링
- **Live Metrics Display**: Loss, Accuracy, Precision, Recall, F1-Score 실시간 표시
- **Training Control**: 훈련 시작/중지/일시정지/재개 제어
- **Progress Visualization**: 에포크별 진행률 및 차트 표시
- **Model Testing**: 훈련 중 모델 테스트 및 결과 시각화

## 기술 스택

- **Frontend**: Electron + React + Styled Components
- **Backend**: Python + FastAPI + PyTorch + SQLAlchemy
- **Database**: SQLite
- **AI Models**: Ultralytics YOLO, YOLO World
- **Environment**: Python venv
- **UI/UX**: Focoos AI 스타일 다크 테마

## 새로운 기능 사용법

### 📊 데이터셋 관리 페이지
1. **데이터셋 카드 뷰**: 각 데이터셋이 카드 형태로 표시되며 이미지 수, 클래스 수, 크기 정보 제공
2. **검색 기능**: 상단 검색바를 통해 데이터셋 이름이나 설명으로 검색 가능
3. **필터링**: Filter 버튼을 통해 상태별 필터링 가능
4. **액션 버튼**: 각 데이터셋 카드에서 보기, 다운로드, 삭제 등의 작업 수행

### 🎯 Train & Monitor 페이지
1. **실시간 모니터링**: 훈련 중 실시간으로 메트릭 업데이트
2. **훈련 제어**:
   - Start Training: 훈련 시작
   - Stop Training: 훈련 중지
3. **메트릭 표시**: Loss, Accuracy, Inference Speed, Classes, Dataset Images
4. **진행률 표시**: 현재 에포크와 전체 진행률을 프로그레스 바로 표시
5. **모델 테스트**: 훈련 중 모델 성능을 실시간으로 테스트 가능

### 🔗 API 엔드포인트
- `POST /api/training/start/{project_id}`: 훈련 시작
- `POST /api/training/stop/{project_id}`: 훈련 중지
- `GET /api/training/status/{project_id}`: 훈련 상태 조회
- `GET /api/training/metrics/{project_id}`: 훈련 메트릭 조회
- `GET /api/training/live/{project_id}`: 실시간 메트릭 조회
- `GET /api/datasets`: 데이터셋 목록 조회
- `POST /api/datasets`: 새 데이터셋 생성
- `GET /api/datasets/{id}`: 특정 데이터셋 조회

### 🎨 새로운 UI 컴포넌트
- **DatasetDetail 페이지**: Focoos AI 스타일의 데이터셋 상세 페이지
  - Summary 탭: 데이터셋 정보 및 이미지 미리보기
  - Listing 탭: Train/Validation 스플릿 관리
- **AddDatasetModal**: 새 데이터셋 추가 모달
  - 로컬 폴더 경로 입력
  - 드래그 앤 드롭 지원
  - Electron 폴더 브라우저 통합

## 시스템 요구사항

- Windows 10/11
- Python 3.8+
- Node.js 16+
- NVIDIA GPU (CUDA 지원 권장)
- 최소 8GB RAM

## 설치 방법

### 1. 저장소 클론
```bash
git clone <repository-url>
cd IAM
```

### 2. Backend 설정
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend 설정
```bash
cd frontend
npm install
```

### 4. 실행
```bash
# Backend 서버 시작
cd backend
venv\Scripts\activate
python main.py

# Frontend 앱 시작 (새 터미널)
cd frontend
npm start
```

## 프로젝트 구조

```
IAM/
├── frontend/          # Electron 앱
├── backend/           # Python API 서버
├── docs/             # 문서화
├── scripts/          # 설치/배포 스크립트
├── README.md
├── CHANGELOG.md
└── TODO.md
```

## 개발 가이드

자세한 개발 가이드는 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)를 참조하세요.

## 라이선스

MIT License

## 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 지원

문제가 발생하면 [Issues](../../issues)에 보고해 주세요.
