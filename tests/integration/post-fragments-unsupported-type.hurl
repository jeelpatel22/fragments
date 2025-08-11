POST http://localhost:80/v1/fragments
Content-Type: application/xml
[BasicAuth]
user1@email.com:Test123!

`<note><body>Invalid</body></note>`

HTTP/1.1 400
