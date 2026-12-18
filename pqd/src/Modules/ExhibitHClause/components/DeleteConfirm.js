// import { Button } from 'react-bootstrap';
import { useSnackbar } from 'notistack';
import ExhibitHAPIClause from '../ExhibitHClauseAPI';
import { useHistory } from 'react-router-dom';

function DeleteConfirm(props) {
  const id = parseInt(props.props);
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();

  async function handleClose() {
    enqueueSnackbar('Cancelled Delete Clause', { variant: 'success' });
    history.push('/app/exhibit-hqc/list');

  }

  async function handleDelete() {
    if (id) {
      await ExhibitHAPIClause.delete(id);
    }
    if (id) {
      enqueueSnackbar('Deleted ExhibitH Clause', { variant: 'success' });
      history.push('/app/exhibit-hqc/list');
    }
  }

  return (
    <>
      <div>
        Confirm  &nbsp;
        {/* <Button variant="secondary" onClick={handleDelete}>
          OK
        </Button>&nbsp;&nbsp;
        <Button variant="primary" onClick={handleClose}>
          Cancel
        </Button>&nbsp;&nbsp; */}
      </div>
    </>
  );
}

export default DeleteConfirm;
