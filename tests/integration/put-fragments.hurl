# PUT /v1/fragments/:id - Update Fragment
# This test file verifies the PUT endpoint for updating fragments

# First, create a fragment to update
POST http://localhost:80/v1/fragments
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: text/plain

`This is a test fragment that will be updated.`

HTTP/1.1 201
[Asserts]
status == 201
header "Location" contains "/v1/fragments/"
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment" != null
jsonpath "$.data.fragment.id" != null
jsonpath "$.data.fragment.ownerId" == "user1@email.com"
jsonpath "$.data.fragment.type" == "text/plain"

# Extract the fragment ID from the response
[Captures]
fragment_id: jsonpath "$.data.fragment.id"

# Now update the fragment with new content and type
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: text/markdown

# Updated Markdown Content
`This is the updated content in markdown format.`

HTTP/1.1 200
[Asserts]
status == 200
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment" != null
jsonpath "$.data.fragment.id" == "{{fragment_id}}"
jsonpath "$.data.fragment.ownerId" == "user1@email.com"
jsonpath "$.data.fragment.type" == "text/markdown"
jsonpath "$.data.fragment.size" > 0

# Test updating with JSON content
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: application/json

`{
  "message": "Updated JSON content",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "count": 42
}`

HTTP/1.1 200
[Asserts]
status == 200
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment" != null
jsonpath "$.data.fragment.id" == "{{fragment_id}}"
jsonpath "$.data.fragment.ownerId" == "user1@email.com"
jsonpath "$.data.fragment.type" == "application/json"
jsonpath "$.data.fragment.size" > 0

# Test updating with HTML content
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: text/html

`<!DOCTYPE html>
<html>
<head><title>Updated HTML</title></head>
<body><h1>Updated Content</h1><p>This is updated HTML content.</p></body>
</html>`

HTTP/1.1 200
[Asserts]
status == 200
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment" != null
jsonpath "$.data.fragment.id" == "{{fragment_id}}"
jsonpath "$.data.fragment.ownerId" == "user1@email.com"
jsonpath "$.data.fragment.type" == "text/html"
jsonpath "$.data.fragment.size" > 0

# Test error case: Missing Content-Type header
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh

`Updated content without content-type header`

HTTP/1.1 400
[Asserts]
status == 400
jsonpath "$.error.message" == "Missing Content-Type header"

# Test error case: Unsupported content type
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: unsupported/type

`Content with unsupported type`

HTTP/1.1 400
[Asserts]
status == 400
jsonpath "$.error.message" contains "Unsupported content type: unsupported/type"

# Test error case: Fragment not found (non-existent ID)
PUT http://localhost:80/v1/fragments/non-existent-id
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh
Content-Type: text/plain

`Content for non-existent fragment`

HTTP/1.1 404
[Asserts]
status == 404
jsonpath "$.error.message" == "Fragment not found"

# Test error case: No authentication
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Content-Type: text/plain

`Content without authentication`

HTTP/1.1 401
[Asserts]
status == 401

# Test error case: Invalid authentication
PUT http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic aW52YWxpZC1hdXRo
Content-Type: text/plain

`Content with invalid auth`

HTTP/1.1 401
[Asserts]
status == 401

# Verify the final state by getting the fragment info
GET http://localhost:80/v1/fragments/{{fragment_id}}/info
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh

HTTP/1.1 200
[Asserts]
status == 200
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment" != null
jsonpath "$.data.fragment.id" == "{{fragment_id}}"
jsonpath "$.data.fragment.ownerId" == "user1@email.com"
jsonpath "$.data.fragment.type" == "text/html"
jsonpath "$.data.fragment.size" > 0

# Clean up: Delete the test fragment
DELETE http://localhost:80/v1/fragments/{{fragment_id}}
Authorization: Basic dXNlcjFAZW1haWwuY29tOlRlc3QxMjMh

HTTP/1.1 200
[Asserts]
status == 200
jsonpath "$.status" == "ok"
