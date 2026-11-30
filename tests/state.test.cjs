const {test}=require('node:test');const assert=require('node:assert/strict');const State=require('../web/dada-state.js');
test('sleep and wake',()=>{let s=new State;assert.equal(s.tick(61),'sleep');s.key(62);assert.equal(s.tick(62),'typing');s.sleepAfter=0;assert.equal(s.tick(1000),'idle');});
test('typing never annoys',()=>{let s=new State;for(let t=0;t<10;t+=.01)s.key(t);assert.equal(s.tick(10),'typing');assert.equal(s.slamUntil,0);});
test('five fresh pokes thump; holding pets does not',()=>{let s=new State;for(let t=0;t<1;t+=.1)s.pet(true,t);assert.equal(s.tick(1),'pet');for(let t=1;t<2;t+=.2){s.pet(false,t);s.pet(true,t+.01);}assert.equal(s.tick(2),'angry');s.pet(false,2);assert.equal(s.tick(4),'idle');});
