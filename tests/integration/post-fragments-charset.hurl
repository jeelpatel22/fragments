POST http://localhost:8080/v1/fragments
Content-Type: text/plain; charset=utf-8
[BasicAuth]
user1@email.com:Test123!

`Charset test`

HTTP/1.1 201
[Captures]
url: header "Location"

GET {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/plain

[Asserts]
body == "Charset test"
