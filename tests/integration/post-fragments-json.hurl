POST http://localhost:8080/v1/fragments
Content-Type: application/json
[BasicAuth]
user1@email.com:Test123!

`{"message":"hello world"}`

HTTP/1.1 201
[Captures]
url: header "Location"

GET {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: application/json

[Asserts]
jsonpath "$.message" == "hello world"
