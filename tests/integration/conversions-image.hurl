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

# Convert to JPEG
GET {{url}}.jpg
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: image/jpeg

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

