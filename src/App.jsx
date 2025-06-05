import { useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm.jsx';

function App() {
  const [count, setCount] = useState(0);
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'login' | 'register'

  const goHome = () => setCurrentView('home');
  const goLogin = () => setCurrentView('login');
  const goRegister = () => setCurrentView('register');

  if (currentView === 'login') {
    return (
      <div className="App">
        <button onClick={goHome} style={{ margin: '1rem' }}>← Zurück</button>
        <LoginForm onSwitchToRegister={goRegister} />
      </div>
    );
  }

  if (currentView === 'register') {
    return (
      <div className="App">
        <button onClick={goHome} style={{ margin: '1rem' }}>← Zurück</button>
        <RegisterForm />
      </div>
    );
  }

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <button onClick={goLogin} style={{ marginTop: '1rem' }}>
          Login
        </button>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;
