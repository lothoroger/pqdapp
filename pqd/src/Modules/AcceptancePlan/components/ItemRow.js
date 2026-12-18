import { Grid, Tooltip } from '@mui/material';
import { CheckboxGroup, TextField, TextArea } from '../../../components/formik';
import { FD102Items } from '../AcceptancePlanForm/constants';
import toolTipIcon from '../../../images/tooltip_icon.png';




function ItemRow({ disabled, name, value, noPageBreak }) {

  return (

    <div className='MuiPaper-root jss200 MuiPaper-elevation1 MuiPaper-rounded' style={{ padding: '25px' }}>
      <Grid container spacing={2} alignItems='baseline' justifyContent='space-between' >
        <Grid container xs={8} style={{ paddingRight: '25px' }}>
          <Grid item xs={12} className={noPageBreak}>
            <TextArea
              disabled={disabled}
              label={
                <>
                  Item Description
                  <Tooltip
                    placement="top"
                    arrow
                    title={
                      <>
                        Item description of one (1) specific item that requires
                        specific acceptance criteria or where it can be found.
                      </>
                    }
                  >
                    <img src={toolTipIcon} width={'20px'} height={'20px'} />
                  </Tooltip>
                </>
              }
              name={`${name}.item_desc`}
              value={value.item_desc}
            />
          </Grid>
          <Grid item xs={12} className={noPageBreak}>
            <TextArea
              disabled={disabled}
              label={
                <>
                  Specific Item Attribute
                  <Tooltip
                    placement="top"
                    arrow
                    title={
                      <>
                        Describe the specific item attribute that requires the
                        acceptance criteria or where it can be found.
                      </>
                    }
                  >
                    <img src={toolTipIcon} width={'20px'} height={'20px'} />
                  </Tooltip>
                </>
              }
              name={`${name}.item_attr`}
              value={value.item_attr}
            />
          </Grid>
          <Grid item xs={12} className={noPageBreak}>
            <TextArea
              disabled={disabled}
              label={
                <>
                  Acceptance Criteria
                  <Tooltip
                    placement="top"
                    arrow
                    title={
                      <>
                        Specify the acceptance criteria for the item or where it can be found.
                      </>
                    }
                  >
                    <img src={toolTipIcon} width={'20px'} height={'20px'} />
                  </Tooltip>
                </>
              }
              name={`${name}.acc_crit`}
              value={value.acc_crit}
            />
          </Grid>
        </Grid>
        <Grid container xs={4}>
          <Grid item xs={12} className={noPageBreak}>
            <CheckboxGroup
              disabled={disabled}
              label='Method of Acceptance'
              name={`${name}.meth_acc`}
              value={value.meth_acc}
              options={FD102Items}
            />
          </Grid>
        </Grid>
      </Grid>
    </div>
  );
}

export default ItemRow;
