// theme.js (optional but recommended)
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        company: {
            main: '#FA2223', // red
        },
        background: {
            main: '#ffffff',
            secondary: '#F2F4F8', // light gray for secondary background
        },
        search: {
            background: '#F2F4F8', // light gray for search background
            text: '#697077', // dark gray for search text
        },
        text: {
            primary: '#000000', // black for primary text
            secondary: '#21272A', // dark gray for secondary text
        },
    },
    typography: {
        fontFamily: '"Rethink Sans", Arial, sans-serif',
        button: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
        },
        body1: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
        },
        body2: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
        },
        title: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
            fontWeight: 700,
            fontSize: '2.3rem',
            color: '#000000', // black for title
            display: 'block',
        },
        subtitle: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
            fontWeight: 500,
            fontSize: '1.5rem',
            color: '#21272A', // dark gray for subtitle
            display: 'block',
        },
    },
    
    button: {
        fontFamily: '"Rethink Sans", Arial, sans-serif',
        fontWeight: 500,
        fontSize: '1rem',
        color: '#ffffff', // white text for buttons
        backgroundColor: '#FA2223', // red background for buttons
        '&:hover': {
            backgroundColor: '#D81B1C', // darker red on hover
        },
    },
    
    components: {
        // Override TextField to use black focus colors globally
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        '&.Mui-focused fieldset': {
                            borderColor: '#000000', // black border when focused
                        },
                    },
                    '& .MuiInputLabel-root': {
                        '&.Mui-focused': {
                            color: '#000000', // black label when focused
                        },
                    },
                },
            },
        },
        // Override OutlinedInput for consistency
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#000000', // black border when focused
                    },
                },
            },
        },
        // Override Input for consistency (if you use standard variant)
        MuiInput: {
            styleOverrides: {
                root: {
                    '&.Mui-focused:after': {
                        borderBottomColor: '#000000', // black underline when focused
                    },
                },
            },
        },
        // Override InputLabel for consistency
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    '&.Mui-focused': {
                        color: '#000000', // black label when focused
                    },
                },
            },
        },
    },
});

export default theme;
