import os,io,json
os.environ.update(PUBLIC_URL='https://test.example',DM_CLIENT_ID='test',DM_CLIENT_SECRET='dummy')
import pairing as p
p.exchange=lambda code:('dummy','User')
def call(path,body='',query='',status='200'):
 def start(s,h):
    assert s.startswith(status),s
 data=p.app(dict(PATH_INFO=path,REQUEST_METHOD='GET' if query else 'POST',CONTENT_LENGTH=len(body),QUERY_STRING=query,**{'wsgi.input':io.BytesIO(body.encode())}),start)[0]
 return json.loads(data) if data.startswith(b'{') else data
d=call('/pair')
assert len(d['matrix'])>20
key=d['key']
assert call('/poll',key)=={}
item=p.pending[key]
call('/start',query='link='+item['link'],status='302')
call('/callback',query='state=bad&code=test',status='400')
q='state='+item['state']+'&code=test'
call('/callback',query=q)
call('/callback',query=q,status='400')
result=call('/poll',key)
assert result['name']=='User'
call('/poll',key,status='400')
call('/logout',result['session'])
assert not p.sessions
print('Mock OAuth, replay rejection and logout passed')
