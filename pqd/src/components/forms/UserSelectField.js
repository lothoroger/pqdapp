import ReactSelect from './CustomReactSelect';
import PillRow from './PillRow';
import FormGroup from '../forms/FormGroup';
import FormGroupLabel from '../forms/FormGroupLabel';

function UserSelectField(props) {
  const { disabled, label, user, ...rest } = props;

  return (
    <FormGroup>
      <FormGroupLabel label={label} />
      <ReactSelect isDisabled={disabled} {...rest} />
      {user?.z_number && user?.group &&
        <PillRow values={[
          { label: 'Z#', value: user.z_number },
          { label: 'Group', value: user.group },
        ]} />
      }
    </FormGroup>
  );
}

export default UserSelectField;
