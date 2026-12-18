import { Grid, Tooltip, Typography } from '@mui/material';
import {
  TextArea,
  TextField,
  CheckboxGroup,
  RadioButtonGroup,
} from '../../../components/formik';
import {
  software_criteria,
  software_designation,
  software_designation_std,
  SQA,
  software_risk1,
  software_risk2,
  fods,
  software_type_spelled_outSS,
} from '../Form2033Form/constants';
import GradingESM from '../components/GradingESM';
import MultiSelectHook from '../../../components/formik/MultiSelectHook';
import toolTipIcon from '../../../images/tooltip_icon.png';

import CheckboxGroupF2033 from './CheckboxGroupF2033';
import { disableLastCheckbox } from '../Form2033Form/helpers';
import { useEffect, useState } from 'react';
import F2033FacilitiesAPI from '../../F2033Facilities/F2033FacilitiesAPI';

function NotLTCC({ name, value, disabled, classes, parentValues }) {
  const [facilities, setFacilities] = useState([]);
  useEffect(() => {
    async function fetchFacilitie() {
      const { data } = await F2033FacilitiesAPI.getAll();
      const facilities = data.filter(
        (facility) => facility.status === 'Active'
      );
      setFacilities(facilities);
    }
    fetchFacilitie();
  }, []);

  return (
    <>
      <Grid className={classes.section}>
        <Grid>
          <h3 className={classes.questionHeader}>Software Description</h3>
          <TextArea
            name={`${name}.sd_use`}
            label="What will the software be used for?"
            disabled={disabled}
            value={value.sd_use}
          />
          <TextArea
            name={`${name}.sd_where`}
            label="Where will the software be used?"
            disabled={disabled}
            value={value.sd_where}
          />
          <TextField
            name={`${name}.sd_org`}
            label="Which organizations/individuals will use this software?"
            disabled={disabled}
            value={value.sd_org}
          />
        </Grid>
      </Grid>
      <Grid className={classes.section}>
        <Grid>
          <Grid className={classes.questionHeader}>
            <h3>Selection of LANL SQA Procedure</h3>

            <Typography className={classes.questionSubHeader}>
              Software quality requirements for this software will be
              implemented under the following procedure (select one):
            </Typography>
          </Grid>
          <RadioButtonGroup
            disabled={disabled}
            value={value.sqa}
            inline={false}
            control="checkbox"
            name={`${name}.sqa`}
            display="block"
            options={SQA}
          />
        </Grid>
      </Grid>
      {value.sqa !== '' && (
        <>
          <Grid className={classes.section}>
            <Grid className={classes.questionHeader}>
              <h3>Designation of Software Kind</h3>

              <Typography className={classes.questionSubHeader}>
                This software is best described as (select one):
              </Typography>
            </Grid>
            <RadioButtonGroup
              disabled={disabled}
              value={value.software_designation}
              inline={false}
              control="checkbox"
              name={`${name}.software_designation`}
              display="block"
              options={value.sqa === 'P1040' ? software_designation : software_designation_std}
            />
          </Grid>
          <Grid className={classes.section}>
            <CheckboxGroupF2033
              disabled={value.software_criteria.NA ? true : disabled}
              value={value.software_criteria}
              inline={false}
              control="checkbox"
              styledCheckbox={true}
              locked={disabled}
              label={
                <Grid className={classes.questionHeader}>
                  <h3>Software Type Criteria</h3>
                  <p className={classes.questionSubHeader}>
                    Check the boxes next to any of the following criteria that
                    apply to your software.
                  </p>
                  <p className={classes.questionSubHeader}>
                    The software is used for a nuclear (including radiological)
                    facility that performs or will perform a safety function as
                    part of an SSC and:
                  </p>
                </Grid>
              }
              name={`${name}.software_criteria`}
              display="block"
              options={software_criteria}
              NA={disableLastCheckbox(value.software_criteria, disabled)}
            />
            <TextArea
              name={`${name}.software_criteria_comments`}
              value={value.software_criteria_comments}
              label="Additional Justification/Comments (Optional)"
              disabled={disabled}
            />
            {parentValues.software_type !== '' && (
              <Typography
                style={{
                  color: '#D15900',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '10px',
                }}
              >
                Software Type is{' '}{software_type_spelled_outSS[parentValues.software_type]}.
              </Typography>
            )}
          </Grid>
          {(parentValues.software_type === 'SSS' ||
            parentValues.software_type === 'SHADS' ||
            parentValues.software_type === 'SMACS' ||
            parentValues.software_type === 'SS'
          ) && (
              <Grid className={classes.section}>
                <h3
                  style={{ marginTop: '10px' }}
                  className={classes.questionHeader}
                >
                  Nuclear and Radiological Facilities and Facility Application FOD
                </h3>
                <MultiSelectHook
                  name={`${name}.building_tas`}
                  options={facilities}
                  defaultValue={value.building_tas}
                  disabled={disabled}
                  label={
                    <Typography>
                      Identify all nuclear/radiological facilities where the
                      software application will be used.
                      <Tooltip
                        interactive={true}
                        title={
                          <Typography>
                            If used in all LANL nuclear/radiological facilities,
                            select &ldquo;SITE-WIDE&rdquo;.
                          </Typography>
                        }
                        arrow
                        placement="top"
                      >
                        <img src={toolTipIcon} width={'20px'} height={'20px'} />
                      </Tooltip>
                    </Typography>
                  }
                />
                <CheckboxGroup
                  style={{ marginTop: '20px' }}
                  disabled={disabled}
                  value={value.fod}
                  inline={false}
                  styledCheckbox={true}
                  control="checkbox"
                  name={`${name}.fod`}
                  display="block"
                  label={
                    <Typography>
                      Select all FOD(s) in which the software will be used (not
                      where it is owned).
                      <Tooltip
                        interactive={true}
                        title={
                          <Typography>
                            For example, if the software is used for design
                            analysis in support of TA-55 Plutonium Facility select
                            &ldquo;TA-55, CMR & Waste Operations.&rdquo;
                          </Typography>
                        }
                        arrow
                        placement="top"
                      >
                        <img src={toolTipIcon} width={'20px'} height={'20px'} />
                      </Tooltip>
                    </Typography>
                  }
                  options={fods}
                />
              </Grid>
          )}
          {Object.values(value.software_criteria).some(
            (value) => value === true
          ) &&
            !value.software_criteria.NA && (
              <Grid className={classes.section}>
                <Grid className={classes.questionHeader}>
                  <h3>Software Risk Level Criteria</h3>
                  <Typography className={classes.questionSubHeader}>
                    Check the boxes next to at least one of the following
                    criteria that applies to your software.
                  </Typography>
                </Grid>
                <CheckboxGroup
                  disabled={disabled}
                  value={value.software_risk}
                  inline={false}
                  styledCheckbox={true}
                  control="checkbox"
                  name={`${name}.software_risk`}
                  display="block"
                  options={
                    parentValues.software_type !== 'RS' &&
                      parentValues.software_type !== 'CC'
                      ? software_risk1
                      : software_risk2
                  }
                />
                <TextArea
                  disabled={disabled}
                  value={value.srl_comments}
                  label="Additional Justification/Comments (Optional)"
                  name={`${name}.srl_comments`}
                />
                {parentValues.srl !== '' && (
                  <Typography
                    style={{
                      color: '#D15900',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      marginTop: '10px',
                    }}
                  >
                    Software Risk Level (SRL) is {parentValues.srl}.
                  </Typography>
                )}
              </Grid>
          )}

          {value.sqa === 'STD_342' && (
            <Grid className={classes.section}>
              <GradingESM
                disabled={disabled}
                value={value}
                inline={false}
                display="block"
                parentValues={parentValues}
                classes={classes}
                name={name}
              />
            </Grid>
          )}
        </>
      )}
    </>
  );
}

export default NotLTCC;
