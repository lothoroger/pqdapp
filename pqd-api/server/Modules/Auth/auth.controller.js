/**
 * Quickly determine if a user is logged in or not.
 */
function isAuthenticated(req, res, next) {
  if (!req.user) {
    res.status(401).json({
      authenticated: false,
      message: 'user has not been authenticated',
    });
  } else {
    next();
  }
};

/**
 * Determine if a give user has at least one role specified in the list
 * @param {Object} user A record from the univeral Accounts collection
 * @param {Array} roles A list of roles to check to user against
 */
function hasRoles(user, roles) {
  return !!user && !!roles.filter((role) => !!user?.roles?.includes(role))?.length;
}

/**
 * Checks whether a user exists in form data submitted with this request
 * @param {Object} user The user to check
 * @param {Object} data The form data submitted with this request
 * @param {Array} dataProps A list of properties the user to check could live under
 */
function userIsInData(user, data, dataProps) {
  const { z_number } = user;
  let inData = false;

  // check each specified property
  dataProps.forEach((prop) => {
    // z_number sometimes lives by itself or under a 'user' prop
    let propZnumber = data?.[prop]?.z_number || data?.[prop]?.user?.z_number;

    // Some records have roles defined in requals too, and they should override
    // any role of the same name within the record
    if (data?.requals?.length > 0) {
      const requal = data.requals[data.requals.length - 1];
      propZnumber = requal?.[prop]?.z_number || requal?.[prop]?.user?.z_number;
    }

    // the the user exists on the property, they are in the data
    if (propZnumber === z_number) {
      inData = true;
    }
  });

  return inData;
}

/**
 * Checks whether a user exists in the path of the api call
 * @param {Object} user The user making the request
 * @param {Object} params The params that are in the path
 * @param {Array} pathProps A list of properties to check where the user could live at
 */
function userIsInPath(user, params, pathProps) {
  const { z_number } = user;
  let inPath = false;

  // check each specified property
  pathProps.forEach((prop) => {
    // the the user exists on the property, they are in the data
    if (params[prop] === z_number) {
      inPath = true;
    }
  });

  return inPath;
}

/**
 * Block a request where the user does not have the role specified
 * @param  {Object} config A config object with the following options:
 *  allowedRoles - A list of roles that are permitted
 *  userInPath - A property in the req.params body that holds a user z_number to check
 *    against the user submitting the request
 *  userInData - A property in the data body that holds a user z_number to check
 *    against the user submitting the request
 */
function permit({ allowedRoles = [], userInPath = [], userInData = [] }) {
  // return a middleware
  return (req, res, next) => {
    const rolePermitted = hasRoles(req.user, allowedRoles);
    const userPermitted = userIsInPath(req.user, req.params, userInPath) ||
      userIsInData(req.user, req.record, userInData);

    // if they are permitted by role, or for being who they are when the flag is set
    if (rolePermitted || userPermitted) {
      return next();
    }

    // assume rejection
    res.status(403);
    return res.json({ message: 'Forbidden' }); // user is forbidden
  };
}

export default {
  isAuthenticated,
  hasRoles,
  userIsInData,
  userIsInPath,
  permit,
};
