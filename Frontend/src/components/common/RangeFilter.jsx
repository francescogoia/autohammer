import { Box, Typography, TextField, Button } from '@mui/material';

const RangeFilter = ({
    title,
    range,
    onRangeChange,
    onConfirm,
    onReset,
    rangeRef,
    minPlaceholder = "Min",
    maxPlaceholder = "Max",
    inputProps = { min: 0, step: 1000 },
    unit = ""
}) => {
    const handleKeyDown = (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            onConfirm();
        }
    };
    return (
        <Box 
            ref={rangeRef}
            sx={{
                position: 'absolute',
                top: '100%',
                left: 0,
                mt: 1,
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                minWidth: 280,
                p: 2,
                border: '1px solid',
                borderColor: 'grey.300',
                borderRadius: 1,
                bgcolor: 'white',
                boxShadow: 2
            }}
        >
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                {title} {unit && `(${unit})`}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                    size="small"
                    type="number"
                    placeholder={minPlaceholder}
                    value={range.min}
                    onChange={(e) => onRangeChange('min', e.target.value)}
                    onKeyDown={handleKeyDown}
                    inputProps={inputProps}
                    sx={{ 
                        width: 120,
                        '& .MuiInputBase-input': {
                            fontSize: '0.875rem',
                            padding: '8px 12px'
                        },
                        '& .MuiOutlinedInput-root': {
                            '&.Mui-focused fieldset': {
                                borderColor: 'black'
                            }
                        }
                    }}
                />
                <Typography variant="body2">-</Typography>
                <TextField
                    size="small"
                    type="number"
                    placeholder={maxPlaceholder}
                    value={range.max}
                    onChange={(e) => onRangeChange('max', e.target.value)}
                    onKeyDown={handleKeyDown}
                    inputProps={inputProps}
                    sx={{ 
                        width: 120,
                        '& .MuiInputBase-input': {
                            fontSize: '0.875rem',
                            padding: '8px 12px'
                        },
                        '& .MuiOutlinedInput-root': {
                            '&.Mui-focused fieldset': {
                                borderColor: 'black'
                            }
                        }
                    }}
                />
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Button
                    variant="contained"
                    size="small"
                    onClick={onConfirm}
                    disabled={!range.min && !range.max}
                    sx={{
                        flex: 1,
                        bgcolor: 'black',
                        color: 'white',
                        fontSize: '0.75rem',
                        '&:hover': {
                            bgcolor: '#333'
                        },
                        '&:disabled': {
                            bgcolor: 'grey.300',
                            color: 'grey.500'
                        }
                    }}
                >
                    Apply
                </Button>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={onReset}
                    sx={{
                        flex: 1,
                        fontSize: '0.75rem',
                        color: 'grey.600',
                        borderColor: 'grey.400'
                    }}
                >
                    Reset
                </Button>
            </Box>
        </Box>
    );
};

export default RangeFilter;