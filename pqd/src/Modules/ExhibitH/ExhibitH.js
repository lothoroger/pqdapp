import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

import ExhibitHView from './components/ExhibitHView';
import RevisionHistory from './components/RevisionHistory';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader, Button } from '../../components/controls';
import ExhibitHAPI from './ExhibitHAPI';
import FAIcon from '../../images/icons';
import { getDisplayId } from './ExhibitHForm/helpers';
import ExhibitHPage from './components/ExhibitHPage';

function ExhibitH(props) {
  const { enqueueSnackbar } = useSnackbar();
  const [exhibitH, setExhibitH] = useState();
  const [showRevision, setShowRevision] = useState(false);
  const { id } = props.match.params;

  useEffect(() => {
    async function fetchEntry() {
      const { data: exhibitH, error } = await ExhibitHAPI.get(id);

      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }

      setExhibitH(exhibitH);
    }

    fetchEntry();
  }, [id, enqueueSnackbar]);

  return (
    <ExhibitHPage>
      <PageTitle
        title={(exhibitH && getDisplayId(exhibitH)) || ''}
        rightSide={
          <>
            <Button
              leftIcon='eye'
              color={showRevision ? 'primary' : 'secondary'}
              onClick={() => setShowRevision(!showRevision)}
              style={{ marginRight: 6 }}
            >
              {showRevision ? 'Exhibit-H' : 'Revisions'}
            </Button>
            <LinkButton
              leftIcon='edit'
              color='secondary'
              to={`/app/exhibit-h/form/${id}`}
              style={{ marginRight: 6 }}
            >
              View Form
            </LinkButton>

            <LinkButton
              color='secondary'

              to={`/app/exhibit-h/print/${id}`}
              target='_'
            >
              <FAIcon icon='print' left />
              Print View
            </LinkButton>
          </>
        }
      />
      {exhibitH
        ? showRevision
          ? <RevisionHistory exhibitH={exhibitH} />
          : <ExhibitHView exhibitH={exhibitH} />
        : <Loader />
      }
    </ExhibitHPage>
  );
}

export default ExhibitH;
