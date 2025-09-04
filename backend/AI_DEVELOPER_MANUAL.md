# 🤖 AI 개발자 구현 매뉴얼

## 📋 개요

IAM 프로젝트에서 AI 개발자가 구현해야 할 YOLOe 훈련 기능에 대한 상세 가이드입니다.

## 🎯 구현 목표

**Train & Monitor** 페이지에서 **Start Training** 버튼을 누르면 YOLOe Full Tuning 훈련이 실행되도록 구현

## 📁 프로젝트 구조

```
backend/
├── ai_interface.py              # AI 인터페이스 정의 (완성)
├── yoloe/
│   ├── train_pe_all.py         # YOLOe 훈련 스크립트 (구현 필요)
│   └── requirements.txt        # YOLOe 의존성 (생성 필요)
├── app/services/
│   └── training_service.py     # 훈련 서비스 (Mock 완성)
└── ai_implementations/         # AI 개발자 작업 공간
    ├── real_training.py        # 실제 AI 구현 (구현 필요)
    ├── yolo_utils.py          # YOLO 유틸리티 (구현 필요)
    └── model_manager.py       # 모델 관리 (구현 필요)
```

## 🚀 1단계: 환경 설정

### 1.1 가상환경 생성 및 활성화

```bash
# 프로젝트 루트에서
cd backend

# 가상환경 생성
python -m venv venv

# 가상환경 활성화 (Windows)
venv\Scripts\activate

# 가상환경 활성화 (Linux/macOS)
source venv/bin/activate
```

### 1.2 YOLOe 설치

```bash
# YOLOe 라이브러리 설치
pip install git+https://github.com/THU-MIG/yoloe.git

# 추가 의존성 설치
pip install torch torchvision torchaudio
pip install opencv-python
pip install pillow
pip install pyyaml
pip install tqdm
```

### 1.3 requirements.txt 생성

```bash
# 현재 설치된 패키지 목록 저장
pip freeze > yoloe/requirements.txt
```

## 🔧 2단계: 핵심 구현 사항

### 2.1 RealAITraining 클래스 구현

**파일**: `ai_implementations/real_training.py`

```python
from ai_interface import AITrainingInterface, TrainingConfig, TrainingMetrics
from ultralytics import YOLO
import torch
import asyncio
from pathlib import Path

class RealAITraining(AITrainingInterface):
    def __init__(self):
        self.model = None
        self.config = None
        self.is_training = False
        self.current_epoch = 0
        self.training_task = None
    
    async def initialize_model(self, config: TrainingConfig) -> bool:
        """실제 YOLOe 모델 초기화"""
        try:
            self.config = config
            
            # YOLOe 모델 로드
            self.model = YOLO(config.model_type)
            
            # GPU/CPU 설정
            if config.device == "auto":
                device = "cuda" if torch.cuda.is_available() else "cpu"
            else:
                device = config.device
            
            self.model.to(device)
            
            return True
        except Exception as e:
            print(f"모델 초기화 실패: {e}")
            return False
    
    async def prepare_dataset(self, dataset_path: str, splits: Dict[str, float]) -> bool:
        """데이터셋 준비 및 YOLO 형식 변환"""
        # TODO: 구현 필요
        # 1. IAM 데이터셋을 YOLO 형식으로 변환
        # 2. train/val split 적용
        # 3. data.yaml 파일 생성
        pass
    
    async def start_training(self) -> bool:
        """실제 YOLOe 훈련 시작"""
        # TODO: 구현 필요
        # 1. 훈련 프로세스 시작
        # 2. 비동기 훈련 관리
        # 3. 실시간 메트릭 수집
        pass
    
    # ... 나머지 메서드들 구현
```

### 2.2 데이터셋 변환 유틸리티

**파일**: `ai_implementations/yolo_utils.py`

```python
def convert_iam_to_yolo_format(dataset_path: str, output_path: str):
    """IAM 데이터셋을 YOLO 형식으로 변환"""
    # TODO: 구현 필요
    # 1. IAM JSON 형식 → YOLO txt 형식 변환
    # 2. 이미지 파일 복사/링크
    # 3. 클래스 매핑 생성
    pass

def create_data_yaml(dataset_path: str, classes: list):
    """YOLO data.yaml 파일 생성"""
    # TODO: 구현 필요
    pass
```

### 2.3 훈련 스크립트 완성

**파일**: `yoloe/train_pe_all.py`

현재 Mock 구현을 실제 YOLOe 훈련으로 교체:

```python
def real_yoloe_training(args, config):
    """실제 YOLOe 훈련 구현"""
    
    # 1. 모델 초기화
    model = YOLO(args.model_type)
    
    # 2. 데이터셋 설정
    data_yaml = Path(args.dataset_path) / "data.yaml"
    
    # 3. 훈련 시작
    results = model.train(
        data=str(data_yaml),
        epochs=args.epochs,
        imgsz=args.image_size,
        batch=args.batch_size,
        lr0=args.learning_rate,
        device=args.device,
        project=args.output_dir,
        name=f"project_{args.project_id}",
        save_period=args.save_period,
        verbose=True
    )
    
    # 4. 결과 저장
    save_training_results(results, args)
```

## 🔄 3단계: 통합 및 테스트

### 3.1 Mock → Real 교체

**파일**: `app/services/training_service.py`

```python
# 현재 (Mock)
ai_trainer = MockAITraining()

# 변경 후 (Real)
from ai_implementations.real_training import RealAITraining
ai_trainer = RealAITraining()
```

### 3.2 테스트 시나리오

1. **기본 훈련 테스트**
   - 작은 데이터셋으로 5 에포크 훈련
   - 로그 출력 확인
   - 모델 파일 생성 확인

2. **실시간 모니터링 테스트**
   - 프론트엔드에서 훈련 상태 확인
   - 메트릭 업데이트 확인
   - 진행률 표시 확인

3. **중지/재시작 테스트**
   - 훈련 중지 기능
   - 체크포인트에서 재시작

## 📊 4단계: 메트릭 수집

### 4.1 실시간 메트릭

구현해야 할 메트릭들:

```python
TrainingMetrics(
    epoch=current_epoch,
    total_epochs=total_epochs,
    loss=train_loss,
    accuracy=accuracy,
    precision=precision,
    recall=recall,
    f1_score=f1_score,
    learning_rate=current_lr,
    time_remaining="예상 남은 시간",
    status="training"  # training, completed, error, stopped
)
```

### 4.2 로그 파싱

YOLOe 훈련 로그에서 메트릭을 추출하는 함수 구현:

```python
def parse_yolo_logs(log_file: str) -> TrainingMetrics:
    """YOLO 로그 파일에서 메트릭 추출"""
    # TODO: 구현 필요
    pass
```

## 🎯 5단계: 프로덕션 준비

### 5.1 에러 처리

- GPU 메모리 부족 처리
- 데이터셋 오류 처리
- 훈련 중단 시 복구

### 5.2 성능 최적화

- 배치 크기 자동 조정
- 멀티 GPU 지원
- 메모리 사용량 최적화

### 5.3 모델 관리

- 체크포인트 자동 저장
- 최적 모델 선택
- 모델 버전 관리

## 🔧 구현 체크리스트

### ✅ 필수 구현 사항

- [ ] **가상환경 설정** - Python venv 생성 및 YOLOe 설치
- [ ] **RealAITraining 클래스** - ai_interface.py의 모든 메서드 구현
- [ ] **데이터셋 변환** - IAM → YOLO 형식 변환
- [ ] **실제 훈련 로직** - train_pe_all.py의 real_yoloe_training 함수
- [ ] **실시간 메트릭** - 훈련 중 메트릭 수집 및 반환
- [ ] **로그 시스템** - 프론트엔드에서 확인 가능한 로그 출력
- [ ] **에러 처리** - 예외 상황 처리 및 복구

### 🔄 선택 구현 사항

- [ ] **GPU 최적화** - CUDA 메모리 관리
- [ ] **데이터 증강** - 훈련 성능 향상
- [ ] **하이퍼파라미터 튜닝** - 자동 최적화
- [ ] **분산 훈련** - 멀티 GPU 지원
- [ ] **모델 압축** - 추론 속도 최적화

## 📞 지원 및 문의

구현 중 문제가 발생하면 다음 파일들을 참고하세요:

1. **ai_interface.py** - 구현해야 할 인터페이스 정의
2. **training_service.py** - 백엔드 통합 방법
3. **train_pe_all.py** - 훈련 스크립트 구조

## 🎉 완료 후 테스트

모든 구현이 완료되면:

1. **백엔드 서버 시작**
2. **프론트엔드 서버 시작**  
3. **일렉트론 앱 실행**
4. **Train & Monitor → Start Training** 클릭
5. **실시간 훈련 모니터링 확인**

성공적인 구현을 위해 화이팅! 🚀
