import {
  Grid,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Typography,
} from '@mui/material';
import Table from '../../../components/Table';
import FAIcon from '../../../images/icons';

const ClausesPrint = ({ qdClauses, nonQDClauses, exhibitH }) => {
  const classes = (className, clause) => {
    const clausesIQV_CGDPresent = /IQV|CGD/.test(clause?.qc);
    if (className === 'clauseBlock') {
      return {
        breakInside: 'avoid-page' /* Prevents page breaks inside this block */,
        marginBottom: clausesIQV_CGDPresent
          ? '0px'
          : '30px' /* Space below each clause */,
        width: '100%',
      };
    }
    if (className === 'commentBox') {
      return {
        marginTop: '8px' /* Space above the comment box */,
        display: 'flex' /* Flexbox for layout */,
        flexGrow: '1' /* Allow it to grow */,
        padding: '5px' /* Inner spacing */,
        borderRadius: '5px' /* Rounded corners */,
        whiteSpace: 'pre-wrap' /* Keeps whitespace but allows wrapping */,
        maxHeight: '100%' /* Prevents overflow */,
        overflow: 'visible' /* Ensures text doesn't get cut off */,
        fontFamily:
          'monospace' /* use a monospace font to maintain consistent spacing */,
        border: clausesIQV_CGDPresent ? 'none' : '1px lightgrey solid',
      };
    }
  };

  const printVerbiage = (exH) => {
    if (exH.masterExH) {
      return 'Master';
    }
    if (!exH.masterExH && exH.masterExHId) {
      return 'Task Order/Release';
    }
  };
  const commentsChecker = (clause) => {
    const QDComment =
      exhibitH.ExH_Part1[
        `${clause.qc?.replace('-', '_').toLowerCase()}_comments`
      ];
    const nonQDComment =
      exhibitH.procurement_type === 'LANL'
        ? exhibitH.lanl[
            `lanl_${clause?.qc
              ?.substring(5)
              ?.replace('-', '_')
              .toLowerCase()}_comments`
        ]
        : exhibitH.doe[
            `doe_${clause?.qc
              ?.substring(5)
              ?.replace('-', '_')
              .toLowerCase()}_comments`
        ];
    if (QDComment) {
      return QDComment;
    }
    if (nonQDComment) {
      return nonQDComment;
    }
    if (clause.qc === 'CGD-QC-02') {
      return (
        <div style={classes('clauseBlock', clause)}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell colSpan={10}>
                  Document name/number/identifier/associated deliverables
                </TableCell>
                <TableCell colSpan={2}>Revision</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exhibitH.iesl.document?.map((document, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={10}>{document.cgd_doc_details}</TableCell>
                  <TableCell colSpan={2}>{document.cgd_doc_rev}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Typography>
            Certificate of Conformance must be authenticated by:
          </Typography>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell colSpan={6}>
                  SUBCONTRACTOR personnel name(s)
                </TableCell>
                <TableCell colSpan={6}>Title/Position</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell colSpan={6}>{exhibitH.iesl.subcon}</TableCell>
                <TableCell colSpan={6}>{exhibitH.iesl.subcon_title}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      );
    }
    if (clause.qc === 'IQV-QC-02' || clause.qc === 'CGD-QC-03') {
      return (
        <div style={classes('clauseBlock', clause)}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell colSpan={12}>
                  Activity/Inspection to be witnessed/performed
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exhibitH.iesl.activity?.map((activity, i) => (
                <TableRow key={i}>
                  <TableCell>{activity.activity_witness}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      );
    }
    return false;
  };
  const clauseFormatter = (clause) => {
    // Match bullet-like lines: start of line with • or a)–z)
    const listLineRegex = /^(•|\w\))\s+(.*)$/gm;
    const blocks = []; // Will hold either paragraph strings or list arrays
    let currentList = [];
    let lastIndex = 0;

    let match;
    while ((match = listLineRegex.exec(clause.description)) !== null) {
      const matchStart = match.index;

      // Slice any paragraph before the match (since lastIndex)
      const textBefore = clause.description.slice(lastIndex, matchStart).trim();
      if (textBefore) {
        // Add text block before this list item
        if (currentList.length > 0) {
          blocks.push([...currentList]);
          currentList = [];
        }
        blocks.push(textBefore);
      }

      // Add this line to the current list
      currentList.push(`${match[1]} ${match[2]}`); // Just the list item text (excluding bullet)
      lastIndex = listLineRegex.lastIndex;
    }

    // Handle leftover items
    if (currentList.length > 0) {
      blocks.push([...currentList]);
    }
    const remainingText = clause.description.slice(lastIndex).trim();
    if (remainingText) {
      blocks.push(remainingText);
    }

    const discriptHandler = () => {
      return (
        <div>
          {blocks.map((block, index) =>
            Array.isArray(block) ? (
              <ul key={index} style={{ listStyle: 'none', marginTop: '10px' }}>
                {block.map((item, i) => (
                  <li key={i} style={{ marginBottom: '2px' }}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p
                key={index}
                style={{
                  whiteSpace: 'pre-wrap',
                  marginBottom: '4px',
                  marginTop: 0,
                }}
              >
                {/☐/.test(block) &&
                exhibitH?.lanl.subcon_cgd === 'Yes' ? (
                  <>
                    <FAIcon icon="check-square" size="sm" />
                    {
                      block.split('☐')[
                        block.split('☐').length - 1
                      ]
                    }
                  </>
                    ) : (
                      block
                    )}
              </p>
            )
          )}
        </div>
      );
    };
    return (
      <>
        <div key={clause.id} style={classes('clauseBlock', clause)}>
          <Grid
            container
            spacing={2}
            style={{
              marginBottom: '15px',
              marginTop: '5px',
            }}
          >
            <Grid item xs={1} style={{ paddingTop: 0 }}>
              <FAIcon icon="check-square" size="lg" />
            </Grid>
            <Grid item xs={11} style={{ paddingTop: 0 }}>
              <Typography variant="body" style={{ fontWeight: 'bold' }}>
                {clause.qc}, {clause.title}
              </Typography>
            </Grid>
          </Grid>
          <Grid item xs={12}>
            {discriptHandler()}
          </Grid>
          {commentsChecker(clause) && (
            <Grid style={classes('commentBox', clause)}>
              {commentsChecker(clause)}
            </Grid>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <Grid container justifyContent="center">
        <Grid item style={{ fontSize: '1rem' }}>
          SUBCONTRACTOR must comply with the clauses in this{' '}
          {printVerbiage(exhibitH)} Exhibit that have been indicated as being
          incorporated in this subcontract.
        </Grid>
      </Grid>
      <Grid container justifyContent="center">
        <Grid item xs={12}>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: 'bold',
              marginBottom: '30px',
              textAlign: 'center',
              marginTop: '30px',
            }}
          >
            {printVerbiage(exhibitH)} Exhibit &quot;H&quot; Part 1
          </div>
        </Grid>
        {qdClauses.length > 0
          ? qdClauses.map((clause) => clauseFormatter(clause)).sort()
          : 'No QD Clauses in Exhibit-H Part 1'}
      </Grid>
      <Grid container justifyContent="center">
        <Grid item xs={12}>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: 'bold',
              marginBottom: '30px',
              textAlign: 'center',
              marginTop: '30px',
            }}
          >
            {printVerbiage(exhibitH)} Exhibit &quot;H&quot; Part 2
          </div>
        </Grid>
      </Grid>
      <Grid container justifyContent="center">
        {/* Mapped clauses container */}
        {nonQDClauses.length > 0
          ? nonQDClauses.map((clause) => clauseFormatter(clause)).sort()
          : 'No Clauses in Exhibit-H Part 2'}
      </Grid>
    </>
  );
};

export default ClausesPrint;
