import React from 'react';
import PropTypes from 'prop-types';

const Step = (props) => (
  <React.Fragment>
    {props.children}
  </React.Fragment>
);

Step.propTypes = {
  children: PropTypes.any,
  id: PropTypes.string.isRequired,
  paths: PropTypes.arrayOf(PropTypes.shape({
    cond: PropTypes.bool,
    next: PropTypes.string,
  })),
};

class Workflow extends React.Component {
  constructor(props) {
    super(props);

    this.state = { };
  }

  componentDidUpdate() {
    // console.log(this.state);
  }

  // returns the specified step component
  getStep = (id) => {
    const { children } = this.props;
    for (let i = 0; i < children.length; i++) {
      if (children[i].props.id === id) {
        return children[i];
      }
    }

    return null;
  };

  // traces all the paths back to the start.
  // this is to make sure that if a previously passed condition
  // is updated, the workflow is not affected by later answers
  // to questions that may now be hidden.
  pathTrace = () => {
    const stepIds = ['0'];
    const stepQueue = ['0'];

    do {
      // get the next step to process
      const nextStepId = stepQueue.pop();
      const step = this.getStep(nextStepId);

      if (!step) {
        throw Error(`Counld not find step with id='${nextStepId}' in 
          Workflow='${this.props.name || 'Uknown'}'.  Make sure all your 
          paths are pointing to steps that actually exist.`
        );
      }

      // if it has paths look at those
      if (step.props && step.props.paths) {
        step.props.paths.forEach((path) => {
          // if the condition is met to travel, show that step
          // and add it to the que to process it's paths
          if (path.cond) {
            stepIds.push(path.next);
            stepQueue.push(path.next);
          }
        });
      }
    } while (stepQueue.length > 0);

    return stepIds;
  };

  render() {
    const showSteps = this.pathTrace();
    const renderChildren = this.props.children.filter((step) => {
      return showSteps.includes(step.props.id);
    });

    return (
      <React.Fragment>
        {renderChildren}
      </React.Fragment>
    );
  }
}

Workflow.propTypes = {
  name: PropTypes.string,
  children: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.instanceOf(Step),
      PropTypes.object,
    ]),
  ),
};

export { Step };
export default Workflow;
