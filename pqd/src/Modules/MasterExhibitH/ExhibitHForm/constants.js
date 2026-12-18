import { Tooltip } from '@mui/material';
import toolTipIcon from '../../../images/tooltip_icon.png';

const styles = {
  note: { color: 'red' },
  noteStatements: { color: 'blue', fontStyle: 'italic' },
  hyperlink: { textDecoration: 'underline' },
};

export const tierOneQuestions = [
  ['QL-1, Nuclear Quality', 'QL-1'],
  ['QL-2, Enhanced Quality', 'QL-2'],
  ['QL-3, Standard Quality', 'QL-3'],
];

export const tierTwoQuestions = [
  [
    <div key='LANL'>
      Subcontractor will use LANL approved QA Program (i.e., IESL listed)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier will have their own LANL approved QA program in place and
          will be listed on the IESL as either QL-1 or QL-2.
        </span>
      </div>
    </div>,
    'LANL',
  ],
  [
    <div key='SD330'>
      Subcontractor will use LANL&apos;s QA Program (SD330)
      <div>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier will be required to only use LANL&apos;s policies and
          procedures as though they were LANL employees. (This selection is
          usually limited to Staff Augmentation type subcontracts.)
        </span>
      </div>
    </div>,
    'SD330',
  ],
  [
    <div key='DOE'>
      Subcontractor will use DOE approved QA Program (i.e., subcontractor is
      another DOE Contractor)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is another DOE site or direct contractor to the DOE.
          (i.e. Sandia National Laboratory (SNL), Lawrence Livermore National
          Laboratory (LLNL).)
        </span>
      </div>
    </div>,
    'DOE',
  ],
  [
    <div key='IESL'>
      Subcontractor will use un-approved QA Program (i.e., not listed on the
      IESL) or the items/services will be dedicated or verified (CGD or IQV) by
      LANL
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is not listed on the IESL or there is a restriction on
          the IESL that prohibits placing the type of procurement to the
          Supplier. In both cases, LANL will perform either a Commercial Grade
          Dedication or an Item/Service Quality Verification.
        </span>
      </div>
    </div>,
    'IESL',
  ],
];

export const tierTwoQuestionsQL3 = [
  [
    <div key='LANL'>
      Subcontractor will use LANL approved QA Program (i.e., Ariba listed)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is registered in the Ariba system allowing Contracts, SRs
          and PRs to be drafted and utilized for procurements.
        </span>
      </div>
    </div>,
    'LANL',
  ],
  [
    <div key='SD330'>
      Subcontractor will use LANL&apos;s QA Program (SD330)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier will be required to only use LANL&apos;s policies and
          procedures as though they were LANL employees. (This selection is
          usually limited to Staff Augmentation type subcontracts.)
        </span>
      </div>
    </div>,
    'SD330',
  ],
  [
    <div key='DOE'>
      Subcontractor will use DOE approved QA Program (i.e., subcontractor is
      another DOE Contractor)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is another DOE site or direct contractor to the DOE.
          (i.e. Sandia National Laboratory (SNL), Lawrence Livermore National
          Laboratory (LLNL).)
        </span>
      </div>
    </div>,
    'DOE',
  ],
];

export const tierTwoQuestionsMulti = [
  [
    <div key='LANL'>
      Subcontractor will use LANL approved QA Program (i.e., IESL listed)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier will have their own LANL approved QA program in place and
          will be listed on the IESL as either QL-1 or QL-2.
        </span>
      </div>
    </div>,
    'LANL',
  ],
  [
    <div key='DOE'>
      Subcontractor will use DOE approved QA Program (i.e., subcontractor is
      another DOE Contractor)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is another DOE site or direct contractor to the DOE.
          (i.e. Sandia National Laboratory (SNL), Lawrence Livermore National
          Laboratory (LLNL).)
        </span>
      </div>
    </div>,
    'DOE',
  ],
  [
    <div key='IESL'>
      Subcontractor will use un-approved QA Program (i.e., not listed on the
      IESL) or the items/services will be dedicated or verified (CGD or IQV) by
      LANL
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is not listed on the IESL or there is a restriction on
          the IESL that prohibits placing the type of procurement to the
          Supplier. In both cases, LANL will perform either a Commercial Grade
          Dedication or an Item/Service Quality Verification.
        </span>
      </div>
    </div>,
    'IESL',
  ],
];

export const tierTwoQuestionsMultiQL3 = [
  [
    <div key='LANL'>
      Subcontractor will use LANL approved QA Program (i.e., IESL listed)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier will have their own LANL approved QA program in place and
          will be listed on the IESL as either QL-1 or QL-2.
        </span>
      </div>
    </div>,
    'LANL',
  ],
  [
    <div key='DOE'>
      Subcontractor will use DOE approved QA Program (i.e., subcontractor is
      another DOE Contractor)
      <div style={styles.note}>
        <span style={styles.note}>Note:</span>{' '}
        <span style={styles.noteStatements}>
          The Supplier is another DOE site or direct contractor to the DOE.
          (i.e. Sandia National Laboratory (SNL), Lawrence Livermore National
          Laboratory (LLNL).)
        </span>
      </div>
    </div>,
    'DOE',
  ],
];

export const tierThreeQuestions = [
  [
    <>
      Subcontractor will provide physical items and/or perform work directly
      affecting LANL owned items.
      <Tooltip
        interactive={true}
        title='Including when subcontractor procures construction/maintenance materials or components'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Physical',
  ],
  [
    <>
      Subcontractor will provide services, including services directly affecting
      LANL owned items and software.
      <Tooltip
        interactive={true}
        title='Including on-site construction/maintenance activities, design services,  training services, etc.'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Services',
  ],
  [
    <>
      Subcontractor will provide software and/or perform work directly affecting
      LANL owned software.
      <Tooltip
        interactive={true}
        title='See P1040 for more information on what constitutes software'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Software',
  ],
  [
    <>
      Subcontractor will only provide calibration services supporting the LANL
      Calibration Program (see P330-2)
      <Tooltip interactive={true} title='See P330-2' arrow placement='top'>
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Calibration',
  ],
];

export const tierThreeQuestionsQL3 = [
  [
    <>
      Subcontractor will provide physical items and/or perform work directly
      affecting LANL owned items.
      <Tooltip
        interactive={true}
        title='Including when subcontractor procures construction/maintenance materials or components'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Physical',
  ],
  [
    <>
      Subcontractor will provide services, including services directly affecting
      LANL owned items and software.
      <Tooltip
        interactive={true}
        title='Including on-site construction/maintenance activities, design services,  training services, etc.'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Services',
  ],
  [
    <>
      Subcontractor will provide software and/or perform work directly affecting
      LANL owned software.
      <Tooltip
        interactive={true}
        title='See P1040 for more information on what constitutes software'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Software',
  ],
  [
    <>
      Subcontractor will provide a Design/Build construction project that
      applies DOE SD 413.3-7 (also referred to as Commercial Construction).
    </>,
    'Contruction',
  ],
];

export const cgdOptions = [
  [
    'Subcontractor will perform a Technical Evaluation (Supplier type: TPD Subtype 1)',
    'TechEval',
  ],
  [
    'Subcontractor will perform Dedication activities (Supplier type: TPD Subtype 2)',
    'Dedication',
  ],
];

export const supplier_manu = [
  [
    <div key='LANL'>
      Subcontractor will provide items manufactured or modified using LANL
      provided designs (Supplier type: OEM Subtype 1)
      <Tooltip
        interactive={true}
        title='Supplier is a custom manufacturer that has no catalog items.'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </div>,
    'LANL',
  ],
  [
    <div key='Designs'>
      Subcontractor will provide items manufactured using their own proprietary
      designs (Supplier type: OEM Subtype 2)
      <Tooltip
        interactive={true}
        title='Items are procured from manufacturers catalog.'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </div>,
    'Designs',
  ],
  [
    <div key='Only'>
      Subcontractor will provide un-modified items they obtained from other
      sources or manufacturers (Supplier type: Distributor)
      <Tooltip
        interactive={true}
        title='Supplier is an independent distributor (i.e., is not listed as an authorized distributor for a specific OEM on the IESL)'
        arrow
        placement='top'
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </div>,
    'Only',
  ],
];

export const contructionQDComments = {
  // QD-02 comments auto-populated
  qd_02_comments: 'As specified in the Test and Inspection Plan (TIP) for the work.\n\n',

  // QD-03 comments auto-populated
  qd_03_comments: 'As specified in the Scope of Work or other subcontract documents.\n\n',

  // QD-09 comments auto-populated
  qd_09_comments: 'LANL code inspections as required in the LANL Building Official (LBO) approved design documents.\n\n',

  // QD-14 comments auto-populated
  qd_14_comments: (
    'A Design Project Specific QA plan must be developed for the Design portion of the work which includes ' +
    'definition of interfaces between Constructor(s) and the Design Entity(ies) and responsibilities for ' +
    'specific portions of the work. The Design Project Specific QA plan must also include the process for ' +
    'checking and verification of work including the responsibilities for performing checking and verification tasks.' +
    '\n\nA Construction Project Specific QA/QC plan must be developed for the Construction portion of the work which ' +
    'addresses the requirements in the finalized and approved Specification Section 01 4000 for the construction phase.\n\n'
  ),

  // QD-15 comments auto-populated
  qd_15_comments: 'Including but not limited to Structures, Systems, and Components identified in the final ' +
  'Project Equipment List where spare and/or replacement parts/materials are identified in the specifications.\n\n',

  // QD-17 comments auto-populated
  qd_17_comments: 'Personnel performing inspections and/or tests to verify quality of work required by QD-02.\n\n',

  // QD-19 and comments auto-populated
  qd_19_comments: 'Structures, Systems, and Components identified in the final Project Equipment List where ' +
  'manuals and instructions are available.\n\n',
};
