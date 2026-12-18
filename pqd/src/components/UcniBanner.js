import Alert from './Alert';

function UcniBanner() {
  return (
    <Alert
      dismissable
      message='WARNING! This system is on the LANL Yellow network.
               NO CLASSIFIED, UCNI, ECI, or ITAR information may be entered into any field.
               YOU are responsible for the information you enter into this system.'
      variant='error'
      style={{
        marginBottom: '32px',
      }}
    />
  );
}

export default UcniBanner;
