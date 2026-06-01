from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate

class TaskRepository:
    @staticmethod
    def get_by_id(db: Session, task_id: int) -> Optional[Task]:
        return db.query(Task).filter(Task.id == task_id, Task.is_deleted == False).first()

    @staticmethod
    def get_by_id_any(db: Session, task_id: int) -> Optional[Task]:
        """Gets task regardless of soft deletion state (useful for admin)."""
        return db.query(Task).filter(Task.id == task_id).first()

    @staticmethod
    def create(db: Session, task_in: TaskCreate, created_by: int) -> Task:
        db_task = Task(
            title=task_in.title,
            description=task_in.description,
            status=task_in.status or "pending",
            created_by=created_by
        )
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        return db_task

    @staticmethod
    def get_tasks(
        db: Session,
        *,
        user_id: Optional[int] = None, # If None, query all tasks (admin role behavior)
        status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        limit: int = 10,
        include_deleted: bool = False
    ) -> Tuple[List[Task], int]:
        query = db.query(Task)
        
        # Filter soft-deleted tasks
        if not include_deleted:
            query = query.filter(Task.is_deleted == False)
            
        # Filter by owner if user_id is provided
        if user_id is not None:
            query = query.filter(Task.created_by == user_id)
            
        # Filter by status
        if status:
            query = query.filter(Task.status == status)
            
        # Search by title (case-insensitive)
        if search:
            query = query.filter(Task.title.ilike(f"%{search}%"))
            
        # Count total matching tasks before applying pagination
        total = query.count()
        
        # Apply offset and limit
        offset = (page - 1) * limit
        tasks = query.order_by(Task.created_at.desc()).offset(offset).limit(limit).all()
        
        return tasks, total

    @staticmethod
    def update(db: Session, db_task: Task, task_in: TaskUpdate) -> Task:
        update_data = task_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_task, field, value)
            
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        return db_task

    @staticmethod
    def soft_delete(db: Session, db_task: Task) -> Task:
        db_task.is_deleted = True
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        return db_task

    @staticmethod
    def hard_delete(db: Session, db_task: Task) -> None:
        db.delete(db_task)
        db.commit()
