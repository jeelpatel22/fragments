#!/bin/sh

echo "Waiting for LocalStack to be ready..."
until curl --silent http://localstack:4566/_localstack/health | grep "\"s3\": \"\(running\|available\)\"" > /dev/null; do
    echo "Waiting for LocalStack S3..."
    sleep 2
done
echo "LocalStack S3 is ready!"

echo "Waiting for DynamoDB Local to be ready..."
until curl --silent http://dynamodb-local:8000 > /dev/null; do
    echo "Waiting for DynamoDB Local..."
    sleep 2
done
echo "DynamoDB Local is ready!"

# Set AWS environment variables
export AWS_ACCESS_KEY_ID=dummy
export AWS_SECRET_ACCESS_KEY=dummy
export AWS_DEFAULT_REGION=us-east-1

# Create S3 bucket
echo "Creating S3 bucket: fragments"
aws --endpoint-url=http://localstack:4566 s3api create-bucket --bucket fragments --region us-east-1

# Create DynamoDB table
echo "Creating DynamoDB table: fragments"
aws --endpoint-url=http://dynamodb-local:8000 \
  dynamodb create-table \
    --table-name fragments \
    --attribute-definitions AttributeName=ownerId,AttributeType=S AttributeName=id,AttributeType=S \
    --key-schema AttributeName=ownerId,KeyType=HASH AttributeName=id,KeyType=RANGE \
    --provisioned-throughput ReadCapacityUnits=10,WriteCapacityUnits=5 \
    --region us-east-1

# Wait for table to be created
echo "Waiting for DynamoDB table to be ready..."
aws --endpoint-url=http://dynamodb-local:8000 dynamodb wait table-exists --table-name fragments --region us-east-1
echo "DynamoDB table is ready!"

echo "All AWS resources are ready! Starting the application..."
exec node src/index.js

