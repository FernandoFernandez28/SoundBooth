#!/bin/bash

#
# Script which invalidates a cloudfront distribution then waits for it to complete.
#

INVALIDATION=$(aws cloudfront create-invalidation --paths "/${DEPLOYMENT_PATH}/*" --distribution-id ${AWS_CLOUDFRONT_DISTRIBUTION_ID})

INVALIDATION_ID=$(echo $INVALIDATION | jq -r '.Invalidation.Id')

echo $INVALIDATION_ID

echo "Created CloudFront Invalidation"

aws cloudfront wait invalidation-completed --distribution-id ${AWS_CLOUDFRONT_DISTRIBUTION_ID} --id ${INVALIDATION_ID}

echo "CloudFront Invalidation Completed"
