#!/bin/bash

#
# Script to make an ipk file for a LG app.
#

cd containers/lg-webos

appId=$(jq -r .id sdk-tester/_appinfo.json)
echo "AppId:" $appId

if [[ -z "${WEBOS_APP_URL}" ]]; then
    echo "WEBOS_APP_URL is not defined."
    exit 1
fi

echo "Build using WEBOS_APP_URL ${WEBOS_APP_URL}"

originalPackageVersion=$(jq -r .version package.json)
echo "Package Version:" $originalPackageVersion

# Remove non numerical values from package version ie -alpha.0 as this is not allowed in appinfo.json
packageVersion="${originalPackageVersion%%-*}"
echo "Package Version changed to:" $packageVersion

# ares-generate is a bit opinionated about the name
outputFilename=$appId"_"$packageVersion"_all.ipk"
echo "Will make IPK file: " $outputFilename

echo "Removing the output dir"
rm -rf "output";

rm -rf "sdk-tester/appinfo.json"

# Get the version from package.json, this is the one we actually want and overwrite the app info.
export WEBOS_APP_VERSION=$packageVersion

# Replace the variables in this file.
originalfile="sdk-tester/_appinfo.json"
tmpfile=$(mktemp)
cp $originalfile $tmpfile
cat $originalfile | envsubst > $tmpfile
mv $tmpfile "sdk-tester/appinfo.json"

originalfile="sdk-tester/index.html"
tmpfile=$(mktemp)
cp $originalfile $tmpfile
cat $originalfile | envsubst > $tmpfile
mv $tmpfile $originalfile

echo "Running ares-package"
ares-package -v --outdir output sdk-tester

echo "Copying ipk to known filename"
cp "output/$outputFilename" "output/app.ipk"

echo "Removing old ipk"
rm -rf "output/$outputFilename";

