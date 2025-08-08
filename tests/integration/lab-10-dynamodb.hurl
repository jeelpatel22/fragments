# Lab 10 DynamoDB Integration Test
# Tests the complete DynamoDB integration with S3 hybrid storage approach

# Step 1: POST a new JSON fragment
POST http://localhost:8080/v1/fragments
Content-Type: application/json
[BasicAuth]
user1@email.com:Test123!
`{ "service": "DynamoDB" }`

# Step 2: Confirm 201 response and capture Location header and fragment ID
HTTP/1.1 201
[Captures]
fragment1_url: header "Location"
fragment1_id: jsonpath "$.fragment.id"

# Step 3: GET fragment info for the first fragment
GET {{fragment1_url}}/info
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
[Asserts]
jsonpath "$.id" == "{{fragment1_id}}"
jsonpath "$.ownerId" == "48231381ba2850a496357d947d0acdca6d6ac2fca3311f6bb8acf44dd00e7b5b"
jsonpath "$.type" == "application/json"
jsonpath "$.size" == 25
jsonpath "$.created" != null
jsonpath "$.updated" != null

# Step 4: POST a second Markdown fragment
POST http://localhost:8080/v1/fragments
Content-Type: text/markdown
[BasicAuth]
user1@email.com:Test123!
`DynamoDB is **great**.`

# Step 5: Confirm 201 response and capture Location header and fragment ID
HTTP/1.1 201
[Captures]
fragment2_url: header "Location"
fragment2_id: jsonpath "$.fragment.id"

# Step 6: GET fragment info for the second fragment
GET {{fragment2_url}}/info
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
[Asserts]
jsonpath "$.id" == "{{fragment2_id}}"
jsonpath "$.ownerId" == "48231381ba2850a496357d947d0acdca6d6ac2fca3311f6bb8acf44dd00e7b5b"
jsonpath "$.type" == "text/markdown"
jsonpath "$.size" == 20
jsonpath "$.created" != null
jsonpath "$.updated" != null

# Step 7: GET all fragments (IDs only) and confirm both IDs are included
GET http://localhost:8080/v1/fragments
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
[Asserts]
jsonpath "$.length()" == 2
jsonpath "$[*]" contains "{{fragment1_id}}"
jsonpath "$[*]" contains "{{fragment2_id}}"

# Step 8: DELETE the first fragment
DELETE {{fragment1_url}}
[BasicAuth]
user1@email.com:Test123!

# Step 9: Confirm 200 response
HTTP/1.1 200

# Step 10: Try to GET the first fragment again
GET {{fragment1_url}}
[BasicAuth]
user1@email.com:Test123!

# Step 11: Confirm 404 response (fragment should be deleted)
HTTP/1.1 404

# Step 12: GET all fragments again and confirm first ID is NOT included but second ID is
GET http://localhost:8080/v1/fragments
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
[Asserts]
jsonpath "$.length()" == 1
jsonpath "$[*]" contains "{{fragment2_id}}"
jsonpath "$[*]" not contains "{{fragment1_id}}"
