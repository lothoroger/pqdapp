import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Grid, Typography } from '@mui/material';

import FormGroup from '../../components/forms/FormGroup';
import PageTitle from '../../components/PageTitle';
import { Page } from '../../pages/layouts';
import { Loader } from '../../components/controls';

import AcceptancePlanAPI from '../AcceptancePlan/AcceptancePlanAPI';
import ExhibitHAPI from '../ExhibitH/ExhibitHAPI';
import Form2033_API from '../Form2033/Form2033API';
import { softwareGradeSummary } from '../Form2033/Form2033Form/helpers';
import { IS_TSME } from '../../utils/helpers';
// import AdvancedSearch from './components/AdvancedSearch';

function SearchResults(props) {
  const { search } = props.location;
  // const [advancedSearch, setAdvancedSearch] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState(new URLSearchParams(search).get('q'));
  const [category, setCategory] = useState(new URLSearchParams(search).get('category'));
  const [errors, setErrors] = useState({
    acc: '',
    exh: '',
    f2033: ''
  });
  // const [showAdvanced, setShowAdvanced] = useState(!term);

  useEffect(() => {
    async function getResults() {
      setLoading(true);
      setCategory(new URLSearchParams(search).get('category'));
      setTerm(new URLSearchParams(search).get('q'));

      if (term) {
        if (category === 'All' && window.location.search.includes('category=All')) {
          const accPlanData = await AcceptancePlanAPI.search(term);
          const exHData = await ExhibitHAPI.search(term);
          const f2033Data = await Form2033_API.search(term);
          const data = {
            accPlan: accPlanData.data,
            exH: exHData.data,
            f2033: f2033Data.data
          };
          if (accPlanData.error || exHData.error || f2033Data.error) {
            setErrors({
              acc: 'You must be a P-TSME to view Acceptance Plan data',
              exh: 'You must be a P-TSME to view Exhibit H data',
              f2033: f2033Data.error
            });
            console.error('accPlanError, exHError, f2033Error', accPlanData.error, exHData.error, f2033Data.error);
          }

          setResults(data);
        } else if (category === 'AccPlan' && window.location.search.includes('category=AccPlan')) {
          const accPlanData = await AcceptancePlanAPI.search(term);

          const data = {
            accPlan: accPlanData.data,
            exH: [],
            f2033: [],
          };
          if (accPlanData.error) {
            return console.error('accPlanError', accPlanData.error);
          }

          setResults(data);
        } else if (category === 'ExH' && window.location.search.includes('category=ExH')) {
          const exHData = await ExhibitHAPI.search(term);

          const data = {
            accPlan: [],
            exH: exHData.data,
            f2033: []
          };
          if (exHData.error) {
            return console.error('exHError', exHData.error);
          }

          setResults(data);
        } else if (category === 'F2033' && window.location.search.includes('category=F2033')) {
          const f2033Data = await Form2033_API.search(term);

          const data = {
            accPlan: [],
            exH: [],
            f2033: f2033Data.data
          };
          if (f2033Data.error) {
            return console.error('f2033Error', f2033Data.error);
          }

          setResults(data);
        }

        setLoading(false);
      }
    }

    getResults();

  }, [search, term, category]);

  return (
    <Page>
      {/* <AdvancedSearch
        setResults={(results) => {
          setResults(results);
          setLoading(false);
        }}
        onSubmit={() => {
          setLoading(true);
          setShowAdvanced(false);
          setAdvancedSearch(true);
        }}
        show={showAdvanced}
      /> */}

      {/* {term && <PageTitle title={`Search Results ${!advancedSearch ? `for "${term}"` : ''}`} />} */}
      {term && <PageTitle title={`Search Results for ${term}`} />}
      {term
        ? loading
          ? <Loader />
          : <>
            <Grid container spacing={2} alignItems='center' style={{ marginBottom: '16px' }}>
              <Grid item>
                <strong>
                  {
                    results?.accPlan?.length || 0 +
                    results?.exH?.length || 0 +
                    results?.f2033?.length || 0
                  } results
                </strong>
              </Grid>
              {/* {!showAdvanced &&
                <Grid item>
                  <Button
                    color='secondary'
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    variant='text'
                  >
                    Show Advanced Search?
                  </Button>
                </Grid>
              } */}
            </Grid>
            {((category === 'All' && IS_TSME()) || category === 'AccPlan') &&
               <Grid style={{ paddingBottom: '32px' }}>
                <Typography variant='h5'>Acceptance Plan Records</Typography>
                {results?.accPlan?.length > 0
                  ? results.accPlan.map((record) => (
                    <FormGroup key={record.id}>
                      <Typography variant='h6' color='secondary'>
                        <Link to={`/app/acceptanceplan/form/${record.id}`}>
                          {record.acc_id}
                          {console.log('AccPlan record', record, record.id, results)}
                        </Link>
                      </Typography>
                      <Typography variant='body1'>
                        {record.id}, {' '}
                        {record.status}, {' '}
                        {record.procurement_id || 'No Procurement ID'}, {' '}
                        {record.pqd_type || 'No QL'}, {' '}
                        {record.procurement_type || 'No QA Program'}
                      </Typography>
                    </FormGroup>
                  ))
                  : <Typography>{errors.acc ? errors.acc : 'No Results'}</Typography>
                }
              </Grid>
            }
            {((category === 'All' && IS_TSME()) || category === 'ExH') &&
              <Grid style={{ paddingBottom: '32px' }}>
                <Typography variant='h5'>Exhibit H Records</Typography>
                {results?.exH?.length > 0
                  ? results.exH.map((record) => (
                    <FormGroup key={record.id}>
                      <Typography variant='h6' color='secondary'>
                        <Link to={`/app/exhibit-h/${record.id}`}>
                          {record.id}
                          {console.log('ExH record', record, record.id, results)}
                        </Link>
                      </Typography>
                      <Typography variant='body1'>
                        {record.status}, {' '}
                        {record.procurement_id || 'No Procurement ID'}, {' '}
                        {record.pqd_type || 'No QL'}, {' '}
                        {record.procurement_type || 'No QA Program'}
                      </Typography>
                    </FormGroup>
                  )) : <Typography>{errors.exh ? errors.exh : 'No Results'}</Typography>}
              </Grid>}
            {(category === 'All' || category === 'F2033') &&
              <>
                <Typography variant='h5'>Form 2033 Records</Typography>
                {results?.f2033?.length > 0
                  ? results.f2033.map((record) => (
                    <FormGroup key={record.id}>
                      <Typography variant='h6' color='secondary'>
                        <Link to={`/app/form2033/${record.id}`}>
                          {record.id}
                          {console.log('f2033 record', record, record.id, results)}
                        </Link>
                      </Typography>
                      <Typography variant='body1'>
                        {record.software_name || 'No Software Name'}, {' '}
                        {record.version || 'No version'}, {' '}
                        {softwareGradeSummary(record) || 'No Software Grade Summary'}, {' '}
                        {record.status}
                      </Typography>
                    </FormGroup>
                  )) : <Typography>{errors.f2033 ? errors.f2033 : 'No Results'}</Typography>}
              </>}
          </>
        : null
      }
    </Page>
  );
}

export default SearchResults;
