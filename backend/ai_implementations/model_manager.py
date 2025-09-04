"""
모델 관리자
AI 개발자가 구현해야 할 모델 관리 기능들
"""

import json
import shutil
from pathlib import Path
from typing import Dict, List, Optional, Any
from datetime import datetime
import hashlib

class ModelManager:
    """
    훈련된 모델의 저장, 로드, 관리를 담당하는 클래스
    AI 개발자가 구현해야 할 기능들
    """
    
    def __init__(self, models_dir: str = "models"):
        self.models_dir = Path(models_dir)
        self.models_dir.mkdir(parents=True, exist_ok=True)
        
        # 모델 메타데이터 파일
        self.metadata_file = self.models_dir / "models_metadata.json"
        self.metadata = self._load_metadata()
    
    def save_model(self, project_id: int, model_path: str, metrics: Dict[str, float], 
                   config: Dict[str, Any]) -> str:
        """
        훈련된 모델 저장
        
        Args:
            project_id: 프로젝트 ID
            model_path: 모델 파일 경로
            metrics: 성능 메트릭
            config: 훈련 설정
        
        Returns:
            str: 저장된 모델 ID
        
        구현해야 할 내용:
        1. 모델 파일 복사
        2. 메타데이터 저장
        3. 버전 관리
        4. 체크섬 계산
        """
        
        try:
            # TODO: AI 개발자 구현
            # 1. 모델 ID 생성
            model_id = self._generate_model_id(project_id)
            
            # 2. 모델 디렉토리 생성
            model_dir = self.models_dir / f"project_{project_id}" / model_id
            model_dir.mkdir(parents=True, exist_ok=True)
            
            # 3. 모델 파일 복사
            src_path = Path(model_path)
            if src_path.exists():
                dst_path = model_dir / "model.pt"
                shutil.copy2(src_path, dst_path)
                
                # 체크섬 계산
                checksum = self._calculate_checksum(dst_path)
            else:
                print(f"⚠️ 모델 파일 없음: {model_path}")
                checksum = None
            
            # 4. 메타데이터 저장
            metadata = {
                "model_id": model_id,
                "project_id": project_id,
                "created_at": datetime.now().isoformat(),
                "model_path": str(model_dir / "model.pt"),
                "metrics": metrics,
                "config": config,
                "checksum": checksum,
                "file_size": self._get_file_size(model_dir / "model.pt") if src_path.exists() else 0
            }
            
            self._save_model_metadata(model_id, metadata)
            
            print(f"✅ 모델 저장 완료: {model_id}")
            return model_id
            
        except Exception as e:
            print(f"❌ 모델 저장 실패: {e}")
            return None
    
    def load_model(self, model_id: str):
        """
        저장된 모델 로드
        
        Args:
            model_id: 모델 ID
        
        Returns:
            모델 객체 또는 None
        
        구현해야 할 내용:
        1. 모델 파일 존재 확인
        2. 체크섬 검증
        3. 모델 로드
        4. 설정 적용
        """
        
        try:
            # TODO: AI 개발자 구현
            # 1. 메타데이터 확인
            metadata = self.metadata.get(model_id)
            if not metadata:
                print(f"❌ 모델 메타데이터 없음: {model_id}")
                return None
            
            # 2. 모델 파일 확인
            model_path = Path(metadata["model_path"])
            if not model_path.exists():
                print(f"❌ 모델 파일 없음: {model_path}")
                return None
            
            # 3. 체크섬 검증
            if metadata.get("checksum"):
                current_checksum = self._calculate_checksum(model_path)
                if current_checksum != metadata["checksum"]:
                    print(f"⚠️ 모델 파일 체크섬 불일치: {model_id}")
            
            # 4. 모델 로드
            # from ultralytics import YOLO
            # model = YOLO(str(model_path))
            # return model
            
            # 임시 Mock 구현
            print(f"⚠️ Mock: 모델 로드 - {model_id}")
            return {"model_id": model_id, "path": str(model_path)}
            
        except Exception as e:
            print(f"❌ 모델 로드 실패: {e}")
            return None
    
    def get_model_info(self, model_id: str) -> Optional[Dict[str, Any]]:
        """
        모델 정보 조회
        
        Args:
            model_id: 모델 ID
        
        Returns:
            Dict: 모델 정보
        """
        
        return self.metadata.get(model_id)
    
    def list_models(self, project_id: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        모델 목록 조회
        
        Args:
            project_id: 프로젝트 ID (None이면 전체)
        
        Returns:
            List[Dict]: 모델 목록
        """
        
        models = []
        for model_id, metadata in self.metadata.items():
            if project_id is None or metadata.get("project_id") == project_id:
                models.append(metadata)
        
        # 생성 시간 기준 내림차순 정렬
        models.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return models
    
    def delete_model(self, model_id: str) -> bool:
        """
        모델 삭제
        
        Args:
            model_id: 모델 ID
        
        Returns:
            bool: 삭제 성공 여부
        """
        
        try:
            # 메타데이터 확인
            metadata = self.metadata.get(model_id)
            if not metadata:
                print(f"❌ 모델 메타데이터 없음: {model_id}")
                return False
            
            # 모델 파일 삭제
            model_path = Path(metadata["model_path"])
            if model_path.exists():
                model_dir = model_path.parent
                shutil.rmtree(model_dir)
            
            # 메타데이터에서 제거
            del self.metadata[model_id]
            self._save_metadata()
            
            print(f"✅ 모델 삭제 완료: {model_id}")
            return True
            
        except Exception as e:
            print(f"❌ 모델 삭제 실패: {e}")
            return False
    
    def get_best_model(self, project_id: int, metric: str = "accuracy") -> Optional[str]:
        """
        최고 성능 모델 조회
        
        Args:
            project_id: 프로젝트 ID
            metric: 성능 지표 (accuracy, precision, recall, f1_score)
        
        Returns:
            str: 최고 성능 모델 ID
        """
        
        project_models = self.list_models(project_id)
        if not project_models:
            return None
        
        # 지정된 메트릭 기준으로 정렬
        best_model = max(
            project_models,
            key=lambda x: x.get("metrics", {}).get(metric, 0)
        )
        
        return best_model.get("model_id")
    
    def export_model(self, model_id: str, export_path: str, format: str = "onnx") -> bool:
        """
        모델 내보내기
        
        Args:
            model_id: 모델 ID
            export_path: 내보낼 경로
            format: 내보낼 형식 (onnx, torchscript, etc.)
        
        Returns:
            bool: 내보내기 성공 여부
        
        구현해야 할 내용:
        1. 모델 로드
        2. 지정된 형식으로 변환
        3. 파일 저장
        """
        
        try:
            # TODO: AI 개발자 구현
            # 1. 모델 로드
            # model = self.load_model(model_id)
            # if not model:
            #     return False
            
            # 2. 형식별 내보내기
            # if format == "onnx":
            #     model.export(format="onnx", path=export_path)
            # elif format == "torchscript":
            #     model.export(format="torchscript", path=export_path)
            # else:
            #     print(f"❌ 지원하지 않는 형식: {format}")
            #     return False
            
            # 임시 Mock 구현
            print(f"⚠️ Mock: 모델 내보내기 - {model_id} → {export_path} ({format})")
            return True
            
        except Exception as e:
            print(f"❌ 모델 내보내기 실패: {e}")
            return False
    
    # 내부 헬퍼 메서드들
    
    def _generate_model_id(self, project_id: int) -> str:
        """모델 ID 생성"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        return f"model_{project_id}_{timestamp}"
    
    def _calculate_checksum(self, file_path: Path) -> str:
        """파일 체크섬 계산"""
        if not file_path.exists():
            return None
        
        hash_md5 = hashlib.md5()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                hash_md5.update(chunk)
        return hash_md5.hexdigest()
    
    def _get_file_size(self, file_path: Path) -> int:
        """파일 크기 조회"""
        if not file_path.exists():
            return 0
        return file_path.stat().st_size
    
    def _load_metadata(self) -> Dict[str, Any]:
        """메타데이터 로드"""
        if self.metadata_file.exists():
            try:
                with open(self.metadata_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except Exception as e:
                print(f"⚠️ 메타데이터 로드 실패: {e}")
        return {}
    
    def _save_metadata(self):
        """메타데이터 저장"""
        try:
            with open(self.metadata_file, 'w', encoding='utf-8') as f:
                json.dump(self.metadata, f, indent=2, ensure_ascii=False)
        except Exception as e:
            print(f"❌ 메타데이터 저장 실패: {e}")
    
    def _save_model_metadata(self, model_id: str, metadata: Dict[str, Any]):
        """개별 모델 메타데이터 저장"""
        self.metadata[model_id] = metadata
        self._save_metadata()
    
    def cleanup_old_models(self, project_id: int, keep_count: int = 5):
        """
        오래된 모델 정리
        
        Args:
            project_id: 프로젝트 ID
            keep_count: 유지할 모델 개수
        """
        
        project_models = self.list_models(project_id)
        if len(project_models) <= keep_count:
            return
        
        # 오래된 모델들 삭제
        models_to_delete = project_models[keep_count:]
        for model_info in models_to_delete:
            model_id = model_info.get("model_id")
            if model_id:
                self.delete_model(model_id)
        
        print(f"✅ 오래된 모델 {len(models_to_delete)}개 정리 완료")
    
    def get_storage_usage(self) -> Dict[str, Any]:
        """
        스토리지 사용량 조회
        
        Returns:
            Dict: 사용량 정보
        """
        
        total_size = 0
        model_count = 0
        
        for model_id, metadata in self.metadata.items():
            file_size = metadata.get("file_size", 0)
            total_size += file_size
            model_count += 1
        
        return {
            "total_models": model_count,
            "total_size_bytes": total_size,
            "total_size_mb": round(total_size / (1024 * 1024), 2),
            "average_size_mb": round(total_size / (1024 * 1024) / max(model_count, 1), 2)
        }
