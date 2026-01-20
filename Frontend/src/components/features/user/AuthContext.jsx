import { createContext, useContext, useState, useEffect } from 'react';
//import { Navigate } from 'react-router-dom';
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  //Test to remove localStorage everywhere
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true); //prevents flickering while checking token

  //Check if Token is valid and if there is a token
  useEffect(() => {
  const checkToken = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsAuthenticated(false);
      setUser(null); //clear user
      setLoading(false);
      return;
    }

    try { //Check if token is valid
      const res = await fetch('http://localhost:5001/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

        const data = await res.json();

      if (res.ok && data.user) {
        setIsAuthenticated(true);
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user)); // optional/ maybe remove later
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setUser(null)
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setIsAuthenticated(false);
      setUser(null)
    } finally {
      setLoading(false);
    }
  };
  checkToken();
}, []);

  /*
  const login = (token) => {
    localStorage.setItem('token', token);
    //localStorage.setItem('user', JSON.stringify(user));
    setToken(token); //set the new token
    setIsAuthenticated(true);
  };
  */

  const login = async (token) => {
    localStorage.setItem('token', token);
    setToken(token);

    try {
      const res = await fetch('http://localhost:5001/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (res.ok && data.user) {
        setUser(data.user); //get user from the backend
        localStorage.setItem('user', JSON.stringify(data.user));  //saves user also in local storage can maybe be removed
        setIsAuthenticated(true);
      } else {
        throw new Error('Failed to fetch user data.');
      }
    } catch (err) {
      console.error('Login user fetch failed:', err);
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setUser(null); 
      setToken(null)
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };


  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, loading, token, user }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
