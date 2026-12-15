import {describe,it,expect} from "vitest";
import {canManage,activeGrants} from "./platform-auth";
describe("access rules",()=>{
 it("rejects learners and branch-scoped staff from global administration",()=>{expect(canManage([])).toBe(false);expect(canManage([{role:"admin",branch_id:"branch"}])).toBe(false);expect(canManage([{role:"owner",branch_id:null}])).toBe(true);});
 it("preserves independent access when pro expires",()=>{expect(activeGrants([{kind:"pro",starts_at:"2020-01-01",ends_at:"2021-01-01",revoked_at:null},{kind:"enrollment",starts_at:"2020-01-01",ends_at:null,revoked_at:null}],Date.parse("2026-01-01")).map(g=>g.kind)).toEqual(["enrollment"]);});
});