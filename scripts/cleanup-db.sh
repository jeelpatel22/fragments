#!/bin/sh

echo "Cleaning up DynamoDB table..."
aws --endpoint-url=http://localhost:8000 dynamodb delete-table --table-name fragments --region us-east-1 || true

echo "Waiting for table deletion..."
sleep 2

echo "Recreating DynamoDB table..."
aws --endpoint-url=http://localhost:8000 \
  dynamodb create-table \
    --table-name fragments \
    --attribute-definitions AttributeName=ownerId,AttributeType=S AttributeName=id,AttributeType=S \
    --key-schema AttributeName=ownerId,KeyType=HASH AttributeName=id,KeyType=RANGE \
    --provisioned-throughput ReadCapacityUnits=10,WriteCapacityUnits=5 \
    --region us-east-1

echo "Waiting for table to be ready..."
aws --endpoint-url=http://localhost:8000 dynamodb wait table-exists --table-name fragments --region us-east-1

echo "Cleaning up S3 bucket..."
aws --endpoint-url=http://localhost:4566 s3 rm s3://fragments --recursive || true

echo "Database cleanup completed!"




