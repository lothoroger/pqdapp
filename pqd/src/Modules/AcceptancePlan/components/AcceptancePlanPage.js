import MenuLink from '../../../components/MenuLink';
import { Page } from '../../../pages/layouts';

export default function AcceptancePlanPage({ children, ...rest }) {
  return (
    <Page
      menuProps={{
        submenu:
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
            {/* <MenuLink  // All functionality currently captures in the ExH home page
              icon='award'
              text='Reports'
              to='/app/exhibit-hd/list'
            /> */}
            <MenuLink
              icon='clipboard-check'
              text='Acceptance Plan'
              to='/app/acceptanceplan/list'
            />
          </>
      }}
      {...rest}
    >
      {children}
    </Page>
  );
}
