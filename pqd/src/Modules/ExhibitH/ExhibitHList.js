import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { Loader } from '../../components/controls';
import { IS_TSME, IS_EXH_ADMIN } from '../../utils/helpers';
import UserEntries from './components/UserEntries';
import ExhibitHAPI from './ExhibitHAPI';
import ExhibitHPage from './components/ExhibitHPage';

function ExhibitHList() {
  const { enqueueSnackbar } = useSnackbar();
  const [exhibitHs, setExhibitHs] = useState([]);
  const [isAdminOpenAppr, setIsAdminOpenAppr] = useState(false);
  const [isAdminOpenPend, setIsAdminOpenPend] = useState(false);
  const [isTSMEOpenAppr, setIsTSMEOpenAppr] = useState(true);
  const [isTSMEOpenPend, setIsTSMEOpenPend] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchExhibitH() {
      const { data, error } = await ExhibitHAPI.getAll();

      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }

      setExhibitHs(data);
      setLoading(false);
    }

    fetchExhibitH();
  }, [enqueueSnackbar]);

  return (
    <ExhibitHPage contentMaxWidth={2200}>
      {loading ? (
        <Loader />
      ) : (
        <>
          {IS_TSME() && (
            <UserEntries
              role="tsme"
              exhibitHs={exhibitHs}
              status="Pending"
              isOpen={isTSMEOpenPend}
              setIsOpen={setIsTSMEOpenPend}
            />
          )}
          {IS_TSME() && (
            <UserEntries
              role="tsme"
              exhibitHs={exhibitHs}
              status="Approved"
              isOpen={isTSMEOpenAppr}
              setIsOpen={setIsTSMEOpenAppr}
            />
          )}
          {IS_EXH_ADMIN() && (
            <UserEntries
              role="admin"
              exhibitHs={exhibitHs}
              status="Pending"
              isOpen={isAdminOpenPend}
              setIsOpen={setIsAdminOpenPend}
            />
          )}
          {IS_EXH_ADMIN() && (
            <UserEntries
              role="admin"
              exhibitHs={exhibitHs}
              status="Approved"
              isOpen={isAdminOpenAppr}
              setIsOpen={setIsAdminOpenAppr}
            />
          )}
        </>
      )}
    </ExhibitHPage>
  );
}

export default ExhibitHList;
