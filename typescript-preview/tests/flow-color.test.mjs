import test from 'node:test';
import assert from 'node:assert/strict';
import {flowColor,annualThroughput,distributionStorage,reservoirStorage,facilityDisplayColor,UNKNOWN_COLOR,CONTEXT_COLOR,FLOW_COLORS} from '../src/water/flow-color.js';
test('unknown differs from zero',()=>{assert.equal(flowColor(null),UNKNOWN_COLOR);assert.equal(flowColor(0),FLOW_COLORS[0]);assert.equal(flowColor(-1),UNKNOWN_COLOR)});
test('annual flow uses study year or proxy',()=>{assert.equal(annualThroughput({kind:'Distribution',year:2025,volume_hm3:0}),0);assert.equal(annualThroughput({kind:'Distribution',year:2024,volume_hm3:10}),null);assert.equal(annualThroughput({kind:'Distribution',research_update_20261210:{display_flow_proxy_hm3_year:12}}),12)});
test('storage is distinct from flow',()=>{assert.equal(distributionStorage({kind:'Distribution reservoir',storage_capacity_m3:30000}),30000);assert.equal(reservoirStorage({kind:'Reservoir',reservoir_capacity_hm3:25}),25);assert.equal(facilityDisplayColor({kind:'Reservoir',research_update_20261210:{display_status:'grey'}}),CONTEXT_COLOR)});
