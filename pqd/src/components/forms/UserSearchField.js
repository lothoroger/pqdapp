import SearchField from './SearchField';
import PillRow from './PillRow';

import UserAPI from '../../api/UserAPI';

function UserSearchField(props) {
  const { user = {} } = props;
  return (<>
    <SearchField
      searchFunction={UserAPI.search}
      formatResult={(user) => `${user.name} (${user.z_number}, ${user.group})`}
      value={user.name}
      {...props}
    />
    {user.z_number && user.group &&
      <PillRow values={[
        { label: 'Z#', value: user.z_number },
        { label: 'Group', value: user.group },
      ]} />
    }
  </>);
}

export default UserSearchField;
