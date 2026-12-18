/**
 * A Fieldset with bottom margin and built in legend
 */
export default function Fieldset({ children, legend, legendProps, ...rest }) {
  return (
    <fieldset style={{ marginBottom: '24px' }} {...rest}>
      {legend && <legend {...legendProps}>{legend}</legend>}
      {children}
    </fieldset>
  );
}
