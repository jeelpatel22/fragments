# Health Check Test
GET http://localhost:80
HTTP/1.1 200
Cache-Control: no-cache
[Asserts]
jsonpath "$.status" == "ok"
jsonpath "$.data.author" isString
jsonpath "$.data.githubUrl" matches /^https:\/\/github.com\/.+/
jsonpath "$.data.version" matches /^\d+\.\d+\.\d+$/
