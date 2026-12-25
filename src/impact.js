// Damage is local to one race. A corner scrape should not cost as much as
// bringing two tonnes of moving car to a complete stop.
const wreck={zones:{},total:0,flash:0,last:'',lost:0}
function repairCar(){
 wreck.zones={front:0,rear:0,left:0,right:0}
 wreck.total=wreck.flash=wreck.lost=0;wreck.last=''
}
function hurt(zone,side,delta){
 if(delta<1.2)return
 const loss=min(44,(delta-1)**1.42*.53)
 wreck.zones[zone]=min(100,wreck.zones[zone]+loss)
 wreck.total=min(100,wreck.total+loss)
 wreck.flash=.62;wreck.last=zone.toUpperCase()
}
function showDamage(){
 const value=Math.round(wreck.total)
 $('damage').style.setProperty('--level',value+'%')
 $('damage').style.setProperty('--warn',value<35?'#ffb139':value<70?'#ff762f':'#ff4636')
 $('damage').classList.toggle('hit',wreck.flash>0)
 $('damagePC').textContent=value+'%'
 $('damageArea').textContent=wreck.flash>0?wreck.last:'DAMAGE'
}
