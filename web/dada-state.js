'use strict';
class DadaState {
  constructor(){this.lastInput=0;this.lastKey=-100;this.petStart=-1;this.petting=false;this.slamUntil=0;this.pokes=[];this.side=0;this.mode='idle';this.sleepAfter=60;}
  input(t){this.lastInput=t;}
  key(t){this.input(t);if(t-this.lastKey>.055){this.side=1-this.side;this.lastKey=t;}}
  pet(down,t){if(down&&!this.petting){this.pokes=this.pokes.filter(x=>t-x<2);this.pokes.push(t);this.petStart=t;if(this.pokes.length>=5&&t>=this.slamUntil){this.slamUntil=t+1.4;this.pokes=[];}}this.petting=down;this.input(t);if(!down)this.petStart=-1;}
  tick(t){if(this.petting)this.lastInput=t;this.mode=t<this.slamUntil?'angry':this.petting?'pet':t-this.lastKey<.35?'typing':this.sleepAfter>0&&t-this.lastInput>=this.sleepAfter?'sleep':'idle';return this.mode;}
}
if(typeof module!=='undefined')module.exports=DadaState;
