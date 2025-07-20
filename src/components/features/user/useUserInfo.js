import { useState, useEffect } from 'react';

//Auth
import { useAuth } from '../../features/user/AuthContext'; 
const API_BASE = 'http://localhost:5001/api';

export default function useUserInfo() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    location: {
      city: '',
      postalCode: '',
      country: ''
    }
  });
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [pwForm, setPwForm] = useState({ oldPassword: '', confirmPassword: '' , newPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const { token  } = useAuth(); //instead of localStorage.getitem("Token") 
  //Upload Profile Picture
  const [uploading, setUploading] = useState(false); //Loading screen
  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', 'profile'); //saves it into the profile folder
    //loading
    setUploading(true); // Start
    setSaveMessage('Picture will be uploaded...');

    try {
      const res = await fetch('http://localhost:5001/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      const imageUrl = data.url;

      
      const userRes = await fetch('http://localhost:5001/api/me', {
        
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profile_picture: imageUrl }),
      });

      const errorText = await userRes.text();
      console.log('PATCH /me Response:', errorText);

      if (!userRes.ok) throw new Error('Profile picture could not be saved.');

      // User-Objekt im State aktualisieren
      setUser((prev) => prev ? { ...prev, profile_picture: imageUrl } : prev);
      setSaveMessage('Profile picture updated!');
      setTimeout(() => setSaveMessage(''), 2000);

    } catch (err) {
      alert('Error during upload: ' + err.message);
    } finally {
    setUploading(false); // End
    setTimeout(() => setSaveMessage(''), 3000);}
  };

  //remove picture
const handleRemoveProfilePic = async () => {
  //const token = localStorage.getItem('token');
  if (!token) return alert('No token found.');

  try {
    const res = await fetch(`${API_BASE}/me/remove-picture`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) throw new Error('Error when removing the image.');

    setUser(prev => prev ? { ...prev, profile_picture: '' } : prev);
    setSaveMessage('Profile picture deleted!');
    setTimeout(() => setSaveMessage(''), 2000);
  } catch (err) {
    alert('Errors during deletion: ' + err.message);
  }
};
  
  
  useEffect(() => {
    const fetchUser = async () => {
      const localUser = localStorage.getItem('user'); //can be replaces by 
      if (localUser) {
        try {
          const u = JSON.parse(localUser);
          setUser(u);
          setForm({
            firstName: u.first_name || '',
            lastName: u.last_name || '',
            username: u.username || '',
            email: u.email || '',
            location: {
              city: u.location?.city || '',
              postalCode: u.location?.postalCode || '',
              country: u.location?.country || ''
            }
          });
        } catch {
          localStorage.removeItem('user');
        }
      }

      //const token = localStorage.getItem('token');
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
          localStorage.setItem('user', JSON.stringify(data.user)); //update local storage
          setUser(data.user);
          setForm({
            firstName: data.user.first_name || '',
            lastName: data.user.last_name || '',
            username: data.user.username || '',
            email: data.user.email || '',
            location: {
              city: data.user.location?.city || '',
              postalCode: data.user.location?.postalCode || '',
              country: data.user.location?.country || ''
            }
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

  const handleSaveChanges = async (currentPassword = null) => {
    //If nothing changes 
    if (
    form.firstName === user.first_name &&
    form.lastName === user.last_name &&
    form.location?.city === user.location?.city &&
    form.location?.postalCode === user.location?.postalCode &&
    form.location?.country === user.location?.country &&
    form.email === user.email
  ) {
    setSaveMessage("You don't have any changes.");
    setTimeout(() => setSaveMessage(''),1000);
    return;
  } 
  
    
    setError('');
    //const token = localStorage.getItem('token');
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
  email: form.email,
  location: {
    city: form.location.city,
    postal_code: form.location.postalCode,
    country: form.location.country,
  },
  ...(form.email !== user.email && currentPassword //if then creates curretpassword from dialog
    ? { current_password: currentPassword }
    : {})
}),
      });
      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, first_name: form.firstName, last_name: form.lastName, email: form.email, location: form.location }); //update the side without refresh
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
    //const token = localStorage.getItem('token');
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
    //const token = localStorage.getItem('token');
    if (!token) {
      setPwError('No token found.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
  setPwError("New passwords do not match.");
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
        setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
        return true;
      } else {
        setPwError(data.message || 'Password change failed.');
        return false;
      }
    } catch {
      setPwError('Server error.');
      return false;
    }
  };
  const handleChangeLocation = (e) => {
    const { name, value } = e.target;
    if (name === 'city' || name === 'postalCode' || name === 'country') {
      setForm((prev) => ({
        ...prev,
        location: { ...prev.location, [name]: value },
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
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
    setSaveMessage,
    handleProfilePicChange,
    handleRemoveProfilePic, //Upload Picture
    handleChangeLocation,
    uploading,
  };
}