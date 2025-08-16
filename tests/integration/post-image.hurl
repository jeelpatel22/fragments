# POST an image fragment, GET it, then DELETE it

# Create image/png fragment (using simple bytes as payload; server stores raw bytes)
POST http://localhost:80/v1/fragments
Content-Type: image/png
[BasicAuth]
user1@email.com:Test123!

`PNGDATA`

HTTP/1.1 201
[Asserts]
header "Location" matches "^http://localhost:80/v1/fragments/[A-Za-z0-9_-]+$"
jsonpath "$.status" == "ok"
jsonpath "$.data.fragment.type" == "image/png"

[Captures]
url: header "Location"

# Retrieve the fragment raw (no conversion)
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: image/png

# Delete the fragment
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

# Verify deleted
GET {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 404


