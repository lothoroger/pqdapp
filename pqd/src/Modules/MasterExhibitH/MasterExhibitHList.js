import { useEffect, useState } from 'react';
import FAIcon from '../../images/icons';
import PageTitle from '../../components/PageTitle';
import { LinkButton, Loader } from '../../components/controls';
import ExhibitHAPI from './ExhibitHAPI';
import MasterUserEntries from './components/MasterUserEntries';
import { IS_EXH_ADMIN, IS_TSME } from '../../utils/helpers';
import ExhibitHPage from './components/ExhibitHPage';
import { AuthAPI } from 'lanl-weblogin-oauth2';
import { tsme } from './ExhibitHForm/helpers';

function MasterExhibitHList() {
  const [records, setRecords] = useState([]);
  const [isOpen, setIsOpen] = useState({
    userPendingMaster: true,
    userPendingTO: true,
    userApprovedMaster: true,
    userApprovedTO: true,
    adminPendingMaster: false,
    adminPendingTo: false,
    adminApprovedMaster: false,
    adminApprovedTo: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchExhibithClause() {
      const { data } = await ExhibitHAPI.getAll();
      setRecords(data);
      setLoading(false);
    }
    fetchExhibithClause();
  }, []);

  // Regular ALL in Pending records filter
  const pendingTORecords = records?.filter(
    (record) => record?.status === 'Pending' && record.masterExHId
  );
  // Regular ALL in Approved records filter
  const approvedTORecords = records?.filter(
    (record) => record?.status === 'Approved' && record.masterExHId
  );

  // Regular ALL in Pending Master records filter
  const pendingMasterRecords = records?.filter(
    (record) => record?.status === 'Pending' && record.masterExH
  );
  // Regular ALL in Approved Master records filter
  const approvedMasterRecords = records?.filter(
    (record) => record?.status === 'Approved' && record.masterExH
  );

  // user specific Pending records filter
  const pendingUserRecords = records?.filter(
    (record) =>
      record?.status === 'Pending' &&
      /M/.test(record.id) &&
      (tsme(record).z_number === AuthAPI.user.z_number ||
        record?.masterExHQNR?.task_order_release === 'Yes')
  );

  // user specific Approved records filter
  const approvedUserRecords = records?.filter(
    (record) =>
      record?.status === 'Approved' &&
      /M/.test(record.id) &&
      (tsme(record).z_number === AuthAPI.user.z_number ||
        record?.masterExHQNR?.task_order_release === 'Yes')
  );

  // user specific Pending records filter
  const pendingTOUserRecords = records?.filter(
    (record) =>
      record?.status === 'Pending' &&
      record?.masterExHId &&
      (tsme(record).z_number === AuthAPI.user.z_number ||
        record?.masterExHQNR?.task_order_release === 'Yes')
  );

  // user specific Approved records filter
  const approvedTOUserRecords = records?.filter(
    (record) =>
      record?.status === 'Approved' &&
      record.masterExHId &&
      (tsme(record).z_number === AuthAPI.user.z_number ||
        record?.masterExHQNR?.task_order_release === 'Yes')
  );

  return (
    <ExhibitHPage contentMaxWidth={2200}>
      <PageTitle
        title={
          <span style={{ color: '#0dc2d1', fontSize: '2rem' }}>
            <FAIcon icon='award' /> Master Exhibit H{' '}
          </span>
        }
        rightSide={
          IS_TSME() && (
            <LinkButton color='primary' to='/app/exhibit-h/master-form'>
              <FAIcon icon='plus' left />
              Add New Master Exhibit H
            </LinkButton>
          )
        }
      />
      {loading ? (
        <Loader />
      ) : (
        <>
          {IS_TSME() && (
            <MasterUserEntries
              records={pendingUserRecords}
              title={`My Pending Master Exhibit Hs ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='userPendingMaster'
            />
          )}
          {IS_TSME() && (
            <MasterUserEntries
              records={pendingTOUserRecords}
              title={`My Pending Task Order/Release Exhibit Hs ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='userPendingTO'
              taskOrder={true}
            />
          )}
          {IS_TSME() && (
            <MasterUserEntries
              records={approvedUserRecords}
              title={`My Approved Master Exhibit Hs ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='userApprovedMaster'
            />
          )}
          {IS_TSME() && (
            <MasterUserEntries
              records={approvedTOUserRecords}
              title={`My Approved Task Order/Release Exhibit Hs ${AuthAPI.user.z_number}`}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='userApprovedTO'
              taskOrder={true}
            />
          )}
          {IS_EXH_ADMIN() && (
            <MasterUserEntries
              records={pendingTORecords}
              title='All Pending Task Order/Release Exhibit Hs'
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='adminPendingMaster'
            />
          )}
          {IS_EXH_ADMIN() && (
            <MasterUserEntries
              records={approvedTORecords}
              title='All Approved Task Order/Release Exhibit Hs'
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='adminApprovedMaster'
            />
          )}
          {IS_EXH_ADMIN() && (
            <MasterUserEntries
              records={pendingMasterRecords}
              title='All Pending Master Exhibit Hs'
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='adminPendingTo'
            />
          )}
          {IS_EXH_ADMIN() && (
            <MasterUserEntries
              records={approvedMasterRecords}
              title='All Approved Master Exhibit Hs'
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              table='adminApprovedTo'
            />
          )}
        </>
      )}
    </ExhibitHPage>
  );
}

export default MasterExhibitHList;
