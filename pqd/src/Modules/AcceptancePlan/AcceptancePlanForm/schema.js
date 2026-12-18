import y from '../../../utils/yup';

const blankError = 'This field cannot be left blank';

const qd_09Validation = (oversight, FD102) => {

  if (oversight === true || Object.keys(FD102).some((key) => key.includes('attr') && FD102[key].Attribute === true)) {
    return true;
  }
  return false;
};

export const AcceptancePlanSchema = y.object({
  fd: y.string().required(blankError),
  FD103: y.object({
    tier_one_questions: y.object().when('fd103', {
      is: true,
      then: y.object().test('at-least-one', 'You must select at least one method',
        (value) => Object.values(value).filter((v) => v === true).length > 0),
    }),
    tier_one_comments_0: y.string().when('tier_one_questions.TechVerf', {
      is: (TechVerf) => TechVerf === true,
      then: y.string().required(blankError)
    }),
    tier_one_comments_1: y.string().when('tier_one_questions.Oversight', {
      is: (Oversight) => Oversight === true,
      then: y.string().required(blankError)
    }),
    tier_one_comments_2: y.string().when('tier_one_questions.Conformance', {
      is: (Conformance) => Conformance === true,
      then: y.string().required(blankError)
    }),
    tier_proc_comments_0: y.string().when('tier_one_questions.TechVerf', {
      is: (TechVerf) => TechVerf === true,
      then: y.string().required(blankError)
    }),
    tier_proc_comments_1: y.string().when('tier_one_questions.Oversight', {
      is: (Oversight) => Oversight === true,
      then: y.string().required(blankError)
    }),
    tier_proc_comments_2: y.string().when('tier_one_questions.Conformance', {
      is: (Conformance) => Conformance === true,
      then: y.string().required(blankError)
    }),
  }),
  ncrc: y.object().when(['fd'], {
    is: (fd) => fd !== 'FD103' && fd !== '',
    then: y.object().test('at-least-one', 'You must select an NCR Coordinator',
      (value) => Object.values(value).filter((v) => v).length > 0)
  }),
  om: y.object().when(['fd'], {
    is: (fd) => fd !== 'FD103' && fd !== '',
    then: y.object().test('at-least-one', 'You must select an Owning Manager',
      (value) => Object.values(value).filter((v) => v).length > 0)
  }),
  qd_09_comments: y.string().when(['FD103.tier_one_questions.Oversight', 'FD102', 'exH_qd_09'], {
    is: (oversight, FD102, ExH_qd_09) => qd_09Validation(oversight, FD102) && ExH_qd_09 === false,
    then: y.string().required(blankError),
  }),
  FD102: y.object().shape({
    mlf102: y.string().when('fd', {
      is: 'FD102',
      then: y.string().required(blankError)
    }),
    items: y.array().of(
      y.object({
        acc_crit: y.string().required(blankError),
        item_attr: y.string().required(blankError),
        item_desc: y.string().required(blankError),
        meth_acc: y.object().test('at-least-one', 'You must select a method',
          (value) => Object.values(value).filter((v) => v).length > 0)
      })
    )
  }),
});
