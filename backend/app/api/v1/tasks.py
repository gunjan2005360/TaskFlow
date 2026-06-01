from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.task import TaskCreate, TaskUpdate, TaskOut, TaskPaginatedResponse
from app.schemas.response import APIResponse
from app.services.task_service import TaskService

router = APIRouter()

@router.post(
    "",
    response_model=APIResponse[TaskOut],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task"
)
def create_task(
    task_in: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = TaskService.create_task(db, task_in, current_user)
    return APIResponse(
        success=True,
        message="Task created successfully",
        data=TaskOut.model_validate(task)
    )

@router.get(
    "",
    response_model=APIResponse[TaskPaginatedResponse],
    status_code=status.HTTP_200_OK,
    summary="Get paginated list of tasks"
)
def get_tasks(
    status: Optional[str] = Query(None, description="Filter tasks by status ('pending', 'in_progress', 'completed')"),
    search: Optional[str] = Query(None, description="Search tasks by title"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    tasks, total = TaskService.get_tasks(
        db,
        current_user=current_user,
        status_filter=status,
        search=search,
        page=page,
        limit=limit
    )
    
    # Format the data
    task_outs = [TaskOut.model_validate(t) for t in tasks]
    paginated_data = TaskPaginatedResponse(
        tasks=task_outs,
        total=total,
        page=page,
        limit=limit
    )
    
    return APIResponse(
        success=True,
        message="Tasks retrieved successfully",
        data=paginated_data
    )

@router.get(
    "/{task_id}",
    response_model=APIResponse[TaskOut],
    status_code=status.HTTP_200_OK,
    summary="Get details of a single task"
)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = TaskService.get_task(db, task_id, current_user)
    return APIResponse(
        success=True,
        message="Task retrieved successfully",
        data=TaskOut.model_validate(task)
    )

@router.put(
    "/{task_id}",
    response_model=APIResponse[TaskOut],
    status_code=status.HTTP_200_OK,
    summary="Update an existing task"
)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = TaskService.update_task(db, task_id, task_in, current_user)
    return APIResponse(
        success=True,
        message="Task updated successfully",
        data=TaskOut.model_validate(task)
    )

@router.delete(
    "/{task_id}",
    response_model=APIResponse[TaskOut],
    status_code=status.HTTP_200_OK,
    summary="Soft delete a task"
)
def delete_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = TaskService.soft_delete_task(db, task_id, current_user)
    return APIResponse(
        success=True,
        message="Task deleted successfully",
        data=TaskOut.model_validate(task)
    )
