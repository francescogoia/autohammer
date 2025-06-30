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
    form: {
        button: {
            fontFamily: '"Rethink Sans", Arial, sans-serif',
            textTransform: 'none', // no uppercase transformation
            fontWeight: 500,
            fontSize: '1rem',
            color: '#ffffff', // white text for buttons
            backgroundColor: '#FA2223', // red background for buttons
            '&:hover': {
                backgroundColor: '#D81B1C', // darker red on hover
            },
        },
    }
});

export default theme;
