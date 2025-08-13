# Markdown conversions: md -> html, md -> txt, md passthrough

# Create a Markdown fragment
POST http://localhost:80/v1/fragments
Content-Type: text/markdown
[BasicAuth]
user1@email.com:Test123!

`# Title\n\nSome text`

HTTP/1.1 201
[Captures]
url: header "Location"

# Convert to HTML
GET {{url}}.html
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/html; charset=utf-8

# Convert to Plain Text
GET {{url}}.txt
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8

# Passthrough Markdown
GET {{url}}.md
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/markdown; charset=utf-8

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200


