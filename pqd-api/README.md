# LANL Express Auth Template
This projects implements the components necessary to handle LANL Weblogin based Authentication.

## Core Components
`server/controllers/auth.controller.js` handles retrieving JWT's from the auth server based on
  LANL Cookies, and roles based access on the backend

`server/routes/auth.route.js` exposes authentication endpoints in the app api.

## Shared Secret
At this point all JWT's are built with the same secret so you will need to acquire the secret from
another api project and include it in your .env file.


## Versioning
- ie. 1.2.3
- 1 - new module release (ie. form2033)
- 2 - feature release (ie. form2033 jobs / automated emails)
- 3 - minor updates (ie. modifying existing code, bugs, rewording)

## Branching Steps
1. git pull trunk                           // get latest updates
2. git checkout -b 'your-branch-name-here'  // create your branch
3. do ze werk                               // do the work
4. git add <files-you-changed>              // add only the files you intended to change
5. git commit -m "your message"             // commit your changes
6. git checkout trunk                       // switch back to trunk
7. git pull trunk                           // pull the latest version of trunk
8. get checkout your-branch-name-here       // switch back to your branch
9. git merge trunk                          // merge latest trunk into your branch, resolve conflicts here
10. npm run test                            // make sure all unit tests are passing before you push
10. git push your-branch-name               // push your changes up
11. merge request your-branch-name to trunk // publish your changes
12. merge request trunk to dev              // deploy your changes to dev
13. analysts test
14. merge request dev to beta               // deploy your changes to beta
15. customer test
16. merge request beta to master            // deploy your changes to production