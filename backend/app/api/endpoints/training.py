"""
Training API endpoints
Handles model training, monitoring, and control
"""

print("[TRAINING.PY] Module loaded - NEW VERSION with project_id support")

import os
import subprocess
import asyncio
import threading
from typing import Dict, Any
from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
import time
from datetime import datetime

from app.utils.database import get_db
from app.models.project import ProjectDB
print(f"[DEBUG] ProjectDB imported: {ProjectDB}")
print(f"[DEBUG] ProjectDB type: {type(ProjectDB)}")
print(f"[DEBUG] ProjectDB __tablename__: {getattr(ProjectDB, '__tablename__', 'NO_TABLENAME')}")

router = APIRouter()

# Store active training processes
active_processes: Dict[str, subprocess.Popen] = {}
training_processes: Dict[int, subprocess.Popen] = {}
training_logs: Dict[int, list] = {}

@router.get("/test")
async def test_endpoint():
    """Test endpoint to verify which file is being used"""
    print("[TEST] This is from app/api/endpoints/training.py - NEW VERSION")
    return {"message": "This is from app/api/endpoints/training.py - NEW VERSION", "file": "endpoints/training.py"}

@router.post("/stop/{project_id}")
async def stop_training(project_id: int, db: Session = Depends(get_db)):
    """Stop training for a specific project"""
    try:
        print(f"[API DEBUG] stop_training called with project_id: {project_id}")

        # Get project information
        project = db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Check if training is running
        if project_id not in training_processes:
            raise HTTPException(status_code=400, detail="No training process found for this project")

        process = training_processes[project_id]

        # Terminate the process
        try:
            process.terminate()
            process.wait(timeout=5)  # Wait up to 5 seconds for graceful termination
        except subprocess.TimeoutExpired:
            # Force kill if it doesn't terminate gracefully
            process.kill()
            process.wait()

        # Remove from tracking (only if exists)
        if project_id in training_processes:
            del training_processes[project_id]

        # Add stop message to logs
        if project_id not in training_logs:
            training_logs[project_id] = []

        training_logs[project_id].append(f"[TRAINING STOPPED] Training stopped by user at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

        print(f"[DEBUG] Training stopped for project {project_id}")

        return {
            "message": "Training stopped successfully",
            "project_id": project_id,
            "status": "stopped"
        }

    except Exception as e:
        print(f"[ERROR] Exception in stop_training: {str(e)}")
        import traceback
        print(f"[ERROR] Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Failed to stop training: {str(e)}")


@router.post("/start/{project_id}")
async def start_training(project_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Start training process for a project"""

    print(f"[API DEBUG] start_training called with project_id: {project_id}")

    # Check if training is already running for this project
    process_key = f"project_{project_id}"
    if process_key in active_processes and active_processes[process_key].poll() is None:
        raise HTTPException(status_code=400, detail="Training already running for this project")

    try:
        # Get project information
        print(f"[DEBUG] Querying project with ID: {project_id}")
        project = db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
        print(f"[DEBUG] Project query result: {project}")
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Path to training script - YOLOe Full Tuning
        script_path = os.path.join("yoloe", "train_pe_all.py")

        # YOLOe Full Tuning 실행 with project parameters
        train_args = [
            "python", script_path,
            "--project_id", str(project_id),
            "--dataset_id", str(project.dataset_id) if project.dataset_id else "1",
            "--dataset_path", f"datasets/dataset_{project.dataset_id}" if project.dataset_id else "datasets/dataset_1",
            "--model_type", project.model_type or "yolov8n",
            "--epochs", str(project.epochs or 160),
            "--batch_size", str(project.batch_size or 16),
            "--image_size", str(project.image_size or 640),
            "--learning_rate", str(0.01),
            "--device", "auto"
        ]

        # Start training process
        process = subprocess.Popen(
            train_args,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True,
            bufsize=0,  # Unbuffered for real-time output
            env=dict(os.environ, PYTHONUNBUFFERED="1")  # Force Python to be unbuffered
        )

        # Store process (use project_id as key for consistency)
        training_processes[project_id] = process
        training_logs[project_id] = []

        print(f"[DEBUG] Started training process for project {project_id} with PID {process.pid}")
        print(f"[DEBUG] Command: {' '.join(train_args)}")

        # Start background thread to capture logs
        log_thread = threading.Thread(target=capture_training_logs, args=(project_id, process))
        log_thread.daemon = True
        log_thread.start()

        print(f"[DEBUG] Training started successfully for project {project_id} with PID {process.pid}")

        return {
            "message": "Training started successfully",
            "project_id": project_id,
            "process_id": process.pid,
            "status": "running"
        }

    except Exception as e:
        print(f"[ERROR] Exception in start_training: {str(e)}")
        print(f"[ERROR] Exception type: {type(e)}")
        import traceback
        print(f"[ERROR] Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Training start failed: {str(e)}")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start training: {str(e)}")

@router.get("/status/{project_id}")
async def get_training_status(project_id: int):
    """Get training status for a project"""

    # Always return logs if they exist, regardless of process status
    logs = training_logs.get(project_id, [])

    # Check if training process is currently running
    if project_id in training_processes:
        process = training_processes[project_id]

        if process.poll() is None:
            status = "training"
        elif process.returncode == 0:
            status = "completed"
            # Don't remove logs when completed - keep them for persistence
        else:
            status = "failed"
            # Don't remove logs when failed - keep them for persistence

        return {
            "project_id": project_id,
            "status": status,
            "process_id": process.pid,
            "logs": logs
        }

    # No active process, but check if we have logs from previous runs
    if logs:
        # Determine status from logs
        if any("Training stopped by user" in log for log in logs):
            status = "stopped"
        elif any("completed" in log.lower() or "finished" in log.lower() for log in logs):
            status = "completed"
        elif any("error" in log.lower() or "failed" in log.lower() for log in logs):
            status = "failed"
        else:
            status = "not_started"
    else:
        status = "not_started"

    return {
        "project_id": project_id,
        "status": status,
        "logs": logs
    }

@router.get("/logs/{project_id}")
async def get_training_logs(project_id: int):
    """Get training logs for a project"""

    process_key = f"project_{project_id}"
    logs = training_logs.get(process_key, [])

    return {
        "project_id": project_id,
        "logs": logs,
        "total_lines": len(logs)
    }

@router.get("/stream/{project_id}")
async def stream_training_logs(project_id: int):
    """Stream training logs in real-time"""

    async def generate_logs():
        process_key = f"project_{project_id}"
        last_line_count = 0

        while True:
            logs = training_logs.get(process_key, [])

            # Send new log lines
            if len(logs) > last_line_count:
                new_logs = logs[last_line_count:]
                for log_line in new_logs:
                    yield f"data: {json.dumps({'log': log_line, 'timestamp': datetime.now().isoformat()})}\n\n"
                last_line_count = len(logs)

            # Check if process is still running
            if process_key in active_processes:
                process = active_processes[process_key]
                if process.poll() is not None:  # Process finished
                    yield f"data: {json.dumps({'status': 'finished', 'return_code': process.returncode})}\n\n"
                    break

            await asyncio.sleep(0.5)  # Check every 500ms

    return StreamingResponse(
        generate_logs(),
        media_type="text/plain",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "Content-Type": "text/event-stream"
        }
    )

def capture_training_logs(project_id: int, process: subprocess.Popen):
    """Background thread to capture training logs"""

    try:
        while True:
            line = process.stdout.readline()
            if not line:
                # Check if process has terminated
                if process.poll() is not None:
                    break
                continue

            # Store log line
            if project_id not in training_logs:
                training_logs[project_id] = []

            log_line = line.strip()
            if log_line:  # Only add non-empty lines
                training_logs[project_id].append(log_line)
                print(f"[TRAINING LOG] {log_line}")  # Debug output

            # Limit log history to prevent memory issues
            if len(training_logs[project_id]) > 1000:
                training_logs[project_id] = training_logs[project_id][-500:]

    except Exception as e:
        print(f"Error capturing logs: {e}")

    finally:
        # Clean up process reference when done, but keep logs for persistence
        if project_id in training_processes:
            del training_processes[project_id]
        print(f"Log capture finished for project_{project_id}")
