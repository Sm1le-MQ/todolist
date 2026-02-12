import React, { useState, useEffect } from 'react';
import './App.css';

// Async Storage Helper
const AsyncStorage = {
  getItem: async (key) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(localStorage.getItem(key));
      }, 0);
    });
  },
  setItem: async (key, value) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.setItem(key, value);
        resolve(null);
      }, 0);
    });
  },
  removeItem: async (key) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.removeItem(key);
        resolve(null);
      }, 0);
    });
  },
};

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  // Load todos from async storage on mount
  useEffect(() => {
    const loadTodos = async () => {
      try {
        const savedTodos = await AsyncStorage.getItem('todos');
        if (savedTodos) {
          setTodos(JSON.parse(savedTodos));
        }
        setLoading(false);
      } catch (error) {
        console.error('Error loading todos:', error);
        setLoading(false);
      }
    };

    loadTodos();
  }, []);

  // Save todos to async storage whenever they change
  useEffect(() => {
    const saveTodos = async () => {
      try {
        await AsyncStorage.setItem('todos', JSON.stringify(todos));
      } catch (error) {
        console.error('Error saving todos:', error);
      }
    };

    if (!loading) {
      saveTodos();
    }
  }, [todos, loading]);

  // Add todo
  const addTodo = (e) => {
    e.preventDefault();
    if (input.trim()) {
      const newTodo = {
        id: Date.now(),
        text: input,
        completed: false,
        createdAt: new Date().toLocaleString('ru-RU'),
      };
      setTodos([...todos, newTodo]);
      setInput('');
    }
  };

  // Toggle todo completion
  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Delete todo
  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  // Clear all completed
  const clearCompleted = async () => {
    const filtered = todos.filter((todo) => !todo.completed);
    setTodos(filtered);
  };

  const completedCount = todos.filter((todo) => todo.completed).length;
  const openCount = todos.length - completedCount;

  if (loading) {
    return <div className="container"><p>Загрузка...</p></div>;
  }

  return (
    <div className="container">
      <div className="todo-app">
        <h1>📝 Мой список дел</h1>

        <form onSubmit={addTodo} className="todo-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Добавить новое дело..."
            className="input-field"
          />
          <button type="submit" className="add-button">
            Добавить
          </button>
        </form>

        <div className="stats">
          <p>Всего: <span>{todos.length}</span></p>
          <p>Активных: <span>{openCount}</span></p>
          <p>Завершённых: <span>{completedCount}</span></p>
        </div>

        <div className="todo-list">
          {todos.length === 0 ? (
            <p className="empty-message">📭 Нет дел. Пора отдохнуть!</p>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`todo-item ${todo.completed ? 'completed' : ''}`}
              >
                <div className="todo-content">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    className="checkbox"
                  />
                  <div className="todo-text-wrapper">
                    <p className="todo-text">{todo.text}</p>
                    <small className="todo-time">{todo.createdAt}</small>
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="delete-button"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>

        {completedCount > 0 && (
          <button onClick={clearCompleted} className="clear-button">
            Очистить завершённые
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
