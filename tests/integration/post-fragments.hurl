# Authenticated POST to /v1/fragments
POST http://localhost:80/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`Hello World!`
HTTP/1.1 201
[Asserts]
header "Location" matches "^http://localhost:80/v1/fragments/[A-Za-z0-9_-]+$"
jsonpath "$.status" == "ok"
jsonpath "$.fragment.id" matches "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
jsonpath "$.fragment.ownerId" == "user1@email.com"
jsonpath "$.fragment.created" isString
jsonpath "$.fragment.updated" isString
jsonpath "$.fragment.type" == "text/plain"
jsonpath "$.fragment.size" == 12
[Captures]
url: header "Location"
GET {{url}}
[BasicAuth]
user1@email.com:Test123!
HTTP/1.1 200
Content-Type: text/plain
Content-Length: 12
[Asserts]
body == "Hello World!"
