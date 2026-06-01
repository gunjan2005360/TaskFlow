from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.repositories.task_repo import TaskRepository
from app.schemas.task import TaskCreate, TaskUpdate
from app.models.task import Task
from app.models.user import User

class TaskService:
    @staticmethod
    def create_task(db: Session, task_in: TaskCreate, current_user: User) -> Task:
        return TaskRepository.create(db, task_in, created_by=current_user.id)

    @staticmethod
    def get_task(db: Session, task_id: int, current_user: User) -> Task:
        task = TaskRepository.get_by_id(db, task_id)
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or deleted"
            )
            
        # Role-based check: standard user can only retrieve their own tasks
        if current_user.role != "admin" and task.created_by != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions to access this task"
            )
            
        return task

    @staticmethod
    def get_tasks(
        db: Session,
        current_user: User,
        status_filter: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        limit: int = 10
    ) -> Tuple[List[Task], int]:
        # Role-based check: if current user is admin, they see all tasks (user_id=None).
        # Otherwise, standard users can only see their own tasks.
        if current_user.role == "admin":
            user_id = None
        else:
            user_id = current_user.id
            
        return TaskRepository.get_tasks(
            db,
            user_id=user_id,
            status=status_filter,
            search=search,
            page=page,
            limit=limit
        )

    @staticmethod
    def update_task(db: Session, task_id: int, task_in: TaskUpdate, current_user: User) -> Task:
        task = TaskRepository.get_by_id(db, task_id)
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or deleted"
            )
            
        # Standard user can only update their own tasks. Admin can update any.
        if current_user.role != "admin" and task.created_by != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions to update this task"
            )
            
        return TaskRepository.update(db, task, task_in)

    @staticmethod
    def soft_delete_task(db: Session, task_id: int, current_user: User) -> Task:
        task = TaskRepository.get_by_id(db, task_id)
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or already deleted"
            )
            
        # Standard user can only delete their own tasks. Admin can delete any.
        if current_user.role != "admin" and task.created_by != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions to delete this task"
            )
            
        return TaskRepository.soft_delete(db, task)
