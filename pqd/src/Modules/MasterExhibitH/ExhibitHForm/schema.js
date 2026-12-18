import y from '../../../utils/yup';

const blankError = 'This field cannot be left blank';

export const ExhibitHSchema = y.object({
  masterExHQNR: y.object().when('masterExH', {
    is: true,
    then: y.object({
      task_order_release: y.string().required(blankError),
      supplier: y.string().required(blankError),
      supplier_comments: y.string().when('supplier', {
        is: 'Yes',
        then: y.string().required(blankError),
      }),
      sow_comments: y.string().required(blankError),
      owning_org_comments: y.string().required(blankError),
      pqd_type: y.object().test('at-least-one', 'You must select at least one',
        (value) => Object.values(value).filter((v) => v).length > 0,
      )
    })
  }),

  doe: y.object().when('procurement_type', {
    is: 'DOE',
    then:
      y.object({
        qa_require: y.string().required(blankError),
        doe_qc_02d_comments: y.string().when('qa_require', {
          is: 'Yes',
          then: y.string().required(blankError),
        }),
      })
  }),

  ExH_Part1: y
    .object()
    .when(['procurement_type', 'supplier_options.Contruction'], {
      is: (proc, contruction) => (proc === 'DOE' || proc === 'LANL') && !contruction,
      then:
        y.object({
          calibration: y.string().required(blankError),
          insturc_test: y.string().required(blankError),
          lanl_hold: y.string().required(blankError),
          proj_qa_qc: y.string().required(blankError),
          qd_02_comments: y.string().when('insturc_test', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_03_comments: y.string().when('eng_draw', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_09_comments: y.string().when('lanl_hold', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_12_comments: y.string().when('calibration', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_14_comments: y.string().when('proj_qa_qc', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_17_comments: y
            .string()
            .when('req_qual', {
              is: 'Yes',
              then: y.string().required(blankError),
            }),
          req_qual: y.string().required(blankError),
        })
    })
    .when(['supplier_options.Physical', 'procurement_type'], {
      is: (Physical, proc) => Physical && proc !== 'IESL',
      then:
        y.object({
          as_built: y.string().required(blankError),
          cmtr: y.string().required(blankError),
          cert_analy: y.string().required(blankError),
          hlr: y.string().required(blankError),
          item_mark: y.string().required(blankError),
          item_proc: y.string().required(blankError),
          oem_spare: y.string().required(blankError),
          qd_05_comments: y.string().when('cmtr', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_06_comments: y.string().when('storage_req', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_07_comments: y.string().when('hlr', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_08_comments: y.string().when('item_mark', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_15_comments: y.string().when('oem_spare', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_18_comments: y.string().when('cert_analy', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          storage_req: y.string().required(blankError),
        })
    })
    .when(['supplier_options.Physical', 'supplier_options.Software', 'procurement_type'], {
      is: (Physical, Software, proc) => (Physical || Software) && proc !== 'IESL',
      then:
        y.object({
          manual_materials: y.string().required(blankError),
          oem: y.string().required(blankError),
          qd_11_comments: y.string().when('oem', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          qd_19_comments: y.string().when('manual_materials', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['supplier_options.Services', 'procurement_type'], {
      is: (Services, proc) => Services && proc !== 'IESL',
      then:
        y.object({
          eng_draw: y.string().required(blankError),
        })
    })
    // Starting here and down multi-level masters have an exception
    // This allows for schema validation on mixed levels
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type', 'supplier_options.Services'], {
      is: (masterPqd, pqd, proc, Services) => (masterPqd['QL-1'] || pqd === 'QL-1') && proc !== 'IESL' && Services,
      then:
        y.object({
          nqa: y.string().required(blankError),
        })
    })
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type'], {
      is: (masterPqd, pqd, proc) => (masterPqd['QL-3'] || pqd === 'QL-3') && proc !== 'IESL',
      then:
        y.object({
          cert_calib: y.string().when('insturc_test', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['pqd_type', 'supplier_options.Calibration'], {
      is: (pqd, Calibration) => pqd === 'QL-2' && Calibration,
      then:
        y.object({
          calibration: y.string().required(blankError),
          qd_12_comments: y.string().when('calibration', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['procurement_type', 'supplier_qa_qc'], {
      is: (proc, supplier_qa_qc) => proc === 'SD330' && supplier_qa_qc === 'Yes',
      then: y.object({
        proj_qa_qc: y.string().required(blankError),
        qd_14_comments: y.string().when('proj_qa_qc', {
          is: 'Yes',
          then: y.string().required(blankError),
        }),
      })
    }),

  iesl: y
    .object()
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type'], {
      is: (masterPqd, pqd, proc) => (masterPqd['QL-1'] || pqd === 'QL-1') && proc === 'IESL',
      then:
        y.object({
          ml: y.string().required(blankError),
          method_2: y.string().when('ml', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          activity: y.array().when(['method_3', 'method_b'], {
            is: (method_3, method_b) => method_3 === 'Yes' || method_b === 'Yes',
            then: y.array().of(
              y.object({
                activity_witness: y.string().required(blankError),
              }))
          }),
          document: y.array().when(['method_2', 'ml'], {
            is: (method_2, ml) => method_2 === 'Yes' && ml === 'Yes',
            then: y.array().of(
              y.object({
                cgd_doc_details: y.string().required(blankError),
                cgd_doc_rev: y.string().required(blankError)
              })
            )
          }),
          subcon: y.string().when(['method_2', 'ml'], {
            is: (method_2, ml) => method_2 === 'Yes' && ml === 'Yes',
            then: y.string().required(blankError),
          }),
          subcon_title: y.string().when(['method_2', 'ml'], {
            is: (method_2, ml) => method_2 === 'Yes' && ml === 'Yes',
            then: y.string().required(blankError),
          }),
          method_3: y.string().when('ml', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
          method_b: y.string().when('ml', {
            is: 'No',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type'], {
      is: (masterPqd, pqd, proc) => (masterPqd['QL-2'] || pqd === 'QL-2') && proc === 'IESL',
      then: y.object({
        method_b: y.string().required(blankError),
        activity: y.array().when('method_b', {
          is: 'Yes',
          then: y.array().of(
            y.object({
              activity_witness: y.string().required(blankError),
            }))
        }),
      }),
    }),

  lanl: y
    .object()
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type'], {
      is: (masterPqd, pqd, proc) => (masterPqd['QL-1'] || pqd === 'QL-1') && proc === 'LANL',
      then:
        y.object({
          cgd_options: y.object().when('eval_ded', {
            is: 'Yes',
            then: y.object().test('at-least-one', 'You must select at least one',
              (value) => Object.values(value).filter((v) => v).length > 0,
            )
          }),
          eval_ded: y.string().required(blankError),
          lanl_qc_22_comments: y.string().required(blankError),
          subcon_cgd: y.string().when(['cgd_options.Dedication', 'eval_ded', 'supplier_manu'], {
            is: (cgd, evel, supplier_manu) => (cgd && evel === 'Yes') || ((supplier_manu === 'Only' || supplier_manu === 'LANL') &&
            evel === 'No'),
            then: y.string().required(blankError),
          }),
        })
    })
    .when(
      [
        'masterExHQNR.pqd_type',
        'pqd_type',
        'procurement_type',
        'supplier_options.Physical',
      ],
      {
        is: (masterPqd, pqd, proc, Physical) =>
          (masterPqd['QL-1'] || pqd === 'QL-1') && proc === 'LANL' && Physical,
        then:
          y.object({
            supplier_manu: y.string().when('eval_ded', {
              is: 'No',
              then: y.string().required(blankError),
            }),
            ship_storage: y.string().when(['supplier_manu', 'eval_ded'], {
              is: (supplier_manu, eval_ded) => supplier_manu === 'Designs' && eval_ded === 'No',
              then: y.string().required(blankError)
            }),
            lanl_qc_17_comments: y.string().when(['supplier_manu', 'eval_ded', 'ship_storage'], {
              is: (supplier_manu, eval_ded, ship_storage) =>
                ((supplier_manu === 'Only' || supplier_manu === 'LANL') || (supplier_manu === 'Designs' && ship_storage === 'Yes')) &&
              eval_ded === 'No',
              then: y.string().required(blankError),
            }),
            type_b: y.string().when(['supplier_manu', 'eval_ded'], {
              is: (supplier_manu, eval_ded) =>
                (supplier_manu === 'Only' || supplier_manu === 'LANL' || supplier_manu === 'Designs') &&
                eval_ded === 'No',
              then: y.string().required(blankError),
            }),
            qa_require: y.string().when(['supplier_manu', 'eval_ded'], {
              is: (supplier_manu, eval_ded) =>
                (supplier_manu === 'Only' || supplier_manu === 'LANL' || supplier_manu === 'Designs') &&
                eval_ded === 'No',
              then: y.string().required(blankError),
            }),
            lanl_qc_02d_comments: y.string().when('qa_require', {
              is: 'Yes',
              then: y.string().required(blankError),
            }),
          })
      }
    )
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type', 'supplier_options.Services'], {
      is: (masterPqd, pqd, proc, Services) => (masterPqd['QL-1'] || pqd === 'QL-1') && proc === 'LANL' && Services,
      then:
        y.object({
          proc_engin: y.string().when('eval_ded', {
            is: 'No',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(
      [
        'masterExHQNR.pqd_type',
        'pqd_type',
        'procurement_type',
        'supplier_options.Services',
        'supplier_options.Physical',
        'supplier_options.Software'
      ],
      {
        is: (masterPqd, pqd, proc, Services, Physical, Software) =>
          (masterPqd['QL-1'] || pqd === 'QL-1') && proc === 'LANL' && Services && !Physical && !Software,
        then:
          y.object({
            supplier_services: y.string().when('eval_ded', {
              is: 'No',
              then: y.string().required(blankError),
            }),
            subcon_cgd: y.string().when(['supplier_services', 'eval_ded'], {
              is: (supplier_services, eval_ded) => supplier_services === 'Yes' && eval_ded === 'No',
              then: y.string().required(blankError),
            }),
          })
      }
    )
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type'], {
      is: (masterPqd, pqd, proc) => (masterPqd['QL-2'] || pqd === 'QL-2') && proc === 'LANL',
      then:
        y.object({
          lanl_qc_19_comments: y.string().when(['$masterExHQNR.pqd_type'], {
            is: (masterPqd) => !masterPqd['QL-1'],
            then: y.string().required(blankError)
          }),
          qa_require: y.string().when(['$masterExHQNR.pqd_type', 'eval_ded'], {
            is: (masterPqd, eval_ded) => !masterPqd['QL-1'] || (eval_ded === 'Yes' && masterPqd['QL-1']),
            then: y.string().required(blankError)
          }),
          lanl_qc_02d_comments: y.string().when('qa_require', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['masterExHQNR.pqd_type', 'pqd_type', 'procurement_type', 'supplier_options.Services'], {
      is: (masterPqd, pqd, proc, Services) => (masterPqd['QL-2'] || pqd === 'QL-2') && proc === 'LANL' && Services,
      then:
        y.object({
          proc_engin: y.string().required(blankError)
        })
    })
    .when(
      [
        'masterExHQNR.pqd_type',
        'pqd_type',
        'procurement_type',
        'supplier_options.Services',
        'supplier_options.Physical',
        'supplier_options.Software',
      ],
      {
        is: (masterPqd, pqd, proc, Services, Physical, Software) =>
          (masterPqd['QL-2'] || pqd === 'QL-2') && proc === 'LANL' && Services && !Physical && !Software,
        then:
          y.object({
            type_b: y.string().required(blankError),
          }
          ),
      })
    // QL-3 has no unique fields and the validation for muilti-level master
    // is handled by higher level QLs
    // Single level master functions the same as regular ExH
    .when(['pqd_type', 'procurement_type'], {
      is: (pqd, proc) => (pqd === 'QL-3' && proc === 'LANL'),
      then:
        y.object({
          qa_require: y.string().required(blankError),
          lanl_qc_01d_comments: y.string().when('qa_require', {
            is: 'Yes',
            then: y.string().required(blankError),
          }),
        })
    })
    .when(['pqd_type', 'procurement_type', 'supplier_options.Services'], {
      is: (pqd, proc, Services) => pqd === 'QL-3' && proc === 'LANL' && Services,
      then:
        y.object({
          proc_engin: y.string().required(blankError)
        })

    }),

  procurement_type: y.string().required(blankError),
  procurement_id: y.string().required(blankError),
  pqd_type: y.string().when(['masterExH', 'release'], {
    is: (masterExH, release) => (!masterExH || release),
    then: y.string().required(blankError)
  }),
  supplier_options: y.object().when(['procurement_type'], {
    is: (proc) => proc !== 'SD330',
    then: y.object().test('at-least-one', 'You must select at least one',
      (value) => Object.values(value).filter((v) => v).length > 0,
    )
  }),
  supplier_qa_qc: y.string().when('procurement_type', {
    is: 'SD330',
    then: y.string().required(blankError),
  }),

});
