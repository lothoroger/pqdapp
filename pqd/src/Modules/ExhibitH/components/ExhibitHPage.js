import MenuLink from '../../../components/MenuLink';
import FAIcon from '../../../images/icons';
import { Page } from '../../../pages/layouts';
import { IS_EXH_ADMIN, IS_TSME } from '../../../utils/helpers';
import { NonTsmeUserAlert } from './NonTsmeUserAlert';

export default function ExhibitHPage({ children, ...rest }) {
  return (
    <Page
      menuProps={{
        submenu: (
          <>
            <MenuLink
              icon='list-alt'
              text='Exhibit H'
              to='/app/exhibit-h/list'
            />
            <MenuLink
              icon='archive'
              text='Exhibit H QCs/QDs'
              to='/app/exhibit-hqc/list'
            />
            <MenuLink
              icon='clipboard-check'
              text='Acceptance Plan'
              to='/app/acceptanceplan/list'
            />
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
                alt='link to PQD user guide'
                href={
                  'https://int.lanl.gov/org/ddops/aldeshq/' +
                  'quality-performance-assurance/institutional-quality/' +
                  'institutional-quality-programs/procurement-quality-team/' +
                  '_assets/Procurement-Quality-Document-Tool-User-Guide.docx'
                }
                target='_blank'
                rel='noreferrer'
              >
                <div style={{ display: 'flex' }}>
                  <div style={{ width: '36px' }}>
                    <FAIcon icon={'file'} size='lg' />
                  </div>{' '}
                  <span style={{ fontSize: '14px' }}>PQD Tool User Guide</span>
                </div>
              </a>
            </div>
          </>
        ),
      }}
      {...rest}
    >
      {!IS_EXH_ADMIN() && !IS_TSME()
        ? <NonTsmeUserAlert />
        : children}
    </Page>
  );
}
