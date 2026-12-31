import test from "node:test";
import assert from "node:assert/strict";
import { files, gateDecision, ragTrace, checkDraft, scenarios } from "../src/portfolio/engine.js";

const gate = (indices, options={})=>gateDecision({
  paths:indices.map(i=>files[i][0]),maxFiles:2,report:true,tests:true,...options,
});
const trace = (id, options={})=>ragTrace({
  id,score:scenarios.find(s=>s.id===id).score,amount:800,...options,
},(zh,en)=>en);

// Same UserList, UserCard and App.java paths as MoonForge's scope tests.
test("MoonForge counts distinct files and uses the stricter limit",()=>{
  assert.equal(gate([0,1,1]).verdict,"Accept");
  assert.deepEqual(gate([0,1],{maxFiles:1}).rules,[["CHANGED_FILE_COUNT_EXCEEDED","2 > 1"]]);
  assert.equal(gate([0,1,2],{maxFiles:4}).limit,3);
  assert.equal(gate([0,1,2],{maxFiles:4}).verdict,"Accept");
});

test("scope rejection retains approval and missing evidence",()=>{
  const options={report:false,tests:false,maxFiles:3};
  const result=gate([0,3,5],options);
  assert.equal(result.verdict,"Reject");
  assert.deepEqual(result.rules.map(([code])=>code),[
    "PATH_OUT_OF_SCOPE","FORBIDDEN_EXTENSION","MANUAL_APPROVAL_REQUIRED",
    "MISSING_ARTIFACT","REQUIRED_COMMAND_FAILED"
  ]);
  assert.equal(gate([0,5],options).verdict,"NeedHumanApproval");
  assert.equal(gate([0],options).verdict,"Retryable");
  assert.equal(gate([0,4]).verdict,"Reject");
});

test("internal intent and explicit restrictions both stop web fallback",()=>{
  const web=step=>step.tool==="web_search_node";
  assert.equal(trace("private").some(web),false);
  assert.equal(trace("public",{limitWeb:true}).some(web),false);
  assert.equal(trace("public",{score:0.27}).some(web),true);
  assert.equal(trace("public",{score:0.28}).some(web),false);
  assert.equal(trace("policy").at(-1).output,"grounded = true · END");
});

test("citation bounds and amounts use the original question and sources",()=>{
  assert.equal(checkDraft("800 元?", "800 元 [C1]",["500 元"]),null);
  assert.equal(checkDraft("?", "500 元 [C2]",["500 元"]),"citation");
  assert.equal(checkDraft("?", "800 元 [C1]",["500 元"]),"number");
  assert.equal(trace("number",{amount:500}).length,5);
  for (const options of [{amount:800},{amount:500,citation:2}]) {
    const steps=trace("number",options);
    assert.equal(steps[4].output,"reset · retry_count = 1");
    assert.equal(steps[5].output,"500 元 [C1]");
    assert.equal(steps.at(-1).output,"grounded = true · END");
  }
});

test("repeatedly missing sources stop after the third check",()=>{
  const run=trace("missing");
  assert.equal(run.filter(step=>step.kind==="failure").length,3);
  assert.match(run.at(-1).output,/Insufficient evidence · END/);
});

test("only explicit approval produces an example order call",()=>{
  assert.equal(trace("booking").at(-1).kind,"approval");
  assert.equal(trace("booking",{approved:false})[4].output,"cancelled = true");
  assert.equal(trace("booking",{approved:true})[4].output,"create_order_async(key)");
});
