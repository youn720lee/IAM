"""
AI 개발자를 위한 인터페이스 정의
이 파일은 AI 개발자들이 구현해야 할 함수들의 명세를 정의합니다.
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import asyncio

@dataclass
class TrainingConfig:
    """훈련 설정"""
    project_id: int
    dataset_id: int
    model_type: str = "yolov8n"
    epochs: int = 100
    batch_size: int = 16
    image_size: int = 640
    learning_rate: float = 0.01
    device: str = "auto"

@dataclass
class TrainingMetrics:
    """훈련 메트릭"""
    epoch: int
    total_epochs: int
    loss: float
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    learning_rate: float
    time_remaining: str
    status: str  # "training", "completed", "error", "stopped"

@dataclass
class ModelInfo:
    """모델 정보"""
    model_path: str
    model_type: str
    classes: List[str]
    input_size: tuple
    parameters: int
    file_size: str

class AITrainingInterface(ABC):
    """
    AI 개발자가 구현해야 할 훈련 인터페이스
    """
    
    @abstractmethod
    async def initialize_model(self, config: TrainingConfig) -> bool:
        """
        모델 초기화
        
        Args:
            config: 훈련 설정
            
        Returns:
            bool: 초기화 성공 여부
        """
        pass
    
    @abstractmethod
    async def prepare_dataset(self, dataset_path: str, splits: Dict[str, float]) -> bool:
        """
        데이터셋 준비 및 전처리
        
        Args:
            dataset_path: 데이터셋 경로
            splits: train/val 비율 {"train": 0.8, "val": 0.2}
            
        Returns:
            bool: 준비 성공 여부
        """
        pass
    
    @abstractmethod
    async def start_training(self) -> bool:
        """
        훈련 시작
        
        Returns:
            bool: 훈련 시작 성공 여부
        """
        pass
    
    @abstractmethod
    async def stop_training(self) -> bool:
        """
        훈련 중지
        
        Returns:
            bool: 중지 성공 여부
        """
        pass
    
    @abstractmethod
    async def get_training_status(self) -> TrainingMetrics:
        """
        현재 훈련 상태 조회
        
        Returns:
            TrainingMetrics: 훈련 메트릭
        """
        pass
    
    @abstractmethod
    async def get_model_info(self) -> Optional[ModelInfo]:
        """
        훈련된 모델 정보 조회
        
        Returns:
            ModelInfo: 모델 정보 (훈련 완료 시)
        """
        pass
    
    @abstractmethod
    async def predict(self, image_path: str) -> Dict[str, Any]:
        """
        이미지 예측
        
        Args:
            image_path: 예측할 이미지 경로
            
        Returns:
            Dict: 예측 결과
        """
        pass

class MockAITraining(AITrainingInterface):
    """
    Mock AI 훈련 구현 (개발/테스트용)
    실제 AI 개발자는 이 클래스를 참고해서 RealAITraining 클래스를 구현
    """
    
    def __init__(self):
        self.config: Optional[TrainingConfig] = None
        self.is_training = False
        self.current_epoch = 0
        self.training_task: Optional[asyncio.Task] = None
    
    async def initialize_model(self, config: TrainingConfig) -> bool:
        """Mock 모델 초기화"""
        self.config = config
        await asyncio.sleep(1)  # 초기화 시뮬레이션
        return True
    
    async def prepare_dataset(self, dataset_path: str, splits: Dict[str, float]) -> bool:
        """Mock 데이터셋 준비"""
        await asyncio.sleep(2)  # 데이터셋 준비 시뮬레이션
        return True
    
    async def start_training(self) -> bool:
        """Mock 훈련 시작"""
        if self.is_training:
            return False
        
        self.is_training = True
        self.current_epoch = 0
        self.training_task = asyncio.create_task(self._training_loop())
        return True
    
    async def stop_training(self) -> bool:
        """Mock 훈련 중지"""
        if not self.is_training:
            return False
        
        self.is_training = False
        if self.training_task:
            self.training_task.cancel()
        return True
    
    async def _training_loop(self):
        """Mock 훈련 루프"""
        try:
            while self.is_training and self.current_epoch < self.config.epochs:
                await asyncio.sleep(2)  # 에포크 시뮬레이션
                self.current_epoch += 1
            
            if self.current_epoch >= self.config.epochs:
                self.is_training = False
        except asyncio.CancelledError:
            self.is_training = False
    
    async def get_training_status(self) -> TrainingMetrics:
        """Mock 훈련 상태"""
        if not self.config:
            return TrainingMetrics(
                epoch=0, total_epochs=0, loss=0.0, accuracy=0.0,
                precision=0.0, recall=0.0, f1_score=0.0,
                learning_rate=0.0, time_remaining="00:00:00",
                status="not_initialized"
            )
        
        # Mock 메트릭 계산
        progress = self.current_epoch / self.config.epochs if self.config.epochs > 0 else 0
        loss = max(0.1, 2.0 * (1 - progress))  # 감소하는 손실
        accuracy = min(0.95, 0.5 + 0.45 * progress)  # 증가하는 정확도
        
        status = "completed" if self.current_epoch >= self.config.epochs else \
                "training" if self.is_training else "stopped"
        
        return TrainingMetrics(
            epoch=self.current_epoch,
            total_epochs=self.config.epochs,
            loss=loss,
            accuracy=accuracy,
            precision=accuracy * 0.95,
            recall=accuracy * 0.9,
            f1_score=accuracy * 0.92,
            learning_rate=self.config.learning_rate,
            time_remaining=f"{(self.config.epochs - self.current_epoch) * 2}s",
            status=status
        )
    
    async def get_model_info(self) -> Optional[ModelInfo]:
        """Mock 모델 정보"""
        if not self.config or self.current_epoch < self.config.epochs:
            return None
        
        return ModelInfo(
            model_path=f"models/project_{self.config.project_id}_best.pt",
            model_type=self.config.model_type,
            classes=["class1", "class2", "class3", "class4", "class5"],
            input_size=(self.config.image_size, self.config.image_size),
            parameters=7225885,
            file_size="14.4 MB"
        )
    
    async def predict(self, image_path: str) -> Dict[str, Any]:
        """Mock 예측"""
        await asyncio.sleep(0.5)  # 예측 시뮬레이션
        
        return {
            "predictions": [
                {
                    "class": "class1",
                    "confidence": 0.85,
                    "bbox": [100, 100, 200, 200]
                },
                {
                    "class": "class2", 
                    "confidence": 0.72,
                    "bbox": [300, 150, 400, 250]
                }
            ],
            "inference_time": "0.5s",
            "image_size": [640, 640]
        }

# AI 개발자가 구현해야 할 실제 클래스
class RealAITraining(AITrainingInterface):
    """
    실제 AI 훈련 구현
    AI 개발자가 이 클래스를 구현해야 합니다.
    """
    
    def __init__(self):
        # TODO: AI 개발자가 구현
        pass
    
    async def initialize_model(self, config: TrainingConfig) -> bool:
        # TODO: 실제 YOLO 모델 초기화
        # - ultralytics YOLO 모델 로드
        # - 설정에 따른 모델 구성
        # - GPU/CPU 설정
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def prepare_dataset(self, dataset_path: str, splits: Dict[str, float]) -> bool:
        # TODO: 실제 데이터셋 준비
        # - YOLO 형식으로 데이터셋 변환
        # - train/val split 적용
        # - 데이터 증강 설정
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def start_training(self) -> bool:
        # TODO: 실제 훈련 시작
        # - YOLO 훈련 프로세스 시작
        # - 비동기 훈련 관리
        # - 체크포인트 저장
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def stop_training(self) -> bool:
        # TODO: 훈련 중지
        # - 안전한 훈련 중지
        # - 현재 상태 저장
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def get_training_status(self) -> TrainingMetrics:
        # TODO: 실제 훈련 상태 조회
        # - 실시간 메트릭 수집
        # - 로그 파싱
        # - 진행률 계산
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def get_model_info(self) -> Optional[ModelInfo]:
        # TODO: 모델 정보 조회
        # - 훈련된 모델 파일 정보
        # - 모델 성능 지표
        raise NotImplementedError("AI 개발자가 구현 필요")
    
    async def predict(self, image_path: str) -> Dict[str, Any]:
        # TODO: 실제 예측
        # - 이미지 전처리
        # - 모델 추론
        # - 결과 후처리
        raise NotImplementedError("AI 개발자가 구현 필요")
