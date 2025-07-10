import { useState, useRef, useEffect } from 'react';

export const useFilters = () => {
    // Main filter state
    const [filters, setFilters] = useState({
        price: '',
        year: '',
        kilometers: '',
        make: '',
        model: '',
        transmission: '',
        fuel: '',
        power: ''
    });

    // Range states
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [yearRange, setYearRange] = useState({ min: '', max: '' });
    const [kilometersRange, setKilometersRange] = useState({ min: '', max: '' });
    const [powerRange, setPowerRange] = useState({ min: '', max: '' });

    // Multi-string states
    const [makeValues, setMakeValues] = useState([]);
    const [modelValues, setModelValues] = useState([]);

    // Visibility states
    const [showPriceRange, setShowPriceRange] = useState(false);
    const [showYearRange, setShowYearRange] = useState(false);
    const [showKilometersRange, setShowKilometersRange] = useState(false);
    const [showPowerRange, setShowPowerRange] = useState(false);
    const [showMakeFilter, setShowMakeFilter] = useState(false);
    const [showModelFilter, setShowModelFilter] = useState(false);

    // Refs for click-outside handling
    const priceRangeRef = useRef(null);
    const priceButtonRef = useRef(null);
    const yearRangeRef = useRef(null);
    const yearButtonRef = useRef(null);
    const kilometersRangeRef = useRef(null);
    const kilometersButtonRef = useRef(null);
    const powerRangeRef = useRef(null);
    const powerButtonRef = useRef(null);
    const makeFilterRef = useRef(null);
    const makeButtonRef = useRef(null);
    const modelFilterRef = useRef(null);
    const modelButtonRef = useRef(null);

    // Filter change handler
    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({
            ...prev,
            [filterName]: value
        }));
    };

    // Price range handlers
    const handlePriceRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setPriceRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handlePriceRangeConfirm = () => {
        const min = parseFloat(priceRange.min) || 0;
        const max = parseFloat(priceRange.max) || Infinity;
        
        if (min > max && priceRange.max !== '') {
            return;
        }
        
        const rangeString = priceRange.min && priceRange.max 
            ? `${priceRange.min}-${priceRange.max}`
            : priceRange.min 
                ? `${priceRange.min}+`
                : priceRange.max 
                    ? `0-${priceRange.max}`
                    : '';
        
        handleFilterChange('price', rangeString);
        setShowPriceRange(false);
    };

    const handlePriceDropdownClick = () => {
        setShowPriceRange(!showPriceRange);
    };

    // Year range handlers
    const handleYearRangeChange = (field, value) => {
        const currentYear = new Date().getFullYear();
        if (value === '' || (!isNaN(value) && parseInt(value) >= 1900 && parseInt(value) <= currentYear)) {
            setYearRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleYearRangeConfirm = () => {
        const min = parseInt(yearRange.min) || 1900;
        const max = parseInt(yearRange.max) || new Date().getFullYear();
        
        if (min > max && yearRange.max !== '') {
            return;
        }
        
        const rangeString = yearRange.min && yearRange.max 
            ? `${yearRange.min}-${yearRange.max}`
            : yearRange.min 
                ? `${yearRange.min}+`
                : yearRange.max 
                    ? `1900-${yearRange.max}`
                    : '';
        
        handleFilterChange('year', rangeString);
        setShowYearRange(false);
    };

    const handleYearDropdownClick = () => {
        setShowYearRange(!showYearRange);
    };

    // Kilometers range handlers
    const handleKilometersRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setKilometersRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleKilometersRangeConfirm = () => {
        const min = parseFloat(kilometersRange.min) || 0;
        const max = parseFloat(kilometersRange.max) || Infinity;
        
        if (min > max && kilometersRange.max !== '') {
            return;
        }
        
        const rangeString = kilometersRange.min && kilometersRange.max 
            ? `${kilometersRange.min}-${kilometersRange.max}`
            : kilometersRange.min 
                ? `${kilometersRange.min}+`
                : kilometersRange.max 
                    ? `0-${kilometersRange.max}`
                    : '';
        
        handleFilterChange('kilometers', rangeString);
        setShowKilometersRange(false);
    };

    const handleKilometersDropdownClick = () => {
        setShowKilometersRange(!showKilometersRange);
    };

    // Power range handlers
    const handlePowerRangeChange = (field, value) => {
        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
            setPowerRange(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handlePowerRangeConfirm = () => {
        const min = parseFloat(powerRange.min) || 0;
        const max = parseFloat(powerRange.max) || Infinity;
        
        if (min > max && powerRange.max !== '') {
            return;
        }
        
        const rangeString = powerRange.min && powerRange.max 
            ? `${powerRange.min}-${powerRange.max}`
            : powerRange.min 
                ? `${powerRange.min}+`
                : powerRange.max 
                    ? `0-${powerRange.max}`
                    : '';
        
        handleFilterChange('power', rangeString);
        setShowPowerRange(false);
    };

    const handlePowerDropdownClick = () => {
        setShowPowerRange(!showPowerRange);
    };

    // Make filter handlers
    const handleMakeValuesChange = (values) => {
        setMakeValues(values);
    };

    const handleMakeConfirm = (values) => {
        setMakeValues(values);
        const filterString = values.length > 0 ? values.join(',') : '';
        handleFilterChange('make', filterString);
        setShowMakeFilter(false);
    };

    const handleMakeDropdownClick = () => {
        setShowMakeFilter(!showMakeFilter);
    };

    // Model filter handlers
    const handleModelValuesChange = (values) => {
        setModelValues(values);
    };

    const handleModelConfirm = (values) => {
        setModelValues(values);
        const filterString = values.length > 0 ? values.join(',') : '';
        handleFilterChange('model', filterString);
        setShowModelFilter(false);
    };

    const handleModelDropdownClick = () => {
        setShowModelFilter(!showModelFilter);
    };

    // Reset all filters
    const handleResetFilters = () => {
        setFilters({
            price: '',
            year: '',
            kilometers: '',
            make: '',
            model: '',
            transmission: '',
            fuel: '',
            power: ''
        });
        setPriceRange({ min: '', max: '' });
        setYearRange({ min: '', max: '' });
        setKilometersRange({ min: '', max: '' });
        setPowerRange({ min: '', max: '' });
        setMakeValues([]);
        setModelValues([]);
        setShowPriceRange(false);
        setShowYearRange(false);
        setShowKilometersRange(false);
        setShowPowerRange(false);
        setShowMakeFilter(false);
        setShowModelFilter(false);
    };

    // Sync multi-string values with filter strings
    useEffect(() => {
        if (filters.make && !makeValues.length) {
            setMakeValues(filters.make.split(',').filter(v => v.trim()));
        }
        if (filters.model && !modelValues.length) {
            setModelValues(filters.model.split(',').filter(v => v.trim()));
        }
    }, [filters.make, filters.model, makeValues.length, modelValues.length]);

    return {
        // State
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
        
        // Refs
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
        
        // Handlers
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
        
        // Setters for direct control
        setShowPriceRange,
        setShowYearRange,
        setShowKilometersRange,
        setShowPowerRange,
        setShowMakeFilter,
        setShowModelFilter
    };
};