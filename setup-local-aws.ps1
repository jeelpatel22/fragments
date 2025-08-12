# PowerShell script to set up local AWS resources for testing

Write-Host "Setting up local AWS resources..."

# Set AWS environment variables
$env:AWS_ACCESS_KEY_ID = "test"
$env:AWS_SECRET_ACCESS_KEY = "test"
$env:AWS_SESSION_TOKEN = "test"
$env:AWS_DEFAULT_REGION = "us-east-1"

Write-Host "Waiting for LocalStack S3..."
do {
    Start-Sleep -Seconds 2
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:4566/_localstack/health" -Method Get
        if ($response.s3 -eq "running" -or $response.s3 -eq "available") {
            break
        }
    } catch {
        Write-Host "LocalStack not ready yet..."
    }
} while ($true)

Write-Host "LocalStack S3 Ready"

# Create S3 bucket
Write-Host "Creating S3 bucket..."
aws --endpoint-url=http://localhost:4566 s3api create-bucket --bucket fragments

# Create DynamoDB table
Write-Host "Creating DynamoDB table..."
aws --endpoint-url=http://localhost:8000 dynamodb create-table `
    --table-name fragments `
    --attribute-definitions AttributeName=ownerId,AttributeType=S AttributeName=id,AttributeType=S `
    --key-schema AttributeName=ownerId,KeyType=HASH AttributeName=id,KeyType=RANGE `
    --provisioned-throughput ReadCapacityUnits=10,WriteCapacityUnits=5

Write-Host "Waiting for DynamoDB table to be active..."
aws --endpoint-url=http://localhost:8000 dynamodb wait table-exists --table-name fragments

Write-Host "Local AWS resources setup complete!"



