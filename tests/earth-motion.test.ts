import test from "node:test";
import assert from "node:assert/strict";
import { coastStep, releaseVelocity, wrapTime, MAX_SPEED } from "../src/pages/home/sections/earthMotion.ts";

test("time wraps in both directions", () => {
  assert.equal(wrapTime(61, 60), 1);
  assert.equal(wrapTime(-1, 60), 59);
  assert.equal(wrapTime(120, 60), 0);
  assert.equal(wrapTime(8, 0), 0);
});
test("a fast rightward flick is capped", () => {
  assert.equal(releaseVelocity([{x:0,time:0},{x:200,time:100}],100,.06),MAX_SPEED);
});
test("a fast leftward flick remains negative", () => {
  assert.equal(releaseVelocity([{x:200,time:0},{x:0,time:100}],100,.06),-MAX_SPEED);
});
test("holding still does not reuse an earlier flick", () => {
  assert.equal(releaseVelocity([{x:0,time:0},{x:200,time:100}],300,.06),0);
});
test("slow input is not turned into full speed", () => {
  assert.ok(Math.abs(releaseVelocity([{x:0,time:0},{x:1,time:100}],100,.06)-.6)<1e-10);
});
test("insufficient samples are safe", () => {
  assert.equal(releaseVelocity([],0,.06),0);
  assert.equal(releaseVelocity([{x:1,time:0}],1,.06),0);
});
test("coast converges to normal forward playback from either direction", () => {
  for(const start of [-12,-1,0,1,12]){
    const result=coastStep(start,4);
    assert.ok(Math.abs(result.speed-1)<.03);
  }
});
test("integration gives the same result at 30, 60 and 144 Hz", () => {
  for(const start of [-12,0,12]){
    const reference=coastStep(start,3);
    for(const hz of [30,60,144]){
      let speed=start,advance=0;
      for(let i=0;i<hz*3;i++){const next=coastStep(speed,1/hz);speed=next.speed;advance+=next.advance;}
      assert.ok(Math.abs(speed-reference.speed)<1e-9);
      assert.ok(Math.abs(advance-reference.advance)<1e-9);
    }
  }
});
