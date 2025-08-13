# YAML conversions: yaml -> json, yaml -> txt

# Create a YAML fragment
POST http://localhost:80/v1/fragments
Content-Type: application/yaml
[BasicAuth]
user1@email.com:Test123!

`name: test
tags:
  - a
  - b
count: 2`

HTTP/1.1 201
[Captures]
url: header "Location"

# Convert to JSON
GET {{url}}.json
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: application/json; charset=utf-8

# Convert to Plain Text (passthrough)
GET {{url}}.txt
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8
[Asserts]
contains "name: test"

# Cleanup
DELETE {{url}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200


