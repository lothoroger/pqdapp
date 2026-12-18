import TextField from './TextField';

function TextArea(props) {
  return (
    <TextField
      styleOverrides={{
        root: {
          paddingTop: 0,
          paddingBottom: 0,
           '& textarea': {
            minHeight: 50,
            },
        }
      }}
      multiline={true}
      {...props}
    />
  );
}

export default TextArea;
