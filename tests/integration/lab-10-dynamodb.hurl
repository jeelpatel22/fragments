# Lab 10 DynamoDB Integration Test
# This test verifies that fragments can be created, retrieved, and deleted using DynamoDB storage

# Step 1: POST a new text fragment
POST http://localhost:80/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`Hello DynamoDB!`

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
body == "Hello DynamoDB!"

# Step 5: POST another fragment to test listing
POST http://localhost:80/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`Second fragment for testing!`

# Step 6: Confirm 201 response and capture Location header
HTTP/1.1 201
[Captures]
url2: header "Location"

# Step 7: GET all fragments for the user
GET http://localhost:80/v1/fragments
[BasicAuth]
user1@email.com:Test123!

# Step 8: Confirm 200 response and verify fragments are returned
HTTP/1.1 200
Content-Type: application/json; charset=utf-8
[Asserts]
jsonpath "$" != null

# Step 9: GET all fragments with expand=true
GET http://localhost:80/v1/fragments?expand=true
[BasicAuth]
user1@email.com:Test123!

# Step 10: Confirm 200 response and verify expanded fragments
HTTP/1.1 200
Content-Type: application/json; charset=utf-8
[Asserts]
jsonpath "$" != null

# Step 11: DELETE the first fragment
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

# Step 12: Confirm 200 response for successful deletion
HTTP/1.1 200

# Step 13: DELETE the second fragment
DELETE {{url2}}
[BasicAuth]
user1@email.com:Test123!

# Step 14: Confirm 200 response for successful deletion
HTTP/1.1 200

# Step 15: Verify fragments are deleted by trying to GET them
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

# Step 16: Confirm 404 response since fragment should be deleted
HTTP/1.1 404

# Step 17: Verify second fragment is also deleted
GET {{url2}}
[BasicAuth]
user1@email.com:Test123!

# Step 18: Confirm 404 response since fragment should be deleted
HTTP/1.1 404
