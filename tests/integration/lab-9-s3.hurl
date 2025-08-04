# Lab 9 S3 Integration Test
# Test POST, GET, DELETE workflow with S3 storage

# 1. POST a new text fragment
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!
`Hello S3!`

# 2. Confirm 201 response and capture Location header
HTTP/1.1 201
[Asserts]
header "Location" matches "^http://localhost:8080/v1/fragments/[A-Za-z0-9_-]+$"
jsonpath "$.status" == "ok"
jsonpath "$.fragment.type" == "text/plain"
jsonpath "$.fragment.size" == 9
[Captures]
url: header "Location"

# 3. GET the fragment using the captured URL
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

# 4. Confirm 200 response with correct content
HTTP/1.1 200
Content-Type: text/plain
Content-Length: 9
[Asserts]
body == "Hello S3!"

# 5. DELETE the fragment
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

# 6. Confirm 200 response for successful deletion
HTTP/1.1 200

# 7. Try to GET the deleted fragment again
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

# 8. Confirm 404 response since fragment should be deleted
HTTP/1.1 404 