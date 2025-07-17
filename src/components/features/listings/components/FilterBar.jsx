import { Box, Button, Typography, FormControl, InputLabel, Select, MenuItem, Collapse, TextField } from '@mui/material';
import { useEffect } from 'react';
import RangeFilter from '../../../common/RangeFilter';
import MultiStringFilter from '../../../common/MultiStringFilter';
import SortMenu from './SortMenu';

const FilterBar = ({
    showFilters,
    filters,
    priceRange,
    yearRange,
    kilometersRange,
    powerRange,
    makeValues,
    modelValues,
    showPriceRange,
    showYearRange,
    showKilometersRange,
    showPowerRange,
    showMakeFilter,
    showModelFilter,
    priceRangeRef,
    priceButtonRef,
    yearRangeRef,
    yearButtonRef,
    kilometersRangeRef,
    kilometersButtonRef,
    powerRangeRef,
    powerButtonRef,
    makeFilterRef,
    makeButtonRef,
    modelFilterRef,
    modelButtonRef,
    handleFilterChange,
    handlePriceRangeChange,
    handlePriceRangeConfirm,
    handlePriceDropdownClick,
    handleYearRangeChange,
    handleYearRangeConfirm,
    handleYearDropdownClick,
    handleKilometersRangeChange,
    handleKilometersRangeConfirm,
    handleKilometersDropdownClick,
    handlePowerRangeChange,
    handlePowerRangeConfirm,
    handlePowerDropdownClick,
    handleMakeValuesChange,
    handleMakeConfirm,
    handleMakeDropdownClick,
    handleModelValuesChange,
    handleModelConfirm,
    handleModelDropdownClick,
    handleResetFilters,
    handleResetPriceFilter,
    handleResetYearFilter,
    handleResetKilometersFilter,
    handleResetPowerFilter,
    setShowPriceRange,
    setShowYearRange,
    setShowKilometersRange,
    setShowPowerRange,
    setShowMakeFilter,
    setShowModelFilter,
    // Sorting props
    sortOption = 'Ending soonest',
    sortOptions = [],
    sortLoading = false,
    onSortSelect = () => {}
}) => {
    // Click-outside handling
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (priceRangeRef.current && !priceRangeRef.current.contains(event.target) &&
                priceButtonRef.current && !priceButtonRef.current.contains(event.target)) {
                setShowPriceRange(false);
            }
            if (yearRangeRef.current && !yearRangeRef.current.contains(event.target) &&
                yearButtonRef.current && !yearButtonRef.current.contains(event.target)) {
                setShowYearRange(false);
            }
            if (kilometersRangeRef.current && !kilometersRangeRef.current.contains(event.target) &&
                kilometersButtonRef.current && !kilometersButtonRef.current.contains(event.target)) {
                setShowKilometersRange(false);
            }
            if (powerRangeRef.current && !powerRangeRef.current.contains(event.target) &&
                powerButtonRef.current && !powerButtonRef.current.contains(event.target)) {
                setShowPowerRange(false);
            }
            if (makeFilterRef.current && !makeFilterRef.current.contains(event.target) &&
                makeButtonRef.current && !makeButtonRef.current.contains(event.target)) {
                setShowMakeFilter(false);
            }
            if (modelFilterRef.current && !modelFilterRef.current.contains(event.target) &&
                modelButtonRef.current && !modelButtonRef.current.contains(event.target)) {
                setShowModelFilter(false);
            }
        };

        if (showPriceRange || showYearRange || showKilometersRange || showPowerRange || showMakeFilter || showModelFilter) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showPriceRange, showYearRange, showKilometersRange, showPowerRange, showMakeFilter, showModelFilter, priceRangeRef, priceButtonRef, yearRangeRef, yearButtonRef, kilometersRangeRef, kilometersButtonRef, powerRangeRef, powerButtonRef, makeFilterRef, makeButtonRef, modelFilterRef, modelButtonRef, setShowPriceRange, setShowYearRange, setShowKilometersRange, setShowPowerRange, setShowMakeFilter, setShowModelFilter]);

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
            case 'make':
            case 'model':
                if (filterValue.includes(',')) {
                    const values = filterValue.split(',');
                    return values.length > 2 
                        ? `${values[0]}, ${values[1]}...` 
                        : values.join(', ');
                } else {
                    return filterValue;
                }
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
            handleFilterChange(filterName, filterString);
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
                <InputLabel id={`${filterName}-label`}>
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
                                    {renderFilterButton(filterName, priceButtonRef, handlePriceDropdownClick, 'Price')}
                                    {showPriceRange && (
                                        <RangeFilter
                                            title="Set Price Range"
                                            unit="€"
                                            range={priceRange}
                                            onRangeChange={handlePriceRangeChange}
                                            onConfirm={handlePriceRangeConfirm}
                                            onReset={handleResetPriceFilter}
                                            rangeRef={priceRangeRef}
                                            minPlaceholder="Min"
                                            maxPlaceholder="Max"
                                            inputProps={{ min: 0, step: 1000 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'year' ? (
                                <>
                                    {renderFilterButton(filterName, yearButtonRef, handleYearDropdownClick, 'Year')}
                                    {showYearRange && (
                                        <RangeFilter
                                            title="Set Year Range"
                                            range={yearRange}
                                            onRangeChange={handleYearRangeChange}
                                            onConfirm={handleYearRangeConfirm}
                                            onReset={handleResetYearFilter}
                                            rangeRef={yearRangeRef}
                                            minPlaceholder="Min Year"
                                            maxPlaceholder="Max Year"
                                            inputProps={{ min: 1900, max: new Date().getFullYear(), step: 1 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'kilometers' ? (
                                <>
                                    {renderFilterButton(filterName, kilometersButtonRef, handleKilometersDropdownClick, 'Kilometers')}
                                    {showKilometersRange && (
                                        <RangeFilter
                                            title="Set Kilometers Range"
                                            unit="KM"
                                            range={kilometersRange}
                                            onRangeChange={handleKilometersRangeChange}
                                            onConfirm={handleKilometersRangeConfirm}
                                            onReset={handleResetKilometersFilter}
                                            rangeRef={kilometersRangeRef}
                                            minPlaceholder="Min KM"
                                            maxPlaceholder="Max KM"
                                            inputProps={{ min: 0, step: 1000 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'power' ? (
                                <>
                                    {renderFilterButton(filterName, powerButtonRef, handlePowerDropdownClick, 'Power')}
                                    {showPowerRange && (
                                        <RangeFilter
                                            title="Set Power Range"
                                            unit="HP"
                                            range={powerRange}
                                            onRangeChange={handlePowerRangeChange}
                                            onConfirm={handlePowerRangeConfirm}
                                            onReset={handleResetPowerFilter}
                                            rangeRef={powerRangeRef}
                                            minPlaceholder="Min HP"
                                            maxPlaceholder="Max HP"
                                            inputProps={{ min: 0, step: 10 }}
                                        />
                                    )}
                                </>
                            ) : filterName === 'make' ? (
                                <>
                                    {renderFilterButton(filterName, makeButtonRef, handleMakeDropdownClick, 'Make')}
                                    {showMakeFilter && (
                                        <MultiStringFilter
                                            title="Select Makes"
                                            values={makeValues}
                                            onValuesChange={handleMakeValuesChange}
                                            onConfirm={handleMakeConfirm}
                                            onCancel={() => setShowMakeFilter(false)}
                                            filterRef={makeFilterRef}
                                            placeholder="Type make and press Enter"
                                        />
                                    )}
                                </>
                            ) : filterName === 'model' ? (
                                <>
                                    {renderFilterButton(filterName, modelButtonRef, handleModelDropdownClick, 'Model')}
                                    {showModelFilter && (
                                        <MultiStringFilter
                                            title="Select Models"
                                            values={modelValues}
                                            onValuesChange={handleModelValuesChange}
                                            onConfirm={handleModelConfirm}
                                            onCancel={() => setShowModelFilter(false)}
                                            filterRef={modelFilterRef}
                                            placeholder="Type model and press Enter"
                                        />
                                    )}
                                </>
                            ) : (
                                renderRegularFilter(filterName, filterOptions[filterName] || [])
                            )}
                        </Box>
                    ))}
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={handleResetFilters}
                        sx={{
                            minWidth: 120,
                            height: 40,
                            color: 'grey.600',
                            borderColor: 'grey.400',
                            bgcolor: 'grey.100',
                            '&:hover': {
                                bgcolor: 'grey.200',
                                borderColor: 'grey.500'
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