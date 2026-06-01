import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

# Setup logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("api_logger")

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = time.time()
        
        # Extract request info
        method = request.method
        path = request.url.path
        query_params = request.url.query
        route = f"{path}?{query_params}" if query_params else path
        
        logger.info(f"Incoming request: {method} {route}")
        
        try:
            response = await call_next(request)
            
            # Calculate duration
            process_time = (time.time() - start_time) * 1000 # convert to milliseconds
            
            # Log response info
            status_code = response.status_code
            logger.info(
                f"Completed request: {method} {path} - Status: {status_code} - Duration: {process_time:.2f}ms"
            )
            
            # Add process time to response header
            response.headers["X-Process-Time-Ms"] = f"{process_time:.2f}"
            
            return response
            
        except Exception as e:
            process_time = (time.time() - start_time) * 1000
            logger.error(
                f"Failed request: {method} {path} - Error: {str(e)} - Duration: {process_time:.2f}ms"
            )
            raise e
