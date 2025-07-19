import React, { useState, useEffect } from 'react';
import { TextField, Button, Alert, FormControl, InputLabel, Select, MenuItem, Box, Typography, Link, FormControlLabel, Checkbox, FormHelperText, Autocomplete } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../user/AuthContext';
import { CAR_MAKES, POPULAR_MAKES } from '../../../constants/carData';

function ListingWizard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();
  
  //declaring our constants or better our states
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
    location: '',
    userID: ''
  });
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [optionsInput, setOptionsInput] = useState('');
  const [issuesInput, setIssuesInput] = useState('');
  const [maintenanceHistory, setMaintenanceHistory] = useState([]);
  const [checked, setChecked] = useState(false);
  const [checkboxError, setCheckboxError] = useState('');
  const [isValidated, setIsValidated] = useState(false);
  const [uploadWarning, setUploadWarning] = useState('');
  const [imageFiles, setImageFiles] = useState({
    exteriorImages: [],
    interiorImages: [],
    serviceDocuments: [],
    mechanicalImages: [],
    otherImages: []
  });
  
  const [uploadedUrls, setUploadedUrls] = useState({
    exteriorImages: [],
    interiorImages: [],
    serviceDocuments: [],
    mechanicalImages: [],
    otherImages: []
  });
  
  const [uploadStates, setUploadStates] = useState({
    exteriorImages: { uploading: false, uploaded: false },
    interiorImages: { uploading: false, uploaded: false },
    serviceDocuments: { uploading: false, uploaded: false },
    mechanicalImages: { uploading: false, uploaded: false },
    otherImages: { uploading: false, uploaded: false }
  });

  // Drag and drop states
  const [dragStates, setDragStates] = useState({
    exteriorImages: false,
    interiorImages: false,
    serviceDocuments: false,
    mechanicalImages: false,
    otherImages: false
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login?redirect=sell');
    }
  }, [loading, isAuthenticated, navigate]);

  const carMakes = [
    // Show popular makes first (already sorted in carData.js)
    ...POPULAR_MAKES,
    // Then a separator
    "──────────",
    // Then all other makes sorted alphabetically
    ...CAR_MAKES.filter(make => !POPULAR_MAKES.includes(make)).sort()
  ];

  //constants to handle the maintenance histroy entry
  const handleMaintenanceChange = (idx, field, value) => {
    const updated = maintenanceHistory.map((entry, i) =>
        i === idx ? { ...entry, [field]: value } : entry
    );
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    // Reset validation state when maintenance entries change
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const addMaintenanceEntry = () => {
    const updated = [...maintenanceHistory, { date: '', description: '' }];
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    // Reset validation state when maintenance entries change
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const removeMaintenanceEntry = (idx) => {
    const updated = maintenanceHistory.filter((_, i) => i !== idx);
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    // Reset validation state when maintenance entries change
    if (isValidated) {
      setIsValidated(false);
    }
  };

  // Validation functions for numeric fields
  const validateWholeNumber = (value, fieldName, min = 0, max = null) => {
    if (!value || value.toString().trim() === '') {
      return null; // Don't show error for empty fields until user interacts
    }

    // Check for symbols and non-numeric characters
    if (!/^\d+$/.test(value.toString())) {
      return `${fieldName} must contain only whole numbers (no decimals, symbols, or letters).`;
    }

    const num = parseInt(value, 10);

    if (isNaN(num)) {
      return `${fieldName} must be a valid number.`;
    }

    if (num < min) {
      return `${fieldName} must be at least ${min}.`;
    }

    if (max !== null && num > max) {
      return `${fieldName} must not exceed ${max}.`;
    }

    return null; // Valid
  };

  const validateNumericField = (name, value) => {
    switch (name) {
      case 'kilometers':
        return validateWholeNumber(value, 'Kilometers', 0, 10000000);
      case 'modelyear':
        return validateWholeNumber(value, 'Model Year', 1886, new Date().getFullYear());
      case 'power':
        return validateWholeNumber(value, 'Power', 1, 2000);
      case 'thresholdPrice':
        return validateWholeNumber(value, 'Threshold Price', 0, 1000000);
      default:
        return null;
    }
  };

  // Check if any validation errors exist
  const hasValidationErrors = () => {
    return Object.values(validationErrors).some(error => error !== null && error !== '');
  };

  // Comprehensive validation check for all fields and image uploads
  const isFormFullyValid = () => {
    // Check form validation errors
    const formValidationErrors = validate();
    if (Object.keys(formValidationErrors).length > 0) return false;
    
    // Check numeric field validation errors
    if (hasValidationErrors()) return false;
    
    // Check checkbox
    if (!checked) return false;
    
    // Check required image uploads
    const requiredCategories = ['exteriorImages', 'interiorImages', 'serviceDocuments'];
    for (const category of requiredCategories) {
      if (imageFiles[category].length === 0) return false;
      if (!uploadStates[category].uploaded) return false;
    }
    
    // Check minimum image requirements
    if (imageFiles.exteriorImages.length < 10) return false;
    if (imageFiles.interiorImages.length < 10) return false;
    if (imageFiles.serviceDocuments.length < 1) return false;
    
    return true;
  };

  // two constants to upload images to cloudinary
  const uploadImage = async (file, category, idx) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      console.log(`[uploadImage] Uploading file for ${category} [${idx}]:`, file);
      const res = await fetch('http://localhost:5001/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`[uploadImage] Upload failed for ${category} [${idx}]: ${text}`);
      }
      const data = await res.json();
      if (!data.url) throw new Error(`[uploadImage] No URL returned for ${category} [${idx}]`);
      return data.url; // Cloudinary URL
    } catch (err) {
      console.error(`[uploadImage] Error uploading ${category} [${idx}]:`, err);
      throw err;
    }
  };
  const uploadImages = async (files, category) => {
    console.log(`[uploadImages] Uploading files for ${category}:`, files);
    const BATCH_SIZE = 3; // Upload 3 images at a time
    const urls = [];

    for (let i = 0; i < files.length; i += BATCH_SIZE) {
      const batch = files.slice(i, i + BATCH_SIZE);
      const batchPromises = batch.map(async (file, batchIndex) => {
        const fileIndex = i + batchIndex;
        try {
          const url = await uploadImage(file, category, fileIndex);
          return { success: true, url, index: fileIndex };
        } catch (err) {
          console.error(`Error uploading ${category} [${fileIndex}]:`, err);
          return { success: false, error: err.message, index: fileIndex, file };
        }
      });

      const batchResults = await Promise.all(batchPromises);

      // Process batch results
      for (const result of batchResults) {
        if (result.success) {
          urls.push(result.url);
        } else {
          // Retry failed upload once
          try {
            console.log(`[uploadImages] Retrying ${category} [${result.index}]`);
            const retryUrl = await uploadImage(result.file, category, result.index);
            urls.push(retryUrl);
          } catch (retryErr) {
            throw retryErr;
          }
        }
      }

    }

    return urls;
  };
  // function to count images and return a color later used for the traffic light circles
  const countImages = (count, min) => {
    if (count >= min) return 'green';
    if (count >= min / 2) return 'yellow';
    return 'red';
  };

  //handle image change for each category including allowed file types and error handling
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

  const processFiles = (files, category) => {
    const validFiles = [];
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setMessage(`Invalid file type for ${category}: ${file.name}. Only JPEG and PNG are allowed.`);
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length > 0) {
      setImageFiles(prev => ({
        ...prev,
        [category]: [...prev[category], ...validFiles]
      }));
      // Reset validation state when images change
      if (isValidated) {
        setIsValidated(false);
      }
      // Clear upload warning when images are added
      if (uploadWarning) {
        setUploadWarning('');
      }
    }
  };

  const handleImageChange = (e, category) => {
    const files = Array.from(e.target.files);
    processFiles(files, category);
  };

  // Drag and drop handlers
  const handleDragEnter = (e, category) => {
    e.preventDefault();
    e.stopPropagation();
    setDragStates(prev => ({ ...prev, [category]: true }));
  };

  const handleDragLeave = (e, category) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set drag state to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragStates(prev => ({ ...prev, [category]: false }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e, category) => {
    e.preventDefault();
    e.stopPropagation();
    setDragStates(prev => ({ ...prev, [category]: false }));

    const files = Array.from(e.dataTransfer.files);
    processFiles(files, category);
  };

  //with this constant we can remove uploaded images before submiting the form
  const handleRemoveImage = (category, idx) => {
    setImageFiles(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== idx)
    }));
    // Reset validation state when images are removed
    if (isValidated) {
      setIsValidated(false);
    }
    // Clear upload warning when images are removed
    if (uploadWarning) {
      setUploadWarning('');
    }
  };
  
  // Individual upload function for each section
  const handleUploadSection = async (category) => {
    const files = imageFiles[category];
    if (files.length === 0) {
      return;
    }
    
    try {
      setUploadStates(prev => ({
        ...prev,
        [category]: { uploading: true, uploaded: false }
      }));
      
      const urls = await uploadImages(files, category);
      
      setUploadedUrls(prev => ({
        ...prev,
        [category]: urls
      }));
      
      setUploadStates(prev => ({
        ...prev,
        [category]: { uploading: false, uploaded: true }
      }));
      
    } catch (error) {
      console.error(`Error uploading ${category}:`, error);
      setUploadStates(prev => ({
        ...prev,
        [category]: { uploading: false, uploaded: false }
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Update form data
    setFormData({
      ...formData,
      [name]: value
    });

    // Clear form errors
    setFormErrors({
      ...formErrors,
      [name]: ''
    });

    // Reset validation state when form changes
    if (isValidated) {
      setIsValidated(false);
    }

    // Real-time validation for numeric fields
    const numericFields = ['kilometers', 'modelyear', 'power', 'thresholdPrice'];
    if (numericFields.includes(name)) {
      const validationError = validateNumericField(name, value);
      setValidationErrors({
        ...validationErrors,
        [name]: validationError
      });
    }
  };

  const handleCheckboxChange = (e) => {
    setChecked(e.target.checked);
    if (e.target.checked) {
      setCheckboxError('');
    }
    // Reset validation state when checkbox changes
    if (isValidated) {
      setIsValidated(false);
    }
    // Clear upload warning when checkbox changes
    if (uploadWarning) {
      setUploadWarning('');
    }
  };
  //ref as reference to make scroll to error field possible
  const informationRef = useRef(null);
  const detailRefTop = useRef(null)
  const detailRefBottom = useRef(null)
  const pictureRef = useRef(null)
  const auctionRef = useRef(null)
  //validation function that enables error handling
  const validate = () => {
    const errors = {};
    if (!formData.title || formData.title.length < 5) {
      errors.title = 'Title must be at least 5 characters long.';
    }
    if (!formData.description || formData.description.length < 20) {
      errors.description = 'Description must be at least 20 characters long.';
    }
    if (!formData.make || formData.make.length < 2) {
      errors.make = 'Make must be at least 2 characters long.';
    }
    if (!formData.model || formData.model.length < 2) {
      errors.model = 'Model must be at least 2 character long.';
    }
    if (!formData.kilometers || isNaN(formData.kilometers) ||formData.kilometers <= 0) {
      errors.kilometers = 'Kilometers must be a positive number.';
    }
    if (!formData.modelyear || isNaN(formData.modelyear) || formData.modelyear < 1886 || formData.modelyear > new Date().getFullYear()) {
      errors.modelyear = 'Model year must be a valid year.';
    }
    if (!formData.power || isNaN(formData.power) || formData.power <= 0) {
      errors.power = 'Power must be a positive number.';
    }
    if (!formData.options || formData.options.length < 4) {
      errors.options = 'At least 4 options must be provided.';
    }

    if (formData.options && formData.options.length > 12) {
      errors.options = 'Maximum 12 options are allowed.';
    }

    if (formData.options && !formData.options.every(opt => opt.trim().length > 2)) {
      errors.options = 'Each option must be at least 3 characters long.';
    }
    if (formData.maintenanceHistory && formData.maintenanceHistory.length > 0) {
      // Check if all entries have both date and description
      const invalidEntries = formData.maintenanceHistory.filter(entry => {
        return !entry.date || !entry.description || entry.description.length < 5;
      });
      
      if (invalidEntries.length > 0) {
        errors.maintenanceHistory = 'Each maintenance entry must have a date and a description of at least 5 characters.';
      }
    }
    if (formData.issuesAndWear && formData.issuesAndWear.length > 0) {
      const invalidIssues = formData.issuesAndWear.filter(issue => {
        const trimmedLength = issue.trim().length;
        return trimmedLength < 5 || trimmedLength > 200;
      });
      if (invalidIssues.length > 0) {
        errors.issuesAndWear = 'The issue or wear section must be between 5 and 200 characters long.';
      }
    }
    if (!formData.endDate) {
      errors.endDate = 'End date is required.';
    }
    if (isNaN(formData.thresholdPrice)) {
      errors.thresholdPrice = 'Threshold price must be a positive number.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // If not validated yet, perform validation check
    if (!isValidated) {
      const errors = validate();
      setFormErrors(errors);
      
      // Check for errors and scroll to appropriate section
      if (errors.title || errors.description) {
        informationRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (errors.make || errors.model || errors.kilometers || errors.modelyear || errors.power) {
        detailRefTop.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (errors.options || errors.maintenanceHistory) {
        detailRefBottom.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      
      // Additional validation for maintenance history entries
      if (maintenanceHistory.length > 0) {
        const invalidMaintenance = maintenanceHistory.filter(entry => {
          return !entry.date || !entry.description || entry.description.trim().length < 5;
        });
        
        if (invalidMaintenance.length > 0) {
          setFormErrors(prev => ({ 
            ...prev, 
            maintenanceHistory: 'Each maintenance entry must have a date and a description of at least 5 characters.' 
          }));
          detailRefBottom.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
      }
      
      // Check image requirements
      if (imageFiles.exteriorImages.length < 10) {
        setFormErrors(prev => ({ ...prev, exteriorImages: 'At least 10 exterior images are required.' }));
        pictureRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (imageFiles.interiorImages.length < 10) {
        setFormErrors(prev => ({ ...prev, interiorImages: 'At least 10 interior images are required.' }));
        pictureRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (imageFiles.serviceDocuments.length < 1) {
        setFormErrors(prev => ({ ...prev, serviceDocuments: 'At least 1 service document is required.' }));
        pictureRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      
      // Check if images are uploaded
      const imageCategories = ['exteriorImages', 'interiorImages', 'serviceDocuments'];
      const missingUploads = [];
      
      for (const category of imageCategories) {
        if (imageFiles[category].length > 0 && !uploadStates[category].uploaded) {
          missingUploads.push(category);
        }
      }
      
      if (missingUploads.length > 0) {
        setUploadWarning(`Please upload images for the following categories before submitting: ${missingUploads.join(', ')}`);
        pictureRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      
      if (!checked) {
        setCheckboxError('You must agree to continue.');
        return;
      }
      
      if (errors.thresholdPrice || errors.endDate) {
        auctionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      
      if (Object.keys(errors).length > 0) {
        return;
      }
      
      // If all validation passes, mark as validated
      setIsValidated(true);
      setMessage('All fields validated successfully! You can now submit your listing.');
      setUploadWarning(''); // Clear upload warning
      return;
    }
    
    // If already validated, proceed with submission
    const errors = validate();
    setFormErrors(errors);

    //TODO: validate the token and its age instead of an user
    if (!user) {
      setMessage('You must be logged in to create a listing.');
      return;
    }


    try {
      setMessage('Submitting listing...');
      console.log('[handleSubmit] Using already uploaded URLs...');
      
      // Use already uploaded URLs instead of uploading during submit
      const payload = {
        ...formData,
        kilometers: Number(formData.kilometers),
        modelyear: Number(formData.modelyear),
        power: Number(formData.power),
        thresholdPrice: Number(formData.thresholdPrice),
        userID: user._id || user.id,
        // Capitalize first letter of each option
        options: formData.options.map(option => 
          option.charAt(0).toUpperCase() + option.slice(1)
        ),
        exteriorImages: uploadedUrls.exteriorImages,
        interiorImages: uploadedUrls.interiorImages,
        serviceDocuments: uploadedUrls.serviceDocuments,
        mechanicalImages: uploadedUrls.mechanicalImages,
        otherImages: uploadedUrls.otherImages,
        verificationStatus: 'pending',
        location: user.location || {
          city: 'Garching',
          postalCode: '85748',
          country: 'Germany'
        }
      };
      console.log('[handleSubmit] Submitting payload:', payload);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5001/api/cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },

        body: JSON.stringify(payload)
      });
      let data;
      try {
        data = await response.json();
      } catch (err) {
        // If response is not JSON, show the raw text
        const text = await response.text();
        setMessage('Server error: ' + text);
        return;
      }

      // After correct response reset all submitted values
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
          userID: '',
          verififactionStatus: 'pending'
        });
        setIsValidated(false);
        setImageFiles({
          exteriorImages: [],
          interiorImages: [],
          serviceDocuments: [],
          mechanicalImages: [],
          otherImages: []
        });
        setUploadedUrls({
          exteriorImages: [],
          interiorImages: [],
          serviceDocuments: [],
          mechanicalImages: [],
          otherImages: []
        });
        setUploadStates({
          exteriorImages: { uploading: false, uploaded: false },
          interiorImages: { uploading: false, uploaded: false },
          serviceDocuments: { uploading: false, uploaded: false },
          mechanicalImages: { uploading: false, uploaded: false },
          otherImages: { uploading: false, uploaded: false }
        });
        setOptionsInput('');
        setIssuesInput('');
        setChecked(false);
        setMaintenanceHistory([]);
        setFormErrors({});
        setValidationErrors({});
        setCheckboxError('');
        setMessage('');
        setUploadWarning('');
      } else {
        setMessage(`Error: ${data.message || response.statusText}`);
      }
    } catch (error) {
      console.error('Error creating car listing:', error);
      setMessage('Failed to create car listing');
    }
  };

  // Component for drag and drop upload area
  const DropZone = ({ category, title, minImages, children }) => {
    const isDragging = dragStates[category];
    const uploadState = uploadStates[category];
    const hasImages = imageFiles[category].length > 0;

    return (
        <Box
            mb={2}
            borderRadius={2}
            border={2}
            borderColor={isDragging ? 'black' : 'grey.300'}
            bgcolor={isDragging ? 'action.hover' : 'transparent'}
            p={2}
            onDragEnter={(e) => handleDragEnter(e, category)}
            onDragLeave={(e) => handleDragLeave(e, category)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, category)}
            sx={{
              transition: 'all 0.2s ease-in-out',
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'grey.600',
                bgcolor: 'action.hover'
              }
            }}
        >
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="subtitle1">{title} {minImages && `(min. ${minImages})`}</Typography>
            {isDragging && (
                <Typography variant="body2" color="company.main" fontWeight="bold">
                  Drop images here!
                </Typography>
            )}
          </Box>

          <Box mb={2}>
            <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleImageChange(e, category)}
                style={{ marginBottom: '8px' }}
            />
            <Typography variant="body2" color="text.secondary">
              or drag and drop images here
            </Typography>
          </Box>

          {/* Upload Button */}
          {hasImages && (
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleUploadSection(category)}
                disabled={uploadState.uploading || uploadState.uploaded}
                sx={{
                  bgcolor: uploadState.uploaded ? 'success.main' : 'black',
                  '&:hover': {
                    bgcolor: uploadState.uploaded ? 'success.main' : '#333333'
                  },
                  '&:disabled': {
                    bgcolor: uploadState.uploaded ? 'success.main' : 'grey.400',
                    color: uploadState.uploaded ? 'white' : 'grey.600',
                    cursor: 'not-allowed'
                  }
                }}
              >
                {uploadState.uploading ? 'Uploading...' : 
                 uploadState.uploaded ? 'Uploaded ✓' : 
                 `Upload ${imageFiles[category].length} image${imageFiles[category].length === 1 ? '' : 's'}`}
              </Button>
              {uploadState.uploaded && (
                <Typography variant="body2" color="success.main" fontWeight="bold">
                  {uploadedUrls[category].length} images uploaded successfully
                </Typography>
              )}
            </Box>
          )}

          {children}
        </Box>
    );
  };

  // Show loading while auth is being checked
  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h1>Loading...</h1>
      </div>
    );
  }

  return (
      <>
        <h1 style={{ textAlign: 'center', marginTop: '2rem' }}>
          Ready to sell your car? List it now!
        </h1>

        <div>
          <h2 style={{ textAlign: 'center' }}>Create a Car Listing</h2>
          <form onSubmit={handleSubmit} noValidate style={{ maxWidth: '600px', margin: '0 auto' }}>
            {/* Box for Basic Information */}
            <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Typography variant="h6" mb={2}>Basic Information</Typography>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} mr={2} ref={informationRef}>
                  <Typography variant="caption" fontWeight="bold">A short, catchy title for your listing.</Typography>
                </Box>
                <TextField
                    name="title"
                    label="Title *"
                    value={formData.title}
                    onChange={handleChange}
                    error={!!formErrors.title}
                    helperText={formErrors.title}
                    fullWidth
                    sx={{ ml: 2 }}
                />
              </Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Describe your car in detail.</Typography>
                </Box>
                <TextField
                    name="description"
                    label="Description *"
                    value={formData.description}
                    onChange={handleChange}
                    multiline
                    rows={3}
                    error={!!formErrors.description}
                    helperText={formErrors.description}
                    fullWidth
                    sx={{ ml: 2 }}
                />
              </Box>
            </Box>
            <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Typography variant="h5" mb={0}>Car Details</Typography>
              <Typography variant="h7" mb={4}>Add all facts and features of your car.</Typography>
              <Box display="flex" alignItems="center" mb={2} ref={detailRefTop}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Make</Typography>
                </Box>
                <Autocomplete
                    options={carMakes}
                    value={formData.make}
                    onChange={(event, newValue) => {
                      // Don't allow selection of the separator
                      if (newValue === "──────────") return;

                      setFormData({
                        ...formData,
                        make: newValue || ''
                      });
                      setFormErrors({
                        ...formErrors,
                        make: ''
                      });
                      // Reset validation state when make changes
                      if (isValidated) {
                        setIsValidated(false);
                      }
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Make *"
                            error={!!formErrors.make}
                            helperText={formErrors.make}
                        />
                    )}
                    renderOption={(props, option) => {
                      // Render separator differently
                      if (option === "──────────") {
                        return (
                            <Box
                                key={option}
                                sx={{
                                  borderTop: 1,
                                  borderColor: 'divider',
                                  mx: 1,
                                  mt: 1,
                                  pointerEvents: 'none',
                                  color: 'text.secondary',
                                  fontSize: '0.75rem',
                                  textAlign: 'center',
                                  py: 0.5
                                }}
                            >
                              All Makes
                            </Box>
                        );
                      }

                      // Highlight popular makes
                      const isPopular = POPULAR_MAKES.includes(option);
                      return (
                          <Box
                              component="li"
                              {...props}
                              key={option}
                              sx={{
                                fontWeight: isPopular ? 'bold' : 'normal',
                                color: 'text.primary', // All options in black
                              }}
                          >
                            {option}
                          </Box>
                      );
                    }}
                    freeSolo
                    filterOptions={(options, params) => {
                      const inputValue = params.inputValue.toLowerCase();

                      // If no input, show all options
                      if (!inputValue) return options;

                      // Filter options based on input
                      const filtered = options.filter(option =>
                          option !== "──────────" &&
                          option.toLowerCase().includes(inputValue)
                      );

                      // Add custom option if no exact match and not "Other"
                      const hasExactMatch = filtered.some(option =>
                          option.toLowerCase() === inputValue
                      );

                      if (!hasExactMatch && inputValue !== 'other' && inputValue.length > 1) {
                        filtered.push(`Add "${params.inputValue}"`);
                      }

                      return filtered;
                    }}
                    ListboxProps={{
                      style: {
                        maxHeight: 200, // Limit height
                        overflow: 'auto' // Make scrollable
                      }
                    }}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Model</Typography>
                </Box>
                <TextField
                    name="model"
                    label="Model *"
                    value={formData.model}
                    onChange={handleChange}
                    error={!!formErrors.model}
                    helperText={formErrors.model}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="flex-start" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Current mileage on the odometer</Typography>
                </Box>
                <TextField
                    name="kilometers"
                    label="Kilometers *"
                    type="text"
                    value={formData.kilometers}
                    onChange={handleChange}
                    error={!!formErrors.kilometers || !!validationErrors.kilometers}
                    helperText={validationErrors.kilometers || formErrors.kilometers}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="flex-start" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Year the vehicle was manufactured</Typography>
                </Box>
                <TextField
                    name="modelyear"
                    label="Model Year *"
                    type="text"
                    value={formData.modelyear}
                    onChange={handleChange}
                    error={!!formErrors.modelyear || !!validationErrors.modelyear}
                    helperText={validationErrors.modelyear || formErrors.modelyear}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">What kind of transmission does your car have?</Typography>
                </Box>
                <FormControl fullWidth>
                  <InputLabel id="transmission-label">Transmission</InputLabel>
                  <Select
                      labelId="transmission-label"
                      name="transmission"
                      value={formData.transmission}
                      label="Transmission"
                      onChange={handleChange}
                  >
                    <MenuItem value="manual">Manual</MenuItem>
                    <MenuItem value="automatic">Automatic</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Fuel Type</Typography>
                </Box>
                <FormControl fullWidth>
                  <InputLabel id="fueltype-label">Fuel Type</InputLabel>
                  <Select
                      labelId="fueltype-label"
                      name="fueltype"
                      value={formData.fueltype}
                      label="Fuel Type"
                      onChange={handleChange}
                  >
                    <MenuItem value="petrol">Petrol</MenuItem>
                    <MenuItem value="diesel">Diesel</MenuItem>
                    <MenuItem value="electric">Electric</MenuItem>
                    <MenuItem value="hybrid">Hybrid</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box display="flex" alignItems="flex-start" mb={2}>
                <Box width={200} mr={2}>
                  <Typography variant="caption" fontWeight="bold">Engine power in horsepower</Typography>
                </Box>
                <TextField
                    name="power"
                    label="Power (in HP) *"
                    type="text"
                    value={formData.power}
                    onChange={handleChange}
                    error={!!formErrors.power || !!validationErrors.power}
                    helperText={validationErrors.power || formErrors.power}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="center" mb={2} ref={detailRefBottom}>
                <Box width={200} >
                  <Typography variant="caption" mb={1}><b>Options</b></Typography> <br />
                  <Typography variant="caption">Provide a list of options included in your car.</Typography>
                </Box>
                <TextField
                    name="options"
                    label="Options (comma seperated) *"
                    value={optionsInput}
                    onChange={e => {
                      setOptionsInput(e.target.value);
                      setFormData({
                        ...formData,
                        options: e.target.value.split(',').map(opt => opt.trim()).filter(Boolean)
                      });
                      // Reset validation state when options change
                      if (isValidated) {
                        setIsValidated(false);
                      }
                    }}
                    multiline
                    rows={3}
                    error={!!formErrors.options}
                    helperText={formErrors.options}
                    fullWidth
                    sx={{ ml: 2 }}
                />
              </Box>

              <Box fullWidth display="flex"  flexDirection="column" mb={2}>
                <Typography variant="subtitle2"><b>Maintenance History Entry</b><br/></Typography>
                <Typography variant="caption">Add a date and description of the maintenance work done on your car.</Typography>
              </Box>
              {maintenanceHistory.map((entry, idx) => (
                  <Box display="flex" alignItems="center" mb={2} gap={2} key={idx} width={900}minWidth={900} maxWidth={900}>
                    <TextField
                        label="Date"
                        type="date"
                        required
                        value={entry.date}
                        onChange={e => handleMaintenanceChange(idx, 'date', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        sx={{ ml: 2, width: 190 }} // Set width here

                    />
                    <TextField
                        label="Description"
                        required
                        value={entry.description}
                        error={!!formErrors.maintenanceHistory}
                        helperText={formErrors.maintenanceHistory}
                        onChange={e => handleMaintenanceChange(idx, 'description', e.target.value)}
                        sx={{ ml: 2, width: 210 }}
                    />
                    <Button variant="contained" color="company"sx={{
                      mb: 3, py: 1, fontWeight: 'bold', color: '#fff'}} onClick={() => removeMaintenanceEntry(idx)}>Remove</Button>
                  </Box>
              ))}
              <Button
                  color="company"
                  variant="contained"
                  sx={{
                    mb: 3, py: 1, fontWeight: 'bold', color: '#fff'
                  }}
                  onClick={addMaintenanceEntry}
                  disabled={maintenanceHistory.length >= 12}
              >Add Maintenance Entry</Button>
              <Box display="flex" alignItems="center" mb={2}>
                <Box width={200} >
                  <Typography variant="caption" mb={1}><b>Issues & Wear</b></Typography> <br />
                  <Typography variant="caption">Provide a list of any issues and wear known for this car.</Typography>
                </Box>
                <TextField
                    name="issuesAndWear"
                    label="Issues & Wear"
                    value={issuesInput}
                    onChange={e => {
                      setIssuesInput(e.target.value);
                      setFormData({
                        ...formData,
                        issuesAndWear: e.target.value.split(',').map(item => item.trim()).filter(Boolean)
                      });
                      // Reset validation state when issues change
                      if (isValidated) {
                        setIsValidated(false);
                      }
                    }}
                    multiline
                    rows={3}
                    error={!!formErrors.issuesAndWear}
                    helperText={formErrors.issuesAndWear}
                    fullWidth
                    sx={{ ml: 2 }}
                />
              </Box>
            </Box>
            {/*Upload pictures of your car; shows threshold with traffic light colors for each category, preview of pictures and ability to remove pictures*/}
            <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Typography variant="h5" mb={0}>Upload Pictures</Typography>
              <Typography variant="caption" mb={8}>
                Here you can upload images from your car. They represent your listing and have to meet CarHammer's quality standards.If they don't meet our standards the listing won't be accepted. You have to take pictures from exterior, interior and pictures of certificates.
                For each of those categories a certain amount of pictures is required. For further information see:
                <Link href='#'>CarHammer image guide</Link> <br />
              </Typography>

              {/* Upload Status Section */}
              <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.400" bgcolor="grey.50">
                <Typography variant="h6" mb={2}>Upload Status</Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  {Object.entries(uploadStates).map(([category, state]) => {
                    const categoryNames = {
                      exteriorImages: 'Exterior Images',
                      interiorImages: 'Interior Images',
                      serviceDocuments: 'Service Documents',
                      mechanicalImages: 'Mechanical Images',
                      otherImages: 'Other Images'
                    };
                    
                    const hasFiles = imageFiles[category].length > 0;
                    const statusColor = state.uploaded ? 'success.main' : 
                                      state.uploading ? 'warning.main' : 
                                      hasFiles ? 'primary.main' : 'grey.400';
                    
                    const statusText = state.uploaded ? 'Uploaded ✓' : 
                                     state.uploading ? 'Uploading...' : 
                                     hasFiles ? 'Ready to upload' : 'No files selected';
                    
                    return (
                      <Box key={category} display="flex" alignItems="center" justifyContent="space-between" py={0.5}>
                        <Typography variant="body2" fontWeight="medium">
                          {categoryNames[category]} ({imageFiles[category].length} files)
                        </Typography>
                        <Typography variant="body2" color={statusColor} fontWeight="bold">
                          {statusText}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
                {uploadWarning && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    {uploadWarning}
                  </Alert>
                )}
              </Box>

              {/*"check the amount of images you uploaded"*/}
              <Box display="flex"  mt={5} alignItems="center" justifyContent="center" mb={2} ref={pictureRef}>
                <Box display="flex" alignItems="center" flexWrap="wrap">
                  <Box minWidth={50} >
                    <Typography variant="subtitle2" mt={1} mr={1}>Exterior<br />Images</Typography>
                  </Box>
                  <Box display="flex" flexDirection="column" mr={2} mb={0} alignItems="center" justifyContent="center">
                    <Box witdh={50} height={50} borderRadius="50%" border={4} borderColor={countImages(imageFiles.exteriorImages.length, 10)} display="flex" mb={0.5} alignItems="center" justifyContent="center" sx={{aspectRatio: '1/1'}}>
                    </Box>
                    <Typography variant="caption">{imageFiles.exteriorImages.length}/ 10</Typography>
                  </Box>
                </Box>
                <Box display="flex" alignItems="center" flexWrap="wrap">
                  <Box minWidth={50} >
                    <Typography variant="subtitle2" mt={1} mr={1}>Interior<br />Images</Typography>
                  </Box>
                  <Box display="flex" flexDirection="column" mr={2} mb={0} alignItems="center" justifyContent="center">
                    <Box witdh={50} height={50} borderRadius="50%" border={4} borderColor={countImages(imageFiles.interiorImages.length, 10)} display="flex" mb={0.5} alignItems="center" justifyContent="center" sx={{aspectRatio: '1/1'}}>
                    </Box>
                    <Typography variant="caption">{imageFiles.interiorImages.length}/ 10</Typography>
                  </Box>
                </Box>
                <Box display="flex" alignItems="center" flexWrap="wrap">
                  <Box minWidth={50} >
                    <Typography variant="subtitle2" mt={1} mr={1}>Service<br />Documents</Typography>
                  </Box>
                  <Box display="flex" flexDirection="column" mr={2} mb={0} alignItems="center" justifyContent="center">
                    <Box witdh={50} height={50} borderRadius="50%" border={4} borderColor={countImages(imageFiles.serviceDocuments.length, 1)} display="flex" mb={0.5} alignItems="center" justifyContent="center" sx={{aspectRatio: '1/1'}}>
                    </Box>
                    <Typography variant="caption">{imageFiles.serviceDocuments.length}/ 1</Typography>
                  </Box>
                </Box>
              </Box>

              <DropZone category="exteriorImages" title="Exterior Images" minImages={10}>
                <Box mb={2} p={2} bgcolor="rgba(255, 235, 59, 0.3)" borderRadius={1}>
                  <Typography variant="body2" color="text.primary" fontWeight="medium">
                    Note: The first exterior image will be used as the primary display picture for your listing
                  </Typography>
                </Box>
                <Box display="flex" flexWrap="wrap" mt={1}>
                  {imageFiles.exteriorImages.map((file, idx) => (
                      <Box key={idx} position="relative" display="inline-block" mr={1} mb={1}>
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            style={{ 
                              width: 80, 
                              height: 80, 
                              objectFit: 'cover', 
                              borderRadius: 4,
                              border: idx === 0 ? '3px solid #1976d2' : 'none'
                            }}
                        />
                        {idx === 0 && (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              bgcolor: 'rgba(25, 118, 210, 0.9)',
                              color: 'white',
                              textAlign: 'center',
                              fontSize: '0.6rem',
                              fontWeight: 'bold',
                              py: 0.5,
                              borderRadius: '0 0 4px 4px'
                            }}
                          >
                            PRIMARY
                          </Box>
                        )}
                        <Button
                            size="small"
                            onClick={() => handleRemoveImage('exteriorImages', idx)}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              minWidth: 0,
                              width: 24,
                              height: 24,
                              padding: 0,
                              bgcolor: 'rgba(255,255,255,0.7)',
                              color: 'red',
                              fontWeight: 'bold',
                              zIndex: 1,
                            }}
                        >
                          ×
                        </Button>
                      </Box>
                  ))}
                </Box>
                {formErrors.exteriorImages && (
                    <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                      {formErrors.exteriorImages}
                    </Typography>
                )}
              </DropZone>

              <DropZone category="interiorImages" title="Interior Images" minImages={10}>
                <Box display="flex" flexWrap="wrap" mt={1}>
                  {imageFiles.interiorImages.map((file, idx) => (
                      <Box key={idx} position="relative" display="inline-block" mr={1} mb={1}>
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                        />
                        <Button
                            size="small"
                            onClick={() => handleRemoveImage('interiorImages', idx)}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              minWidth: 0,
                              width: 24,
                              height: 24,
                              padding: 0,
                              bgcolor: 'rgba(255,255,255,0.7)',
                              color: 'red',
                              fontWeight: 'bold',
                              zIndex: 1,
                            }}
                        >
                          ×
                        </Button>
                      </Box>
                  ))}
                </Box>
                {formErrors.interiorImages && (
                    <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                      {formErrors.interiorImages}
                    </Typography>
                )}
              </DropZone>

              <DropZone category="serviceDocuments" title="Service Documents" minImages={1}>
                <Box display="flex" flexWrap="wrap" mt={1}>
                  {imageFiles.serviceDocuments.map((file, idx) => (
                      <Box key={idx} position="relative" display="inline-block" mr={1} mb={1}>
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                        />
                        <Button
                            size="small"
                            onClick={() => handleRemoveImage('serviceDocuments', idx)}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              minWidth: 0,
                              width: 24,
                              height: 24,
                              padding: 0,
                              bgcolor: 'rgba(255,255,255,0.7)',
                              color: 'red',
                              fontWeight: 'bold',
                              zIndex: 1,
                            }}
                        >
                          ×
                        </Button>
                      </Box>
                  ))}
                </Box>
                {formErrors.serviceDocuments && (
                    <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                      {formErrors.serviceDocuments}
                    </Typography>
                )}
              </DropZone>

              <DropZone category="mechanicalImages" title="Mechanical Images" minImages={null}>
                <Box display="flex" flexWrap="wrap" mt={1}>
                  {imageFiles.mechanicalImages.map((file, idx) => (
                      <Box key={idx} position="relative" display="inline-block" mr={1} mb={1}>
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                        />
                        <Button
                            size="small"
                            onClick={() => handleRemoveImage('mechanicalImages', idx)}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              minWidth: 0,
                              width: 24,
                              height: 24,
                              padding: 0,
                              bgcolor: 'rgba(255,255,255,0.7)',
                              color: 'red',
                              fontWeight: 'bold',
                              zIndex: 1,
                            }}
                        >
                          ×
                        </Button>
                      </Box>
                  ))}
                </Box>
              </DropZone>

              <DropZone category="otherImages" title="Other Images" minImages={null}>
                <Box display="flex" flexWrap="wrap" mt={1}>
                  {imageFiles.otherImages.map((file, idx) => (
                      <Box key={idx} position="relative" display="inline-block" mr={1} mb={1}>
                        <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                        />
                        <Button
                            size="small"
                            onClick={() => handleRemoveImage('otherImages', idx)}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              right: 0,
                              minWidth: 0,
                              width: 24,
                              height: 24,
                              padding: 0,
                              bgcolor: 'rgba(255,255,255,0.7)',
                              color: 'red',
                              fontWeight: 'bold',
                              zIndex: 1,
                            }}
                        >
                          ×
                        </Button>
                      </Box>
                  ))}
                </Box>
              </DropZone>
            </Box>

            <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Typography variant="h5" mb={1}>Auction Details</Typography>
              <Typography variant="h7" mb={1}>Configure your English Auction</Typography>
              <Box display="flex" alignItems="flex-start" mb={2} mt={2} ref={auctionRef}>
                <Box width={200} mr={2} pt={2}>
                  <Typography variant="caption" fontWeight="bold">Minimum acceptable bid amount</Typography>
                </Box>
                <TextField
                    name="thresholdPrice"
                    label="Threshold Price *"
                    type="text"
                    value={formData.thresholdPrice}
                    onChange={handleChange}
                    error={!!formErrors.thresholdPrice || !!validationErrors.thresholdPrice}
                    helperText={validationErrors.thresholdPrice || formErrors.thresholdPrice}
                    fullWidth
                />
              </Box>
              <Box display="flex" alignItems="flex-start" mb={2}>
                <Box width={200} mr={2} pt={2}>
                  <Typography variant="caption" fontWeight="bold">When your auction should end</Typography>
                </Box>
                <TextField
                    name="endDate"
                    label="End Date *"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange}
                    error={!!formErrors.endDate}
                    helperText={formErrors.endDate}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                />
              </Box>
            </Box>
            <Box display="flex"mt={2} mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Box mt={2} flex="1" alignItems="center" textAlign="left" mb={2}>
                {/* checkbox with Link to terms and conditions */}
                <FormControl error={!!checkboxError}>
                  <FormControlLabel
                      control={<Checkbox checked={checked} onChange={handleCheckboxChange} />}
                      label={
                        <span>
                          I agree to the{' '}
                          <Link href="/terms-and-conditions" target="_blank" rel="noopener">
                            terms and conditions
                          </Link>
                        </span>
                      }
                  />
                  {checkboxError && (
                      <FormHelperText>{checkboxError}</FormHelperText>
                  )}
                </FormControl>
              </Box>
              <Box flex="" alignItems="right" textAlign="right" mb={2}>
                <Button
                    type="submit"
                    variant="contained"
                    disabled={hasValidationErrors()}
                    sx={{
                      mt: 2, mb: 1, py: 1.5, fontWeight: 'bold', color: '#fff',
                      bgcolor: isValidated ? 'success.main' : 'error.main',
                      '&:hover': { 
                        bgcolor: isValidated ? 
                          (theme) => alpha(theme.palette.success.main, 0.85) : 
                          (theme) => alpha(theme.palette.error.main, 0.85)
                      },
                      '&:disabled': {
                        bgcolor: 'grey.400',
                        color: 'grey.600',
                        cursor: 'not-allowed'
                      },
                    }}>
                  {isValidated ? 'Submit Listing' : 'Check Listing'}
                </Button>
              </Box>
            </Box>
            {(Object.values(formErrors).some(Boolean) || hasValidationErrors()) && (
                <Typography color="error" sx={{ mt: 2 }}>
                  Please correct the highlighted errors above.
                </Typography>
            )}
            {hasValidationErrors() && (
                <Typography color="warning.main" sx={{ mt: 1, fontSize: '0.875rem' }}>
                  Submit button disabled: Please enter valid whole numbers only (no decimals, symbols, or letters).
                </Typography>
            )}
            {message && <Typography mb={5}><Alert severity={message.startsWith('Error') ? 'error' : 'success'}>{message}</Alert></Typography>}
          </form>
        </div>
      </>
  );
}
export default ListingWizard;