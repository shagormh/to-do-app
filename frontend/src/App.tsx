import { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, Plus, Trash2, Edit2, X } from 'lucide-react';
import './index.css';

interface Todo {
  id: number;
  task: string;
  is_completed: boolean;
  created_at?: string;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTaskText, setEditTaskText] = useState('');

  // Fetch todos on load
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/todos');
      setTodos(response.data);
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      const response = await axios.post('/api/todos', { task: newTask.trim() });
      setTodos([response.data, ...todos]);
      setNewTask('');
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  };

  const handleToggleComplete = async (id: number, currentStatus: boolean) => {
    try {
      // Optimistic update
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, is_completed: !currentStatus } : todo
      ));
      
      await axios.put(`/api/todos/${id}`, { is_completed: !currentStatus });
    } catch (error) {
      console.error('Error updating todo:', error);
      // Revert on error
      fetchTodos();
    }
  };

  const handleDelete = async (id: number) => {
    try {
      // Optimistic update
      setTodos(todos.filter(todo => todo.id !== id));
      
      await axios.delete(`/api/todos/${id}`);
    } catch (error) {
      console.error('Error deleting todo:', error);
      // Revert on error
      fetchTodos();
    }
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTaskText(todo.task);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTaskText('');
  };

  const saveEdit = async (id: number) => {
    if (!editTaskText.trim()) return cancelEditing();

    try {
      // Optimistic update
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, task: editTaskText.trim() } : todo
      ));
      setEditingId(null);
      
      await axios.put(`/api/todos/${id}`, { task: editTaskText.trim() });
    } catch (error) {
      console.error('Error updating task text:', error);
      // Revert on error
      fetchTodos();
      cancelEditing();
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>Tasks</h1>
        <p>What needs to be done today?</p>
      </div>

      <form className="add-todo-form" onSubmit={handleAddTodo}>
        <input
          type="text"
          className="add-todo-input"
          placeholder="e.g., Build a cool web app"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit" className="add-btn" disabled={!newTask.trim()}>
          <Plus size={24} />
        </button>
      </form>

      {isLoading ? (
        <div className="loader-container">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="todo-list">
          {todos.length === 0 ? (
            <div className="empty-state">No tasks yet. Add one above!</div>
          ) : (
            todos.map((todo) => (
              <div key={todo.id} className={`todo-item ${todo.is_completed ? 'completed' : ''}`}>
                <div 
                  className="todo-item-content" 
                  onClick={() => handleToggleComplete(todo.id, todo.is_completed)}
                >
                  <div className="checkbox">
                    {todo.is_completed && <Check size={16} color="white" />}
                  </div>
                  
                  {editingId === todo.id ? (
                    <input
                      type="text"
                      className="add-todo-input"
                      style={{ padding: '0.5rem', marginBottom: 0 }}
                      value={editTaskText}
                      onChange={(e) => setEditTaskText(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(todo.id);
                        if (e.key === 'Escape') cancelEditing();
                      }}
                      autoFocus
                    />
                  ) : (
                    <span className="todo-text">{todo.task}</span>
                  )}
                </div>

                <div className="todo-actions">
                  {editingId === todo.id ? (
                    <>
                      <button className="action-btn" onClick={() => saveEdit(todo.id)}>
                        <Check size={18} />
                      </button>
                      <button className="action-btn delete" onClick={cancelEditing}>
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="action-btn" onClick={(e) => {
                        e.stopPropagation();
                        startEditing(todo);
                      }}>
                        <Edit2 size={18} />
                      </button>
                      <button className="action-btn delete" onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(todo.id);
                      }}>
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;
