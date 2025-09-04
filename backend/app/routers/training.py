"""
Training API endpoints
"""

import os
import subprocess
import asyncio
from typing import Dict, Any
from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
import json
import time
from datetime import datetime

router = APIRouter(prefix="/api/training", tags=["training"])

# Store active training processes
active_processes: Dict[str, subprocess.Popen] = {}
training_logs: Dict[str, list] = {}

@router.post("/start/{dataset_id}")
async def start_training(dataset_id: int, background_tasks: BackgroundTasks):
    """Start training process for a dataset"""
    
    # Check if training is already running for this dataset
    process_key = f"dataset_{dataset_id}"
    if process_key in active_processes and active_processes[process_key].poll() is None:
        raise HTTPException(status_code=400, detail="Training already running for this dataset")
    
    try:
        # Path to training script - 직접 backend/yoloe/train.py 실행
        script_path = "backend/yoloe/train.py"

        print(f"[DEBUG] Starting training with command: python {script_path}")

        # Start training process
        process = subprocess.Popen(
            ["python", script_path],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True,
            bufsize=0,  # Unbuffered for real-time output
            env=dict(os.environ, PYTHONUNBUFFERED="1")  # Force Python to be unbuffered
        )
        
        # Store process
        active_processes[process_key] = process
        training_logs[process_key] = []
        
        # Start background task to capture logs
        import threading
        log_thread = threading.Thread(target=capture_training_logs_sync, args=(process_key, process))
        log_thread.daemon = True
        log_thread.start()
        
        return {
            "message": "Training started successfully",
            "dataset_id": dataset_id,
            "process_id": process.pid,
            "status": "running"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start training: {str(e)}")

@router.get("/status/{dataset_id}")
async def get_training_status(dataset_id: int):
    """Get training status for a dataset"""
    
    process_key = f"dataset_{dataset_id}"
    
    if process_key not in active_processes:
        return {
            "dataset_id": dataset_id,
            "status": "not_started",
            "logs": []
        }
    
    process = active_processes[process_key]
    logs = training_logs.get(process_key, [])
    
    if process.poll() is None:
        status = "running"
    elif process.returncode == 0:
        status = "completed"
    else:
        status = "failed"
    
    return {
        "dataset_id": dataset_id,
        "status": status,
        "process_id": process.pid,
        "return_code": process.returncode,
        "logs": logs[-100:]  # Return last 100 log lines
    }

@router.get("/logs/{dataset_id}")
async def get_training_logs(dataset_id: int):
    """Get training logs for a dataset"""
    
    process_key = f"dataset_{dataset_id}"
    logs = training_logs.get(process_key, [])
    
    return {
        "dataset_id": dataset_id,
        "logs": logs,
        "total_lines": len(logs)
    }

@router.post("/stop/{dataset_id}")
async def stop_training(dataset_id: int):
    """Stop training process for a dataset"""
    
    process_key = f"dataset_{dataset_id}"
    
    if process_key not in active_processes:
        raise HTTPException(status_code=404, detail="No training process found for this dataset")
    
    process = active_processes[process_key]
    
    if process.poll() is None:  # Process is still running
        process.terminate()
        
        # Wait for process to terminate
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        
        return {
            "message": "Training stopped successfully",
            "dataset_id": dataset_id,
            "status": "stopped"
        }
    else:
        return {
            "message": "Training process was not running",
            "dataset_id": dataset_id,
            "status": "not_running"
        }

@router.get("/stream/{dataset_id}")
async def stream_training_logs(dataset_id: int):
    """Stream training logs in real-time"""
    
    async def generate_logs():
        process_key = f"dataset_{dataset_id}"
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

def capture_training_logs_sync(process_key: str, process: subprocess.Popen):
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
            if process_key not in training_logs:
                training_logs[process_key] = []

            log_line = line.strip()
            if log_line:  # Only add non-empty lines
                training_logs[process_key].append(log_line)
                print(f"[TRAINING LOG] {log_line}")  # Debug output

            # Limit log history to prevent memory issues
            if len(training_logs[process_key]) > 1000:
                training_logs[process_key] = training_logs[process_key][-500:]

    except Exception as e:
        print(f"Error capturing logs: {e}")

    finally:
        # Clean up process reference when done
        if process_key in active_processes:
            del active_processes[process_key]
        print(f"Log capture finished for {process_key}")

async def capture_training_logs(process_key: str, process: subprocess.Popen):
    """Background task to capture training logs (legacy async version)"""

    try:
        while True:
            line = process.stdout.readline()
            if not line:
                break

            # Store log line
            if process_key not in training_logs:
                training_logs[process_key] = []

            training_logs[process_key].append(line.strip())

            # Limit log history to prevent memory issues
            if len(training_logs[process_key]) > 1000:
                training_logs[process_key] = training_logs[process_key][-500:]

    except Exception as e:
        print(f"Error capturing logs: {e}")

    finally:
        # Clean up process reference when done
        if process_key in active_processes:
            del active_processes[process_key]
