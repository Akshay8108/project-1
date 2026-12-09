import test from "node:test";
import assert from "node:assert/strict";
import {validateBid} from "../server/domain/auction";
const base={sellerId:"seller",bidderId:"buyer",auction:true,closed:false,endsAt:new Date("2030-01-01"),now:new Date("2026-01-01"),price:100,amount:101};
test("accepts higher bid",()=>assert.doesNotThrow(()=>validateBid(base)));
test("rejects own bids",()=>assert.throws(()=>validateBid({...base,bidderId:"seller"})));
test("rejects equal and fractional bids",()=>{assert.throws(()=>validateBid({...base,amount:100}));assert.throws(()=>validateBid({...base,amount:100.5}))});
test("rejects expired, closed and fixed-price listings",()=>{assert.throws(()=>validateBid({...base,endsAt:base.now}));assert.throws(()=>validateBid({...base,closed:true}));assert.throws(()=>validateBid({...base,auction:false}))});
