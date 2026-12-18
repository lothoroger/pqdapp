import { useState, useEffect } from 'react';
import { makeStyles } from 'tss-react/mui';
import { useSnackbar } from 'notistack';
import { Formik, Form } from 'formik';
import {
  Paper,
  Table,
  TableRow as Row,
  TableCell as Cell,
  TableHead as Head,
  TableBody as Body,
  Box,
} from '@mui/material';

import FAIcon from '../images/icons';
import DangerZone from '../components/DangerZone';
import TableGrid from '../components/TableGrid';
import PageTitle from '../components/PageTitle';
import { Page } from './layouts';
import { Button, Loader } from '../components/controls';
import { CheckboxGroup, UserSearch } from '../components/formik';

import UserAPI from '../api/UserAPI';
import config from '../api/config';
import y from '../utils/yup';
import { IS_EXH_ADMIN, IS_DEV, IS_F2033_ADMIN, IS_SUPER_ADMIN } from '../utils/helpers';

const useStyles = makeStyles()((theme) => ({
  paper: {
    marginBottom: theme.spacing(3),
  },
  sectionTitle: {
    marginBottom: theme.spacing(2),
  },
  head: {
    '& th': {
      backgroundColor: theme.palette.dark,
      color: theme.palette.light,
    },
    '& th:first-of-type': {
      borderTopLeftRadius: 4,
    },
    '& th:last-of-type': {
      borderTopRightRadius: 4,
    },
  },
  body: {
    '& tr:nth-of-type(2n) td': {
      backgroundColor: theme.palette.gray[50],
    },
  },
}));

const { roles } = config.app;
const roleInitValues = {};
Object.values(roles).forEach((role) => {
  roleInitValues[role] = false;
});
const systemRolesOptions = Object.keys(roles.systemRoles).map((label) => [label, roles.systemRoles[label]]);
const exHRolesOptions = Object.keys(roles.exHRoles).map((label) => [label, roles.exHRoles[label]]);
const f2033RolesOptions = Object.keys(roles.f2033Roles).map((label) => [label, roles.f2033Roles[label]]);

function Admin(props) {
  const { classes } = useStyles();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  /**
   * Load the user list
   */
  useEffect(() => {
    async function getUsers() {
      // retreive the list of Privileged Users
      const { data, error } = await UserAPI.getAll();

      if (error) {
        enqueueSnackbar(error, { variant: 'error' });
      } else {
        // sort the users by name
        data.sort((a, b) => (a.name > b.name ? 1 : -1));
        setUsers(data);
      }

      setLoading(false);
    }
    getUsers();
  }, []);

  const conditionalRoleOptions = {
    supAdmin: [
      ...systemRolesOptions,
      ...exHRolesOptions,
      ...f2033RolesOptions,
    ],
    exHAdmin: [
      ...exHRolesOptions,
    ],
    F2033Admin: [
      ...f2033RolesOptions,
    ]
  };

  const ExHRoles = ['exHAccAdmin', 'tsme'];
  const f2033Roles = ['F2033Admin', 'F2033Editor', 'sme'];
  let rolesOptions = [];

  const filterUsersConditions = (user) => {
    if (IS_SUPER_ADMIN()) {
      rolesOptions = conditionalRoleOptions.supAdmin;
      return user;
    } else if (IS_DEV()) {
      rolesOptions = conditionalRoleOptions.supAdmin;
      return user;
    } else if (IS_F2033_ADMIN()) {
      rolesOptions = conditionalRoleOptions.F2033Admin;
      return (
        user?.roles?.some((role) => f2033Roles.includes(role))
      );
    } else if (IS_EXH_ADMIN()) {
      rolesOptions = conditionalRoleOptions.exHAdmin;
      return user?.roles?.some((role) => ExHRoles.includes(role));
    }
  };

  /**
   * Handles the removal of a Privileged User
   */
  async function handleRemove(user) {
    const { data: users, error } = await UserAPI.delete(user.z_number);
    if (error) {
      enqueueSnackbar(error, { variant: 'error' });
    } else {
      setUsers(users);
      enqueueSnackbar(`${user.name} (${user.z_number}) sucessfully removed`, {
        variant: 'success',
      });
    }
  }

  /**
   * Creates a Privildged User
   */
  async function handleSubmit(values, formikBag) {
    const { name, z_number } = values.user;
    const data = {
      ...values.user,
      roles: Object.keys(values.roles).filter((key) => values.roles[key]),
    };

    const { data: users, error } = await UserAPI.add(data);

    if (error) {
      enqueueSnackbar(error, { variant: 'error' });
    } else {
      setUsers(users);
      enqueueSnackbar(`${name} (${z_number}) sucessfully added`, {
        variant: 'success',
      });
    }

    formikBag.resetForm();
  }

  /**
   * Creates or Overwrites a Privildged User
   */
  async function handleSubmitResetRoles(values, formikBag) {
    const { name, z_number } = values.user;
    const data = {
      ...values.user,
      roles: Object.keys(values.roles).filter((key) => values.roles[key]),
    };

    const { data: users, error } = await UserAPI.changeRoles(data);

    if (error) {
      enqueueSnackbar(error, { variant: 'error' });
    } else {
      setUsers(users);
      enqueueSnackbar(`${name} (${z_number}) sucessfully added`, {
        variant: 'success',
      });
    }

    formikBag.resetForm();
  }

  return (
    <Page>
      <PageTitle title="Privileged Users" />
      {loading ? (
        <Loader />
      ) : (
        <Box sx={{ mb: 6 }}>
          <Paper className={classes.paper}>
            <Table size="small">
              <Head className={classes.head}>
                <Row>
                  <Cell colSpan={1}>Z#</Cell>
                  <Cell colSpan={4}>Name</Cell>
                  <Cell colSpan={2}>Group</Cell>
                  <Cell colSpan={4}>Roles</Cell>
                  <Cell colSpan={1} style={{ textAlign: 'center' }}>
                    Actions
                  </Cell>
                </Row>
              </Head>
              <Body className={classes.body}>
                <TableGrid />
                {users
                  .filter((user) => filterUsersConditions(user))
                  .map((user) => (
                    <Row key={user.z_number}>
                      <Cell colSpan={1}>{user.z_number}</Cell>
                      <Cell colSpan={4}>
                        <a
                          href={`https://phonebook.lanl.gov/phonebook.php?${user.z_number}`}
                          target="_"
                        >
                          {user.name}
                        </a>
                      </Cell>
                      <Cell colSpan={2}>{user.group}</Cell>
                      <Cell colSpan={4}>{user.roles?.join(', ')}</Cell>
                      <Cell colSpan={1} style={{ textAlign: 'center' }}>
                        <FAIcon
                          style={{
                            color: 'red',
                            cursor: 'pointer',
                          }}
                          icon="times"
                          onClick={() => handleRemove(user)}
                        />
                      </Cell>
                    </Row>
                  ))}
              </Body>
            </Table>
          </Paper>
          <Formik
            initialValues={{
              user: undefined,
              roles: {
                exHAccAdmin: false,
                F2033Editor: false,
                sme: false,
                F2033Admin: false,
                supAdmin: false,
                dev: false,
              },
            }}
            onSubmit={IS_DEV() && process.env !== 'production' ? handleSubmitResetRoles : handleSubmit}
            validationSchema={y.object({
              user: y.object().required('You must select a user'),
              roles: y
                .object()
                .test(
                  'role-selected',
                  'You must select at least one role',
                  (obj) => Object.keys(obj).filter((key) => obj[key]).length > 0
                ),
            })}
          >
            {({
              values,
              errors,
              touched,
              isSubmitting,
              submitForm,
              setFieldValue,
            }) => {
              // console.log('VALUES', values);
              // console.log('TOUCHED', touched)
              // console.log('ERRORS', errors)

              return (
                <Form>
                  <UserSearch name="user" label="New Privileged User" />
                  <CheckboxGroup
                    name="roles"
                    label="Roles"
                    options={rolesOptions}
                    inline={false}
                  />
                  <Button disabled={isSubmitting} type="submit" color="primary">
                    {isSubmitting ? (
                      <FAIcon icon="circle-notch" spin />
                    ) : (
                      IS_DEV() && process.env !== 'production' ? 'Overwrite or Create User' : 'Create User'
                    )}
                  </Button>
                </Form>
              );
            }}
          </Formik>
        </Box>
      )}
      {(IS_DEV() || IS_SUPER_ADMIN()) && <DangerZone />}
    </Page>
  );
}

export default Admin;
