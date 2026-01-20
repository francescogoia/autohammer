import { Box, Typography, TextField, Button, Chip } from '@mui/material';
import { useState } from 'react';

const MultiStringFilter = ({
    title,
    values = [],
    onValuesChange,
    onConfirm,
    onCancel,
    filterRef,
    placeholder = "Type and press Enter"
}) => {
    const [currentInput, setCurrentInput] = useState('');

    // Secure input sanitization function
    const sanitizeInput = (value) => {
        if (!value || typeof value !== 'string') return '';
        
        return value
            .replace(/[<>'"&]/g, '') // Remove HTML/script injection characters
            .replace(/[^\w\s-]/g, '') // Allow alphanumeric, spaces, and hyphens
            .substring(0, 50) // Limit to 50 characters
            .replace(/\s+/g, ' '); // Replace multiple spaces with single space
    };

    const handleInputChange = (event) => {
        const sanitizedValue = sanitizeInput(event.target.value);
        setCurrentInput(sanitizedValue);
    };

    const handleKeyPress = (event) => {
        if (event.key === 'Enter' && currentInput) {
            addValue();
        }
    };

    const addValue = () => {
        if (currentInput && !values.includes(currentInput)) {
            const newValues = [...values, currentInput];
            onValuesChange(newValues);
            setCurrentInput('');
        }
    };

    const removeValue = (valueToRemove) => {
        const newValues = values.filter(value => value !== valueToRemove);
        onValuesChange(newValues);
    };

    const handleConfirm = () => {
        // Add current input if it exists
        if (currentInput && !values.includes(currentInput)) {
            const finalValues = [...values, currentInput];
            onConfirm(finalValues);
        } else {
            onConfirm(values);
        }
        setCurrentInput('');
    };

    const handleCancel = () => {
        setCurrentInput('');
        onCancel();
    };

    return (
        <Box 
            ref={filterRef}
            sx={{
                position: 'absolute',
                top: '100%',
                left: 0,
                mt: 1,
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                minWidth: 320,
                p: 2,
                border: '1px solid',
                borderColor: 'grey.300',
                borderRadius: 1,
                bgcolor: 'white',
                boxShadow: 2
            }}
        >
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                {title}
            </Typography>
            
            <TextField
                size="small"
                placeholder={placeholder}
                value={currentInput}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                sx={{
                    '& .MuiOutlinedInput-root': {
                        '&.Mui-focused fieldset': {
                            borderColor: 'black'
                        }
                    }
                }}
            />
            
            {values.length > 0 && (
                <Box sx={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: 0.5,
                    mt: 1,
                    p: 1,
                    bgcolor: 'grey.50',
                    borderRadius: 1,
                    maxHeight: 120,
                    overflowY: 'auto'
                }}>
                    {values.map((value, index) => (
                        <Chip
                            key={index}
                            label={value}
                            onDelete={() => removeValue(value)}
                            size="small"
                            variant="outlined"
                            sx={{
                                backgroundColor: 'white',
                                '& .MuiChip-deleteIcon': {
                                    fontSize: '16px'
                                }
                            }}
                        />
                    ))}
                </Box>
            )}
            
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                Type values and press Enter to add multiple filters
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Button
                    variant="contained"
                    size="small"
                    onClick={handleConfirm}
                    sx={{
                        flex: 1,
                        bgcolor: 'black',
                        color: 'white',
                        fontSize: '0.75rem',
                        '&:hover': {
                            bgcolor: '#333'
                        }
                    }}
                >
                    Apply
                </Button>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={handleCancel}
                    sx={{
                        flex: 1,
                        fontSize: '0.75rem',
                        color: 'grey.600',
                        borderColor: 'grey.400'
                    }}
                >
                    Cancel
                </Button>
            </Box>
        </Box>
    );
};

export default MultiStringFilter;