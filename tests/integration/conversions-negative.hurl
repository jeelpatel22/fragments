# Negative conversion cases: expect 415

# 1) text/plain -> gif (unsupported: text to image)
POST http://localhost:80/v1/fragments
Content-Type: text/plain
[BasicAuth]
user1@email.com:Test123!

`plain text`

HTTP/1.1 201
[Captures]
url_plain: header "Location"

GET {{url_plain}}.gif
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 415

DELETE {{url_plain}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

# 2) text/html -> png (unsupported: text to image)
POST http://localhost:80/v1/fragments
Content-Type: text/html
[BasicAuth]
user1@email.com:Test123!

`<h1>Header</h1>`

HTTP/1.1 201
[Captures]
url_html: header "Location"

GET {{url_html}}.png
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 415

DELETE {{url_html}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200

# 3) image/png -> gif (unsupported: PNG doesn't support GIF output)
POST http://localhost:80/v1/fragments
Content-Type: image/png
[BasicAuth]
user1@email.com:Test123!

`PNGDATA`

HTTP/1.1 201
[Captures]
url_img: header "Location"

GET {{url_img}}.gif
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 415

DELETE {{url_img}}
[BasicAuth]
user1@email.com:Test123!

HTTP/1.1 200



