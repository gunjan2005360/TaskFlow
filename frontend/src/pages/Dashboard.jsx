import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';

function Dashboard() {
  const { user, logout, triggerAlert } = useAuth();
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(6); // 6 tasks per page
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(false);
  
  // Admin-only Users list state
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitleStr, setModalTitleStr] = useState('Create Task');
  const [editingTask, setEditingTask] = useState(null); // task object if editing, null if creating
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskStatus, setTaskStatus] = useState('pending');
  const [isSaving, setIsSaving] = useState(false);

  // Fetch Tasks with current filters, search, and page
  const fetchTasks = async () => {
    setLoadingTasks(true);
    try {
      const params = {
        page: currentPage,
        limit: limit,
      };
      if (statusFilter) params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      
      const response = await apiClient.get('/tasks', { params });
      if (response.data?.success && response.data?.data) {
        setTasks(response.data.data.tasks);
        setTotalTasks(response.data.data.total);
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      triggerAlert('Could not fetch tasks from server', 'error');
    } finally {
      setLoadingTasks(false);
    }
  };

  // Fetch registered users (Admin only)
  const fetchUsers = async () => {
    if (user?.role !== 'admin') return;
    setLoadingUsers(true);
    try {
      const response = await apiClient.get('/users');
      if (response.data?.success && response.data?.data) {
        setUsersList(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      triggerAlert('Could not fetch users list', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch data on parameters change
  useEffect(() => {
    fetchTasks();
  }, [currentPage, statusFilter, searchTerm]);

  // Fetch admin user list on load
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  // Handle task deletion
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await apiClient.delete(`/tasks/${taskId}`);
      if (response.data?.success) {
        triggerAlert('Task successfully deleted', 'success');
        fetchTasks();
      }
    } catch (err) {
      console.error('Failed to delete task:', err);
      triggerAlert(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  // Open modal for task creation
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskStatus('pending');
    setModalTitleStr('Create Task');
    setIsModalOpen(true);
  };

  // Open modal for task edit
  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskStatus(task.status);
    setModalTitleStr('Edit Task');
    setIsModalOpen(true);
  };

  // Handle modal submit (create/edit)
  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      triggerAlert('Task title is required', 'error');
      return;
    }

    setIsSaving(true);
    try {
      if (editingTask) {
        // Edit flow
        const response = await apiClient.put(`/tasks/${editingTask.id}`, {
          title: taskTitle,
          description: taskDesc,
          status: taskStatus,
        });
        if (response.data?.success) {
          triggerAlert('Task updated successfully', 'success');
          setIsModalOpen(false);
          fetchTasks();
        }
      } else {
        // Create flow
        const response = await apiClient.post('/tasks', {
          title: taskTitle,
          description: taskDesc,
          status: taskStatus,
        });
        if (response.data?.success) {
          triggerAlert('Task created successfully', 'success');
          setIsModalOpen(false);
          setCurrentPage(1); // Go to first page
          fetchTasks();
        }
      }
    } catch (err) {
      console.error('Failed to save task:', err);
      triggerAlert(err.response?.data?.message || 'Failed to save task', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const totalPages = Math.ceil(totalTasks / limit);

  return (
    <div className="dashboard-container">
      {/* Premium Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <svg style={{ width: '1.6rem', height: '1.6rem', fill: 'var(--primary)' }} viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
          TaskFlow Professional
        </div>
        
        <div className="navbar-user">
          <div className="user-badge">
            <span>{user?.full_name}</span>
            <span className={`user-badge-role role-${user?.role}`}>
              {user?.role}
            </span>
          </div>
          <button className="navbar-logout" onClick={logout}>
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="dashboard-main">
        {/* Admin Panel (Visible to admin role only) */}
        {user?.role === 'admin' && (
          <section className="admin-users-section">
            <h3>🛡️ Administration - Platform Users</h3>
            {loadingUsers ? (
              <p style={{ color: 'var(--text-secondary)' }}>Loading registered users...</p>
            ) : (
              <div className="table-container">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Email Address</th>
                      <th>Full Name</th>
                      <th>System Role</th>
                      <th>Status</th>
                      <th>Registered On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 600 }}>{u.id}</td>
                        <td>{u.email}</td>
                        <td>{u.full_name || 'N/A'}</td>
                        <td>
                          <span className={`user-badge-role role-${u.role}`} style={{ fontSize: '0.7rem' }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ color: u.is_active ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                          {u.is_active ? 'Active' : 'Suspended'}
                        </td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Dashboard Title & Quick Stats */}
        <div className="dashboard-header">
          <div className="dashboard-title">
            <h2>{user?.role === 'admin' ? 'Global Tasks Workspace' : 'My Tasks Workspace'}</h2>
            <p>
              {user?.role === 'admin' 
                ? 'Review, audit, and delete tasks across all platform accounts.' 
                : 'Create, monitor, and update your task workflow.'}
            </p>
          </div>
          <button className="btn-primary" onClick={handleOpenCreateModal} style={{ width: 'auto' }}>
            <svg style={{ width: '1.2rem', height: '1.2rem', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
            Add New Task
          </button>
        </div>

        {/* Controls Bar */}
        <div className="controls-bar">
          <div className="search-filter-group">
            {/* Search Input */}
            <div className="search-input-wrapper">
              <input
                className="form-input"
                type="text"
                placeholder="Search tasks by title..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset page to 1
                }}
              />
            </div>
            
            {/* Status Filter */}
            <div className="filter-select-wrapper">
              <select
                className="form-input"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1); // Reset page to 1
                }}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Found: <strong style={{ color: 'var(--text-primary)' }}>{totalTasks}</strong> tasks
          </div>
        </div>

        {/* Tasks grid */}
        {loadingTasks ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <h3 style={{ color: 'var(--primary)' }}>Syncing tasks...</h3>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No Tasks Found</h3>
            <p>Try creating a task or adjusting your search/filter parameters.</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {tasks.map((task) => (
              <div key={task.id} className={`task-card task-status-${task.status}`}>
                <div>
                  <div className="task-card-header">
                    <span className="task-title">{task.title}</span>
                    <span className={`status-badge status-${task.status}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="task-desc" style={{ marginTop: '0.75rem' }}>
                    {task.description || 'No description provided.'}
                  </p>
                </div>
                
                <div className="task-meta">
                  <span>
                    {user?.role === 'admin' ? `User ID: ${task.created_by}` : `Created: ${new Date(task.created_at).toLocaleDateString()}`}
                  </span>
                  
                  <div className="task-actions">
                    <button 
                      className="task-btn task-btn-edit" 
                      onClick={() => handleOpenEditModal(task)}
                      title="Edit Task"
                    >
                      <svg style={{ width: '1.1rem', height: '1.1rem', fill: 'currentColor' }} viewBox="0 0 24 24">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                      </svg>
                    </button>
                    <button 
                      className="task-btn task-btn-delete" 
                      onClick={() => handleDeleteTask(task.id)}
                      title="Delete Task"
                    >
                      <svg style={{ width: '1.1rem', height: '1.1rem', fill: 'currentColor' }} viewBox="0 0 24 24">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="pagination-container">
            <button 
              className="pagination-btn" 
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="pagination-info">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="pagination-btn" 
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </main>

      {/* Task Creation & Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{modalTitleStr}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-title-input">Task Title *</label>
                <input
                  id="task-title-input"
                  className="form-input"
                  type="text"
                  placeholder="Task title..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  maxLength={255}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="task-desc-input">Description</label>
                <textarea
                  id="task-desc-input"
                  className="form-input"
                  rows={4}
                  style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  placeholder="Task description and details..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="task-status-select">Status</label>
                <select
                  id="task-status-select"
                  className="form-input"
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              
              <div className="modal-actions">
                <button className="btn-outline" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button className="btn-primary" type="submit" style={{ width: 'auto' }} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
