import { Container, Box, Typography, IconButton, Menu, MenuItem, CircularProgress, Select, FormControl, InputLabel, Collapse, Button } from '@mui/material';
import { Tune, SwapVert } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import ListingCard from './ListingCard';

const ListingGrid = ({ listingCards: initialListingCards, onSortChange }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [sortOption, setSortOption] = useState('Ending soonest');
    const [listingCards, setListingCards] = useState(initialListingCards || []);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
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
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleSortSelect = async (option) => {
        setSortOption(option);
        handleClose();
        await fetchSortedData(option);
    };

    const handleFilterToggle = () => {
        setShowFilters(!showFilters);
    };

    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({
            ...prev,
            [filterName]: value
        }));
    };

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
    };


    const mapSortOptionToBackend = (option) => {
        const mapping = {
            'Ending soonest': 'ending_soonest',
            'Newly listed': 'newly_listed',
            'Price: Low to High': 'price_low_to_high',
            'Price: High to Low': 'price_high_to_low',
            'Kilometers: Low to High': 'kilometers_low_to_high',
            'Kilometers: High to Low': 'kilometers_high_to_low'
        };
        return mapping[option] || 'ending_soonest';
    };

    const fetchSortedData = async (sortOption) => {
        try {
            setLoading(true);
            setError(null);
            
            const token = localStorage.getItem('token');
            const headers = {'Content-Type': 'application/json'};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const sortBy = mapSortOptionToBackend(sortOption);
            const response = await fetch(`http://localhost:5001/api/listings/cards?sortBy=${sortBy}`, {
                headers: headers
            });

            if (!response.ok) {
                throw new Error('Failed to fetch sorted listings');
            }

            const data = await response.json();
            setListingCards(data.cards);
            
            if (onSortChange) {
                onSortChange(data.cards, sortOption);
            }
        } catch (err) {
            setError(err.message);
            console.error('Error fetching sorted data:', err);
        } finally {
            setLoading(false);
        }
    };

    const sortOptions = [
        'Ending soonest',
        'Newly listed',
        'Price: Low to High',
        'Price: High to Low',
        'Kilometers: Low to High',
        'Kilometers: High to Low'
    ];

    useEffect(() => {
        setListingCards(initialListingCards || []);
    }, [initialListingCards]);

    return (
        <Box sx={{
            py: 4,
            mb: 6
        }}>
            <Container maxWidth="xl" sx={{
                bgcolor: 'grey.100',
                borderRadius: 2,
                py: 4
            }}>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 1 }}>
                    All auctions
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <IconButton onClick={handleFilterToggle}>
                        <Tune />
                    </IconButton>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            {sortOption}
                        </Typography>
                        <IconButton onClick={handleClick} disabled={loading}>
                            {loading ? <CircularProgress size={20} /> : <SwapVert />}
                        </IconButton>
                        <Menu
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                            MenuListProps={{
                                'aria-labelledby': 'basic-button',
                            }}
                        >
                            {sortOptions.map((option) => (
                                <MenuItem key={option} onClick={() => handleSortSelect(option)}>
                                    {option}
                                </MenuItem>
                            ))}
                        </Menu>
                    </Box>
                </Box>
                
                <Collapse in={showFilters} timeout={300}>
                    <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        mb: 3,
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
                                <FormControl key={filterName} size="small" sx={{ minWidth: 140 }}>
                                    <InputLabel id={`${filterName}-label`}>
                                        {filterName.charAt(0).toUpperCase() + filterName.slice(1)}
                                    </InputLabel>
                                    <Select
                                        labelId={`${filterName}-label`}
                                        value={filters[filterName]}
                                        label={filterName.charAt(0).toUpperCase() + filterName.slice(1)}
                                        onChange={(e) => handleFilterChange(filterName, e.target.value)}
                                    >
                                        <MenuItem value="">
                                            <em>All</em>
                                        </MenuItem>
                                        {filterName === 'price' && [
                                            <MenuItem key="0-10000" value="0-10000">€0 - €10,000</MenuItem>,
                                            <MenuItem key="10000-25000" value="10000-25000">€10,000 - €25,000</MenuItem>,
                                            <MenuItem key="25000-50000" value="25000-50000">€25,000 - €50,000</MenuItem>,
                                            <MenuItem key="50000+" value="50000+">€50,000+</MenuItem>
                                        ]}
                                        {filterName === 'year' && [
                                            <MenuItem key="2020+" value="2020+">2020+</MenuItem>,
                                            <MenuItem key="2015-2019" value="2015-2019">2015-2019</MenuItem>,
                                            <MenuItem key="2010-2014" value="2010-2014">2010-2014</MenuItem>,
                                            <MenuItem key="2005-2009" value="2005-2009">2005-2009</MenuItem>,
                                            <MenuItem key="2000-2004" value="2000-2004">2000-2004</MenuItem>,
                                            <MenuItem key="1995-1999" value="1995-1999">1995-1999</MenuItem>
                                        ]}
                                        {filterName === 'kilometers' && [
                                            <MenuItem key="0-50000" value="0-50000">0 - 50,000 km</MenuItem>,
                                            <MenuItem key="50000-100000" value="50000-100000">50,000 - 100,000 km</MenuItem>,
                                            <MenuItem key="100000-150000" value="100000-150000">100,000 - 150,000 km</MenuItem>,
                                            <MenuItem key="150000+" value="150000+">150,000+ km</MenuItem>
                                        ]}
                                        {filterName === 'make' && [
                                            <MenuItem key="BMW" value="BMW">BMW</MenuItem>,
                                            <MenuItem key="Mercedes" value="Mercedes">Mercedes</MenuItem>,
                                            <MenuItem key="Audi" value="Audi">Audi</MenuItem>,
                                            <MenuItem key="Volkswagen" value="Volkswagen">Volkswagen</MenuItem>,
                                            <MenuItem key="Porsche" value="Porsche">Porsche</MenuItem>,
                                            <MenuItem key="Toyota" value="Toyota">Toyota</MenuItem>,
                                            <MenuItem key="Honda" value="Honda">Honda</MenuItem>,
                                            <MenuItem key="Ford" value="Ford">Ford</MenuItem>
                                        ]}
                                        {filterName === 'model' && [
                                            <MenuItem key="3 Series" value="3 Series">3 Series</MenuItem>,
                                            <MenuItem key="C-Class" value="C-Class">C-Class</MenuItem>,
                                            <MenuItem key="A4" value="A4">A4</MenuItem>,
                                            <MenuItem key="Golf" value="Golf">Golf</MenuItem>,
                                            <MenuItem key="911" value="911">911</MenuItem>
                                        ]}
                                        {filterName === 'transmission' && [
                                            <MenuItem key="Manual" value="Manual">Manual</MenuItem>,
                                            <MenuItem key="Automatic" value="Automatic">Automatic</MenuItem>,
                                            <MenuItem key="Semi-automatic" value="Semi-automatic">Semi-automatic</MenuItem>
                                        ]}
                                        {filterName === 'fuel' && [
                                            <MenuItem key="Petrol" value="Petrol">Petrol</MenuItem>,
                                            <MenuItem key="Diesel" value="Diesel">Diesel</MenuItem>,
                                            <MenuItem key="Electric" value="Electric">Electric</MenuItem>,
                                            <MenuItem key="Hybrid" value="Hybrid">Hybrid</MenuItem>
                                        ]}
                                        {filterName === 'power' && [
                                            <MenuItem key="0-100" value="0-100">0 - 100 HP</MenuItem>,
                                            <MenuItem key="100-200" value="100-200">100 - 200 HP</MenuItem>,
                                            <MenuItem key="200-300" value="200-300">200 - 300 HP</MenuItem>,
                                            <MenuItem key="300+" value="300+">300+ HP</MenuItem>
                                        ]}
                                    </Select>
                                </FormControl>
                            ))}
                        </Box>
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
                                ml: 2,
                                flexShrink: 0,
                                '&:hover': {
                                    bgcolor: 'grey.200',
                                    borderColor: 'grey.500'
                                }
                            }}
                        >
                            Reset Filters
                        </Button>
                    </Box>
                </Collapse>
                
                {error && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                        <Typography color="error" variant="body2">
                            Error: {error}
                        </Typography>
                    </Box>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 3,
                        justifyContent: 'flex-start',
                        position: 'relative',
                        minHeight: loading ? 200 : 'auto'
                    }}
                >
                    {loading && (
                        <Box sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'rgba(255, 255, 255, 0.8)',
                            zIndex: 1
                        }}>
                            <CircularProgress />
                        </Box>
                    )}
                    {listingCards.map((listing) => (
                        <Box
                            key={listing._id}
                            sx={{
                                flexGrow: 0,
                                flexShrink: 0,
                                flexBasis: {
                                    xs: '100%',
                                    sm: 'calc(50% - 12px)',
                                    md: 'calc(33.333% - 16px)',
                                    lg: 'calc(25% - 18px)'
                                },
                                maxWidth: {
                                    xs: '100%',
                                    sm: 'calc(50% - 12px)',
                                    md: 'calc(33.333% - 16px)',
                                    lg: 'calc(25% - 18px)'
                                },
                                minWidth: 280,
                            }}
                        >
                            <ListingCard listing={listing} />
                        </Box>
                    ))}
                </Box>
            </Container>
        </Box>
    );
};

export default ListingGrid;