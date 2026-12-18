import { Tooltip, Typography } from '@mui/material';
import toolTipIcon from '../../../images/tooltip_icon.png';

export const softwareState = [
  'Inactive',
  'In Procurement/Acquisition',
  'In Development/Testing',
  'Active',
  'Retired',
  'Retired - Superseded',
];

export const es_software = [
  [
    <>
      Facility Engineering Design Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            This software is owned and managed by a facility engineering division (e.g., ES, PFE, PIE)
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'engin_services',
  ]
];
export const generalCriteria = [
  [
    <>
      A hazard category 2 or 3 nuclear facility
      <Tooltip
        interactive={true}
        title={<Typography>See LIST-SBD-503, List of LANL Nuclear Facilities</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'nuclear_Facilities',
  ],
  [
    <>
      A below hazard category 3 nuclear facility
      <Tooltip
        interactive={true}
        title={
          <Typography>See LIST-SBD-493, List of LANL Radiological Facilities</Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'nuclear_Facilities3',
  ],
  [
    <>
      A facility performing activities subject to 10 CFR 835, Occupational
      Radiation Protection
      <Tooltip
        interactive={true}
        title={<Typography>See P121, Radiation Protection</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'radiation_Protection',
  ],
  [
    <>
      An accelerator, live-firing range, biological hazard facility, high
      explosive facility, or moderate- or high-chemical hazard facility
      <Tooltip
        interactive={true}
        title={
          <Typography>
            See SBP111-1, Facility Hazard Categorization and Documentation
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'facility_Hazard',
  ],
  [
    <div key="mef" style={{ marginBottom: '30px' }}>
      For a LANL Mission Essential Function (MEF)
      <Tooltip
        interactive={true}
        title={
          <Typography>
            MEFs are described in the{' '}
            <a
              href="https://int.lanl.gov/org/ddops/alddp/emergency/coop.shtml"
              target="_blank"
              rel="noreferrer"
            >
              Continuity of Operations
            </a>
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </div>,
    'mef_',
  ],
  [
    'The software will affect or potentially affect the nuclear safety of a LANL nuclear facility.',
    'nuclear_Safety',
  ],
  ['break'],
  [
    <>
      General Purpose Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            <div>
              General purpose software, including standard desktop applications
              licensed and managed by IT for site-wide use, that are not used to
              make safety-related design, analytical, operational, or
              compliance-related decisions.
            </div>{' '}
            <br />
            <div>
              Note: While Microsoft Excel is considered general purpose
              software, any formulas, macros, or similar data-manipulating
              functions within a spreadsheet or workbook is unique software that
              must be graded, managed, and controlled under applicable SQA
              requirements.
            </div>{' '}
            <br />
            Examples: Adobe Reader, MS Word, MS PowerPoint, MS OneNote, text
            editors, flowcharters, MS Teams, WebEx
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'General',
  ],
  [
    <>
      System Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            <div>
              Operating systems, web browsers, web search engines, and database
              engines used to provide basic or general functionality to
              facilitate the operation and maintenance of a software
              application. Note: While database engines are defined as system
              software, a developed database (e.g., database code) is unique
              software that must be graded, managed, and controlled under
              applicable SQA requirements.
            </div>
            <br />
            <div>
              Examples: Windows, MacOS, Linux, iOS, Android, Google Chrome,
              Firefox, Safari, Microsoft Edge, Google, Bing, Yahoo, Oracle,
              MySQL, SQL Server, FileMaker
            </div>
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'System',
  ],
  [
    <>
      Software Tools
      <Tooltip
        interactive={true}
        title={
          <Typography>
            Software development tools and programming languages used in the
            development, testing, analysis, or maintenance of software code
            (computer program) or network hardware, or its documentation.
            Examples: CASE (Computer Aided Software Engineering) tools,
            configuration/code management tools (e.g., GitLab, GitHub),
            cross-reference generators, code generators, test case generators,
            compilers, decompilers, assembly/machine language, software
            programming languages, network monitoring/management software,
            diagnostic tools
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Tools',
  ],
  [
    <>
      Device Drivers, Firmware
      <Tooltip
        interactive={true}
        title={
          <Typography>
            <div>
              Device drivers, associated with computer hardware or peripheral
              devices, that are designed to communicate device settings and
              transfer data (e.g., print jobs) between an operating system and a
              peripheral device.
            </div>
            <br />
            <div>
              This also includes firmware/embedded software within devices
              acquired as General Purchase Approved (e.g., non-safety, ML-4)
              items, which can only be modified by manufacturer updates.
            </div>
            <br />
            <div>
              Examples: printer/copier/scanner drivers, camera software, cell
              phone o/s, voltmeters, smart pens, pedometers, network devices
            </div>
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Firmware',
  ],
  [
    <>
      Software Licenses
      <Tooltip
        interactive={true}
        title={
          <Typography>
            Renewal of software licenses or procurement of additional licenses
            for existing, graded software, which is managed and controlled under
            commensurate SQA requirements.
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Licenses',
  ],
  [
    <>
      Software Services
      <Tooltip
        interactive={true}
        title={
          <Typography>
            Software services, software maintenance agreements, or software
            support contracts associated with LTCC software.
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Services',
  ],
  [
    <div key="Weapon" style={{ marginBottom: '30px' }}>
      Production Agency, Weapon-related Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            <div>
              Non-safety, Production Agency (PA), weapon-related software,
              subject to PA-MAP-01007, Weapons Production Software Quality
              Assurance Program.
            </div>
            <br />
            <div>
              PA-MAP-01007 requires its own software evaluation and grading
              process to determine required software quality practices in
              compliance with NAP 401.1A, Chg 2, Weapon Quality Policy.
            </div>
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </div>,
    'Weapon',
  ],
  ['The software is custom developed, performs additional functions, and/or meets any additional criteria not listed above.', 'NA'],
];

export const software_criteria = [
  [
    'The software is cited in a DOE-approved documented safety analysis.',
    'SSS1',
  ],
  [
    <span key={'SSS2'} style={{ marginBottom: '20px' }}>
      The software is cited in an approved hazard analysis per DOE P 450.4 and
      48 Code of Federal Regulations (CFR) 970-5223-1.
      <Tooltip
        interactive={true}
        title={<Typography>DOE P 450.4, Integrated Safety Management Policy</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </span>,
    'SSS2',
  ],
  [
    <>
      The software is used to classify, design, or analyze nuclear (including
      radiological) facilities. The software is not part of an SSC but helps to
      ensure the proper accident or hazards analysis of nuclear (including
      radiological) facilities or an SSC that performs a safety function.
    </>,
    'SHADS1',
  ],
  [
    <span key={'SHADS2'} style={{ marginBottom: '20px' }}>
      The software performs a hazard control function in support of a nuclear
      (including radiological) facility, radiological safety management
      programs, or technical safety requirements.
    </span>,
    'SHADS2',
  ],
  [
    <>
      The software performs a control function necessary to provide adequate
      protection from nuclear (including radiological) facility or radiological
      hazards.
    </>,
    'SMACS1',
  ],
  [
    <span key={'SMACS2'} style={{ marginBottom: '20px' }}>
      This software supports eliminating, limiting, or mitigating nuclear
      hazards to workers, the public, or the environment as addressed in 10 CFR
      830, 10 CFR 835, and DEAR ISMS clause 48 CFR 970.5223-1.
      <Tooltip
        interactive={true}
        title={<Typography>10 CFR 830, Nuclear Safety Management</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </span>,
    'SMACS2',
  ],
  [
    <span key={'RS'}>
      The software will be used for any of the purposes above but in a
      non-nuclear (non-radiological) facility. Examples include software in or
      for an accelerator, live-fire range, biological hazard facility, explosive
      hazard facility, or a moderate- or high- hazard chemical facility.
    </span>,
    'RS1',
  ],
  [
    <span key={'RS'} style={{ marginBottom: '30px' }}>
      Software whose failure could prevent LANL from performing a Mission
      Essential Function (MEF) as described in{' '}
      <a
        href="https://int.lanl.gov/org/ddops/alddp/emergency/coop.shtml"
        target="_blank"
        rel="noreferrer"
      >
        Continuity of Operations
      </a>
      .
    </span>,
    'RS2',
  ],
  ['The software meets none of the listed criteria or functions above.', 'NA'],
];

export const software_type_spelled_outSS = {
  SS: 'Safety Significant (SS)',
  SSS: 'Safety Significant (SS)',
  SHADS: 'Safety Significant (SS)',
  SMACS: 'Safety Significant (SS)',
  RS: 'Risk Significant (RS)',
  CC: 'Commercially Controlled (CC)',
};

export const SQA = [
  [
    <>
      <a
        href="https://policy.lanl.gov/apex/special/policy/documents/P1040"
        target="_blank"
        rel="noreferrer"
      >
        P1040
      </a>
      , Software Quality Management
    </>,
    'P1040',
  ],
  [
    <>
      <a
        href="https://engstandards.lanl.gov/ESM_Chapters.shtml#esm21"
        target="_blank"
        rel="noreferrer"
      >
        STD-342-100
      </a>
      , Engineering Standards Manual (ESM), Chapter 21-Software
    </>,
    'STD_342',
  ],
];
export const grading = [
  ['ML-1', 'ML-1'],
  ['ML-2', 'ML-2'],
  ['ML-3', 'ML-3'],
  ['ML-4', 'ML-4'],
];
export const ssc_status = [
  [
    <>
      SSC Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            Software that controls and/or monitors system, structures and
            components (SSCs) and is running and interacting with its
            environment in real time. SSC software may be safety or non-safety
            software. <br />Examples: Building Automation Control System (BAS)
            software, process gas monitoring and control system software, fire
            alarm control panel (FACP) software, continuous air monitor (CAM)
            software, seismic switch software, and uninterrupted power supply
            (UPS) software. (Based on TR. No. 397, Quality Assurance for
            Software Important to Safety, IAEA, 2000).
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'SSC',
  ],
  [
    <>
      Non-SSC Software
      <Tooltip
        interactive={true}
        title={
          <Typography>
            Software used in design, analysis and/or for administrative control.
            This software does not physically monitor and/or control SSCs.
            Examples: Piping system design/analysis software (CAESAR II®), fire
            protection system design software (SprinkCAD), area lighting
            calculation software, spreadsheets used to perform structural load
            calculations, safety analysis software used to perform dispersion
            modeling, software used to track facility combustible loading, and
            software used to track Technical Safety Requirement (TSR)
            implementation. (Definition developed for this chapter). As a
            software owner, I need to enter my Software ID, select a management
            level between ML1 through ML4, and state whether my software is SSC
            Software or Non-SSC Software.
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Non-SSC',
  ],
];

export const software_designation = [
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Developed software:</span> software
      that is designed and implemented (coded) using one or more software tools
      (e.g., programming languages, scripting) and is custom developed.{' '}
      <Tooltip
        placement='top'
        arrow
        title={
          <Typography>
            <>
              <div>
                Developed (or custom-developed) software is developed and
                implemented (coded) for a specific set of requirements using one
                or more software tools (e.g., programming languages, scripting).
                This software may be developed by DOE, a DOE contractor, or a
                software development company. Examples include custom-developed
                material inventory and tracking software, data management
                software, control system software, and research software.{' '}
              </div>
              <br />
              <div>
                Custom-developed software also includes calculation applications
                such as spreadsheet programs (e.g., Excel visual basic
                applications) or programs developed using tools such as Mathcad,
                Mathematica, MatLab, etc.
              </div>
            </>
          </Typography>
        }
      >
        {' '}
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Developed'
  ],
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Configurable software:</span>{' '}
      commercially available software that permits users to modify the structure
      and functioning of the software in limited ways to suit user needs.{' '}
      <Tooltip
        placement='top'
        arrow
        title={
          <Typography>
            <>
              <div>
                Configurable software is commercially available software or
                firmware that permits users to modify the structure and
                functionality of the software in limited ways without changing
                the source code (e.g., software associated with a programmable
                logic controller (PLC)).
              </div>
              <br />
              <div>
                Configurable elements of configurable software are controlled as
                custom-developed software while the underlying (e.g., vendor
                supplied, COTS) software or firmware is managed as support
                software.
              </div>
            </>
          </Typography>
        }
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Configurable'
  ],
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Acquired software:</span>{' '}
      commercially available, off-the-shelf software designed and intended for
      specific uses or functions where the structure and logic of the software
      cannot be modified by the user.
    </>,
    'Acquired',
  ],
];

export const software_designationPreSS = [
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Developed software:</span> software
      that is designed and implemented (coded) using one or more software tools
      (e.g., programming languages, scripting) and is custom developed.
    </>,
    'Developed',
  ],

  [
    <>
      <span style={{ fontWeight: 'bold' }}>Configurable software:</span>{' '}
      commercially available software that permits users to modify the structure
      and functioning of the software in limited ways to suit user needs.
    </>,
    'Configurable',
  ],
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Non-configurable software:</span>{' '}
      commercially available, off-the-shelf software designed and intended for
      specific uses or functions where the structure and logic of the software
      cannot be modified by the user.
    </>,
    'Non-configurable',
  ],
];

export const software_designation_std = [
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Developed software:</span> software
      that is designed and implemented (coded) using one or more software tools
      (e.g., programming languages, scripting) and is custom developed.
    </>,
    'Developed',
  ],
  [
    <>
      <span style={{ fontWeight: 'bold' }}>Acquired software:</span> software
      that is generally supplied through basic procurements, two-party
      agreements, or other contractual arrangements. Acquired software includes
      off-the-shelf (OTS) software such as operating systems, database
      management systems, compliers, software development tools, and commercial
      calculational software and spreadsheet tools.
      <Tooltip
        interactive={true}
        title={
          <Typography>
            {' '}
            Downloadable software that is available at no cost to the user
            (referred to as freeware) is also considered acquired software.
            (Based on DOE G 414.1-4).
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'Acquired',
  ],
];

export const software_risk1 = [
  [
    "The Software's failure could compromise a limiting condition for operation.",
    'SRL1a',
  ],
  [
    "The Software's failure could cause a reduction in the safety margin for a Safety SSC that is cited in a DOE approved documented safety analysis (DSA).",
    'SRL1b',
  ],
  [
    "The Software's failure could cause a reduction in the safety margin for other systems such as toxic or chemical protection systems that are cited in a DOE approved documented safety analysis.",
    'SRL1c',
  ],
  [
    <>
      The Software&lsquo;s failure could cause a reduction in the safety margin
      for other systems such as toxic or chemical protection systems that are
      cited in an approved hazard analysis per DOE P 450.4 and 48 Code of
      Federal Regulations (CFR) 970-5223-1.
      <Tooltip
        interactive={true}
        title={<Typography>DOE P 450.4, Integrated Safety Management Policy</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'SRL1d',
  ],
  [
    "The Software's failure could result in non-conservative safety analysis, design, or misclassification of facilities or SSCs.",
    'SRL1e',
  ],
  [
    'The Software is or contains a database used to aid in decision making whose failure could impact safety SSC operation.',
    'SRL2a',
  ],
  [
    "The Software's failure could compromise the defense in depth capability for the nuclear (or radiological) facility.",
    'SRL2b',
  ],
  [
    "The Software's failure could result in incorrect analysis, design, monitoring, alarming, or recording of hazardous exposures to workers or the public.",
    'SRL2c',
  ],
  [
    "The Software's failure could cause a potential violation of regulatory permitting requirements. ",
    'SRL3a',
  ],
  [
    "The Software's failure could affect environment, safety, health monitoring, or alarming systems.",
    'SRL3b',
  ],
  [
    "The Software's failure could affect the safe operation of an SSC.",
    'SRL3c',
  ],
  [
    <>
      The Software’s failure could prevent LANL from performing a Mission
      Essential Function (MEF) as described in the
      <a
        href='https://int.lanl.gov/org/ddops/alddp/emergency/coop.shtml'
        target='_blank'
        rel='noreferrer'
      >
        {' '}Continuity of Operations
      </a>
      .
    </>,
    'SRL3d'
  ]
];

export const software_risk2 = [
  [
    "The Software's failure could cause a reduction in the safety margin for other systems such as toxic or chemical protection systems that are cited in a DOE approved documented safety analysis.",
    'SRL1c',
  ],
  [
    <>
      The Software&lsquo;s failure could cause a reduction in the safety margin
      for other systems such as toxic or chemical protection systems that are
      cited in an approved hazard analysis per DOE P 450.4 and 48 Code of
      Federal Regulations (CFR) 970-5223-1.
      <Tooltip
        interactive={true}
        title={<Typography>DOE P 450.4, Integrated Safety Management Policy</Typography>}
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'SRL1d',
  ],
  [
    "The Software's failure could result in non-conservative safety analysis, design, or misclassification of facilities or SSCs.",
    'SRL1e',
  ],
  [
    "The Software's failure could result in incorrect analysis, design, monitoring, alarming, or recording of hazardous exposures to workers or the public.",
    'SRL2c',
  ],
  [
    "The Software's failure could cause a potential violation of regulatory permitting requirements. ",
    'SRL3a',
  ],
  [
    "The Software's failure could affect environment, safety, health monitoring, or alarming systems.",
    'SRL3b',
  ],
  [
    "The Software's failure could affect the safe operation of an SSC.",
    'SRL3c',
  ],
  [
    <>
      The Software’s failure could prevent LANL from performing a Mission
      Essential Function (MEF) as described in the
      <a
        href='https://int.lanl.gov/org/ddops/alddp/emergency/coop.shtml'
        target='_blank'
        rel='noreferrer'
      >
        {' '}Continuity of Operations
      </a>
      .
    </>,
    'SRL3d'
  ]
];

export const ulda_type = [
  ['Facility Design Authority Representative (FDAR)', 'FDAR'],
  [
    <>
      LANL Design Authority (DA)
      <Tooltip
        interactive={true}
        title={
          <Typography>
            For software used in multiple facilities with multiple facility
            design authority representatives (FDARs), the LANL design authority
            (DA) for Facilities Engineering may sign in place of the FDARs.
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'DA',
  ],
  [
    <>
      Responsible Associate Laboratory Director (RALD)
      <Tooltip
        interactive={true}
        title={
          <Typography>
            The responsible associate laboratory director (RALD) is authorized
            to review and approve Form 2033 for software where the FDAR or DA
            does not have the knowledge or a reasonable connection to the
            software.
          </Typography>
        }
        arrow
        placement="top"
      >
        <img src={toolTipIcon} width={'20px'} height={'20px'} />
      </Tooltip>
    </>,
    'RALD',
  ],
];

export const fods = [
  ['IF', 'IF'],
  ['LANSCE', 'LANSCE'],
  ['STO', 'STO'],
  ['TA-55, CMR & Waste Operations', 'TA55'],
  ['UI', 'UI'],
  ['WFO', 'WFO'],
];
