# IAM 시스템 아키텍처

## 전체 시스템 구조

```
┌─────────────────────────────────────────────────────────────┐
│                    IAM Platform                             │
├─────────────────────────────────────────────────────────────┤
│  Frontend (Electron + React)                               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │  Dashboard  │ │   Project   │ │   Dataset   │          │
│  │    Page     │ │   Manager   │ │   Manager   │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  Backend (Python + FastAPI)                                │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │  API Server │ │ YOLO Engine │ │  Database   │          │
│  │   (FastAPI) │ │(Ultralytics)│ │  (SQLite)   │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
├─────────────────────────────────────────────────────────────┤
│  Local Resources                                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Datasets  │ │   Models    │ │    GPU      │          │
│  │   (Local)   │ │(Checkpoints)│ │  (CUDA)     │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

## 컴포넌트 상세

### Frontend (Electron + React)

#### 주요 페이지
1. **Dashboard**
   - 프로젝트 리스트
   - 데이터셋 리스트
   - 요약 통계
   - 빠른 생성 버튼

2. **Project Manager**
   - Model Config Setup
   - Dataset Load and Viewer
   - Train and Monitor
   - Deploy

3. **Dataset Manager**
   - Upload Folder
   - Split

#### 기술 스택
- **Electron**: 데스크톱 앱 프레임워크
- **React**: UI 라이브러리
- **React Router**: 페이지 라우팅
- **Axios**: HTTP 클라이언트
- **Chart.js**: 데이터 시각화

### Backend (Python + FastAPI)

#### API 엔드포인트
```
/api/v1/
├── projects/
│   ├── GET /              # 프로젝트 리스트
│   ├── POST /             # 프로젝트 생성
│   ├── GET /{id}          # 프로젝트 상세
│   ├── PUT /{id}          # 프로젝트 수정
│   ├── DELETE /{id}       # 프로젝트 삭제
│   ├── POST /{id}/train   # 학습 시작
│   └── GET /{id}/status   # 학습 상태
├── datasets/
│   ├── GET /              # 데이터셋 리스트
│   ├── POST /             # 데이터셋 생성
│   ├── GET /{id}          # 데이터셋 상세
│   ├── PUT /{id}          # 데이터셋 수정
│   ├── DELETE /{id}       # 데이터셋 삭제
│   └── POST /{id}/split   # 데이터 분할
└── models/
    ├── GET /available     # 사용 가능한 모델
    ├── POST /predict      # 추론 실행
    └── GET /metrics       # 성능 메트릭
```

#### 기술 스택
- **FastAPI**: 웹 프레임워크
- **SQLAlchemy**: ORM
- **Ultralytics**: YOLO 모델
- **PyTorch**: 딥러닝 프레임워크
- **OpenCV**: 이미지 처리
- **Pillow**: 이미지 라이브러리

### 데이터베이스 스키마

#### Projects 테이블
```sql
CREATE TABLE projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    model_type VARCHAR(50),
    dataset_id INTEGER,
    config JSON,
    status VARCHAR(20),
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id)
);
```

#### Datasets 테이블
```sql
CREATE TABLE datasets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    path VARCHAR(500),
    total_images INTEGER,
    train_split FLOAT,
    val_split FLOAT,
    test_split FLOAT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

#### Training_logs 테이블
```sql
CREATE TABLE training_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    epoch INTEGER,
    loss FLOAT,
    accuracy FLOAT,
    timestamp TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);
```

## 통신 프로토콜

### Frontend ↔ Backend
- **프로토콜**: HTTP REST API
- **포트**: Backend 8000, Frontend 3000
- **인증**: JWT 토큰 (향후 구현)
- **데이터 형식**: JSON

### Backend ↔ YOLO Engine
- **방식**: 직접 함수 호출
- **라이브러리**: Ultralytics Python API
- **GPU 활용**: CUDA 자동 감지

## 파일 시스템 구조

```
IAM/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── main.js
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt
│   └── main.py
├── data/
│   ├── datasets/
│   ├── models/
│   └── checkpoints/
└── docs/
```

## 보안 고려사항

1. **파일 시스템 접근**: 사용자 지정 경로 검증
2. **API 보안**: 입력 데이터 검증 및 sanitization
3. **모델 파일**: 체크섬 검증
4. **로그**: 민감한 정보 마스킹

## 성능 최적화

1. **Frontend**: 
   - 컴포넌트 lazy loading
   - 이미지 가상화
   - 메모리 효율적인 데이터 처리

2. **Backend**:
   - 비동기 처리
   - 데이터베이스 인덱싱
   - 캐싱 전략

3. **YOLO Engine**:
   - GPU 메모리 관리
   - 배치 처리
   - 모델 최적화

## 확장성 고려사항

1. **모듈화**: 각 기능을 독립적인 모듈로 설계
2. **플러그인 시스템**: 새로운 모델 쉽게 추가
3. **설정 관리**: 환경별 설정 분리
4. **로깅**: 구조화된 로그 시스템
