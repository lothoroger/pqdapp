#!/bin/bash
MONIKER="rlotho"

# Don't forget to chmod +x deploy.sh


echo "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
echo "Don't forget you need to be connected to datacenter.lanl.gov!"
echo "Begining deployment! This script will pause multiple times for auth."
echo "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
echo "Development [default] or production (d/p) ..."
read DEV_OR_PROD

if [[ $DEV_OR_PROD = "p" ]]; then
  SERVER=$PRODUCTION_SERVER
else
  SERVER=$DEVELOPMENT_SERVER
fi

ssh $MONIKER@$SERVER <<ENDSSH
#commands to run on remote host
./deploy.sh qrl-api
exit
ENDSSH
