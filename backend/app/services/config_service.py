"""
Configuration Service
Manages local configuration files in user's home directory
"""

import os
import json
import shutil
from pathlib import Path
from typing import Dict, Any, Optional
from datetime import datetime

class ConfigService:
    """Service for managing local configuration files"""
    
    def __init__(self):
        self.config_dir = self._get_config_directory()
        self.projects_dir = self.config_dir / "projects"
        self.datasets_dir = self.config_dir / "datasets"
        self.models_dir = self.config_dir / "models"
        self.config_file = self.config_dir / "config.json"
        
        # Ensure directories exist
        self._ensure_directories()
        
        # Initialize config if not exists
        self._initialize_config()
    
    def _get_config_directory(self) -> Path:
        """Get the IAM configuration directory path"""
        home = Path.home()
        return home / ".iam"
    
    def _ensure_directories(self):
        """Ensure all necessary directories exist"""
        directories = [
            self.config_dir,
            self.projects_dir,
            self.datasets_dir,
            self.models_dir
        ]
        
        for directory in directories:
            directory.mkdir(parents=True, exist_ok=True)
    
    def _initialize_config(self):
        """Initialize the main configuration file"""
        if not self.config_file.exists():
            default_config = {
                "version": "1.0.0",
                "created_at": datetime.now().isoformat(),
                "last_updated": datetime.now().isoformat(),
                "settings": {
                    "theme": "dark",
                    "auto_save": True,
                    "backup_enabled": True,
                    "max_backups": 5
                },
                "paths": {
                    "projects": str(self.projects_dir),
                    "datasets": str(self.datasets_dir),
                    "models": str(self.models_dir)
                },
                "statistics": {
                    "total_projects": 0,
                    "total_datasets": 0,
                    "total_models": 0
                }
            }
            
            self._save_json(self.config_file, default_config)
    
    def get_config(self) -> Dict[str, Any]:
        """Get the main configuration"""
        return self._load_json(self.config_file)
    
    def update_config(self, updates: Dict[str, Any]) -> bool:
        """Update the main configuration"""
        try:
            config = self.get_config()
            config.update(updates)
            config["last_updated"] = datetime.now().isoformat()
            
            self._save_json(self.config_file, config)
            return True
        except Exception as e:
            print(f"Error updating config: {e}")
            return False
    
    def create_project_config(self, project_id: int, project_data: Dict[str, Any]) -> bool:
        """Create a project configuration file"""
        try:
            project_config = {
                "id": project_id,
                "name": project_data.get("name", "Untitled Project"),
                "description": project_data.get("description", ""),
                "model_type": project_data.get("model_type", "yolov8n"),
                "dataset_id": project_data.get("dataset_id"),
                "created_at": datetime.now().isoformat(),
                "last_updated": datetime.now().isoformat(),
                "status": "created",
                "config": {
                    "epochs": 100,
                    "batch_size": 16,
                    "learning_rate": 0.01,
                    "image_size": 640,
                    "device": "auto"
                },
                "training_history": [],
                "model_path": None,
                "metrics": {
                    "best_accuracy": None,
                    "best_loss": None,
                    "training_time": None
                }
            }
            
            project_file = self.projects_dir / f"project_{project_id}.json"
            self._save_json(project_file, project_config)
            
            # Update statistics
            self._update_statistics("total_projects", 1)
            
            return True
        except Exception as e:
            print(f"Error creating project config: {e}")
            return False
    
    def create_dataset_config(self, dataset_id: int, dataset_data: Dict[str, Any]) -> bool:
        """Create a dataset configuration file"""
        try:
            dataset_config = {
                "id": dataset_id,
                "name": dataset_data.get("name", "Untitled Dataset"),
                "description": dataset_data.get("description", ""),
                "path": dataset_data.get("path", ""),
                "created_at": datetime.now().isoformat(),
                "last_updated": datetime.now().isoformat(),
                "status": "created",
                "statistics": dataset_data.get("statistics", {
                    "total_images": 0,
                    "train_images": 0,
                    "val_images": 0,
                    "test_images": 0,
                    "classes": []
                }),
                "scan_results": dataset_data.get("scan_results", {}),
                "total_images": dataset_data.get("total_images", 0),
                "total_labels": dataset_data.get("total_labels", 0),
                "classes": dataset_data.get("classes", []),
                "sample_images": dataset_data.get("sample_images", []),
                "splits": {
                    "train": 0.8,
                    "val": 0.15,
                    "test": 0.05
                },
                "preprocessing": {
                    "resize": [640, 640],
                    "normalize": True,
                    "augmentation": False
                }
            }
            
            dataset_file = self.datasets_dir / f"dataset_{dataset_id}.json"
            self._save_json(dataset_file, dataset_config)
            
            # Update statistics
            self._update_statistics("total_datasets", 1)
            
            return True
        except Exception as e:
            print(f"Error creating dataset config: {e}")
            return False
    
    def get_project_config(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get project configuration"""
        project_file = self.projects_dir / f"project_{project_id}.json"
        if project_file.exists():
            return self._load_json(project_file)
        return None
    
    def get_dataset_config(self, dataset_id: int) -> Optional[Dict[str, Any]]:
        """Get dataset configuration"""
        dataset_file = self.datasets_dir / f"dataset_{dataset_id}.json"
        if dataset_file.exists():
            return self._load_json(dataset_file)
        return None
    
    def update_project_config(self, project_id: int, updates: Dict[str, Any]) -> bool:
        """Update project configuration"""
        try:
            project_config = self.get_project_config(project_id)
            if not project_config:
                return False
            
            project_config.update(updates)
            project_config["last_updated"] = datetime.now().isoformat()
            
            project_file = self.projects_dir / f"project_{project_id}.json"
            self._save_json(project_file, project_config)
            
            return True
        except Exception as e:
            print(f"Error updating project config: {e}")
            return False
    
    def update_dataset_config(self, dataset_id: int, updates: Dict[str, Any]) -> bool:
        """Update dataset configuration"""
        try:
            dataset_config = self.get_dataset_config(dataset_id)
            if not dataset_config:
                return False
            
            dataset_config.update(updates)
            dataset_config["last_updated"] = datetime.now().isoformat()
            
            dataset_file = self.datasets_dir / f"dataset_{dataset_id}.json"
            self._save_json(dataset_file, dataset_config)
            
            return True
        except Exception as e:
            print(f"Error updating dataset config: {e}")
            return False
    
    def delete_project_config(self, project_id: int) -> bool:
        """Delete project configuration"""
        try:
            project_file = self.projects_dir / f"project_{project_id}.json"
            if project_file.exists():
                project_file.unlink()
                self._update_statistics("total_projects", -1)
                return True
            return False
        except Exception as e:
            print(f"Error deleting project config: {e}")
            return False
    
    def delete_dataset_config(self, dataset_id: int) -> bool:
        """Delete dataset configuration"""
        try:
            dataset_file = self.datasets_dir / f"dataset_{dataset_id}.json"
            if dataset_file.exists():
                dataset_file.unlink()
                self._update_statistics("total_datasets", -1)
                return True
            return False
        except Exception as e:
            print(f"Error deleting dataset config: {e}")
            return False
    
    def list_projects(self) -> list:
        """List all project configurations"""
        projects = []
        for project_file in self.projects_dir.glob("project_*.json"):
            try:
                project_config = self._load_json(project_file)
                projects.append(project_config)
            except Exception as e:
                print(f"Error loading project {project_file}: {e}")
        
        return sorted(projects, key=lambda x: x.get("created_at", ""))
    
    def list_datasets(self) -> list:
        """List all dataset configurations"""
        datasets = []
        for dataset_file in self.datasets_dir.glob("dataset_*.json"):
            try:
                dataset_config = self._load_json(dataset_file)
                datasets.append(dataset_config)
            except Exception as e:
                print(f"Error loading dataset {dataset_file}: {e}")
        
        return sorted(datasets, key=lambda x: x.get("created_at", ""))
    
    def backup_config(self) -> bool:
        """Create a backup of the entire configuration"""
        try:
            backup_dir = self.config_dir / "backups"
            backup_dir.mkdir(exist_ok=True)
            
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup_path = backup_dir / f"backup_{timestamp}"
            
            shutil.copytree(self.config_dir, backup_path, ignore=shutil.ignore_patterns("backups"))
            
            # Keep only the latest 5 backups
            backups = sorted(backup_dir.glob("backup_*"))
            if len(backups) > 5:
                for old_backup in backups[:-5]:
                    shutil.rmtree(old_backup)
            
            return True
        except Exception as e:
            print(f"Error creating backup: {e}")
            return False
    
    def _update_statistics(self, key: str, increment: int):
        """Update statistics in main config"""
        try:
            config = self.get_config()
            if "statistics" not in config:
                config["statistics"] = {}
            
            current_value = config["statistics"].get(key, 0)
            config["statistics"][key] = max(0, current_value + increment)
            
            self.update_config(config)
        except Exception as e:
            print(f"Error updating statistics: {e}")
    
    def _load_json(self, file_path: Path) -> Dict[str, Any]:
        """Load JSON from file"""
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    def _save_json(self, file_path: Path, data: Dict[str, Any]):
        """Save JSON to file"""
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    
    def get_config_directory_path(self) -> str:
        """Get the configuration directory path as string"""
        return str(self.config_dir)
    
    def initialize_on_startup(self):
        """Initialize configuration on application startup"""
        print(f"IAM Configuration initialized at: {self.config_dir}")
        
        # Ensure all directories exist
        self._ensure_directories()
        
        # Initialize config if needed
        self._initialize_config()
        
        # Update last startup time
        self.update_config({
            "last_startup": datetime.now().isoformat()
        })
        
        return True
