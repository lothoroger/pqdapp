import MenuLink from '../../../components/MenuLink';

const ReportsMenu = () => {
  const newReport = /builder/.test(window.location.href);
  const reportList = /saved/.test(window.location.href);
  const module = window.location.href.split('/')[4];
  const moduleNameMap = {
    form2033: 'Form 2033',
    'exhibit-h': 'Exhibit H',
    acceptanceplan: 'Acceptance Plan',
  };
  return (
    <>
    <MenuLink
        icon='arrow-left'
        // onClick={toggleDrawer}
        text={moduleNameMap[module]}
       to={`/app/${module}/list`}
        withDivider
      />
      <MenuLink
        className={newReport ? 'currentTab' : null}
        icon='plus'
        // onClick={() => {
        //   toggleDrawer();
        //   if (onNewReport) onNewReport();
        // }}
        text={
          newReport ? (
            <span style={{ fontWeight: '600' }}>New Report</span>
          ) : (
            'New Report'
          )
        }
        to={`/app/${module}/reports/builder`}
        withDivider
      />
      <MenuLink
        className={reportList ? 'currentTab' : null}
        icon='chart-line'
        // onClick={toggleDrawer}
        text={
          reportList ? (
            <span style={{ fontWeight: '600' }}>Reports List</span>
          ) : (
            'Reports List'
          )
        }
       to={`/app/${module}/reports/saved`}
        withDivider
      />

    </>
  );
};

export default ReportsMenu;
