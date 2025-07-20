import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../user/AuthContext';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';

// Components
import BasicInformationSection from './components/BasicInformationSection';
import CarDetailsSection from './components/CarDetailsSection';
import MaintenanceHistorySection from './components/MaintenanceHistorySection';
import ImageUploadSection from './components/ImageUploadSection';
import AuctionDetailsSection from './components/AuctionDetailsSection';
import SubmitSection from './components/SubmitSection';

// Utilities
import { 
  validateListingForm, 
  formatOptionsForSubmission, 
  parseOptionsInput, 
  parseIssuesInput 
} from './utils/listingValidation';

function ListingWizard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();
  const stripeOnboardingComplete = !!(user && user.stripeOnboardingComplete);

  // Form state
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

  // UI state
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
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Image state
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

  const [dragStates, setDragStates] = useState({
    exteriorImages: false,
    interiorImages: false,
    serviceDocuments: false,
    mechanicalImages: false,
    otherImages: false
  });

  // Refs for scrolling
  const informationRef = useRef(null);
  const detailRefTop = useRef(null);
  const detailRefBottom = useRef(null);
  const pictureRef = useRef(null);
  const auctionRef = useRef(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login?redirect=sell');
    }
  }, [loading, isAuthenticated, navigate]);

  // Update form data when user data becomes available
  useEffect(() => {
    if (user && !loading) {
      setFormData(prevData => ({
        ...prevData,
        location: user.location || '',
        userID: user.id || user._id || ''
      }));
    }
  }, [user, loading]);

  // Validation functions
  const validateWholeNumber = (value, fieldName, min = 0, max = null) => {
    if (!value || value.toString().trim() === '') {
      return null;
    }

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

    return null;
  };

  const validateNumericField = (name, value) => {
    switch (name) {
      case 'kilometers':
        return validateWholeNumber(value, 'Kilometers', 0, 10000000);
      case 'modelyear':
        return validateWholeNumber(value, 'Model Year', 1886, new Date().getFullYear());
      case 'power':
        return validateWholeNumber(value, 'Power', 1, 2000);
      default:
        return null;
    }
  };

  const hasValidationErrors = () => {
    return Object.keys(validationErrors).length > 0;
  };

  // Image upload functions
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
      return data.url;
    } catch (err) {
      console.error(`[uploadImage] Error uploading ${category} [${idx}]:`, err);
      throw err;
    }
  };

  const uploadImages = async (files, category) => {
    console.log(`[uploadImages] Uploading files for ${category}:`, files);
    const BATCH_SIZE = 3;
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

      for (const result of batchResults) {
        if (result.success) {
          urls.push(result.url);
        } else {
          console.log(`[uploadImages] Retrying ${category} [${result.index}]`);
          const retryUrl = await uploadImage(result.file, category, result.index);
          urls.push(retryUrl);
        }
      }
    }

    return urls;
  };


  // File processing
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
      if (isValidated) {
        setIsValidated(false);
      }
      if (uploadWarning) {
        setUploadWarning('');
      }
    }
  };

  // Event handlers
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    setFormErrors({
      ...formErrors,
      [name]: ''
    });

    if (isValidated) {
      setIsValidated(false);
    }

    const numericFields = ['kilometers', 'modelyear', 'power'];
    if (numericFields.includes(name)) {
      const validationError = validateNumericField(name, value);
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        if (validationError) {
          newErrors[name] = validationError;
        } else {
          delete newErrors[name];
        }
        return newErrors;
      });
    }
  };

  const handleMakeChange = (event, newValue) => {
    if (newValue === "──────────") return;

    setFormData({
      ...formData,
      make: newValue || ''
    });
    setFormErrors({
      ...formErrors,
      make: ''
    });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const handleOptionsChange = (e) => {
    setOptionsInput(e.target.value);
    setFormData({
      ...formData,
      options: parseOptionsInput(e.target.value)
    });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const handleIssuesChange = (e) => {
    setIssuesInput(e.target.value);
    setFormData({
      ...formData,
      issuesAndWear: parseIssuesInput(e.target.value)
    });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const handleMaintenanceChange = (idx, field, value) => {
    const updated = maintenanceHistory.map((entry, i) =>
      i === idx ? { ...entry, [field]: value } : entry
    );
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const addMaintenanceEntry = () => {
    const updated = [...maintenanceHistory, { date: '', description: '' }];
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const removeMaintenanceEntry = (idx) => {
    const updated = maintenanceHistory.filter((_, i) => i !== idx);
    setMaintenanceHistory(updated);
    setFormData({ ...formData, maintenanceHistory: updated });
    if (isValidated) {
      setIsValidated(false);
    }
  };

  const handleCheckboxChange = (e) => {
    setChecked(e.target.checked);
    if (e.target.checked) {
      setCheckboxError('');
    }
    if (isValidated) {
      setIsValidated(false);
    }
    if (uploadWarning) {
      setUploadWarning('');
    }
  };

  // Image handlers
  const handleImageChange = (e, category) => {
    const files = Array.from(e.target.files);
    processFiles(files, category);
  };

  const handleDragEnter = (e, category) => {
    e.preventDefault();
    e.stopPropagation();
    setDragStates(prev => ({ ...prev, [category]: true }));
  };

  const handleDragLeave = (e, category) => {
    e.preventDefault();
    e.stopPropagation();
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

  const handleRemoveImage = (category, idx) => {
    const uploadState = uploadStates[category];
    
    // If images have been uploaded, also remove the corresponding URL
    if (uploadState.uploaded && uploadedUrls[category].length > idx) {
      setUploadedUrls(prev => ({
        ...prev,
        [category]: prev[category].filter((_, i) => i !== idx)
      }));
    }
    
    setImageFiles(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== idx)
    }));
    
    if (isValidated) {
      setIsValidated(false);
    }
    if (uploadWarning) {
      setUploadWarning('');
    }
  };

  const handleReorderImages = (category, newImages) => {
    const oldImages = imageFiles[category];
    const uploadState = uploadStates[category];
    
    // If images have been uploaded, we need to reorder the URLs to match
    if (uploadState.uploaded && uploadedUrls[category].length > 0) {
      const reorderedUrls = newImages.map(newFile => {
        const oldIndex = oldImages.findIndex(oldFile => oldFile === newFile);
        return uploadedUrls[category][oldIndex];
      });
      
      setUploadedUrls(prev => ({
        ...prev,
        [category]: reorderedUrls
      }));
    }
    
    setImageFiles(prev => ({
      ...prev,
      [category]: newImages
    }));
    
    if (isValidated) {
      setIsValidated(false);
    }
  };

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

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isValidated) {
      // Validation phase
      const errors = validateListingForm(formData, uploadedUrls);
      console.log("[handleSubmit] Validation errors:", errors);
      console.log("User location:", user ? user.location : 'No user location');
      console.log("Form data:", formData);
      setFormErrors(errors);
      
      // Check for validation errors and scroll to first error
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
      if (errors.images) {
        setUploadWarning(errors.images);
        pictureRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (errors.endDate) {
        auctionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      if (!checked) {
        setCheckboxError('You must agree to continue.');
        return;
      }

      if (Object.keys(errors).length > 0) {
        return;
      }

      // Clear all error states when validation passes
      setFormErrors({});
      setValidationErrors({});
      setIsValidated(true);
      setMessage('All fields validated successfully! You can now submit your listing.');
      setUploadWarning('');
      return;
    }
    
    // Submission phase
    const errors = validateListingForm(formData, uploadedUrls);
    console.log("[handleSubmit] Submission errors:", errors);
    setFormErrors(errors);

    if (!user) {
      setMessage('You must be logged in to create a listing.');
      return;
    }

    try {
      setMessage('Submitting listing...');
      console.log('[handleSubmit] Using already uploaded URLs...');
      
      const payload = {
        ...formData,
        kilometers: Number(formData.kilometers),
        modelyear: Number(formData.modelyear),
        power: Number(formData.power),
        thresholdPrice: Number(formData.thresholdPrice),
        userID: user._id || user.id,
        options: formatOptionsForSubmission(formData.options),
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
      } catch {
        const text = await response.text();
        setMessage('Server error: ' + text);
        return;
      }

      if (response.ok) {
        setShowSuccessModal(true);
        // Reset all form state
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
          
          <BasicInformationSection
            formData={formData}
            formErrors={formErrors}
            informationRef={informationRef}
            onFormChange={handleChange}
          />

          <CarDetailsSection
            formData={formData}
            formErrors={formErrors}
            validationErrors={validationErrors}
            optionsInput={optionsInput}
            issuesInput={issuesInput}
            detailRefTop={detailRefTop}
            detailRefBottom={detailRefBottom}
            onFormChange={handleChange}
            onMakeChange={handleMakeChange}
            onOptionsChange={handleOptionsChange}
            onIssuesChange={handleIssuesChange}
          />

          <MaintenanceHistorySection
            maintenanceHistory={maintenanceHistory}
            formErrors={formErrors}
            onMaintenanceChange={handleMaintenanceChange}
            onAddMaintenanceEntry={addMaintenanceEntry}
            onRemoveMaintenanceEntry={removeMaintenanceEntry}
          />

          <ImageUploadSection
            imageFiles={imageFiles}
            uploadStates={uploadStates}
            uploadedUrls={uploadedUrls}
            dragStates={dragStates}
            formErrors={formErrors}
            uploadWarning={uploadWarning}
            pictureRef={pictureRef}
            onImageChange={handleImageChange}
            onUploadSection={handleUploadSection}
            onRemoveImage={handleRemoveImage}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onReorderImages={handleReorderImages}
          />

          <AuctionDetailsSection
            formData={formData}
            formErrors={formErrors}
            validationErrors={validationErrors}
            auctionRef={auctionRef}
            onFormChange={handleChange}
          />

          <SubmitSection
            checked={checked}
            checkboxError={checkboxError}
            isValidated={isValidated}
            hasValidationErrors={hasValidationErrors}
            message={message}
            formErrors={formErrors}
            onCheckboxChange={handleCheckboxChange}
            onSubmit={handleSubmit}
            stripeOnboardingComplete={stripeOnboardingComplete}
          />
        </form>
      </div>

      {/* Success Modal */}
      <Dialog
        open={showSuccessModal}
        onClose={() => {}} // Prevent closing by clicking outside
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            textAlign: 'center'
          }
        }}
      >
        <DialogTitle sx={{ pt: 4, pb: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CheckCircle sx={{ fontSize: 60, color: 'success.main' }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
              Listing Submitted Successfully!
            </Typography>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ pb: 2 }}>
          <Typography variant="body1" sx={{ mb: 2, color: 'text.secondary', lineHeight: 1.6 }}>
            Thank you for submitting your car listing! Our administrators will review your listing shortly and it will be published once approved.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
            You'll receive an email notification when your listing goes live.
          </Typography>
        </DialogContent>
        
        <DialogActions sx={{ justifyContent: 'center', pb: 4 }}>
          <Button 
            variant="contained" 
            size="large"
            onClick={() => {
              setShowSuccessModal(false);
              navigate('/');
            }}
            sx={{ 
              minWidth: 120,
              bgcolor: 'primary.main',
              '&:hover': {
                bgcolor: 'primary.dark'
              }
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ListingWizard;