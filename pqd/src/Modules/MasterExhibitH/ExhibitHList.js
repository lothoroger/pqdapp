import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { Loader, LinkButton } from '../../components/controls';
import { IS_TSME, IS_EXH_ADMIN } from '../../utils/helpers';
import UserEntries from './components/UserEntries';
import ExhibitHAPI from './ExhibitHAPI';
import Alert from '../../components/Alert';
import ExhibitHPage from './components/ExhibitHPage';
import { Typography } from '@mui/material';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import { tsme } from './ExhibitHForm/helpers';
import PageTitle from '../../components/PageTitle';
import FAIcon from '../../images/icons';

function ExhibitHList() {
  const { enqueueSnackbar } = useSnackbar();
  const [records, setRecords] = useState([]);
  const [isOpen, setIsOpen] = useState({
    userPending: true,
    userApproved: true,
    adminPending: false,
    adminApproved: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchExhibitH() {
      const { data, error } = await ExhibitHAPI.getAll();

      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }

      setRecords(data);
      setLoading(false);
    }

    fetchExhibitH();
  }, [enqueueSnackbar]);

  // user specific Pending records filter
  const pendingUserRecords = records?.filter(
    (record) =>
      record?.status === 'Pending' &&
      !/M/.test(record.id) &&
      tsme(record).z_number === AuthAPI.user.z_number
  );

  // user specific Approved records filter
  const approvedUserRecords = records?.filter(
    (record) =>
      record?.status === 'Approved' &&
      !/M/.test(record.id) &&
      tsme(record).z_number === AuthAPI.user.z_number
  );

  // ALL in Pending records filter
  const pendingAllRecords = records?.filter(
    (record) => record?.status === 'Pending' && !/M/.test(record.id)
  );
  // ALL in Approved records filter
  const approvedAllRecords = records?.filter(
    (record) => record?.status === 'Approved' && !/M/.test(record.id)
  );

  return (
    <ExhibitHPage contentMaxWidth={2200}>
      <PageTitle
       title={
          <span style={{ color: '#3296DC', fontSize: '2rem' }}>
            <FAIcon icon="list-alt" /> Exhibit H{' '}
          </span>
        }
        rightSide={
          IS_TSME() && (
            <LinkButton color='primary' to='/app/exhibit-h/form'>
              <FAIcon icon='plus' left />
              Add New Exhibit H
            </LinkButton>
          )
        }
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          {IS_TSME() && (
            <UserEntries
              records={pendingUserRecords}
              title={`My Pending Status ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table={'userPending'}
            />
          )}
          {IS_TSME() && (
            <UserEntries
              role='tsme'
              records={approvedUserRecords}
              title={`My Approved Status ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table={'userApproved'}
            />
          )}
          {IS_EXH_ADMIN() && (
            <UserEntries
              role='admin'
              records={pendingAllRecords}
              title={'All Pending Status'}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table={'adminPending'}
            />
          )}
          {IS_EXH_ADMIN() && (
            <UserEntries
              role='admin'
              records={approvedAllRecords}
              title={'All Approved Status'}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table={'adminApproved'}
            />
          )}
          {!IS_EXH_ADMIN() && !IS_TSME() && (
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
                  section 6.0 for authorization requirements
                </Typography>
              }
              variant='error'
            />
          )}
        </>
      )}
    </ExhibitHPage>
  );
}

export default ExhibitHList;
