import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ListingWizard() {
  //this listing scheme includes all fields needed for a listing
  const [formData, setFormData] = useState({  
    title: '',
    description: '',
    make: '',
    model: '',
    kilometers: '',
    modelyear: '',
    transmission: 'manual',
    fueltype: 'petrol',
    power: '',
    options: [],
    maintenanceHistory: [],
    issuesAndWear: [],
    exteriorImages: [],
    interiorImages: [],
    serviceDocuments: [],
    mechanicalImages: [],
    otherImages: [],
    thresholdPrice: '',
    endDate: '',
    userID: ''
  });
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);
  //load user date from localStorage
  useEffect(() => {
  const localUser = localStorage.getItem('user');
  if (localUser && localUser !== 'undefined' && localUser !== '') {
    try {
      const parsedUser = JSON.parse(localUser);
      if (parsedUser && (parsedUser.id || parsedUser._id)) {
        setUser(parsedUser);
        setFormData((prev) => ({
          ...prev,
          userID: parsedUser.id || parsedUser._id
        }));
      }
    } catch (e) {
      localStorage.removeItem('user');
      setUser(null);
    }
  }
}, []);


  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!user) {
      setMessage('You must be logged in to create a listing.');
      return;
    }
    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Car listing submitted successfully!');
        setFormData({
          title: '',
          description: '',
          make: '',
          model: '',
          kilometers: '',
          modelyear: '',
          transmission: 'manual',
          fueltype: 'petrol',
          power: '',
          options: [],
          maintenanceHistory: [],
          issuesAndWear: [],
          exteriorImages: [],
          interiorImages: [],
          serviceDocuments: [],
          mechanicalImages: [],
          otherImages: [],
          thresholdPrice: '',
          endDate: '',
          userID: user.id
        });
      } else {
        setMessage(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error('Error creating car listing:', error);
      setMessage('Failed to create car listing');
    }
  };
  if (!user) {
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h1>Please log in to create a car listing.</h1>
      </div>
    );
  }
  return (
    <>
    <h1 style={{ textAlign: 'center', marginTop: '2rem' }}>
        Hi from the ListingWizard! More things to come soon! Like this!
    </h1>
    <div>
      <h2 style={{ textAlign: 'center' }}>Create a Car Listing</h2>
      <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto' }}>
        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} required></textarea>
        <input name="make" placeholder="Make" value={formData.make} onChange={handleChange} required />
        <input name="model" placeholder="Model" value={formData.model} onChange={handleChange} required />
        <input name="kilometers" placeholder="Kilometers" type="number" value={formData.kilometers} onChange={handleChange} required />
        <input name="modelyear" placeholder="Model Year" type="number" value={formData.modelyear} onChange={handleChange} required />
        <select name="transmission" value={formData.transmission} onChange={handleChange}>
          <option value="manual">Manual</option>
          <option value="automatic">Automatic</option>
          <option value="other">Other</option>
        </select>
        <select name="fueltype" value={formData.fueltype} onChange={handleChange}>
          <option value="petrol">Petrol</option>
          <option value="diesel">Diesel</option>
          <option value="electric">Electric</option>
          <option value="hybrid">Hybrid</option>
        </select>
        <input name="power" placeholder="Power (in HP)" type="number" value={formData.power} onChange={handleChange} required />
        <input name="thresholdPrice" placeholder="Threshold Price" type="number" value={formData.thresholdPrice} onChange={handleChange} required />
        <input name="endDate" placeholder="End Date" type="date" value={formData.endDate} onChange={handleChange} required />
        <input name="userID" placeholder="User ID" value={formData.userID} onChange={handleChange} required />
        <button type="submit">Submit Listing</button>
        {message && <p>{message}</p>}
      </form>
    </div>
   </>
  );
}
export default ListingWizard;