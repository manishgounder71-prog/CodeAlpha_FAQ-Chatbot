import urllib.request
import json
req = urllib.request.Request('http://localhost:8080/api/chat', data=json.dumps({'question': 'Hello'}).encode(), headers={'Content-Type': 'application/json'})
try:
    res = urllib.request.urlopen(req)
    print(res.read().decode())
except urllib.error.HTTPError as e:
    print("HTTPError:", e.code)
    print(e.read().decode())
except Exception as e:
    print("Error:", e)
