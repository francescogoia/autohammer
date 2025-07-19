// Validation utility functions for listing creation

export const validateListingForm = (formData, uploadedUrls) => {
  const errors = {};

  // Basic information validation
  if (!formData.title || formData.title.length < 5) {
    errors.title = 'Title must be at least 5 characters';
  }
  
  if (!formData.description || formData.description.length < 20) {
    errors.description = 'Description must be at least 20 characters';
  }
  
  if (!formData.make) {
    errors.make = 'Make is required';
  }
  
  if (!formData.model || formData.model.length < 2) {
    errors.model = 'Model must be at least 2 characters';
  }
  
  if (!formData.kilometers || formData.kilometers < 0) {
    errors.kilometers = 'Kilometers must be a positive number';
  }
  
  if (!formData.modelyear || formData.modelyear < 1900 || formData.modelyear > new Date().getFullYear() + 1) {
    errors.modelyear = `Model year must be between 1900 and ${new Date().getFullYear() + 1}`;
  }
  
  if (!formData.power || formData.power < 1) {
    errors.power = 'Power must be at least 1 PS';
  }
  
  if (!formData.location || formData.location.length < 3) {
    errors.location = 'Location must be at least 3 characters';
  }
  
  if (!formData.thresholdPrice || formData.thresholdPrice < 100) {
    errors.thresholdPrice = 'Starting price must be at least €100';
  }
  
  if (!formData.endDate) {
    errors.endDate = 'Auction end date is required';
  } else {
    const endDate = new Date(formData.endDate);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    if (endDate < minDate) {
      errors.endDate = 'Auction must end at least 24 hours from now';
    }
  }

  // Options validation (4-12 comma-separated values)
  if (!formData.options || formData.options.length < 4) {
    errors.options = 'Please provide at least 4 features';
  } else if (formData.options.length > 12) {
    errors.options = 'Maximum 12 features allowed';
  } else {
    // Check if each option has at least 4 characters
    const invalidOptions = formData.options.filter(option => {
      return option.trim().length < 3;
    });
    
    if (invalidOptions.length > 0) {
      errors.options = 'Each option must contain at least 3 characters';
    }
  }

  // Issues & Wear validation (required field, 5-200 characters)
  if (!formData.issuesAndWear || formData.issuesAndWear.length === 0) {
    errors.issuesAndWear = 'Issues & Wear is required';
  } else {
    // Join all issues into a single string to check total length
    const issuesText = formData.issuesAndWear.join(', ').trim();
    if (issuesText.length < 5) {
      errors.issuesAndWear = 'Issues & Wear must be at least 5 characters';
    } else if (issuesText.length > 200) {
      errors.issuesAndWear = 'Issues & Wear must not exceed 200 characters';
    }
  }

  // Maintenance history validation
  if (formData.maintenanceHistory && formData.maintenanceHistory.length > 0) {
    const invalidEntries = formData.maintenanceHistory.filter(entry => {
      return !entry.date || !entry.description || entry.description.length < 5;
    });
    
    if (invalidEntries.length > 0) {
      errors.maintenanceHistory = 'Each maintenance entry must have a date and a description of at least 5 characters.';
    }
  }

  // Image upload validation
  const missingCategories = [];
  if (!uploadedUrls.exteriorImages || uploadedUrls.exteriorImages.length === 0) {
    missingCategories.push('exteriorImages');
  }
  if (!uploadedUrls.interiorImages || uploadedUrls.interiorImages.length === 0) {
    missingCategories.push('interiorImages');
  }
  if (!uploadedUrls.serviceDocuments || uploadedUrls.serviceDocuments.length === 0) {
    missingCategories.push('serviceDocuments');
  }
  
  if (missingCategories.length > 0) {
    errors.images = `Please upload images for the following categories before submitting: ${missingCategories.join(', ')}`;
  }

  return errors;
};

export const formatOptionsForSubmission = (options) => {
  return options.map(option => 
    option.charAt(0).toUpperCase() + option.slice(1)
  );
};

export const parseOptionsInput = (optionsInput) => {
  return optionsInput
    .split(',')
    .map(option => option.trim())
    .filter(option => option.length > 0);
};

export const parseIssuesInput = (issuesInput) => {
  return issuesInput
    .split(',')
    .map(issue => issue.trim())
    .filter(issue => issue.length > 0);
};