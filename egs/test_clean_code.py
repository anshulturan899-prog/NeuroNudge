import os
import json
import logging
from typing import List, Dict, Optional, Any
from datetime import datetime
import uuid

# Configure standard logging to avoid hardcoded print statements for debugging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("DataProcessor")

class DataProcessor:
    """
    A robust and clean data processing pipeline for securely parsing, standardizing,
    and storing analytical events.
    """

    def __init__(self, output_dir: str = "/tmp/data_processing"):
        self.output_dir = output_dir
        self.processed_events_count = 0
        os.makedirs(self.output_dir, exist_ok=True)
        logger.info(f"Initialized DataProcessor with output directory: {self.output_dir}")

    def safe_parse_json(self, raw_data: str) -> Optional[Dict[str, Any]]:
        """Safely parse incoming JSON string, avoiding unsafe code execution."""
        try:
            parsed = json.loads(raw_data)
            if not isinstance(parsed, dict):
                logger.warning("Decoded data is not a dictionary. Ignoring.")
                return None
            return parsed
        except json.JSONDecodeError as err:
            logger.error(f"Failed to decode JSON: {err}")
            return None

    def validate_event(self, event_data: Dict[str, Any]) -> bool:
        """Ensure the event contains the expected minimal schema."""
        required_keys = {"event_type", "timestamp", "user_id"}
        if not required_keys.issubset(event_data.keys()):
            missing = required_keys - event_data.keys()
            logger.warning(f"Event missing required keys {missing}")
            return False

        # Validate types
        if not isinstance(event_data["timestamp"], (int, float)):
            logger.warning("Invalid timestamp type.")
            return False

        return True

    def standardize_event(self, event_data: Dict[str, Any]) -> Dict[str, Any]:
        """Convert arbitrary event formats into our structured internal format."""
        # Clean inputs
        event_id = str(uuid.uuid4())
        
        standardized = {
            "internal_id": event_id,
            "event_type": str(event_data.get("event_type", "unknown")).upper(),
            "timestamp": event_data["timestamp"],
            "processed_at": datetime.utcnow().isoformat() + "Z",
            "user_id": str(event_data.get("user_id", "anonymous")),
            "payload": event_data.get("payload", {})
        }
        
        # If payload is a string, perhaps nested json, don't eval it, parse safely
        if isinstance(standardized["payload"], str):
             standardized["payload"] = self.safe_parse_json(standardized["payload"]) or {}
             
        return standardized

    def save_event(self, standardized_event: Dict[str, Any]) -> bool:
        """Securely write the standardized event to disk."""
        event_id = standardized_event["internal_id"]
        # Make sure there is no path traversal in event ID although we used a uuid
        safe_filename = os.path.basename(f"event_{event_id}.json")
        file_path = os.path.join(self.output_dir, safe_filename)

        try:
            with open(file_path, "w", encoding="utf-8") as f:
                json.dump(standardized_event, f, indent=4)
            self.processed_events_count += 1
            return True
        except IOError as err:
            logger.error(f"I/O error while saving event {event_id}: {err}")
            return False

    def process_raw_stream(self, data_stream: List[str]) -> Dict[str, int]:
        """Orchestrate the parsing, validation, and storage pipeline."""
        success_count = 0
        failure_count = 0

        for idx, raw_data in enumerate(data_stream):
            logger.debug(f"Processing stream item {idx}")
            event_data = self.safe_parse_json(raw_data)
            
            if event_data and self.validate_event(event_data):
                clean_event = self.standardize_event(event_data)
                if self.save_event(clean_event):
                    success_count += 1
                    continue
                    
            failure_count += 1

        logger.info(f"Stream processing complete. Success: {success_count}, Failures: {failure_count}")
        return {"success": success_count, "failed": failure_count}

if __name__ == "__main__":
    processor = DataProcessor(output_dir="./test_output")
    
    # Mock stream of incoming serialized strings
    stream = [
        '{"event_type": "login", "timestamp": 1679000000, "user_id": "u123", "payload": {"ip": "192.168.1.1"}}',
        '{"event_type": "click", "timestamp": "invalid_time", "user_id": "u456"}', # Will fail validation
        '{"missing_type": true, "timestamp": 1679000010}', # Will fail key check
        '{"event_type": "purchase", "timestamp": 1679000020, "user_id": "u789", "payload": "{\\"item\\": \\"book\\"}"}'
    ]
    
    results = processor.process_raw_stream(stream)
    print(f"Final summary: {results}")
