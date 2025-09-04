"""
Dataset Scanner Service
Scans local folders for images and JSON label files
"""

import os
import json
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple
from PIL import Image
import logging

logger = logging.getLogger(__name__)

class DatasetScanner:
    """Service for scanning dataset folders and extracting information"""
    
    # Supported image formats
    IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif', '.webp'}
    
    # Supported label formats
    LABEL_EXTENSIONS = {'.json', '.txt', '.xml'}
    
    def __init__(self):
        pass
    
    def scan_dataset_folder(self, folder_path: str) -> Dict[str, Any]:
        """
        Scan a dataset folder and extract information about images and labels
        
        Args:
            folder_path: Path to the dataset folder
            
        Returns:
            Dictionary containing dataset information
        """
        try:
            folder_path = Path(folder_path)
            
            if not folder_path.exists():
                raise FileNotFoundError(f"Dataset folder not found: {folder_path}")
            
            if not folder_path.is_dir():
                raise ValueError(f"Path is not a directory: {folder_path}")
            
            # Scan for images and labels
            images_info = self._scan_images(folder_path)
            labels_info = self._scan_labels(folder_path)
            
            # Match images with labels
            matched_data = self._match_images_with_labels(images_info, labels_info)
            
            # Extract statistics
            stats = self._calculate_statistics(matched_data, images_info, labels_info)
            
            # Get sample images for thumbnails
            sample_images = self._get_sample_images(images_info, limit=5)
            
            # Add label information and default split to images
            images_with_labels = []
            for index, image in enumerate(images_info):
                image_stem = Path(image['name']).stem
                # Find matching label
                matching_label = None
                for label in labels_info:
                    if Path(label['name']).stem == image_stem:
                        matching_label = label
                        break

                image_with_label = image.copy()
                if matching_label:
                    image_with_label['labels'] = matching_label.get('classes', [])
                    image_with_label['has_label'] = True
                else:
                    image_with_label['labels'] = []
                    image_with_label['has_label'] = False

                # Add default split (80% train, 20% val)
                import random
                image_with_label['split'] = 'train' if random.random() < 0.8 else 'val'

                images_with_labels.append(image_with_label)

            return {
                'folder_path': str(folder_path),
                'total_images': len(images_info),
                'total_labels': len(labels_info),
                'matched_pairs': len(matched_data),
                'statistics': stats,
                'sample_images': sample_images,
                'images': images_with_labels[:100],  # Limit to first 100 for performance
                'labels': labels_info[:100],
                'matched_data': matched_data[:100],
                'classes': stats.get('classes', []),
                'class_distribution': stats.get('class_distribution', {})
            }
            
        except Exception as e:
            logger.error(f"Error scanning dataset folder {folder_path}: {e}")
            raise
    
    def _scan_images(self, folder_path: Path) -> List[Dict[str, Any]]:
        """Scan folder for image files"""
        images = []
        
        # Recursively scan for images
        for file_path in folder_path.rglob('*'):
            if file_path.is_file() and file_path.suffix.lower() in self.IMAGE_EXTENSIONS:
                try:
                    # Get image info
                    with Image.open(file_path) as img:
                        width, height = img.size
                        format_name = img.format
                    
                    images.append({
                        'path': str(file_path),
                        'name': file_path.name,
                        'relative_path': str(file_path.relative_to(folder_path)),
                        'size_bytes': file_path.stat().st_size,
                        'width': width,
                        'height': height,
                        'format': format_name,
                        'extension': file_path.suffix.lower()
                    })
                    
                except Exception as e:
                    logger.warning(f"Could not process image {file_path}: {e}")
                    continue
        
        return sorted(images, key=lambda x: x['name'])
    
    def _scan_labels(self, folder_path: Path) -> List[Dict[str, Any]]:
        """Scan folder for label files"""
        labels = []
        
        # Recursively scan for label files
        for file_path in folder_path.rglob('*'):
            if file_path.is_file() and file_path.suffix.lower() in self.LABEL_EXTENSIONS:
                try:
                    label_info = {
                        'path': str(file_path),
                        'name': file_path.name,
                        'relative_path': str(file_path.relative_to(folder_path)),
                        'size_bytes': file_path.stat().st_size,
                        'extension': file_path.suffix.lower(),
                        'content': None
                    }
                    
                    # Try to parse JSON labels
                    if file_path.suffix.lower() == '.json':
                        try:
                            with open(file_path, 'r', encoding='utf-8') as f:
                                content = json.load(f)
                                label_info['content'] = content
                                label_info['type'] = 'json'
                        except json.JSONDecodeError as e:
                            logger.warning(f"Invalid JSON in {file_path}: {e}")
                            label_info['type'] = 'invalid_json'
                    
                    # Handle other label formats
                    elif file_path.suffix.lower() == '.txt':
                        label_info['type'] = 'text'
                    elif file_path.suffix.lower() == '.xml':
                        label_info['type'] = 'xml'
                    
                    labels.append(label_info)
                    
                except Exception as e:
                    logger.warning(f"Could not process label file {file_path}: {e}")
                    continue
        
        return sorted(labels, key=lambda x: x['name'])
    
    def _match_images_with_labels(self, images: List[Dict], labels: List[Dict]) -> List[Dict]:
        """Match images with their corresponding label files"""
        matched = []
        
        # Create lookup for labels by filename (without extension)
        labels_lookup = {}
        for label in labels:
            label_stem = Path(label['name']).stem
            labels_lookup[label_stem] = label
        
        # Match images with labels
        for image in images:
            image_stem = Path(image['name']).stem
            
            match_info = {
                'image': image,
                'label': labels_lookup.get(image_stem),
                'has_label': image_stem in labels_lookup
            }
            
            matched.append(match_info)
        
        return matched
    
    def _calculate_statistics(self, matched_data: List[Dict], images: List[Dict], labels: List[Dict]) -> Dict[str, Any]:
        """Calculate dataset statistics"""
        stats = {
            'total_images': len(images),
            'total_labels': len(labels),
            'labeled_images': sum(1 for m in matched_data if m['has_label']),
            'unlabeled_images': sum(1 for m in matched_data if not m['has_label']),
            'classes': [],
            'class_distribution': {},
            'image_formats': {},
            'image_sizes': [],
            'total_size_bytes': 0
        }
        
        # Analyze images
        for image in images:
            # Format distribution
            format_name = image.get('format', 'Unknown')
            stats['image_formats'][format_name] = stats['image_formats'].get(format_name, 0) + 1
            
            # Size info
            stats['image_sizes'].append((image['width'], image['height']))
            stats['total_size_bytes'] += image['size_bytes']
        
        # Analyze labels for classes (JSON format)
        all_classes = set()
        class_counts = {}
        
        for label in labels:
            if label.get('type') == 'json' and label.get('content'):
                try:
                    content = label['content']
                    
                    # Handle different JSON label formats
                    classes_in_label = self._extract_classes_from_json(content)
                    
                    for class_name in classes_in_label:
                        all_classes.add(class_name)
                        class_counts[class_name] = class_counts.get(class_name, 0) + 1
                        
                except Exception as e:
                    logger.warning(f"Error extracting classes from label: {e}")
        
        stats['classes'] = sorted(list(all_classes))
        stats['class_distribution'] = class_counts
        
        # Calculate coverage percentage
        if stats['total_images'] > 0:
            stats['label_coverage'] = (stats['labeled_images'] / stats['total_images']) * 100
        else:
            stats['label_coverage'] = 0
        
        return stats
    
    def _extract_classes_from_json(self, json_content: Dict) -> List[str]:
        """Extract class names from JSON label content"""
        classes = []
        
        try:
            # Handle COCO format
            if 'annotations' in json_content and 'categories' in json_content:
                for category in json_content.get('categories', []):
                    if 'name' in category:
                        classes.append(category['name'])
            
            # Handle simple annotation format
            elif 'objects' in json_content:
                for obj in json_content['objects']:
                    if 'class' in obj:
                        classes.append(obj['class'])
                    elif 'category' in obj:
                        classes.append(obj['category'])
                    elif 'label' in obj:
                        classes.append(obj['label'])
            
            # Handle YOLO-style format
            elif 'labels' in json_content:
                for label in json_content['labels']:
                    if isinstance(label, dict) and 'class' in label:
                        classes.append(label['class'])
                    elif isinstance(label, str):
                        classes.append(label)
            
            # Handle direct class list
            elif 'classes' in json_content:
                classes.extend(json_content['classes'])
            
        except Exception as e:
            logger.warning(f"Error parsing JSON label format: {e}")
        
        return classes
    
    def _get_sample_images(self, images: List[Dict], limit: int = 5) -> List[Dict]:
        """Get sample images for thumbnails"""
        if not images:
            return []
        
        # Select evenly distributed samples
        if len(images) <= limit:
            return images
        
        step = len(images) // limit
        samples = []
        
        for i in range(0, len(images), step):
            if len(samples) >= limit:
                break
            samples.append(images[i])
        
        return samples
    
    def validate_dataset_folder(self, folder_path: str) -> Tuple[bool, str]:
        """
        Validate if a folder is a valid dataset folder
        
        Returns:
            Tuple of (is_valid, message)
        """
        try:
            folder_path = Path(folder_path)
            
            if not folder_path.exists():
                return False, "Folder does not exist"
            
            if not folder_path.is_dir():
                return False, "Path is not a directory"
            
            # Check for images
            has_images = False
            for file_path in folder_path.rglob('*'):
                if file_path.is_file() and file_path.suffix.lower() in self.IMAGE_EXTENSIONS:
                    has_images = True
                    break
            
            if not has_images:
                return False, "No image files found in the folder"
            
            return True, "Valid dataset folder"
            
        except Exception as e:
            return False, f"Error validating folder: {str(e)}"
