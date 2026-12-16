"""Single-process QR bridge. Put behind a trusted TLS reverse proxy."""
import json, os, re, secrets, time, threading
from urllib.parse import urlencode, parse_qs
from urllib.request import Request, urlopen
from reportlab.graphics.barcode.qrencoder import QRCode

origin=os.environ['PUBLIC_URL'].rstrip('/')
assert re.fullmatch(r'https://[a-zA-Z0-9.-]+(:[0-9]+)?',origin)
client=os.environ['DM_CLIENT_ID']
secret=os.environ['DM_CLIENT_SECRET']
callback=origin+'/callback'
api='https://api.dailymotion.com'
lock=threading.Lock()
pending={}
sessions={}
def rand():
    return secrets.token_urlsafe(32)

def profile(token):
    req=Request(api+'/me?fields=id,screenname',headers={'Authorization':'Bearer '+token})
    with urlopen(req,timeout=10) as res:
        data=json.load(res)
        return data.get('screenname') or data['id']

def exchange(code):
    body=urlencode(dict(client_id=client,client_secret=secret,redirect_uri=callback,
                        grant_type='authorization_code',code=code)).encode()
    with urlopen(api+'/oauth/token',data=body,timeout=10) as res:
        token=json.load(res)['access_token']
    return token,profile(token)

def app(env,start):
    def respond(data,status='200 OK',extra=None):
        js=isinstance(data,dict)
        start(status,[('Content-Type','application/json' if js else 'text/plain; charset=utf-8'),
            ('Access-Control-Allow-Origin','*'),('Cache-Control','no-store'),
            ('Referrer-Policy','no-referrer'),('X-Content-Type-Options','nosniff')]+(extra or []))
        return [(json.dumps(data) if js else data).encode()]
    def expired():
        return respond('Invalid or expired link. Request a new QR on your TV.','400 Bad Request')
    now=time.monotonic()
    path=env['PATH_INFO']
    with lock:
        for table in (pending,sessions):
            for key in list(table):
                if now>=table[key]['end']:
                    del table[key]
    if env['REQUEST_METHOD']=='POST':
        size=int(env.get('CONTENT_LENGTH') or 0)
        if size>100:return expired()
        key=env['wsgi.input'].read(size).decode('ascii','ignore')
        with lock:
            if path=='/pair':
                if len(pending)>=50:return respond('Busy','429 Too Many Requests')
                key=rand()
                item=pending[key]=dict(link=rand(),end=now+300)
                qr=QRCode(None,1)
                qr.addData(origin+'/start?link='+item['link'])
                qr.make()
                return respond(dict(key=key,matrix=[''.join('1' if v else '0' for v in row) for row in qr.modules]))
            if path=='/poll' and key in pending:
                item=pending[key]
                if item.get('failed'):return expired()
                if 'token' not in item:return respond({})
                del pending[key]
                sid=rand()
                sessions[sid]=dict(token=item['token'],end=now+3600)
                return respond(dict(session=sid,name=item['name']))
            if path=='/logout':
                sessions.pop(key,None)
                return respond({})
            if path!='/me' or key not in sessions:return expired()
            token=sessions[key]['token']
        try:return respond(dict(name=profile(token)))
        except Exception:return expired()
    if env['REQUEST_METHOD']!='GET' or path not in ('/start','/callback'):return expired()
    args=parse_qs(env.get('QUERY_STRING',''))
    field='link' if path=='/start' else 'state'
    value=args.get(field,[''])[0]
    with lock:
        item=next((p for p in pending.values() if value and p.get(field)==value),None)
        if not item:return expired()
        del item[field]
        if field=='link':
            item['state']=rand()
            params=urlencode(dict(client_id=client,redirect_uri=callback,response_type='code',state=item['state']))
            return respond('Opening Dailymotion','302 Found',[('Location',api+'/oauth/authorize?'+params)])
    try:
        token,name=exchange(args['code'][0])
    except Exception:
        with lock:item['failed']=True
        return respond('Sign-in unsuccessful. Request a new QR on your TV.','400 Bad Request')
    with lock:item.update(token=token,name=name)
    return respond('Account authorized. Check the account name on your TV. You can close this page.')
