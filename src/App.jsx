import { useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';
import UserForm from './LoginForm'; // neu importiert LoginForm

function App() {
  const [count, setCount] = useState(0);
  const [showForm, setShowForm] = useState(false); // zustand ob Formular angezigt werden soll

  const handleLoginClick = () => setShowForm(true); // Anzeigen des Formulas
  const handleBackClick = () => setShowForm(false); //Zurückgehhren zur Startseite

  if (showForm) {
    return (
      <div className="App">
        <button onClick={handleBackClick} style={{ margin: '1rem' }}>← Zurück</button>
        <UserForm /> 
      </div>
    );
  } //UseForm wird hier in der IF schleife aufgerufen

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
        <button onClick={handleLoginClick} style={{ marginTop: '1rem' }}>
          Login 
        </button> 
        <p>Edit <code>src/App.jsx</code> and save to test HMR</p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;