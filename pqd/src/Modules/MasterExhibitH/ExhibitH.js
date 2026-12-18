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
import { Grid } from '@mui/material';
import LinkedTOReleases from './components/LinkedTOReleases';
import derivative from '../../../src/images/derivative.png';

function ExhibitH(props) {
  const { enqueueSnackbar } = useSnackbar();
  const [exhibitH, setExhibitH] = useState();
  const [showRevision, setShowRevision] = useState(false);
  const [showTOReleases, setShowTOReleases] = useState(false);
  const [loading, setLoading] = useState(true);
  const { id } = props.match.params;

  useEffect(() => {
    async function fetchEntry() {
      const { data: exhibitH, error } = await ExhibitHAPI.get(id);
      setLoading(false);
      if (error) {
        return enqueueSnackbar(error, { variant: 'error' });
      }

      setExhibitH(exhibitH);
    }

    fetchEntry();
  }, [id, enqueueSnackbar]);

  return (
    <ExhibitHPage>
      {loading && <Loader />}
      {!loading && (
        <>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <PageTitle title={(exhibitH && getDisplayId(exhibitH)) || ''} />
            </Grid>
            <Grid
              container
              item
              xs={8}
              alignItems='center'
              justifyContent='flex-end'
              style={{ paddingLeft: '0' }}
            >
              {exhibitH?.masterExH &&
              (exhibitH.status === 'Approved' || exhibitH.task_order_releases?.length > 0) && (
                <Grid style={{ marginRight: 6 }}>
                  <Button
                    onClick={() => {
                      setShowTOReleases(!showTOReleases);
                      setShowRevision(false);
                    }}
                    leftIcon={showTOReleases ? 'award' : null}
                    color='secondary'
                  >
                    {showTOReleases
                      ? 'View Master Form'
                      : <>  <img
                        src={derivative}
                        width={'20px'}
                        height={'20px'}
                        style={{ marginRight: '5px', filter: 'invert(100%)' }}
                      />{' '}View Task Order/Release Exhibit Hs</>}
                  </Button>
                </Grid>
              )}
              <Grid>
                <Button
                  leftIcon='eye'
                  color={showRevision ? 'primary' : 'secondary'}
                  onClick={() => {
                    setShowRevision(!showRevision);
                    setShowTOReleases(false);
                  }}
                  style={{ marginRight: 6 }}
                >
                  {showRevision ? 'Exhibit-H' : 'Revisions'}
                </Button>
              </Grid>
              <Grid>
                <LinkButton
                  leftIcon='edit'
                  color='secondary'
                  to={`/app/exhibit-h/form/${id}`}
                  style={{ marginRight: 6 }}
                >
                  View Form
                </LinkButton>
              </Grid>
              {exhibitH?.masterExH ? (
                <Grid
                  xs={12}
                  container
                  justifyContent={'flex-end'}
                  style={{ margin: 6, marginBottom: 0 }}
                >
                  <LinkButton
                    color='secondary'
                    to={`/app/exhibit-h/print/${id}`}
                    target='_'
                  >
                    <FAIcon icon='print' left />
                    Print View
                  </LinkButton>
                </Grid>
              ) : (
                <Grid>
                  <LinkButton
                    color='secondary'
                    to={`/app/exhibit-h/print/${id}`}
                    target='_'
                  >
                    <FAIcon icon='print' left />
                    Print View
                  </LinkButton>
                </Grid>
              )}
            </Grid>
          </Grid>
          {!showRevision && !showTOReleases && <ExhibitHView exhibitH={exhibitH} />}
          {showRevision && !showTOReleases && <RevisionHistory exhibitH={exhibitH} />}
          {showTOReleases && !showRevision && <LinkedTOReleases exhibitH={exhibitH} />}
        </>
      )}
    </ExhibitHPage>
  );
}

export default ExhibitH;
