import * as y from 'yup';

/**
 * Adds the functionality to have required be toggled based on a flag
 */
y.addMethod(
  y.mixed,
  'requiredWithFlag',
  function(text, not_required) {
    const schema = this.clone();
    return not_required ? schema : schema.required(text);
  },
);

export default y;
