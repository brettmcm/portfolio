import test from 'node:test';
import assert from 'node:assert/strict';
import {pointerRate,interpolateRate,wrapPhase,BASE_DURATION,HOVER_TRANSITION,MAX_SPEED} from './about-photo-motion.mjs';
test('the pointer center retains default motion, left reverses, right accelerates, and both edges cap at 4x',()=>{
 assert.equal(MAX_SPEED,4);
 assert.equal(BASE_DURATION,106000);
 assert.equal(pointerRate(50,50,400),-4);
 assert.equal(pointerRate(250,50,400),1);
 assert.equal(pointerRate(450,50,400),4);
 assert.equal(pointerRate(150,50,400),-1.5);
 assert.equal(pointerRate(350,50,400),2.5);
 assert.equal(pointerRate(800,50,400),4);
});
test('enter and leave ease from their current speed to target over exactly one second',()=>{
 assert.equal(HOVER_TRANSITION,1000);
 assert.equal(interpolateRate(1,0,0),1);
 assert.equal(interpolateRate(1,0,500),.5);
 assert.equal(interpolateRate(1,0,1000),0);
 assert.equal(interpolateRate(-2,1,0),-2);
 assert.equal(interpolateRate(-2,1,1000),1);
});
test('phase wrapping is continuous in both directions',()=>{
 assert.ok(Math.abs(wrapPhase(1.02)-.02)<1e-9);
 assert.ok(Math.abs(wrapPhase(-.02)-.98)<1e-9);
});
