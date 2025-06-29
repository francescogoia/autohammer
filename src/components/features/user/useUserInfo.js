import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5001/api';

export default function useUserInfo() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
  });
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  
  useEffect(() => {
    const fetchUser = async () => {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const u = JSON.parse(localUser);
          setUser(u);
          setForm({
            firstName: u.first_name || '',
            lastName: u.last_name || '',
            username: u.username || '',
            email: u.email || '',
          });
        } catch {
          localStorage.removeItem('user');
        }
      }

      const token = localStorage.getItem('token');
      if (!token) {
        setError('No token found. Please log in.');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setForm({
            firstName: data.user.first_name || '',
            lastName: data.user.last_name || '',
            username: data.user.username || '',
            email: data.user.email || '',
          });
        } else {
          setError(data.error || 'Unknown error');
        }
      } catch {
        setError('Server error');
      }
    };

    fetchUser();
  }, []);

  const handleSaveChanges = async () => {
    setError('');
    const token = localStorage.getItem('token');
    if (!token) {
      setError('No token found.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          first_name: form.firstName,
          last_name: form.lastName,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, first_name: form.firstName, last_name: form.lastName });
        setSaveMessage('Changes saved successfully.');
        setTimeout(() => setSaveMessage(''), 2000);
      } else {
        setError(data.message || 'Update failed.');
      }
    } catch {
      setError('Server error.');
    }
  };

  const handleDeleteAccount = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('No token found.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/me`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else {
        const data = await res.json();
        alert(data.message || 'Account deletion failed.');
      }
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Server error. Please try again later.');
    }
  };

  const handleChangePassword = async () => {
    setPwError('');
    setPwSuccess('');
    const token = localStorage.getItem('token');
    if (!token) {
      setPwError('No token found.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/me/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (res.ok) {
        setPwSuccess('Password changed successfully.');
        setPwForm({ oldPassword: '', newPassword: '' });
      } else {
        setPwError(data.message || 'Password change failed.');
      }
    } catch {
      setPwError('Server error.');
    }
  };

  return {
    user,
    form,
    setForm,
    error,
    saveMessage,
    handleSaveChanges,
    handleDeleteAccount,
    pwForm,
    setPwForm,
    handleChangePassword,
    pwError,
    pwSuccess,
    setPwSuccess,
    setPwError,
  };
}