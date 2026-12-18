import { useEffect, useState } from 'react';
import { sortBy } from 'lodash';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import Form2033Page from './components/Form2033Page';
import UserEntries from './components/UserEntries';
import Form2033API from './Form2033API';

function Form2033Issi() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchForm2033() {
      const { data } = await Form2033API.getAll();
      setRecords(sortBy(data, 'software_name'));
      setLoading(false);
    }

    fetchForm2033();
  }, []);

  return (
    <Form2033Page contentMaxWidth={2200}>
      <PageTitle
        title={'Safety Software Records'}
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
            role='safety'
            records={records}
            status='Pending'
            title='Pending Safety Software Form 2033 Records'
          />
          <UserEntries
            role='safety'
            records={records}
            status='Reviewing'
            title='In-Review Safety Software Form 2033 Records'
          />
          <UserEntries
            role='safety'
            records={records}
            status='Completed'
            title='Completed Safety Software Form 2033 Records'
          />
        </>
      )}
    </Form2033Page>
  );
}

export default Form2033Issi;
