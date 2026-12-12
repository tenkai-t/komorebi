"""Reapply the character, UI and town hooks to the known Three.js release.
The original production source is a bundled file. The unchanged base asset
is kept for reproducible builds. All character geometry is in src/.
No npm installation or network access is needed for this step.
"""
from hashlib import sha256
from pathlib import Path

root = Path(__file__).resolve().parent.parent
base = root / 'assets' / 'index-D2AKrf2x.js'
out = root / 'assets' / 'index-Atelier01.js'
if sha256(base.read_bytes()).hexdigest() != '654af5e6e211daa3ebc2f243e06bc5cd9ea97b7b1cb75eeb0ebf051b0403739a':
    raise SystemExit('Base release changed. Check the integration points before rebuilding.')
s = base.read_text(encoding='utf-8')

def rep(a,b):
 global s
 if a not in s: raise ValueError(a)
 s=s.replace(a,b,1)
def splice(a,b,r):
 global s
 i=s.index(a); j=s.index(b,i)
 s=s[:i]+r+s[j:]
imports="""import {atelier} from '../src/avatar.js';
"""
wiring="""
const ArtTools={Color:U,Mesh:W,Group:Nn,Vec:V,Geometry:Ir,Floats:wr,Attr:xr,Bone:Li,Skinned:Ii,Skeleton:Vi,Canvas:Ca,sRGB:We,Shader:ps,Scene:Hn,Camera:gc};
const studio=atelier(ArtTools,Yp,{normalize:c_,tones:Kg,outfits:Wg});
function R_(parent,look,name){

 const m=studio.create(parent,look,name);
 return m
}
"""
rep("function R_(e,t){",wiring+"function legacy(e,t){")
rep("function W_(e){","function W_(e){if(e.dispose){e.dispose();return}")
rep("if(this.pose===`ride`){let n=+(t>.05);", "if(a.tick){a.tick(e,{speed:i,run:n,carry:this.carrying&&this.pose==='stand',pose:this.pose,jump:r,ride:this.ridePhase,drop:this.sitLegDrop});return}if(this.pose===`ride`){let n=+(t>.05);")
rep('setCarrying(e){this.carrying=e,this.applyCarrying()}',"setCarrying(e){this.carrying=e;this.applyCarrying()}")
rep('applyCarrying(){this.model&&','applyCarrying(){if(this.model?.tick){this.model.tray.visible=this.carrying&&this.pose==="stand";return}this.model&&')
rep('this.pose===`sit`&&(B_(this.model','!this.model.tick&&this.pose===`sit`&&(B_(this.model')

# wardrobe
imports +="import {wardrobe} from '../src/closet.js';\n"
rep("qg={blue:",'qg={black:{name:"黒曜",base:"#211f29",shine:"#867485"},blue:')
rep("function zv(){","let dressing;function zv(){")
rep('document.body.classList.toggle(`dressing`,!!e&&Iv===`dress`)','document.body.classList.toggle(`dressing`,!!e&&Iv===`dress`);dressing?.show(!!e&&Iv==="dress")')
splice('let a=()=>{let e=X.data.appearance,t=X.data.model;', 'for(let e of document.querySelectorAll(`.note-tab`)',"""dressing=wardrobe(ArtTools,{hero:Z,store:X,load:id=>Np(fv,id),normalize:c_,choices:g=>{Ny(g);Fy(g);Ly(g)},turn:x=>Rv=x,spinner:Sb,notify:$,seat:()=>{if(Pv?.kind==='sit'){Z.root.position.y=Pv.y-Z.sitDrop;Ov=Z.root.position.y}}});""")
rep('Z.update(n,p,m,Dv,g)','dressing?.opened?Z.update(n,dressing.walking?1:0,false,false,dressing.walking?2.35:0):Z.update(n,p,m,Dv,g)')
rep('e.render(t,i),u||','(y?dressing.render(e,Rv,[mv.sun,mv.hemi]):e.render(t,i)),u||')
rep('hv.consume(`interact`)&&x&&x.run()','hv.consume(`interact`)&&!f&&x&&x.run()')
rep('X.update({model:``});let e=document.querySelector','let e=document.querySelector')


# animateResident
imports +="import {animateResident,decoration,bouquet} from '../src/residents.js';\n"
rep('a=R_(i,t.appearance);','a=R_(i,t.appearance,t.name);')
rep('hairColor:`chestnut`,eyeColor:`brown`});return r.tray','hairColor:`chestnut`,eyeColor:`brown`},"店員");return r.tray')
rep('return{update:o,separate:s,talkTargets:c,positions:l}', 'return{update:o,separate:s,talkTargets:c,positions:l,actors:n}')
rep('requests:{...X.data.requests,[e]:2}', 'fulfilled:{...X.data.fulfilled,[e]:qv()},requests:{...X.data.requests,[e]:2}')
rep('friends:Vp(n.friends),','fulfilled:Up(n.fulfilled),friends:Vp(n.friends),')
rep('let dressing;',"""let dressing,social,shopActor,flowerVase,delivered=0;
function updateCast(dt){
 const data=X.data,ctx={hero:Z.root,data,active:social?.active||'',pose:social?.pose,photo:social?.photo,carry:Z.carrying,ribbon:data.requests.そら===2&&data.fulfilled?.そら!==qv()};
 for(let n of pv.actors)animateResident(n,dt,ctx);
 if(bv){shopActor??={model:bv,faceT:0};delivered=Math.max(0,delivered-dt);
 animateResident(shopActor,dt,{...ctx,meet:delivered*.5,active:delivered>0?'店員':ctx.active})}
 if(flowerVase)flowerVase.visible=data.requests.はな===2;
}
""")
rep('bv&&(bv.body.position.y=Math.sin(jv*2.4+1.3)*.012,bv.head.rotation.y=Math.sin(jv*.35+1.3)*.22)','updateCast(n)')
rep('gv===0?(gv=1,Sv=0','gv===0?(delivered=2,gv=1,Sv=0')
rep('(gv=3,Z.setCarrying','(gv=3,delivered=2,Z.setCarrying')
rep('Z.root.position.set(0,K(0,-35)',"""flowerVase=decoration(ArtTools,studio.material,g=>{g.loft(0,'#398083',[[0,.146,.146],[.22,.187,.187],[.34,.118,.118],[.38,.125,.125]],18);bouquet(g,[0,.331,0],5,1.83)});
 flowerVase.position.set(-10.82,K(-10.82,-2.81),-2.81);t.add(flowerVase);
 Z.root.position.set(0,K(0,-35)""")
rep('hero:Z,input:hv','hero:Z,actors:pv.actors,clerk:bv,input:hv')


# packages
imports +="import {packages} from '../src/motion.js';\n"
splice("buildMeshyTray(){","updateMeshyTray(){","buildMeshyTray(){let group=new Nn;this.visual.add(group);group.visible=false;return group}")
rep("this.meshyRideLift():.32","this.meshyRideLift():.199")
rep("if(a.tick){a.tick(e,{speed:i,","""if(a.tick){const opt=this.motion||{};a.tick(e,{...opt,speed:i,""")
rep("this.carrying&&this.pose==='stand',pose:this.pose","this.carrying&&!opt.preview&&!opt.photo&&this.pose==='stand',pose:opt.preview?'stand':this.pose")
rep('let dressing,social,','let syncItems,timerAct=0,activeAct="",dressing,social,')
rep('function updateCast(dt){','''function action(id,duration=.85){activeAct=id;timerAct=duration}
function playMotion(dt,preview,speed){
 if(timerAct>0)timerAct-=dt;
 const P=Z.root.position,yaw=Z.root.rotation.y;
 const parcel=gv===2?"花かご":gv>=3?Zv().item:"ケーキ";
 const floor=(k,z)=>{
   if(Dv||Pv||Ey||preview)return 0;
   let h=Q.coll.groundAt(P.x+Math.sin(yaw)*z+.089*k*Math.cos(yaw),P.z+Math.cos(yaw)*z-.089*k*Math.sin(yaw),Ov+.14,.35);
   return Number.isFinite(h)?Math.min(.093,Math.max(-.064,h+.04-Ov)):0
 };
 if(Ey)Z.ridePhase+=dt*Math.min(13,speed*1.52);
 Z.motion={parcel,floor,preview,photo:social?.pose,action:timerAct>0?activeAct:hy?"fish":"",talking:!!social?.active||delivered>0}
}
function updateCast(dt){
 syncItems??=packages(ArtTools,studio.material,Dy);syncItems(Z,Z.motion.parcel,Ey,dressing.opened||social?.pose);''')
rep('dressing?.opened?Z.update','playMotion(n,dressing.opened,g),dressing?.opened?Z.update')
rep("Sy=.6,Cy=2.4","action('cat',1.3),Sy=.6,Cy=2.4")
rep("delivered=2,gv=1","action('give'),delivered=2,gv=1")
rep("gv=3,delivered=2","gv=3,action('give'),delivered=2")
s=s.replace("n.picked=!0,","action('pick'),n.picked=!0,")
rep('Gv=2,Kv++','action("give"),Gv=2,Kv++')
rep("this.meshy?Ap[this.meshy.id].sitDrop??Z_:.739","this.meshy?Ap[this.meshy.id].sitDrop??Z_:.674")
rep('Pv={kind:`sit`,x:e.x,','Pv={kind:`sit`,seatY:n.y,x:e.x,')
rep('Pv.y-Z.sitDrop','Pv.seatY-Z.sitDrop')



# setupSocial
imports +="import {setupSocial} from '../src/social.js';\n"
rep('i.lookAt(yb),Ob();','''i.lookAt(yb),Ob();
 social=setupSocial(ArtTools,{hero:Z,world:Q,people:pv,camera:i,clerk:bv,sky:mv,store:X,day:qv,busy:()=>!!(Pv||Ey||hy||Dv),short:()=>!!X.data.quickTalk,notify:$,request:ry,progress:ny,refresh:ub,snapshot:()=>[wv,Tv,Av],restore:q=>{[wv,Tv,Av]=q}});
''')
rep('e=>iy(e),wb','e=>{social.open(e);return null},wb')
rep('let r=s?.(u.name);if(r!=null)', 'let r=s?.(u.name);if(social)return;if(r!=null)')
rep('let p=f||Pv||hy?', 'social.update(n,delivered);let p=f||social.blocking||Pv||hy?')
rep('!Dv&&!f&&!Pv','!Dv&&!f&&!social.blocking&&!Pv')
rep('&&!f&&x&&x.run()','&&!f&&!social.blocking&&!document.body.classList.contains("photo")&&x&&x.run()')
rep('document.body.classList.add(`photo`)','(document.body.classList.add(`photo`),social.shoot(true))')
rep('document.body.classList.remove(`photo`)','social.shoot(false),document.body.classList.remove(`photo`)')
rep('e.code===`Escape`&&(Y(`#settings`)','!social?.key(e)&&e.code===`Escape`&&(Y(`#settings`)')
rep('(y?dressing.render(e,Rv,','if(!f)social.cameraFrame(n,delivered>0);(y?dressing.render(e,Rv,')
rep('X.update({album:[e,...X.data.album].slice(0,12)})','X.update({album:[e,...X.data.album].slice(0,12),companions:[social.photo||"",...(X.data.companions||[])].slice(0,12)})')
rep('album:X.data.album.filter((t,n)=>n!==e)','album:X.data.album.filter((t,n)=>n!==e),companions:(X.data.companions||[]).filter((t,n)=>n!==e)')
rep('fulfilled:Up(n.fulfilled),','companions:(Array.isArray(n.companions)?n.companions:[]).slice(0,12).map(x=>typeof x==="string"&&x.length<12?x:""),fulfilled:Up(n.fulfilled),')
rep('hero:Z,actors:pv.actors','hero:Z,social,actors:pv.actors')

rep('this.rideApplied=!1,this.pose===`sit`&&(B_', 'this.rideApplied=!1,!this.model.tick&&this.pose===`sit`&&(B_')
rep('t.walkPhase+=e*8.65;let p=', 't.walkPhase+=e*8.65;if(n.tick)continue;let p=')
rep("wv=Z.root.rotation.y,","wv=Z.root.rotation.y+.52,")
rep("v?4:m?6.8","v?3.3:m?6.8")
rep("i.position.lerp(bb,1-Math.exp(-n*6))","i.position.lerp(bb,u?1-Math.exp(-n*6):1)")
s=s.replace("n.picked=!0;let e=ey","action('pick'),n.picked=!0;let e=ey")

rep('social=setupSocial(ArtTools,{','''social=setupSocial(ArtTools,{
 season:()=>Vv,event:()=>Wv?.name,route:()=>({stage:gv,cake:_v,inside:cy,counter:vv,florist:yv,door:id=>Vm.some(o=>o.id===id)?Jv(id):null,heading:wv}),give:()=>action("give"),hint:(name,k)=>Qv[name].remind(k),''')
rep('fulfilled:Up(n.fulfilled),','stories:Vp(n.stories),guide:n.guide===true,quickTalk:n.quickTalk===true,fulfilled:Up(n.fulfilled),')
rep('function ub(){','function ub(){queueMicrotask(()=>social?.pages());')
rep('function Db(){','function Db(){social?.navigate();')
rep('t.target===t.route.length-1?', 't.target>=(t.end??t.route.length-1)?')
rep('e.startsWith(`data:image/`)','/^data:image\\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(e)')
rep('let syncItems,','let passing="",syncItems,')
rep("action('give'),delivered=2,gv=1","action('give'),passing='ケーキ',delivered=2,gv=1")
rep("gv=3,action('give'),delivered=2","gv=3,action('give'),passing='花かご',delivered=2")
rep('const parcel=gv===2?', 'const parcel=delivered>1.25?passing:gv===2?')
rep("Z.motion={parcel,", "Z.motion={handover:delivered>1.25,parcel,")
rep('carry:this.carrying&&!opt.preview','carry:(this.carrying||opt.handover)&&!opt.preview')
rep('if(!f)social.cameraFrame(n,delivered>0);','if(!f)social.cameraFrame(n,delivered>0&&!social.pose);')
rep('let p=f||social.blocking||Pv||hy?', 'let p=f||social.blocking||delivered>1.25||Pv||hy?')


# controlDetail
imports +="import {controlDetail} from '../src/performance.js';\n"
rep("i.count=n.length,i.instanceMatrix.needsUpdate", "i.userData.placements=n,i.count=n.length,i.instanceMatrix.needsUpdate")
rep("i.add(Ig(d.tree_blossom,se,ne),Ig(d.tree_round,ce,re));","{for(const tree of [Ig(d.tree_blossom,se,ne),Ig(d.tree_round,ce,re)]){tree.userData.canopy=true;i.add(tree)}}")
rep("social=setupSocial(ArtTools,{","const detail=controlDetail(e,Q,i);social=setupSocial(ArtTools,{")
rep("let n=Math.min(c.getDelta(),.05);","let elapsed=c.getDelta(),n=Math.min(elapsed,.05);")
rep("(y?dressing.render(e,Rv,", "detail(elapsed,!!(social.active||delivered||document.body.classList.contains('photo')),y);(y?dressing.render(e,Rv,")
rep('window.__err=String(e?.stack??e)', 'window.__err=String(e?.stack??e);window.komorebiRetry?.()')
rep("this.storage?.setItem(this.key,JSON.stringify(this.data))}catch{}", "this.storage?.setItem(this.key,JSON.stringify(this.data))}catch{queueMicrotask(()=>{if(document.getElementById('toast'))$('空き容量が足りず保存できません。設定からセーブを書き出してください。')})}")
rep('if(!t.route){n.body.position.y=', 'if(!t.route){if(n.tick)continue;n.body.position.y=')
rep('if(t.pause>0){t.pause-=e,','if(t.pause>0){t.pause-=e;if(n.tick)continue;')
rep('o.rotation.y+=r*Math.min(1,e*8),n.body.position.y=', 'if(!n.tick)o.rotation.y+=r*Math.min(1,e*8);t.faceT<=0&&(t.faceYaw=null);if(n.tick)continue;n.body.position.y=')
rep('Z.setMeshyModel(e,e=>Np(fv,e)).then(e=>{if(Sb(!1),e===`error`)','Z.setMeshyModel(e,e=>Np(fv,e)).then(e=>{if(e==="stale")return;if(Sb(!1),e===`error`)')

rep("Z.motion={handover:","Z.motion={storm:mv.kind==='thunder'&&!preview&&!cy,handover:")
rep("dressing?.opened?Z.update(n,dressing.walking?1:0,false,false,dressing.walking?2.35:0):Z.update", """dressing?.opened?(()=>{const old=Z.pose;Z.pose="stand";try{Z.update(n,dressing.walking?1:0,false,false,dressing.walking?2.35:0)}finally{Z.pose=old}})():Z.update""")
rep("let r=Y(`#hint`),i=Eb()?.label;", "let r=Y(`#hint`),i=delivered>0?null:Eb()?.label;")
rep("!social.blocking&&!document.body.classList.contains", "!social.blocking&&delivered<1.25&&!document.body.classList.contains")

out.write_text(imports + s, encoding='utf-8')
print(out)
