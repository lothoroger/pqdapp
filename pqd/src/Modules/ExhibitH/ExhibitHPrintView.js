import { useClauses } from '../ExhibitHClause/components/useClauses';
import { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import { Loader } from '../../components/controls';
import { sortBy } from 'lodash';
import { Typography } from '@mui/material';
import ExhibitHAPI from './ExhibitHAPI';
import { useParams } from 'react-router-dom';
import HeaderPrint from './components/HeaderPrint';
import FooterPrint from './components/FooterPrint';
import ClausesPrint from './components/ClausesPrint';
import SignaturePrint from './components/SignaturePrint';
import { IS_EXH_ADMIN, IS_TSME } from '../../utils/helpers';
import { NonTsmeUserAlert } from './components/NonTsmeUserAlert';

function ExhibitHPrintView() {
  const [exhibitH, setExhibitH] = useState();
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const clauseList = sortBy(useClauses(), 'qc');
  useEffect(() => {
    async function getExHData() {
      if (id) {
        const { data, error } = await ExhibitHAPI.get(id);
        if (error) {
          return enqueueSnackbar(error, { variant: 'error' });
        }
        setExhibitH(data);
      }
    }
    getExHData();
    setLoading(false);
  }, [enqueueSnackbar, id]);
  const qdClauses = exhibitH?.clauses
    ? clauseList?.filter(
      (filteredClauses) =>
        /QD/.test(filteredClauses?.qc) &&
        exhibitH?.clauses[filteredClauses?.id]
    )
    : [];

  const nonQDClauses = exhibitH?.clauses
    ? clauseList?.filter(
      (filteredClauses) =>
        !/QD/.test(filteredClauses.qc) &&
        exhibitH?.clauses[filteredClauses.id]
    )
    : [];

  return (
    <>
      {!IS_EXH_ADMIN() && !IS_TSME() ? <NonTsmeUserAlert /> : (
        <>
          <style>
            {`
         @media print {
            html {
              background-color: white;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
          @page { 
            @bottom-center {
            content: 'Page ' counter(page) ' of ' counter(pages);
          }} 
          body {
            margin: 0px;
            padding-inline: 0.5in;
            background-color: white !important;
          } 

          .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(45deg); /* Center and rotate */
            opacity: 0.5; /* Transparency */
            pointer-events: none; /* Prevent interaction */
            z-index: 9999; /* Ensure it's on top of other elements */
            font-size: 96px
          }

        `}
          </style>
          {loading && <Loader />}
          {!loading && exhibitH && (
            <>
              {exhibitH?.status !== 'Approved' ? (
                <Typography variant='h1' className='watermark'>
                  DRAFT
                </Typography>
              ) : null}
              <table>
                <thead>
                  <HeaderPrint />
                </thead>

                <tbody>
                  <tr>
                    <td>
                      <ClausesPrint
                        qdClauses={qdClauses}
                        nonQDClauses={nonQDClauses}
                        exhibitH={exhibitH}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <SignaturePrint exhibitH={exhibitH} />
                    </td>
                  </tr>
                </tbody>

                <tfoot>
                  <FooterPrint
                    nonQDClauses={nonQDClauses}
                    qdClauses={qdClauses}
                    exhibitH={exhibitH}
                  />
                </tfoot>
              </table>
            </>
          )}
        </>
      )}
    </>
  );
}

export default ExhibitHPrintView;
