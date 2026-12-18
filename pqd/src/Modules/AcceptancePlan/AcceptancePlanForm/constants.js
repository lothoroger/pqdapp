export const FD103TierOneQuestions = [
  ['Technical Verification of Data Produced', 'TechVerf'],
  ['Independent Oversight of Work Performance', 'Oversight'],
  ['Review of Objective Evidence for Conformance', 'Conformance']
];

export const FD103TierTwoQuestions = [
  ['Procedure(s) or method(s) to be used', 'ProcMeth'],
  ['Acceptance Criteria', 'AccCrit'],
];

export const FD103TierOneComments = [
  'Technical Verification of Data Produced',
  'Independent Oversight of Work Performance',
  'Review of Objective Evidence for Conformance',
];

export const FD103TierTwoComments = [
  'Procedure(s) or method(s) to be used (Optional)',
  'Acceptance Criteria (Optional)',
];

export const FD102Items = [
  ['LANL on-site inspection', 'LANL'],
  ['Source Verification', 'Source'],
];

export const FD102_104TierTwoQuestions = [
  ['Item Quantity', 'Quantity'],
  ['Item Cleanliness of accessible external and internal areas', 'Clean'],
  ['Item Damage', 'Damage'],
  ['Item Configuration', 'Config'],
  ['Item Identification Markings and Labeling', 'Markings'],
  ['Item Physical Properties', 'Prop'],
  ['Suspect/Counterfeit Items', 'Suspect']
];

export const FD102_104TierThreeQuestions = [
  ['Electrical Insulation', 'Electric'],
  ['Item Dimensions', 'Dimensions'],
  ['Weld Preparations', 'Weld'],
  ['Workmanship', 'Workmanship'],
  ['Lubricants and oils', 'Oils']
];

export const FD102_104TierFourQuestions = [
  ['Protective covers and seals', 'Seals'],
  ['Coatings and preservatives', 'Coating'],
  ['Inert gas blanket', 'Gas'],
  ['Desiccant', 'Desiccant'],
  ['Impact recording instruments', 'Instruments'],
  ['Chemicals such as reagents, standards, or acids', 'Reagents']
];

export const FD102_104TierTwoComments = [
  'Item Quantity (Optional)',
  'Item Cleanliness of accessible external and internal areas (Optional)',
  'Item Damage (Optional)',
  'Item Configuration (Optional)',
  'Item Identification Markings and Labeling (Optional)',
  'Item Physical Properties (Optional)',
  'Suspect/Counterfeit Items (Optional)'
];

export const FD102_104TierTwoCommentsPrint = [
  'The quantity of items received must be as specified in the procurement documents. (Discuss overages with Requestor/Buyer.)',
  <div key={'tierTwo2'}>
    <div style={{ marginBottom: '10px' }}>
      Accessible external and internal areas of item must be free of dirt, soil, mill scale
      (excluding raw material items), weld spatter, oil, grease, or stains to the degree specified
      in the procurement documents or applicable codes.
    </div>
    If inspection for cleanliness was performed (as evidenced by the inspection records provided by the supplier)
    prior to sealing and shipping, and inspection upon receipt indicates that there has been no penetration of the
    sealed boundary, then inspection for internal cleanliness is optional.
  </div>,
  'Items/components must not be broken, cracked, missing, deformed, or misaligned. Rotating parts must turn without binding, and accessible external and internal areas must be free of gouges, dents, scratches, and burrs that would be detrimental to the function of the item.',
  'Item must be configured as specified in procurement documents. Item Configuration includes correct orientation of components and features, correct types of components, and correctly assembled as applicable.',
  'Item must be identified and/or marked according to procurement documents including any applicable codes or standards. The identification/marking must match that specified in the shipping and/or procurement documents.',
  <div key={'tierTwo4'}>
    <div>Verification that item physical properties conform to specified requirements.
      This includes verification that any chemical and physical test reports meet the procurement requirements.
    </div>
    <div style={{ marginTop: '10px' }}><span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span>This inspection will only be applicable if the provided procurement documents, specifications,
      or standards specify specific material physical and/or chemical properties.
    </div>
    <div style={{ marginTop: '10px' }}><span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span> If inspection/testing of physical properties beyond verification of test reports is required, the P-TSME must arrange for the inspection/test.
    </div>
  </div>,
  <div key={'tierTwo5'}>Item must not exhibit indications of being counterfeit.
    See <a href="https://int.lanl.gov/policy/documents/P330-9.pdf" >P330-9</a>, Suspect/Counterfeit Items (S/CI) for indications.</div>
];

export const FD102_104TierThreeComments = [
  'Electrical Insulation (Optional)',
  'Item Dimensions (Optional)',
  'Weld Preparations (Optional)',
  'Workmanship (Optional)',
  'Lubricants and oils (Optional)',
];

export const FD102_104TierThreeCommentsPrint = [
  <div key={'tierThree1'}>
    <div style={{ marginBottom: '10px' }}>
      Testing to ensure that insulation resistance of motors,
      generators, and control and power cables conform with specifications.
    </div>
    <span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span>  These tests must be coordinated with the LANL Chief Electrical Inspector.
  </div>,
  <div key={'tierThree2'}>
    <div>
      Verification of general features as specified in procurement documents or catalog data, such as:
    </div>
    <div style={{ marginTop: '10px', marginLeft: '20px', fontSize: '0.9rem' }}>
      a) Overall length, width, height, and diameters.
    </div>
    <div style={{ marginLeft: '20px', fontSize: '0.9rem', marginBottom: '10px' }}>
      b) Diameter of threads and verification of thread pitch and type.
    </div>
    <div>
      <span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span> This inspection will only be applicable if the provided procurement documents,
      specifications, or standards specify dimensions and tolerances.
    </div>
  </div>,
  <div key={'tierThree3'}>
    <div style={{ marginBottom: '10px' }}>
      Verification that weld preparations are in accordance with applicable drawings and specifications.
    </div>
    <div style={{ marginBottom: '10px' }}>
      <span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span> This inspection will only be applicable if the provided procurement documents,
      specifications, or standards specify weld preparations.
    </div>
    <div>
      <span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span>  If weld preparations will be verified at LANL onsite inspection,
      the P-TSME must arrange for the inspection by a LANL approved welding inspector(see  <a href="https://engstandards.lanl.gov/ESM_Chapters.shtml">Engineering Chapter 13</a>).
    </div>
  </div>,
  <div key={'tierThree4'}>
    <div style={{ marginBottom: '10px' }}>
      Visual inspection of accessible areas to assure that the workmanship
      is satisfactory to meet the intent of the requirements.
    </div>
    <div>
      <span style={{ color: 'red', textDecoration: 'underline', textDecorationThickness: '2px', fontWeight: 'bold' }}>Important:</span> This inspection will only be applicable if the workmanship standards
      and/or criteria are provided or referenced here:
    </div>
  </div>,
  'Lubricants and/or oils must be present, and the type(s) required by the procurement documents or manufacturer’s provided instructions. ',
];

export const FD102_104TierFourComments = [
  'Protective covers and seals (Optional)',
  'Coatings and preservatives (Optional)',
  'Inert gas blanket (Optional)',
  'Desiccant (Optional)',
  'Impact recording instruments (Optional)',
  'Chemicals such as reagents, standards, or acids (Optional)'
];

export const FD102_104TierFourCommentsPrint = [
  'Visual inspection to assure that covers and seals meet their intended function.',
  'Verification that coatings and preservatives are applied in accordance with specifications, purchase orders, or manufacturer’s instructions.',
  'Verification that the inert gas blanket pressure is within the acceptable limits.',
  'Verification that the desiccant is not saturated, as indicated by humidity indicators.',
  'Verification that impact recording instruments do not fail to meet established criteria.',
  'Verify that items do not show vapor release crystal formation at the screw cap.'
];

export const FD102_104TierFiveQuestions = [
  ['Hold for P-TSME to witness unpacking of items. Contact P-TSME to make arrangements before commencing unpacking of items.', 'Witness'],
  ['Hold for ASME material representative review.  See ASME holding area signs for ASME contact information.  See ESM Ch, 17 for more info.', 'ASME'],
  ['Hold for P-TSME/QAR to witness unpacking of items. (Contact P-TSME/QAR to make arrangements before commencing unpacking of items.)', 'QAR']
];

export const FD102_104SupplierComment =
  <div key={'tierThree2'}>
    <div>
      Applicable Supplier Documentation must:
    </div>
    <div style={{ marginTop: '10px', marginLeft: '20px', fontSize: '0.9rem' }}>
      • meet the requirements of the procurement documents,
    </div>
    <div style={{ marginLeft: '20px', fontSize: '0.9rem', marginBottom: '10px' }}>
      • be traceable to the items provided and procurement documents.
    </div>
  </div>;
