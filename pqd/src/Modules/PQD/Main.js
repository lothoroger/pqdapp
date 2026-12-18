import { makeStyles } from 'tss-react/mui';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material';

import ImgMediaCard from './components/ImgMediaCard';
import { Page } from '../../pages/layouts';
import PageTitle from '../../components/PageTitle';

const useStyles = makeStyles()((theme) => ({
  column: {
    minWidth: 300,
    flexGrow: 0,
  },
  container: {
    marginBottom: theme.spacing(4),
  },
}));

export default function Home() {
  const { classes } = useStyles();
  const theme = useTheme();

  return (
    <Page contentMaxWidth={2200}>
      <PageTitle title={'Home'} />
      <Grid
        container
        justifyContent="flex-start"
        spacing={2}
        className={classes.container}
      >
        <Grid item className={classes.column}>
          <ImgMediaCard
            title="Exhibit H"
            description="Tool for creating Exhibit H for quality affecting procurements"
            icon={'list-alt'}
            backgroundColor={'#3296DC'}
            topath="/app/exhibit-h/list"
            iconsym="external-link-alt"
            btn="Look Here"
          />
        </Grid>
        <Grid item className={classes.column}>
          <ImgMediaCard
            title="Acceptance Plan"
            description="Tool for creating Acceptance Plan for quality affecting procurements"
            icon={'clipboard-check'}
            backgroundColor={theme.palette.success.main}
            topath="/app/acceptanceplan/list"
            iconsym="external-link-alt"
            btn="Look Here"
          />
        </Grid>
        <Grid item className={classes.column}>
          <ImgMediaCard
            title="Graded Software Inventory"
            description="Tool for managing and creating Form 2033s"
            icon={'laptop'}
            topath="/app/form2033/list"
            backgroundColor={'#FF9384'}
            iconsym="plus"
            btn="Create New Entry"
          />
        </Grid>
      </Grid>
    </Page>
  );
}
