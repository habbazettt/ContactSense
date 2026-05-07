import os
import time
import shutil

# Base directory for temporary files
TEMP_BASE_DIR = os.path.join(os.getcwd(), "temp_storage")

def create_temp_directory() -> str:
    """
    Creates a designated timestamped folder for ephemeral data processing.
    Returns the absolute path to the created directory.
    """
    if not os.path.exists(TEMP_BASE_DIR):
        os.makedirs(TEMP_BASE_DIR)
        
    timestamp = str(int(time.time() * 1000))
    folder_path = os.path.join(TEMP_BASE_DIR, f"execution_{timestamp}")
    
    os.makedirs(folder_path, exist_ok=True)
    return folder_path

def cleanup_temp_directory(folder_path: str):
    """
    Forcibly removes the specified directory and all its contents.
    To be used in a finally block after processing.
    """
    if os.path.exists(folder_path) and os.path.isdir(folder_path):
        try:
            shutil.rmtree(folder_path)
            print(f"Cleanup successful: {folder_path} removed.")
        except Exception as e:
            print(f"Error during cleanup of {folder_path}: {e}")
