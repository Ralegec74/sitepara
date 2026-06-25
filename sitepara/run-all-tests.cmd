@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo Running backend + DB smoke tests (products/orders)
echo ============================================================

REM Start/rebuild containers
docker-compose -f docker-compose.yml up -d --build postgres backend
if errorlevel 1 (
  echo [ERROR] docker-compose up failed
  exit /b 1
)

REM Wait a bit for backend & db
echo Waiting for services...
timeout /t 8 /nobreak >nul

REM Base URL (docker-compose maps backend 3001->host 3001)
set BASE=http://127.0.0.1:3001

REM Lightweight Node runner for robust JSON parsing and POST payloads
node -e ^
"const http = require('http'); ^
function req(method, path, body){ ^
  return new Promise((resolve,reject)=>{ ^
    const data = body ? Buffer.from(JSON.stringify(body)) : null; ^
    const opts = { method, hostname:'127.0.0.1', port:3001, path, headers:{} }; ^
    if(data){ opts.headers['Content-Type']='application/json'; opts.headers['Content-Length']=data.length; } ^
    const r = http.request(opts,(res)=>{ ^
      let chunks=''; ^
      res.on('data',c=>chunks+=c); ^
      res.on('end',()=>resolve({status:res.statusCode, text:chunks})); ^
    }); ^
    r.on('error',reject); ^
    if(data) r.write(data); ^
    r.end(); ^
  }); ^
} ^
function assert(cond,msg){ if(!cond){ console.error('[ASSERT FAIL]',msg); process.exit(2);} } ^
(async ()=>{ ^
  const health = await req('GET','/api/health'); ^
  console.log('GET /api/health ->', health.status, health.text); ^
  assert(health.status===200, 'health should be 200'); ^
  let hjson; try{ hjson=JSON.parse(health.text);}catch(e){} ^
  assert(hjson && hjson.ok===true, 'health JSON must contain {ok:true}'); ^

  const prods = await req('GET','/api/products'); ^
  console.log('GET /api/products ->', prods.status); ^
  let pj; try{ pj=JSON.parse(prods.text);}catch(e){ console.error('products parse error:', e.message); throw e;} ^
  assert(prods.status===200,'products should be 200'); ^
  assert(Array.isArray(pj.products), 'products.products must be array'); ^
  assert(pj.products.length>=1,'products should have at least 1 row'); ^

  const first = pj.products[0]; ^
  console.log('First product id:', first && first.id); ^
  const idResp = await req('GET','/api/products/'+encodeURIComponent(first.id)); ^
  console.log('GET /api/products/:id ->', idResp.status); ^
  let idj; try{ idj=JSON.parse(idResp.text);}catch(e){ throw e;} ^
  assert(idResp.status===200, 'product by id should be 200'); ^
  assert(idj.product && idj.product.id, 'product JSON must contain product.id'); ^

  const unknownResp = await req('GET','/api/products/does-not-exist'); ^
  console.log('GET /api/products/does-not-exist ->', unknownResp.status); ^
  assert(unknownResp.status===404,'unknown product should be 404'); ^

  REM Create a “happy path” order with the first product
  const happy = await req('POST','/api/orders',{ ^
    buyerName:'Test Buyer', ^
    buyerPhone:'1234567890', ^
    buyerNotes:null, ^
    paymentMethod:'boutique', ^
    paymentUrl:null, ^
    momoRef:null, ^
    cartItems:[{ productId:String(first.id), qty:1 }] ^
  }); ^
  console.log('POST /api/orders (happy) ->', happy.status, happy.text); ^
  let hj; try{ hj=JSON.parse(happy.text);}catch(e){ throw e;} ^
  assert(happy.status===200,'orders happy should be 200'); ^
  assert(hj.ok===true,'orders happy JSON must contain ok:true'); ^
  assert(typeof hj.whatsappLink==='string' && hj.whatsappLink.includes('wa.me'), 'whatsappLink must look like wa.me'); ^

  REM Validation error test: missing buyerName
  const bad = await req('POST','/api/orders',{ ^
    buyerName:'', ^
    buyerPhone:'1234567890', ^
    buyerNotes:null, ^
    paymentMethod:'boutique', ^
    paymentUrl:null, ^
    momoRef:null, ^
    cartItems:[{ productId:String(first.id), qty:1 }] ^
  }); ^
  console.log('POST /api/orders (validation error) ->', bad.status, bad.text); ^
  assert(bad.status===400 || bad.status===500,'validation error should not return 200'); ^

  console.log('ALL TESTS PASSED ✅'); ^
  process.exit(0); ^
})();()"

if errorlevel 1 (
  echo [ERROR] Tests failed.
  exit /b 1
)

echo Done.
exit /b 0
