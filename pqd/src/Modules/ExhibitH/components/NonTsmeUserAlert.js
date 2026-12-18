import { Typography } from '@mui/material';
import Alert from '../../../components/Alert';

export const NonTsmeUserAlert = () => {
  return (
    <Alert
      message={
        <Typography>
          Only Authorized P-TSMEs may access this tool. Please reference{' '}
          <a
            href='https://int.lanl.gov/policy/documents/P841-1.pdf'
            target='_blank'
            rel='noreferrer'
          >
            P841-1
          </a>{' '}
          for authorization requirements
        </Typography>
      }
      variant='error'
    />
  );
};
