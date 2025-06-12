import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

import Header from './components/Header'
import Footer from './components/Footer'
import LoginForm from './LoginForm'
import ListingWizard from './ListingWizard'
import { Container, Box } from '@mui/material'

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
        <Router>
          <Header />
          <Routes>
            {/*<Route path="/" element={<Home />} />*/}
            <Route path="/ListingWizard" element={<ListingWizard />} />
            <Route path="/LoginForm" element={<LoginForm />} />
            
          </Routes>
        </Router>

        
        <Footer />
      </Box>
    </>
  );
}

export default App;
