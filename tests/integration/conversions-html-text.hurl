# HTML conversions: html -> txt and html passthrough

# Create an HTML fragment
POST http://localhost:80/v1/fragments
Content-Type: text/html
[BasicAuth]
user1@email.com:Test123!

`<html><body><h1>Title</h1><p>Paragraph</p></body></html>`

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
contains "Title"
contains "Paragraph"

# Passthrough HTML
GET {{url}}.html
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/html; charset=utf-8
[Asserts]
contains "<h1>Title</h1>"

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200


