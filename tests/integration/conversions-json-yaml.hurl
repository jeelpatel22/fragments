# JSON -> YAML conversion test

# Create a JSON fragment
POST http://localhost:80/v1/fragments
Content-Type: application/json
[BasicAuth]
user1@email.com:Test123!

`{"name":"test","count":1}`

HTTP/1.1 201
[Captures]
url: header "Location"

# Convert to YAML
GET {{url}}.yaml
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: application/yaml; charset=utf-8

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

