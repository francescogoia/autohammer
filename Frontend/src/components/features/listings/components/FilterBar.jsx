import { Box, Button, Typography, FormControl, InputLabel, Select, MenuItem, Collapse, TextField, Slider, Alert, IconButton } from '@mui/material';
import { useEffect } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import RangeFilter from '../../../common/RangeFilter';
import SortMenu from './SortMenu';

const FilterBar = ({
                       showFilters,
                       filters,
                       ranges,
                       visibility,
                       refs,
                       onFilterChange,
                       onResetFilters,
                       rangeHandlers,
                       locationHandlers = {},
                       locationState = { zipCode: '', radius: '10' },
                       setVisibility,
                       // Filter errors
                       filterErrors = [],
                       onClearFilterErrors = () => {},
                       // Sorting props
                       sortOption = 'Ending soonest',
                       sortOptions = [],
                       sortLoading = false,
                       onSortSelect = () => {}
                   }) => {
    // Click-outside handling - Simplified using a loop
    useEffect(() => {
        const handleClickOutside = (event) => {
            const filterMappings = [
                { filter: 'priceRange', button: 'priceButton' },
                { filter: 'yearRange', button: 'yearButton' },
                { filter: 'kilometersRange', button: 'kilometersButton' },
                { filter: 'powerRange', button: 'powerButton' },
                { filter: 'locationFilter', button: 'locationButton' }
            ];

            filterMappings.forEach(({ filter, button }) => {
                if (refs[filter]?.current && !refs[filter].current.contains(event.target) &&
                    refs[button]?.current && !refs[button].current.contains(event.target)) {
                    setVisibility(prev => ({ ...prev, [filter]: false }));
                }
            });
        };

        const hasOpenFilters = Object.values(visibility).some(Boolean);
        if (hasOpenFilters) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [visibility, refs, setVisibility]);


    const formatFilterDisplay = (filterValue, type) => {
        if (!filterValue) return null;

        const formatRange = (value, prefix = '', suffix = '') => {
            if (value.includes('-')) {
                const [min, max] = value.split('-');
                return `${prefix}${min} - ${prefix}${max}${suffix}`;
            } else if (value.includes('+')) {
                return `${prefix}${value.replace('+', '')}+${suffix}`;
            } else {
                const defaultMin = type === 'year' ? '1900' : '0';
                return `${prefix}${defaultMin} - ${prefix}${value}${suffix}`;
            }
        };

        switch (type) {
            case 'price':
                return formatRange(filterValue, '€');
            case 'year':
                return formatRange(filterValue);
            case 'kilometers':
                return formatRange(filterValue, '', ' KM');
            case 'power':
                return formatRange(filterValue, '', ' HP');
            case 'location':
                return filterValue;
            default:
                return filterValue;
        }
    };

    const renderFilterButton = (filterName, ref, onClick, displayText) => (
        <Button
            ref={ref}
            variant="outlined"
            size="small"
            onClick={onClick}
            sx={{
                minWidth: 140,
                height: 40,
                justifyContent: 'space-between',
                textTransform: 'none',
                color: 'text.primary',
                borderColor: 'grey.400',
                bgcolor: 'white',
                '&:hover': {
                    bgcolor: 'grey.50',
                    borderColor: 'grey.600'
                }
            }}
        >
            <Typography variant="body2">
                {formatFilterDisplay(filters[filterName], filterName) || displayText}
            </Typography>
            <Box sx={{ ml: 1, fontSize: '0.75rem' }}>▼</Box>
        </Button>
    );

    const renderRegularFilter = (filterName, options) => {
        const selectedValues = filters[filterName] ? filters[filterName].split(',') : [];

        const handleMultiSelectChange = (event) => {
            const value = event.target.value;
            const selectedArray = typeof value === 'string' ? value.split(',') : value;
            const filterString = selectedArray.length > 0 ? selectedArray.join(',') : '';
            onFilterChange(filterName, filterString);
        };

        return (
            <FormControl
                size="small"
                sx={{
                    minWidth: 140,
                    '& .MuiOutlinedInput-root': {
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'black'
                        }
                    }
                }}
            >
                <InputLabel id={`${filterName}-label`} sx={{ fontSize: '0.95rem' }}>
                    {filterName.charAt(0).toUpperCase() + filterName.slice(1)}
                </InputLabel>
                <Select
                    labelId={`${filterName}-label`}
                    multiple
                    value={selectedValues}
                    label={filterName.charAt(0).toUpperCase() + filterName.slice(1)}
                    onChange={handleMultiSelectChange}
                    renderValue={(selected) => {
                        if (selected.length === 0) return '';
                        if (selected.length === 1) return selected[0];
                        return `${selected[0]}, ${selected[1]}${selected.length > 2 ? '...' : ''}`;
                    }}
                    sx={{
                        '& .MuiSelect-icon': {
                            color: 'black'
                        }
                    }}
                >
                    {options.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        );
    };


    // Simplified filter configuration
    const filterConfigs = {
        price: {
            title: "Set Price Range",
            unit: "€",
            placeholder: { min: "Min", max: "Max" },
            inputProps: { min: 0, step: 1000 }
        },
        year: {
            title: "Set Year Range",
            placeholder: { min: "Min Year", max: "Max Year" },
            inputProps: { min: 1900, max: new Date().getFullYear(), step: 1 }
        },
        kilometers: {
            title: "Set Kilometers Range",
            unit: "KM",
            placeholder: { min: "Min KM", max: "Max KM" },
            inputProps: { min: 0, step: 1000 }
        },
        power: {
            title: "Set Power Range",
            unit: "HP",
            placeholder: { min: "Min HP", max: "Max HP" },
            inputProps: { min: 0, step: 10 }
        }
    };

    const filterOptions = {
        transmission: [
            { value: 'Manual', label: 'Manual' },
            { value: 'Automatic', label: 'Automatic' },
            { value: 'Semi-automatic', label: 'Semi-automatic' }
        ],
        fuel: [
            { value: 'Petrol', label: 'Petrol' },
            { value: 'Diesel', label: 'Diesel' },
            { value: 'Electric', label: 'Electric' },
            { value: 'Hybrid', label: 'Hybrid' }
        ]
    };

    const renderFilter = (filterName) => {
        const config = filterConfigs[filterName];

        if (config) {
            // Range filters
            return (
                <>
                    {renderFilterButton(filterName, refs[`${filterName}Button`], rangeHandlers[filterName].handleDropdownClick, filterName.charAt(0).toUpperCase() + filterName.slice(1))}
                    {visibility[`${filterName}Range`] && (
                        <RangeFilter
                            title={config.title}
                            unit={config.unit}
                            range={ranges[filterName]}
                            onRangeChange={rangeHandlers[filterName].handleChange}
                            onConfirm={rangeHandlers[filterName].handleConfirm}
                            onReset={rangeHandlers[filterName].handleReset}
                            rangeRef={refs[`${filterName}Range`]}
                            minPlaceholder={config.placeholder.min}
                            maxPlaceholder={config.placeholder.max}
                            inputProps={config.inputProps}
                        />
                    )}
                </>
            );
        } else if (filterName === 'location') {
            // Location filter
            return (
                <>
                    {renderFilterButton('location', refs.locationButton, locationHandlers?.handleDropdownClick || (() => {}), 'Location')}
                    {visibility.locationFilter && (
                        <Box
                            ref={refs.locationFilter}
                            sx={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                zIndex: 1000,
                                bgcolor: 'white',
                                border: '1px solid',
                                borderColor: 'grey.300',
                                borderRadius: 1,
                                boxShadow: 2,
                                p: 2,
                                minWidth: 280,
                                mt: 0.5
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                                Set Location
                            </Typography>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                                    Zip Code
                                </Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    placeholder="Enter zip code"
                                    value={locationState.zipCode}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (/^\d{0,5}$/.test(value)) {
                                            locationHandlers?.handleLocationChange?.(value);
                                        }
                                    }}
                                    inputProps={{
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*',
                                        maxLength: 5
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                borderColor: 'black'
                                            }
                                        }
                                    }}
                                />
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                                    Radius: {locationState.radius} km
                                </Typography>
                                <Slider
                                    value={parseInt(locationState.radius)}
                                    onChange={(e, newValue) => locationHandlers?.handleRadiusChange?.(newValue)}
                                    min={1}
                                    max={30}
                                    step={1}
                                    marks={[
                                        { value: 1, label: '1km' },
                                        { value: 15, label: '15km' },
                                        { value: 30, label: '30km' }
                                    ]}
                                    sx={{
                                        color: 'black',
                                        '& .MuiSlider-thumb': {
                                            '&:hover, &.Mui-focusVisible': {
                                                boxShadow: '0 0 0 8px rgba(0, 0, 0, 0.16)'
                                            }
                                        },
                                        '& .MuiSlider-track': {
                                            border: 'none'
                                        }
                                    }}
                                />
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                <Button
                                    size="small"
                                    onClick={locationHandlers?.handleReset || (() => {})}
                                    sx={{
                                        color: 'grey.600',
                                        textTransform: 'none'
                                    }}
                                >
                                    Reset
                                </Button>
                                <Button
                                    variant="contained"
                                    size="small"
                                    onClick={locationHandlers?.handleConfirm || (() => {})}
                                    sx={{
                                        bgcolor: 'black',
                                        color: 'white',
                                        textTransform: 'none',
                                        '&:hover': {
                                            bgcolor: 'grey.800'
                                        }
                                    }}
                                >
                                    Apply
                                </Button>
                            </Box>
                        </Box>
                    )}
                </>
            );
        } else if (filterOptions[filterName]) {
            return renderRegularFilter(filterName, filterOptions[filterName]);
        }
        return null;
    };

    return (
        <>
            <Collapse in={showFilters} timeout={300}>
                <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    mb: 0,
                    p: 2,
                    bgcolor: 'white',
                    borderRadius: 1,
                    boxShadow: 1,
                    transition: 'all 0.3s ease-in-out'
                }}>
                    <Box sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 2,
                        flex: 1
                    }}>
                        {Object.keys(filters).map((filterName) => (
                            <Box key={filterName} sx={{ position: 'relative' }}>
                                {renderFilter(filterName)}
                            </Box>
                        ))}
                        <Button
                            variant="contained"
                            size="small"
                            onClick={onResetFilters}
                            sx={{
                                minWidth: 120,
                                height: 40,
                                color: 'white',
                                bgcolor: 'black',
                                textTransform: 'none',
                                fontWeight: 600,
                                borderRadius: 2,
                                boxShadow: '0 2px 4px rgba(244, 67, 54, 0.2)',
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                    bgcolor: '#d32f2f',
                                    boxShadow: '0 4px 8px rgba(244, 67, 54, 0.3)',
                                    transform: 'translateY(-1px)'
                                },
                                '&:active': {
                                    transform: 'translateY(0px)',
                                    boxShadow: '0 2px 4px rgba(244, 67, 54, 0.2)'
                                }
                            }}
                        >
                            Reset Filters
                        </Button>
                    </Box>
                    {sortOptions && sortOptions.length > 0 && (
                        <SortMenu
                            sortOption={sortOption}
                            sortOptions={sortOptions}
                            loading={sortLoading}
                            onSortSelect={onSortSelect}
                        />
                    )}
                </Box>
            </Collapse>
            
            {/* Filter Error Alert Box */}
            {filterErrors.length > 0 && (
                <Box sx={{ mt: 1 }}>
                    {filterErrors.map((error, index) => (
                        <Alert
                            key={`${error.filter}-${index}`}
                            severity="error"
                            sx={{
                                mb: filterErrors.length > 1 && index < filterErrors.length - 1 ? 1 : 0,
                                '& .MuiAlert-message': {
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    width: '100%'
                                }
                            }}
                            action={
                                <IconButton
                                    size="small"
                                    onClick={() => {
                                        const newErrors = filterErrors.filter((_, i) => i !== index);
                                        if (newErrors.length === 0) {
                                            onClearFilterErrors();
                                        } else {
                                            // This would need to be handled differently since we don't have individual error removal
                                            onClearFilterErrors();
                                        }
                                    }}
                                    sx={{ 
                                        color: 'inherit',
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.1)'
                                        }
                                    }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            }
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                                    {error.filter}:
                                </Typography>
                                <Typography variant="body2">
                                    {error.message}
                                </Typography>
                            </Box>
                        </Alert>
                    ))}
                </Box>
            )}
        </>
    );
};

export default FilterBar;