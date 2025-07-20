import { Box, Button, Typography, FormControl, InputLabel, Select, MenuItem, Collapse, TextField, Slider } from '@mui/material';
import { useEffect } from 'react';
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
    // Sorting props
    sortOption = 'Ending soonest',
    sortOptions = [],
    sortLoading = false,
    onSortSelect = () => {}
}) => {
    // Click-outside handling
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (refs.priceRange.current && !refs.priceRange.current.contains(event.target) &&
                refs.priceButton.current && !refs.priceButton.current.contains(event.target)) {
                setVisibility(prev => ({ ...prev, priceRange: false }));
            }
            if (refs.yearRange.current && !refs.yearRange.current.contains(event.target) &&
                refs.yearButton.current && !refs.yearButton.current.contains(event.target)) {
                setVisibility(prev => ({ ...prev, yearRange: false }));
            }
            if (refs.kilometersRange.current && !refs.kilometersRange.current.contains(event.target) &&
                refs.kilometersButton.current && !refs.kilometersButton.current.contains(event.target)) {
                setVisibility(prev => ({ ...prev, kilometersRange: false }));
            }
            if (refs.powerRange.current && !refs.powerRange.current.contains(event.target) &&
                refs.powerButton.current && !refs.powerButton.current.contains(event.target)) {
                setVisibility(prev => ({ ...prev, powerRange: false }));
            }
            if (refs.locationFilter.current && !refs.locationFilter.current.contains(event.target) &&
                refs.locationButton.current && !refs.locationButton.current.contains(event.target)) {
                setVisibility(prev => ({ ...prev, locationFilter: false }));
            }
        };

        if (visibility.priceRange || visibility.yearRange || visibility.kilometersRange || visibility.powerRange || visibility.locationFilter) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [visibility, refs, setVisibility]);


    console.log("FilterBar rendered with locationHandlers:", locationHandlers);
    const formatFilterDisplay = (filterValue, type) => {
        if (!filterValue) return null;
        
        switch (type) {
            case 'price':
                if (filterValue.includes('-')) {
                    const [min, max] = filterValue.split('-');
                    return `€${min} - €${max}`;
                } else if (filterValue.includes('+')) {
                    return `€${filterValue.replace('+', '')}+`;
                } else {
                    return `€0 - €${filterValue}`;
                }
            case 'year':
                if (filterValue.includes('-')) {
                    const [min, max] = filterValue.split('-');
                    return `${min} - ${max}`;
                } else if (filterValue.includes('+')) {
                    return `${filterValue.replace('+', '')}+`;
                } else {
                    return `1900 - ${filterValue}`;
                }
            case 'kilometers':
                if (filterValue.includes('-')) {
                    const [min, max] = filterValue.split('-');
                    return `${min} - ${max} KM`;
                } else if (filterValue.includes('+')) {
                    return `${filterValue.replace('+', '')}+ KM`;
                } else {
                    return `0 - ${filterValue} KM`;
                }
            case 'power':
                if (filterValue.includes('-')) {
                    const [min, max] = filterValue.split('-');
                    return `${min} - ${max} HP`;
                } else if (filterValue.includes('+')) {
                    return `${filterValue.replace('+', '')}+ HP`;
                } else {
                    return `0 - ${filterValue} HP`;
                }
            case 'location':
                return filterValue || null;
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

    return (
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
                            {filterName === 'price' ? (
                                <>
                                    {renderFilterButton(filterName, refs.priceButton, rangeHandlers.price.handleDropdownClick, 'Price')}
                                    {visibility.priceRange && (
                                        <RangeFilter
                                            title="Set Price Range"
                                            unit="€"
                                            range={ranges.price}
                                            onRangeChange={rangeHandlers.price.handleChange}
                                            onConfirm={rangeHandlers.price.handleConfirm}
                                            onReset={rangeHandlers.price.handleReset}
                                            rangeRef={refs.priceRange}
                                            minPlaceholder="Min"
                                            maxPlaceholder="Max"
                                            inputProps={{ min: 0, step: 1000 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'year' ? (
                                <>
                                    {renderFilterButton(filterName, refs.yearButton, rangeHandlers.year.handleDropdownClick, 'Year')}
                                    {visibility.yearRange && (
                                        <RangeFilter
                                            title="Set Year Range"
                                            range={ranges.year}
                                            onRangeChange={rangeHandlers.year.handleChange}
                                            onConfirm={rangeHandlers.year.handleConfirm}
                                            onReset={rangeHandlers.year.handleReset}
                                            rangeRef={refs.yearRange}
                                            minPlaceholder="Min Year"
                                            maxPlaceholder="Max Year"
                                            inputProps={{ min: 1900, max: new Date().getFullYear(), step: 1 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'kilometers' ? (
                                <>
                                    {renderFilterButton(filterName, refs.kilometersButton, rangeHandlers.kilometers.handleDropdownClick, 'Kilometers')}
                                    {visibility.kilometersRange && (
                                        <RangeFilter
                                            title="Set Kilometers Range"
                                            unit="KM"
                                            range={ranges.kilometers}
                                            onRangeChange={rangeHandlers.kilometers.handleChange}
                                            onConfirm={rangeHandlers.kilometers.handleConfirm}
                                            onReset={rangeHandlers.kilometers.handleReset}
                                            rangeRef={refs.kilometersRange}
                                            minPlaceholder="Min KM"
                                            maxPlaceholder="Max KM"
                                            inputProps={{ min: 0, step: 1000 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'power' ? (
                                <>
                                    {renderFilterButton(filterName, refs.powerButton, rangeHandlers.power.handleDropdownClick, 'Power')}
                                    {visibility.powerRange && (
                                        <RangeFilter
                                            title="Set Power Range"
                                            unit="HP"
                                            range={ranges.power}
                                            onRangeChange={rangeHandlers.power.handleChange}
                                            onConfirm={rangeHandlers.power.handleConfirm}
                                            onReset={rangeHandlers.power.handleReset}
                                            rangeRef={refs.powerRange}
                                            minPlaceholder="Min HP"
                                            maxPlaceholder="Max HP"
                                            inputProps={{ min: 0, step: 10 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'location' ? (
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
                                                        // Only allow numbers
                                                        if (/^\d*$/.test(value)) {
                                                            locationHandlers?.handleLocationChange?.(value);
                                                        }
                                                    }}
                                                    inputProps={{
                                                        inputMode: 'numeric',
                                                        pattern: '[0-9]*',
                                                        maxLength: 10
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
                            ) : (
                                renderRegularFilter(filterName, filterOptions[filterName] || [])
                            )}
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
    );
};

export default FilterBar;