"""
YOLO 유틸리티 함수들
AI 개발자가 구현해야 할 데이터셋 변환 및 처리 함수들
"""

import json
import shutil
from pathlib import Path
from typing import Dict, List, Tuple, Any
import yaml

def convert_iam_to_yolo_format(iam_dataset_path: str, yolo_output_path: str, splits: Dict[str, float]) -> bool:
    """
    IAM 데이터셋을 YOLO 형식으로 변환
    
    Args:
        iam_dataset_path: IAM 데이터셋 경로
        yolo_output_path: YOLO 형식 출력 경로
        splits: train/val 분할 비율 {"train": 0.8, "val": 0.2}
    
    Returns:
        bool: 변환 성공 여부
    
    구현해야 할 내용:
    1. IAM JSON 형식 읽기
    2. YOLO txt 형식으로 변환
    3. 이미지 파일 복사/링크
    4. train/val 분할
    5. 디렉토리 구조 생성
    """
    
    try:
        iam_path = Path(iam_dataset_path)
        yolo_path = Path(yolo_output_path)
        
        # TODO: AI 개발자 구현
        # 1. IAM 데이터셋 구조 분석
        # config_file = iam_path / "dataset_config.json"
        # with open(config_file, 'r', encoding='utf-8') as f:
        #     config = json.load(f)
        
        # 2. YOLO 디렉토리 구조 생성
        # create_yolo_directory_structure(yolo_path)
        
        # 3. 이미지 및 라벨 변환
        # convert_annotations(config, yolo_path, splits)
        
        # 4. data.yaml 생성
        # classes = extract_classes(config)
        # create_data_yaml(yolo_path, classes)
        
        # 임시 Mock 구현 (실제 구현으로 교체 필요)
        print(f"⚠️ Mock: IAM → YOLO 변환 - {iam_dataset_path} → {yolo_output_path}")
        print(f"⚠️ Mock: Split 비율 - {splits}")
        
        # Mock 디렉토리 구조 생성
        yolo_path.mkdir(parents=True, exist_ok=True)
        (yolo_path / "images" / "train").mkdir(parents=True, exist_ok=True)
        (yolo_path / "images" / "val").mkdir(parents=True, exist_ok=True)
        (yolo_path / "labels" / "train").mkdir(parents=True, exist_ok=True)
        (yolo_path / "labels" / "val").mkdir(parents=True, exist_ok=True)
        
        # Mock data.yaml 생성
        create_data_yaml(yolo_path, ["class1", "class2", "class3", "class4", "class5"])
        
        return True
        
    except Exception as e:
        print(f"❌ 데이터셋 변환 실패: {e}")
        return False

def create_yolo_directory_structure(yolo_path: Path):
    """
    YOLO 데이터셋 디렉토리 구조 생성
    
    구조:
    yolo_dataset/
    ├── images/
    │   ├── train/
    │   └── val/
    ├── labels/
    │   ├── train/
    │   └── val/
    └── data.yaml
    """
    
    # TODO: AI 개발자 구현
    directories = [
        "images/train",
        "images/val", 
        "labels/train",
        "labels/val"
    ]
    
    for dir_name in directories:
        (yolo_path / dir_name).mkdir(parents=True, exist_ok=True)

def convert_annotations(config: Dict[str, Any], yolo_path: Path, splits: Dict[str, float]):
    """
    IAM 어노테이션을 YOLO 형식으로 변환
    
    Args:
        config: IAM 데이터셋 설정
        yolo_path: YOLO 출력 경로
        splits: train/val 분할 비율
    
    구현해야 할 내용:
    1. IAM JSON 어노테이션 파싱
    2. YOLO txt 형식으로 변환 (class_id x_center y_center width height)
    3. 좌표 정규화 (0-1 범위)
    4. train/val 분할
    """
    
    # TODO: AI 개발자 구현
    # 1. 이미지 목록 가져오기
    # images = config.get('scan_results', {}).get('images', [])
    
    # 2. train/val 분할
    # train_images, val_images = split_dataset(images, splits)
    
    # 3. 각 이미지에 대해 어노테이션 변환
    # for image_info in train_images:
    #     convert_single_annotation(image_info, yolo_path / "labels" / "train")
    #     copy_image(image_info, yolo_path / "images" / "train")
    
    # for image_info in val_images:
    #     convert_single_annotation(image_info, yolo_path / "labels" / "val")
    #     copy_image(image_info, yolo_path / "images" / "val")
    
    pass

def convert_single_annotation(image_info: Dict[str, Any], labels_dir: Path):
    """
    단일 이미지의 어노테이션을 YOLO 형식으로 변환
    
    Args:
        image_info: 이미지 정보 (IAM 형식)
        labels_dir: 라벨 출력 디렉토리
    
    YOLO 형식: class_id x_center y_center width height (모두 0-1로 정규화)
    """
    
    # TODO: AI 개발자 구현
    # 1. 이미지 크기 가져오기
    # img_width = image_info.get('width', 640)
    # img_height = image_info.get('height', 640)
    
    # 2. 바운딩 박스 정보 가져오기
    # labels = image_info.get('labels', [])
    
    # 3. YOLO 형식으로 변환
    # yolo_annotations = []
    # for label in labels:
    #     class_id = get_class_id(label['class'])
    #     x_center = (label['x'] + label['width'] / 2) / img_width
    #     y_center = (label['y'] + label['height'] / 2) / img_height
    #     width = label['width'] / img_width
    #     height = label['height'] / img_height
    #     
    #     yolo_annotations.append(f"{class_id} {x_center} {y_center} {width} {height}")
    
    # 4. 파일로 저장
    # label_file = labels_dir / f"{Path(image_info['name']).stem}.txt"
    # with open(label_file, 'w') as f:
    #     f.write('\n'.join(yolo_annotations))
    
    pass

def split_dataset(images: List[Dict[str, Any]], splits: Dict[str, float]) -> Tuple[List, List]:
    """
    데이터셋을 train/val로 분할
    
    Args:
        images: 이미지 목록
        splits: 분할 비율
    
    Returns:
        Tuple[List, List]: (train_images, val_images)
    """
    
    # TODO: AI 개발자 구현
    # 1. 이미지 목록 셔플
    # import random
    # random.shuffle(images)
    
    # 2. 분할 지점 계산
    # train_ratio = splits.get('train', 0.8)
    # split_point = int(len(images) * train_ratio)
    
    # 3. 분할
    # train_images = images[:split_point]
    # val_images = images[split_point:]
    
    # return train_images, val_images
    
    # 임시 Mock 구현
    split_point = int(len(images) * splits.get('train', 0.8))
    return images[:split_point], images[split_point:]

def create_data_yaml(yolo_path: Path, classes: List[str]):
    """
    YOLO data.yaml 파일 생성
    
    Args:
        yolo_path: YOLO 데이터셋 경로
        classes: 클래스 목록
    """
    
    data_config = {
        'path': str(yolo_path.absolute()),
        'train': 'images/train',
        'val': 'images/val',
        'nc': len(classes),
        'names': classes
    }
    
    yaml_file = yolo_path / 'data.yaml'
    with open(yaml_file, 'w', encoding='utf-8') as f:
        yaml.dump(data_config, f, default_flow_style=False, allow_unicode=True)
    
    print(f"✅ data.yaml 생성 완료: {yaml_file}")

def extract_classes(config: Dict[str, Any]) -> List[str]:
    """
    IAM 설정에서 클래스 목록 추출
    
    Args:
        config: IAM 데이터셋 설정
    
    Returns:
        List[str]: 클래스 목록
    """
    
    # TODO: AI 개발자 구현
    # classes = config.get('classes', [])
    # return sorted(list(set(classes)))
    
    # 임시 Mock 구현
    return ["class1", "class2", "class3", "class4", "class5"]

def get_class_id(class_name: str, class_mapping: Dict[str, int] = None) -> int:
    """
    클래스 이름을 ID로 변환
    
    Args:
        class_name: 클래스 이름
        class_mapping: 클래스 매핑 딕셔너리
    
    Returns:
        int: 클래스 ID
    """
    
    # TODO: AI 개발자 구현
    # if class_mapping is None:
    #     # 기본 매핑 생성 또는 로드
    #     class_mapping = load_class_mapping()
    
    # return class_mapping.get(class_name, 0)
    
    # 임시 Mock 구현
    mock_mapping = {
        "class1": 0,
        "class2": 1, 
        "class3": 2,
        "class4": 3,
        "class5": 4
    }
    return mock_mapping.get(class_name, 0)

def copy_image(image_info: Dict[str, Any], images_dir: Path):
    """
    이미지 파일을 YOLO 디렉토리로 복사
    
    Args:
        image_info: 이미지 정보
        images_dir: 이미지 출력 디렉토리
    """
    
    # TODO: AI 개발자 구현
    # src_path = Path(image_info['path'])
    # dst_path = images_dir / image_info['name']
    
    # if src_path.exists():
    #     shutil.copy2(src_path, dst_path)
    # else:
    #     print(f"⚠️ 이미지 파일 없음: {src_path}")
    
    pass

def validate_yolo_dataset(yolo_path: Path) -> bool:
    """
    YOLO 데이터셋 유효성 검사
    
    Args:
        yolo_path: YOLO 데이터셋 경로
    
    Returns:
        bool: 유효성 검사 결과
    """
    
    try:
        # 필수 디렉토리 확인
        required_dirs = [
            "images/train",
            "images/val",
            "labels/train", 
            "labels/val"
        ]
        
        for dir_name in required_dirs:
            dir_path = yolo_path / dir_name
            if not dir_path.exists():
                print(f"❌ 필수 디렉토리 없음: {dir_path}")
                return False
        
        # data.yaml 파일 확인
        data_yaml = yolo_path / "data.yaml"
        if not data_yaml.exists():
            print(f"❌ data.yaml 파일 없음: {data_yaml}")
            return False
        
        # 이미지와 라벨 파일 수 확인
        train_images = list((yolo_path / "images" / "train").glob("*"))
        train_labels = list((yolo_path / "labels" / "train").glob("*.txt"))
        
        if len(train_images) == 0:
            print("❌ 훈련 이미지가 없습니다")
            return False
        
        print(f"✅ YOLO 데이터셋 유효성 검사 통과")
        print(f"   - 훈련 이미지: {len(train_images)}개")
        print(f"   - 훈련 라벨: {len(train_labels)}개")
        
        return True
        
    except Exception as e:
        print(f"❌ 유효성 검사 실패: {e}")
        return False
