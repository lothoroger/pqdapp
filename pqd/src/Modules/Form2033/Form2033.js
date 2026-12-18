import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

import Form2033View from './components/Form2033View';
import RevisionHistory from './components/RevisionHistory';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader, Button } from '../../components/controls';
import Form2033API from './Form2033API';
import FAIcon from '../../images/icons';
import { getDisplayId } from './Form2033Form/helpers';
import Form2033Page from './components/Form2033Page';

function Form2033(props) {
  const { enqueueSnackbar } = useSnackbar();
  const [form2033, setForm2033] = useState();
  const [showRevision, setShowRevision] = useState(false);
  const [loading, setLoading] = useState(true);
  const { id } = props.match.params;

  useEffect(() => {
    async function fetchEntry() {
      const { data: record, error } = await Form2033API.get(id);

      if (error) {
        setLoading(false);
        return enqueueSnackbar(error, { variant: 'error' });
      }

      if (!record) {
        setLoading(false);
        return enqueueSnackbar(`Form 2033 "${id}" was not found`, { variant: 'warning' });
      }

      setForm2033(record);

      setLoading(false);
    }

    fetchEntry();
    document.title = `${id}`;
  }, [id, enqueueSnackbar]);

  return (
    <Form2033Page>
      <PageTitle
        title={(form2033 && getDisplayId(form2033)) || ''}
        rightSide={
          <>
            <Button
              leftIcon="eye"
              color={showRevision ? 'primary' : 'secondary'}
              onClick={() => setShowRevision(!showRevision)}
              style={{ marginRight: 6 }}
            >
              {showRevision ? 'Form 2033' : 'Revisions'}
            </Button>
            <LinkButton
              leftIcon="edit"
              color="secondary"
              to={`/app/form2033/record/${id}`}
              style={{ marginRight: 6 }}
            >
              View Form
            </LinkButton>

            {form2033?.legacy !== 'Yes' && form2033?.rfp !== 'Yes' && (
              <LinkButton
                color="secondary"
                to={`/app/form2033/print/${id}`}
                target="_"
              >
                <FAIcon icon="print" left />
                Print Current
              </LinkButton>)}
          </>
        }
      />
      {loading && <Loader />}
      {!loading && form2033 && showRevision && <RevisionHistory form2033={form2033}/>}
      {!loading && form2033 && !showRevision && <Form2033View form2033={form2033}/>}
    </Form2033Page>
  );
}

export default Form2033;
