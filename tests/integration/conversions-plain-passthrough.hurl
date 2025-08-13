# text/plain passthrough to .txt

# Create a text/plain fragment
POST http://localhost:80/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`hello world`

HTTP/1.1 201
[Captures]
url: header "Location"

# Passthrough as .txt
GET {{url}}.txt
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8
[Asserts]
contains "hello world"

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200


