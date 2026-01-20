import React from 'react';
import { Box, Button, Typography, Alert, Link } from '@mui/material';

const ImageUploadSection = ({
  imageFiles,
  uploadStates,
  uploadedUrls,
  dragStates,
  formErrors,
  uploadWarning,
  pictureRef,
  onImageChange,
  onUploadSection,
  onRemoveImage,
  onDragEnter,
  onDragLeave,
  onDragOver,
  onDrop,
  onReorderImages
}) => {
  
  // DropZone component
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
        onDragEnter={(e) => onDragEnter(e, category)}
        onDragLeave={(e) => onDragLeave(e, category)}
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, category)}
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
            onChange={(e) => onImageChange(e, category)}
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
              onClick={() => onUploadSection(category)}
              disabled={
                uploadState.uploading || 
                uploadState.uploaded || 
                (minImages && imageFiles[category].length < minImages)
              }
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
            {minImages && imageFiles[category].length < minImages && !uploadState.uploaded && (
              <Typography variant="body2" color="warning.main" fontWeight="medium">
                Need {minImages - imageFiles[category].length} more image{minImages - imageFiles[category].length === 1 ? '' : 's'}
              </Typography>
            )}
          </Box>
        )}

        {children}
      </Box>
    );
  };

  // Image preview component
  const ImagePreview = ({ category, isPrimary = false }) => {
    const handleDragStart = (e, index) => {
      e.dataTransfer.setData('text/plain', index);
      e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, dropIndex) => {
      e.preventDefault();
      const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
      
      if (dragIndex !== dropIndex) {
        const newImages = [...imageFiles[category]];
        const draggedImage = newImages[dragIndex];
        newImages.splice(dragIndex, 1);
        newImages.splice(dropIndex, 0, draggedImage);
        
        // Call the reorder function passed from parent
        onReorderImages(category, newImages);
      }
    };

    return (
      <Box display="flex" flexWrap="wrap" mt={1}>
        {imageFiles[category].map((file, idx) => (
          <Box 
            key={`${category}-${idx}`} 
            position="relative" 
            display="inline-block" 
            mr={1} 
            mb={1}
            draggable
            onDragStart={(e) => handleDragStart(e, idx)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, idx)}
            sx={{
              cursor: 'move',
              '&:hover': {
                opacity: 0.8
              }
            }}
          >
            <img
              src={URL.createObjectURL(file)}
              alt="preview"
              style={{ 
                width: 80, 
                height: 80, 
                objectFit: 'cover', 
                borderRadius: 4,
                border: isPrimary && idx === 0 ? '3px solid #1976d2' : '1px solid #ddd',
                pointerEvents: 'none' // Prevent image from interfering with drag
              }}
            />
            {isPrimary && idx === 0 && (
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
                  borderRadius: '0 0 4px 4px',
                  pointerEvents: 'none'
                }}
              >
                PRIMARY
              </Box>
            )}
            <Button
              size="small"
              onClick={() => onRemoveImage(category, idx)}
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
            {/* Drag handle indicator */}
            <Box
              sx={{
                position: 'absolute',
                top: 2,
                left: 2,
                width: 16,
                height: 16,
                bgcolor: 'rgba(0,0,0,0.6)',
                color: 'white',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 'bold',
                zIndex: 1,
              }}
            >
              ⋮⋮
            </Box>
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <Box mb={3} p={2} border={1} borderRadius={2} borderColor="grey.300" ref={pictureRef}>
      <Typography variant="h5" mb={1}>Upload Pictures</Typography>
      <Typography variant="h7" mb={3}>
        Add images to showcase your car in the best light. <Link href="/PictureGuide" target="_blank" rel="noopener">View image guide</Link>
      </Typography>

      {/* Upload Status Section */}
      <Box mb={3} p={2} bgcolor="grey.50" borderRadius={1}>
        <Typography variant="h6" mb={2}>Upload Status</Typography>
        <Box display="flex" flexWrap="wrap" gap={2}>
          {['exteriorImages', 'interiorImages', 'serviceDocuments'].map(category => {
            const uploadState = uploadStates[category];
            const fileCount = imageFiles[category].length;
            const minRequired = category === 'serviceDocuments' ? 1 : 10;
            
            return (
              <Box key={category} display="flex" alignItems="center" gap={1}>
                <Box
                  width={20}
                  height={20}
                  borderRadius="50%"
                  bgcolor={uploadState.uploaded ? 'success.main' : 
                           uploadState.uploading ? 'warning.main' : 
                           fileCount >= minRequired ? 'info.main' : 'error.main'}
                />
                <Typography variant="body2">
                  {category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  {uploadState.uploaded ? ' ✓' : 
                   uploadState.uploading ? ' Uploading...' : 
                   ` (${fileCount}/${minRequired})`}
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


      {/* Exterior Images */}
      <DropZone category="exteriorImages" title="Exterior Images" minImages={10}>
        <Box mb={2} p={2} bgcolor="rgba(255, 235, 59, 0.3)" borderRadius={1}>
          <Typography variant="body2" color="text.primary" fontWeight="medium">
            Note: The first exterior image will be used as the primary display picture for your listing. Use drag and drop to reorder images.
          </Typography>
        </Box>
        <ImagePreview category="exteriorImages" isPrimary={true} />
        {formErrors.exteriorImages && (
          <Typography color="error" variant="caption" sx={{ mt: 1 }}>
            {formErrors.exteriorImages}
          </Typography>
        )}
      </DropZone>

      {/* Interior Images */}
      <DropZone category="interiorImages" title="Interior Images" minImages={10}>
        <ImagePreview category="interiorImages" />
        {formErrors.interiorImages && (
          <Typography color="error" variant="caption" sx={{ mt: 1 }}>
            {formErrors.interiorImages}
          </Typography>
        )}
      </DropZone>

      {/* Service Documents */}
      <DropZone category="serviceDocuments" title="Service Documents" minImages={1}>
        <ImagePreview category="serviceDocuments" />
        {formErrors.serviceDocuments && (
          <Typography color="error" variant="caption" sx={{ mt: 1 }}>
            {formErrors.serviceDocuments}
          </Typography>
        )}
      </DropZone>

      {/* Mechanical Images */}
      <DropZone category="mechanicalImages" title="Mechanical Images" minImages={null}>
        <ImagePreview category="mechanicalImages" />
      </DropZone>

      {/* Other Images */}
      <DropZone category="otherImages" title="Other Images" minImages={null}>
        <ImagePreview category="otherImages" />
      </DropZone>
    </Box>
  );
};

export default ImageUploadSection;