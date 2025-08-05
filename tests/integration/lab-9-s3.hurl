# Lab 9 S3 Integration Test
# This test verifies that fragments can be created, retrieved, and deleted using S3 storage

# Step 1: POST a new text fragment
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`Hello S3!`

# Step 2: Confirm 201 response and capture Location header
HTTP/1.1 201
[Captures]
url: header "Location"

# Step 3: GET the fragment using the captured URL
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

# Step 4: Confirm 200 response, correct type, and body content
HTTP/1.1 200
Content-Type: text/plain
[Asserts]
body == "Hello S3!"

# Step 5: DELETE the fragment using the captured URL
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

# Step 6: Confirm 200 response for successful deletion
HTTP/1.1 200

# Step 7: Try to GET the deleted fragment again
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

# Step 8: Confirm 404 response since fragment should be deleted
HTTP/1.1 404 