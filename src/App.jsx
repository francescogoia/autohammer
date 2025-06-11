import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

import Header from './components/Header'
import Footer from './components/Footer'
import {Container, Box} from '@mui/material'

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
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header onLoginClick={goLogin} />
        <Container sx={{ flexGrow: 1, py: 4 }}>
          <div>
            <a href="https://vite.dev" target="_blank" rel="noopener noreferrer">
              <img src={viteLogo} className="logo" alt="Vite logo" />
            </a>
            <a href="https://react.dev" target="_blank" rel="noopener noreferrer">
              <img src={reactLogo} className="logo react" alt="React logo" />
            </a>
          </div>
          <h1>Vite + React</h1>
          <div className="card">
            <button onClick={() => setCount((count) => count + 1)}>
              count is {count}
            </button>
            <p>
              Edit <code>src/App.jsx</code> and save to test HMR
            </p>
          </div>
          <p className="read-the-docs">
            Click on the Vite and React logos to learn more
          </p>
        </Container>
        <Footer />
      </Box>
    </>
  );
}

export default App;