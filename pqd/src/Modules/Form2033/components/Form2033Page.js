import MenuLink from '../../../components/MenuLink';
import { Page } from '../../../pages/layouts';
import { faBuilding } from '@fortawesome/free-solid-svg-icons';
import { IS_F2033_ADMIN } from '../../../utils/helpers';
import FAIcon from '../../../images/icons';

export default function Form2033Page({ children, ...rest }) {
  const list = /form2033\/list/.test(window.location.href);
  const retired = /form2033\/retired/.test(window.location.href);
  const safety = /form2033\/safety/.test(window.location.href);
  const esRecords = /form2033\/fac_eng_design/.test(window.location.href);
  const mySoftware = /mysoftware/.test(window.location.href);
  const facilities = /facilities\/list/.test(window.location.href);

  return (
    <Page
      menuProps={{
        submenu: (
          <>
            <MenuLink
              icon="list-alt"
              text={list ? <span style={{ fontWeight: '600' }}>Active Records</span> : 'Active Records'}
              to="/app/form2033/list"
              className={list ? 'currentTab' : null}
            />
             <MenuLink
              icon="list-alt"
              text={retired ? <span style={{ fontWeight: '600' }}>Retired Records</span> : 'Retired Records'}
              to="/app/form2033/retired"
              className={retired ? 'currentTab' : null}
            />
            <MenuLink
              icon="list-alt"
              text={safety ? <span style={{ fontWeight: '600' }}>Safety Records</span> : 'Safety Records'}
              to="/app/form2033/safety"
              className={safety ? 'currentTab' : null}
            />
            <MenuLink
              icon="list-alt"
              text={esRecords ? <span style={{ fontWeight: '600' }}>Fac Eng Design Records</span> : 'Fac Eng Design Records'}
              to="/app/form2033/fac_eng_design"
              className={esRecords ? 'currentTab' : null}
            />
            <MenuLink
              icon="list-alt"
              text={mySoftware ? <span style={{ fontWeight: '600' }}>My Software</span> : 'My Software'}
              to="/app/form2033/mysoftware"
              className={mySoftware ? 'currentTab' : null}
            />
            <MenuLink
              icon='chart-line'
              text={'Reports'}
              to='/app/form2033/reports/saved'
            />
            {IS_F2033_ADMIN() && (
              <MenuLink
                icon={faBuilding}
                text={facilities ? <span style={{ fontWeight: '600' }}>Facilities</span> : 'Facilities'}
                to="/app/f2033/facilities/list"
                className={facilities ? 'currentTab' : null}
              />
            )}
            <div
              style={{
                paddingInline: '16px',
                height: '28px',
                paddingTop: '7px',
                paddingBottom: '4px',
              }}
            >
              <a
                style={{
                  textDecoration: 'none',
                  fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
                  color: 'black',
                }}
                alt='link to GSI ser guide'
                href={
                  'https://int.lanl.gov/org/ddops/aldeshq/' +
                  'quality-performance-assurance/institutional-' +
                  'quality/institutional-quality-programs/' +
                  'software-quality/_assets/docs/sqa-guides/' +
                  'IQPA-IQ-GU-140.pdf'
                }
                target='_blank'
                rel='noreferrer'
              >
                <div style={{ display: 'flex' }}>
                  <div style={{ width: '36px' }}>
                    <FAIcon icon={'file'} size='lg' />
                  </div>{' '}
                  <span style={{ fontSize: '14px' }}>GSI User Guide</span>
                </div>
              </a>
            </div>
          </>
        ),
      }}
      {...rest}
    >
      {children}
    </Page>
  );
}
