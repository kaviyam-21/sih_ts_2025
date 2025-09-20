#!/usr/bin/env python3
"""
Script to run the TurboSmurfs FastAPI server
"""
import uvicorn

if __name__ == "__main__":
    # Run the server
    print("Starting TurboSmurfs API server...")
    print("Make sure MongoDB is running on localhost:27017")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )