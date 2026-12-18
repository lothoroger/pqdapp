import { useEffect, useState, useRef } from 'react';
import { makeStyles } from 'tss-react/mui';
import {
  IconButton,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Collapse,
} from '@mui/material';
import TableGrid from '../../../components/TableGrid';
import Table from '../../../components/Table';
import PageTitle from '../../../components/PageTitle';
import { LinkButton } from '../../../components/controls';
import { Link } from 'react-router-dom/cjs/react-router-dom';
import { sortBy } from 'lodash';
import FAIcon from '../../../images/icons';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import moment from 'moment';
import { tsme } from '../ExhibitHForm/helpers';

const useStyles = makeStyles()((theme) => ({
  th: {
    cursor: 'pointer',
    '&:hover': {
      color: theme.palette.primary.main,
    },
  },
}));

const idSort = (data) => {
  const year = (id) => id.slice(6, 10);
  const numberID = (id) => id.slice(11);
  data.sort((a, b) => year(a.id) - year(b.id));
  data.sort((a, b) => numberID(a.id) - numberID(b.id));
  return data;
};

function MasterUserEntries(props) {
  const { records, table, isOpen, setIsOpen, title, taskOrder } = props;
  const [filteredRecords, setFilteredRecords] = useState(idSort(records));
  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const savedRows = useRef(
    // eslint-disable-next-line no-undef
    localStorage.getItem(`rowsPerPageExH_${title}`) || 10
  );
  useEffect(() => {
    setRowsPerPage(+savedRows.current);
  }, [savedRows]);

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = event.target.value;

    setRowsPerPage(newRowsPerPage);
    savedRows.current = newRowsPerPage;

    // store the selected rowsPerPage
    // eslint-disable-next-line no-undef
    localStorage.setItem(`rowsPerPageMExH_${title}`, newRowsPerPage);
    setPage(0);
  };

  const { classes } = useStyles();

  function sortUserRecords(key) {
    let sortedUserExH;
    // if the same column was selected twice, invert the sort direction
    if (key === lastKey) {
      sortedUserExH = [...filteredRecords].reverse();
    } else if (key === 'id') {
      sortedUserExH = [...filteredRecords].reverse();
    } else {
      // sorts array in asc order
      sortedUserExH = sortBy(filteredRecords, [key]);
    }
    setFilteredRecords(sortedUserExH);
    setLastKey(key);
  }

  const ExpandableTableRow = ({ exhibitH, taskOrder }) => {
    const [openRow, setOpenRow] = useState(false);
    return (
      <>
        <TableRow>
          <TableCell colSpan={3}>
            <Link
              to={{
                pathname: `/app/exhibit-h/${exhibitH.id}`,
              }}
            >
              {exhibitH.id} Rev {exhibitH.__v}
            </Link>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpenRow(!openRow)}
            >
              {openRow ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
            </IconButton>
          </TableCell>
          <TableCell colSpan={2}>{exhibitH.pqd_type}</TableCell>
          <TableCell colSpan={3}>{exhibitH.procurement_id}</TableCell>
          <TableCell colSpan={2}>
            {moment(exhibitH.created).format('L')}
          </TableCell>
          <TableCell colSpan={3}>{tsme(exhibitH).name}</TableCell>
          <TableCell colSpan={1}>
            <LinkButton
              variant="text"
              leftIcon="edit"
              to={`/app/exhibit-h/form/${exhibitH.id}`}
            >
              Edit
            </LinkButton>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={12}>
            <Collapse in={openRow} timeout="auto" unmountOnExit>
              <Table size="small" aria-label="purchases">
                <TableHead>
                  <TableRow>
                    {taskOrder && <TableCell colSpan={2}>M EXH ID</TableCell>}
                    <TableCell
                      colSpan={2}
                      className={classes.th}
                      onClick={() => sortUserRecords('status')}
                    >
                      <FAIcon icon="sort" left />
                      Status
                    </TableCell>
                    <TableCell colSpan={5}>Supplier</TableCell>
                    <TableCell colSpan={5}>Org</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    {taskOrder && (
                      <TableCell colSpan={2}>
                        <Link
                          to={{
                            pathname: `/app/exhibit-h/form/${exhibitH.masterExHId}`,
                          }}
                        >
                          {exhibitH.masterExHId}
                        </Link>
                      </TableCell>
                    )}
                    <TableCell colSpan={2}>{exhibitH.status}</TableCell>
                    <TableCell colspan={5}>
                      {exhibitH.masterExHQNR?.supplier_comments || 'N/A'}
                    </TableCell>
                    <TableCell colspan={5}>
                      {exhibitH.masterExHQNR?.owning_org_comments || 'N/A'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Collapse>
          </TableCell>
        </TableRow>
      </>
    );
  };

  return (
    <>
      <PageTitle
        title={
          <>
            {title}
            <Tooltip
              placement="top"
              arrow
              title={isOpen[table] ? `Collapse ${title}` : `Expand ${title}`}
            >
              <IconButton
                aria-label="expand row"
                size="small"
                onClick={() =>
                  setIsOpen({ ...isOpen, [table]: !isOpen[table] })
                }
              >
                {isOpen[table] ? <KeyboardArrowDown /> : <KeyboardArrowUp />}
              </IconButton>
            </Tooltip>
          </>
        }
        subtitle={`(${records?.length})`}
      />
      {isOpen[table] && (
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell
                  colSpan={3}
                  className={classes.th}
                  onClick={() => sortUserRecords('id')}
                >
                  <FAIcon icon="sort" left />
                  EXH ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('pqd_type')}
                >
                  <FAIcon icon="sort" left />
                  PQD
                </TableCell>
                <TableCell
                  colSpan={3}
                  className={classes.th}
                  onClick={() => sortUserRecords('procurement_id')}
                >
                  <FAIcon icon="sort" left />
                  Procurement ID
                </TableCell>
                <TableCell
                  colSpan={2}
                  className={classes.th}
                  onClick={() => sortUserRecords('created')}
                >
                  <FAIcon icon="sort" left />
                  Created On
                </TableCell>
                <TableCell
                  colSpan={3}
                  className={classes.th}
                  onClick={() => sortUserRecords('tsme.name')}
                >
                  <FAIcon icon="sort" left />
                  Submitted By
                </TableCell>
                <TableCell colSpan={1}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableGrid />
              {filteredRecords
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((exhibitH) => (
                    <ExpandableTableRow
                      exhibitH={exhibitH}
                      taskOrder={taskOrder}
                      key={exhibitH.id}
                    />
                ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            rowsPerPageOptions={[10, 20, 50]}
            count={filteredRecords?.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}
    </>
  );
}

export default MasterUserEntries;
