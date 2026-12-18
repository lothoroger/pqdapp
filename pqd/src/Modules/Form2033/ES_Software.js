import { useEffect, useState } from 'react';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import Form2033Page from './components/Form2033Page';
import UserEntries from './components/UserEntries';

import Form2033API from './Form2033API';

function ES_Software() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchForm2033() {
      const { data } = await Form2033API.getAll();
      setRecords(data);
      setLoading(false);
    }

    fetchForm2033();
  }, []);

  return (
    <Form2033Page contentMaxWidth={2200}>
      <PageTitle
        title={'Facility Engineering Design Software Records'}
        rightSide={
          (
            <LinkButton color="primary" to="/app/form2033/new">
              <FAIcon icon="plus" left />
              Add New
            </LinkButton>
          )
        }
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          <UserEntries role='Fac Eng Design' records={records} status='Pending' title='Pending Facility Engineering Design Software' />
          <UserEntries role='Fac Eng Design' records={records} status='Reviewing' title='In-Review Facility Engineering Design Software' />
          <UserEntries role='Fac Eng Design' records={records} status='Completed' title='Completed Facility Engineering Design Software' />
        </>
      )}
    </Form2033Page>
  );
}

export default ES_Software;
