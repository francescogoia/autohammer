import { Box, Typography, IconButton, Menu, MenuItem, CircularProgress } from '@mui/material';
import { SwapVert } from '@mui/icons-material';
import { useState } from 'react';

const SortMenu = ({ sortOption = 'Ending soonest', sortOptions = [], loading = false, onSortSelect }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        event.stopPropagation();
        // Toggle behavior: if menu is open, close it; if closed, open it
        if (open) {
            setAnchorEl(null);
        } else {
            setAnchorEl(event.currentTarget);
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleSortSelect = async (option) => {
        handleClose();
        try {
            await onSortSelect(option);
        } catch (error) {
            console.error('Sort selection error:', error);
        }
    };

    return (
        <Box 
            onClick={handleClick}
            sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                cursor: loading ? 'default' : 'pointer',
                borderRadius: 1,
                p: 1,
                transition: 'background-color 0.2s',
                '&:hover': {
                    backgroundColor: loading ? 'transparent' : 'action.hover'
                }
            }}
        >
            <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{
                    userSelect: 'none',
                    pointerEvents: 'none'
                }}
            >
                {sortOption}
            </Typography>
            <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                pointerEvents: 'none'
            }}>
                {loading ? <CircularProgress size={20} /> : <SwapVert />}
            </Box>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                    'aria-labelledby': 'basic-button',
                }}
            >
                {sortOptions.map((option) => (
                    <MenuItem 
                        key={option} 
                        onClick={(e) => {
                            e.stopPropagation();
                            handleSortSelect(option);
                        }}
                    >
                        {option}
                    </MenuItem>
                ))}
            </Menu>
        </Box>
    );
};

export default SortMenu;