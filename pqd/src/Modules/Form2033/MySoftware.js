import { useEffect, useState } from 'react';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import Form2033Page from './components/Form2033Page';
import UserEntries from './components/UserEntries';

import Form2033API from './Form2033API';

function MySoftware() {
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
        title={'My Software'}
        rightSide={
          <LinkButton color='primary' to='/app/form2033/new'>
            <FAIcon icon='plus' left />
            Add New
          </LinkButton>
        }
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          <UserEntries
            role='mySoftware'
            records={records}
            status='Pending'
            title='Your Pending Form 2033 Records'
          />
          <UserEntries
            role='mySoftware'
            records={records}
            status='Reviewing'
            title='Your In-Review Form 2033 Records'
          />
          <UserEntries
            role='mySoftware'
            records={records}
            status='Completed'
            title='Your Completed Form 2033 Records'
          />
        </>
      )}
    </Form2033Page>
  );
}

export default MySoftware;
