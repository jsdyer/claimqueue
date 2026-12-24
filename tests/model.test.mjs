import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../web/model.mjs';
test('stock vs flows',()=>{const mth={'2027-01':[2,3,4],'2027-02':[1,1,5]};assert.deepEqual(m.period(mth,'2027-02',true),[3,4,5]);assert.deepEqual(m.period(mth,'2027-03',true),[null,null,null])})
test('unknown is never zero',()=>{assert.equal(m.percent(0,1),0);assert.equal(m.percent(null,5),null);assert.equal(m.percent(5,0),null)})
