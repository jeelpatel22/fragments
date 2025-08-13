# Image conversion PNG -> JPEG

# Create PNG fragment
POST http://localhost:80/v1/fragments
Content-Type: image/png
[BasicAuth]
user1@email.com:Test123!

`PNGDATA`

HTTP/1.1 201
[Captures]
url: header "Location"

# Attempt conversion to JPEG (with mock PNG payload will return 415)
GET {{url}}.jpg
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 415

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

