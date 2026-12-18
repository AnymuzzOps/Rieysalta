from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 for engine,device in [('chromium',None),('chromium','Pixel 7'),('webkit','iPhone 13')]:
  if engine=='webkit' and not os.getenv('CI'):continue
  b=getattr(p,engine).launch(**({} if os.getenv('CI') else {'executable_path':'/usr/bin/chromium','args':['--no-sandbox']}))
  t=b.new_page(**(p.devices[device] if device else {}))
  t.set_default_timeout(8000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.add_init_script('''window.events=[];window.stops=0;
  const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...args){
   events.push([this.buffer.duration,this.context.state,this.playbackRate.value]);
   return start.apply(this,args)
  };
  AudioBufferSourceNode.prototype.stop=function(...args){stops++;return stop.apply(this,args)}''')
  t.goto('http://localhost:8123/Rieysalta/')
  t.wait_for_selector('.helium.ready')
  btn=t.locator('.helium button')
  canvas=t.locator('.helium canvas')
  def click():btn.tap() if device else btn.click()
  def events():return t.evaluate('events')
  r=canvas.bounding_box()
  x,y=r['x']+r['width']*.04,r['y']+r['height']*.22
  def twice():
   if device:t.touchscreen.tap(x,y);t.touchscreen.tap(x,y)
   else:t.mouse.dblclick(x,y)
  assert not events()
  click()
  t.wait_for_timeout(600)
  assert not events()
  twice()
  t.wait_for_timeout(3120)
  print(engine,device,events(),errors,flush=True)
  assert any(.15<d<.24 for d,_,_ in events())
  assert any(.275<d<.37 for d,_,_ in events())
  click()
  assert t.evaluate('stops')>0
  t.wait_for_timeout(620)
  click()
  if device=='Pixel 7':
   cd=t.context.new_cdp_session(t)
   def touch(name,x,y):cd.send('Input.dispatchTouchEvent',{'type':'touch'+name,'touchPoints':[] if name=='End' else [{'x':x,'y':y}]})
   touch('Start',x,y)
   for i in range(10):touch('Move',x+2,y-i*10)
   touch('End',x,y)
   assert t.evaluate('scrollY')==0
  else:
   t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+100,y+30,steps=10);t.mouse.up()
  t.wait_for_timeout(750)
  print('drag',events(),flush=True)
  assert any(.12<d<.20 for d,_,_ in events())
  assert all(state=='running' for _,state,_ in events())
  click()
  n=len(events())
  twice()
  t.wait_for_timeout(3300)
  assert len(events())==n and not errors
  b.close()
