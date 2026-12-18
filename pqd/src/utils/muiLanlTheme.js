// The LANL Color scheme
import { createTheme } from '@mui/material/styles';
import blueGray from '@mui/material/colors/blueGrey';
import gray from '@mui/material/colors/grey';
import pink from '@mui/material/colors/pink';

const LanlTheme2021 = createTheme({
  typography: {
    useNextVariants: true,
  },
  palette: {
    primary: {
      main: '#000F7E',
    },
    secondary: {
      main: '#0070C1',
      light: '#3296DC',
    },

    error: {
      main: '#EB0F1E',
      light: '#FF474d',
    },
    info: {
      main: '#0070C1',
      light: '#3296DC',
    },
    success: {
      main: '#00AA64',
      light: '#2CC486',
    },
    text: {
      main: '#0C0D17'
    },
    warning: {
      main: '#E17800',
      light: '#FF9129',
    },

    gradientStart: '#000F7E',
    gradientEnd: '#090238',

    dark: '#555962',
    light: '#F1EFF7',

    disabled: gray[300],
    disabledCheckbox: gray[500],
    gray: blueGray,
    pink,
  }
});

export default LanlTheme2021;
