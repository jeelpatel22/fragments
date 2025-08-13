# JSON conversions: json -> txt

# Create a JSON fragment
POST http://localhost:80/v1/fragments
Content-Type: application/json
[BasicAuth]
user1@email.com:Test123!

`{"a":1,"b":2}`

HTTP/1.1 201
[Captures]
url: header "Location"

# Convert to Plain Text
GET {{url}}.txt
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8
[Asserts]
contains "{\"a\":1,\"b\":2}"

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200


