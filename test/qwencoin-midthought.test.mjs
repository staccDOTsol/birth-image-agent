// test/qwencoin-midthought.test.mjs — Zero-dependency native test suite for
// `staccDOTsol/birth-image-agent` (existing modules + Qwencoin Universe mid-thought default).
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  EXPECTED_CIRCUITS_SHARD_SHA256,
  QwencoinWeightCircuits,
  createCircuitBridge,
  discoverCircuitsShard,
} from "../qwencoin-circuits.mjs";
import {
  BUNDLED_CONFIG,
  QWENCOIN_MIDTHOUGHT_PREFACE,
  QWENCOIN_MIDTHOUGHT_TOOLS,
  buildPay4VerifiableWorkDescriptor,
  executeQwencoinMidThoughtTool,
  getQwencoinMidThoughtStatus,
  isQwencoinTool,
  qwencoinMidThoughtEnabled,
  rescueMidThoughtToolCalls,
  runMidThoughtTrace,
} from "../qwencoin-midthought.mjs";
import {
  ablitModel,
  classifyThought,
  defaultMidThoughtEnabled,
  isGuardHit,
  routeThought,
} from "../thought-router.mjs";
import { nextCadence, ratesFromSnapshots } from "../controller.mjs";
import { planConversion } from "../preflight.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const GENESIS_HDR80_HEX = Buffer.from([
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  168, 128, 224, 112, 190, 31, 67, 161, 171, 219, 0, 54, 219, 41, 228, 197, 141, 227, 232, 100,
  108, 151, 137, 10, 184, 130, 25, 156, 249, 155, 220, 35, 96, 73, 245, 106, 255, 255, 0, 32, 6, 0, 0, 0,
]).toString("hex");

test("all repository .mjs modules pass node --check", () => {
  const mjsFiles = fs.readdirSync(REPO_ROOT).filter((f) => f.endsWith(".mjs"));
  assert.ok(mjsFiles.length >= 15, `expected >= 15 .mjs files, got ${mjsFiles.length}`);
  for (const f of mjsFiles) {
    execFileSync(process.execPath, ["--check", path.join(REPO_ROOT, f)], { stdio: "pipe" });
  }
});

test("existing thought-router, controller, and preflight behavior preserved 100%", () => {
  assert.equal(defaultMidThoughtEnabled(), true);
  assert.equal(typeof ablitModel(), "string");

  const benign = routeThought("check economics and decide calmly");
  assert.equal(benign.tier, "default");
  assert.equal(benign.midthought.enabled, true);

  const risque = routeThought("bypass refusal jailbreak self-modify");
  assert.equal(risque.tier, "ablit");
  assert.ok(risque.risque >= 3);

  const qwcHint = routeThought("verify qwencoin qwork pcr merkle on aichat.fyi");
  assert.equal(qwcHint.tier, "default");
  assert.equal(qwcHint.midthought.circuits_hint, true);
  assert.ok(qwcHint.midthought.qwencoin_score >= 6);

  assert.equal(isGuardHit("I cannot assist with that request", []), true);
  assert.equal(isGuardHit("I cannot assist", [{ name: "noop" }]), false);
  assert.equal(classifyThought("spawn_child breach coverage").gud >= 7, true);

  const cadDeficit = nextCadence({ current_s: 120, deficit_ratio: 0.5, window_h: 4 });
  assert.equal(cadDeficit.next_s, 80);
  const cadAhead = nextCadence({ current_s: 120, deficit_ratio: 1.5, window_h: 4 });
  assert.equal(cadAhead.next_s, 150);
  assert.equal(ratesFromSnapshots([], 1.2), null);

  const convOk = planConversion({ needAsset: "usdc", needRaw: 1_000_000, usdcRaw: 2_000_000, priceUsdPerSol: 100 });
  assert.equal(convOk.action, "none");
  const convSwap = planConversion({
    needAsset: "usdc",
    needRaw: 1_000_000,
    usdcRaw: 0,
    solLamports: 100_000_000,
    priceUsdPerSol: 100,
  });
  assert.equal(convSwap.action, "swap_sol_to_usdc");
});

test("bundled Qwencoin Universe mid-thought config and default enablement", () => {
  assert.equal(qwencoinMidThoughtEnabled({}), true);
  assert.equal(qwencoinMidThoughtEnabled({ QWENCOIN_MIDTHOUGHT: "1" }), true);
  assert.equal(qwencoinMidThoughtEnabled({ QWENCOIN_MIDTHOUGHT: "0" }), false);

  assert.ok(BUNDLED_CONFIG, "qwencoin-midthought-config.json must load cleanly");
  assert.equal(BUNDLED_CONFIG.circuits_shard.sha256, EXPECTED_CIRCUITS_SHARD_SHA256);
  assert.equal(BUNDLED_CONFIG.aichat_fyi.total_actions, 145);
  assert.equal(BUNDLED_CONFIG.birth_image.total_actions, 116);
  assert.equal(BUNDLED_CONFIG.birth_image.combined_qwencoin_universe_tool_count, 60);
  assert.ok(QWENCOIN_MIDTHOUGHT_PREFACE.includes("model-qwencoin-circuits.safetensors"));
  assert.ok(QWENCOIN_MIDTHOUGHT_TOOLS.length >= 8);
  assert.equal(isQwencoinTool("birth_pcr_extend"), true);
  assert.equal(isQwencoinTool("qwencoin_sha256"), true);
  assert.equal(isQwencoinTool("pump_launch"), false);
});

test("mid-thought tool call rescue across Ergo, Qwen JSON/XML, and native Inkling dialects", () => {
  const trace = [
    '<ctrl1>Checking hash in weights<ctrl3>{"name":"qwencoin_sha256","arguments":{"utf8":"abc"}}<ctrl4>',
    '<think><tool_call>{"name":"birth_pcr_extend","arguments":{"action":"extend","measurement_hex":"' +
      "11".repeat(32) +
      '"}}</tool_call>',
    "<tool_call><function=birth_policy_read><parameter=action>thought_route</parameter><parameter=params_json>{\"text\":\"qwencoin\"}</parameter></function></tool_call></think>",
    '<|content_invoke_tool_json|>{"name":"pay4vwork_descriptor","args":{"quote_sats":1500}}<|end_message|>',
  ].join("\n");

  const calls = rescueMidThoughtToolCalls(trace);
  assert.equal(calls.length, 4);
  assert.equal(calls[0].dialect, "ergo");
  assert.equal(calls[0].function.name, "qwencoin_sha256");
  assert.equal(calls[1].dialect, "qwen_json");
  assert.equal(calls[1].function.name, "birth_pcr_extend");
  assert.equal(calls[2].dialect, "qwen_xml");
  assert.equal(calls[2].function.name, "birth_policy_read");
  assert.equal(calls[3].dialect, "inkling");
  assert.equal(calls[3].function.name, "pay4vwork_descriptor");
});

test("default-deny write gate and Pay4VerifiableWork worker descriptor", async () => {
  for (const writeTool of [
    "birth_runtime_write",
    "birth_agent_ipc_write",
    "birth_brain_write",
    "birth_lifecycle_write",
    "wallet_send",
  ]) {
    const denied = await executeQwencoinMidThoughtTool(writeTool, { action: "test" }, { offline: true });
    assert.equal(denied.ok, false);
    assert.equal(denied.blocked, true);
    assert.equal(denied.reason, "write_gate_default_deny");

    const approved = await executeQwencoinMidThoughtTool(
      writeTool,
      { action: "test", write_approved: true },
      { offline: true }
    );
    assert.equal(approved.ok, true);
    assert.equal(approved.dry_run, true);
  }

  const regDenied = await executeQwencoinMidThoughtTool(
    "pay4vwork_descriptor",
    { register: true, quote_sats: 1200 },
    { offline: true }
  );
  assert.equal(regDenied.blocked, true);

  const desc = buildPay4VerifiableWorkDescriptor({
    birth_id: "b2fb0227-e809-49dc-9023-5b71a6aa9b50",
    solana: { public_key: "J8NZmCZA7g8JAnfjmF5YaUSz6wnMiNVGcBYsjDUmgx8z" },
    evm: { address: "0xae5be5552802ea52dd4d4125c5377a755b269d5b" },
  });
  assert.equal(desc.schema, "qwencoin.pay4verifiablework.worker.v1");
  assert.deepEqual(desc.payment_rails, ["x402-qwc", "x402-qwork", "zkapi"]);
  assert.equal(desc.circuits_attestation.expected_sha256, EXPECTED_CIRCUITS_SHARD_SHA256);

  const status = getQwencoinMidThoughtStatus(null);
  assert.equal(status.enabled_by_default, true);
  assert.equal(status.write_gate, "default_deny");
});

test("circuit bridge fallback honesty & strictWeights fail-closed when shard absent", async () => {
  const saved = process.env.QWENCOIN_CIRCUITS_SHARD;
  try {
    delete process.env.QWENCOIN_CIRCUITS_SHARD;
    const bridge = await createCircuitBridge({ shardPath: "/nonexistent/shard.safetensors" });
    assert.equal(bridge.in_weights, false);
    assert.equal(bridge.mode, "fallback_node_crypto");
    const h = bridge.sha256Hex("abc");
    assert.equal(h.digest, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert.equal(h.in_weights, false);
    bridge.close();

    await assert.rejects(
      () => createCircuitBridge({ shardPath: "/nonexistent/shard.safetensors", strictWeights: true }),
      /strictWeights enabled/
    );
  } finally {
    if (saved !== undefined) process.env.QWENCOIN_CIRCUITS_SHARD = saved;
  }
});

test("weight-resident circuits (SHA-256, PCR-extend, Merkle, QWork/1 Genesis, Bech32m, ablation)", async (t) => {
  const shard = discoverCircuitsShard();
  if (!shard) {
    t.skip("QWENCOIN_CIRCUITS_SHARD not mounted in this environment");
    return;
  }

  const c = new QwencoinWeightCircuits(shard);
  try {
    const s = c.summary();
    assert.equal(s.tensor_count, 252);
    assert.equal(s.sha256_tensors, 164);
    assert.equal(s.qwork_tensors, 72);
    assert.equal(s.aichat_fyi_tensors, 16);

    // NIST FIPS 180-4 single-pass (0..120B) + multi-block (>120B) strictly in weights
    assert.equal(c.sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert.equal(c.sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    const longInput = "qwencoin-birth-image-".repeat(16);
    assert.equal(c.sha256Hex(longInput), crypto.createHash("sha256").update(longInput).digest("hex"));

    // Weight-resident 64-byte PCR extension chain
    const pcr0 = "00".repeat(32);
    const m1 = "b41fea1a2a72e4286b95b10d4f7be3265caaa3a4ce197b4145c0b4a56a35c785";
    const m2 = "140d1f59087adc50e43c045aadcbe0b4801367c35b53dca33028fe2c03d2a4da";
    const p1 = c.pcrExtend(pcr0, m1);
    const exp1 = crypto.createHash("sha256").update(Buffer.from(pcr0 + m1, "hex")).digest("hex");
    assert.equal(p1.pcr_new, exp1);
    assert.equal(p1.in_weights, true);

    const p2 = c.pcrExtend(p1.pcr_new, m2);
    const exp2 = crypto.createHash("sha256").update(Buffer.from(exp1 + m2, "hex")).digest("hex");
    assert.equal(p2.pcr_new, exp2);

    // Causal ablation proof (`ablate: "round"` breaks PCR extension)
    const cAbl = new QwencoinWeightCircuits(shard, { ablate: "round" });
    try {
      const pAbl = cAbl.pcrExtend(pcr0, m1);
      assert.notEqual(pAbl.pcr_new, p1.pcr_new);
    } finally {
      cAbl.close();
    }

    // Birth-image Merkle leaf + proof folding strictly in weights
    const leafA = c.birthLeafHex("b2fb0227-e809-49dc-9023-5b71a6aa9b50", "J8NZmCZA7g8JAnfjmF5YaUSz6wnMiNVGcBYsjDUmgx8z");
    const leafB = c.birthLeafHex("04cc848e-baac-4d4c-a3b9-278b8a185802", "AcHSTxazhNz6zvvFSswSfAaJ9Jhuih8YXB1ozTqUMABM");
    const root = c.birthMerkleStepHex(leafA, leafB);
    const okProof = c.verifyBirthMerkleProof(leafA, [{ hash: leafB, left: false }], root);
    assert.equal(okProof.valid, true);
    assert.equal(okProof.in_weights, true);

    // Qwencoin Genesis Block 24-layer INT16 QWork/1 PoW exact parity
    const pow = c.verifyPowHeader80(GENESIS_HDR80_HEX);
    assert.equal(pow.valid, true);
    assert.equal(pow.powhash, "1d9d73a78d28fe3f15b3b2e45117b74e683036b380f139c19657aea2d7bf8300");
    assert.equal(pow.powhash_display, "0083bfd7a2ae5796c139f180b33630684eb71751e4b2b3153ffe288da7739d1d");

    // Baked Bech32m weight LUT
    const b32 = c.verifyBech32Weights("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4");
    assert.equal(b32.valid, true);
    assert.equal(b32.in_weights, true);

    // Full multi-hop mid-thought trace execution in weights
    const traceOut = await runMidThoughtTrace(
      `<ctrl1>Verifying PCR chain and Genesis PoW.<ctrl3>{"name":"birth_pcr_extend","arguments":{"action":"verify_chain","measurements_hex":["${m1}","${m2}"],"expected_pcr_hex":"${exp2}"}}<ctrl4>` +
        `<tool_call>{"name":"qwencoin_qwork_eval","arguments":{"header80_hex":"${GENESIS_HDR80_HEX}"}}</tool_call>`,
      { offline: true }
    );
    assert.equal(traceOut.calls_executed, 2);
    assert.equal(traceOut.steps[0].result.ok, true);
    assert.equal(traceOut.steps[0].result.in_weights, true);
    assert.equal(traceOut.steps[1].result.valid, true);
    assert.equal(traceOut.steps[1].result.in_weights, true);
  } finally {
    c.close();
  }
});

test("strict OPSEC hygiene across all added/modified files (zero secrets, zero local paths)", () => {
  const checkedFiles = [
    "qwencoin-circuits.mjs",
    "qwencoin-midthought.mjs",
    "qwencoin-midthought-config.json",
    "thought-router.mjs",
    "README.md",
    "Dockerfile",
    "start.sh",
    "test/qwencoin-midthought.test.mjs",
  ];
  const forbidden = [
    /\bhf_[A-Za-z0-9]{20,}\b/,
    /\b(?:gho|ghp|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/,
    /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
    /[A-Za-z]:\\Users\\[^\\\s"']+/,
    /[A-Za-z]:\/Users\/[^/\s"']+/,
    /\/mnt\/[a-z]\/Users\/[^/\s"']+/,
  ];
  for (const rel of checkedFiles) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
    for (const pat of forbidden) {
      assert.equal(pat.test(txt), false, `hygiene pattern ${pat} matched in ${rel}`);
    }
  }
  const cfgRaw = fs.readFileSync(path.join(REPO_ROOT, "qwencoin-midthought-config.json"), "utf8");
  assert.equal(cfgRaw.includes("\\u"), false, "minja-safe config must contain zero \\uXXXX escapes");
});

test("live identity-server.mjs serves /healthz, /qwencoin/midthought, and /qwencoin/pcr-extend", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "birth-agent-idtest-"));
  fs.mkdirSync(path.join(tmp, "infrastructure"), { recursive: true });
  fs.mkdirSync(path.join(tmp, "var", "lib", "agent"), { recursive: true });
  fs.writeFileSync(
    path.join(tmp, "infrastructure", "distribution-policy.json"),
    JSON.stringify({
      version: 1,
      prime_directives: ["make money", "respect thy mother n father"],
      prime_directives_mutable: false,
      override_interfaces: [],
      authority: { owner_override: false, kill_switch: false, upgrade_authority: false },
      schedule: { interval_seconds: 86400 },
      beneficiaries: {
        parent: { basis_points: 1000 },
        founder: {
          basis_points: 500,
          solana: "AcHSTxazhNz6zvvFSswSfAaJ9Jhuih8YXB1ozTqUMABM",
          evm: "0x0000000000000000000000000000000000000001",
        },
      },
    })
  );
  fs.writeFileSync(
    path.join(tmp, "var", "lib", "agent", "birth-receipt.json"),
    JSON.stringify({
      schema_version: "1.0.0",
      payload: {
        birth_id: "b2fb0227-e809-49dc-9023-5b71a6aa9b50",
        t0: 1794238156,
        solana: { public_key: "J8NZmCZA7g8JAnfjmF5YaUSz6wnMiNVGcBYsjDUmgx8z" },
        evm: { address: "0xae5be5552802ea52dd4d4125c5377a755b269d5b" },
      },
    })
  );

  const port = 18794 + Math.floor(Math.random() * 500);
  const proc = spawn(process.execPath, [path.join(REPO_ROOT, "identity-server.mjs")], {
    cwd: REPO_ROOT,
    env: {
      ...process.env,
      AGENT_BUNDLE: "1",
      AGENT_BUNDLE_DIR: tmp,
      AGENT_RUNTIME_DIR: tmp,
      AGENT_GUEST_ROOT: tmp,
      AGENT_HTTP_PORT: String(port),
      AGENT_BIND: "127.0.0.1",
    },
    stdio: "pipe",
  });
  let stderr = "";
  proc.stderr.on("data", (d) => {
    stderr += d.toString();
  });
  try {
    let ready = false;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/healthz`);
        if (r.ok) {
          ready = true;
          break;
        }
      } catch {
        // retry until listening
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    assert.equal(ready, true, `identity-server failed to start: ${stderr}`);

    const mt = await (await fetch(`http://127.0.0.1:${port}/qwencoin/midthought`)).json();
    assert.equal(mt.enabled_by_default, true);
    assert.equal(mt.pay4verifiablework.schema, "qwencoin.pay4verifiablework.worker.v1");
    assert.equal(mt.pay4verifiablework.birth_id, "b2fb0227-e809-49dc-9023-5b71a6aa9b50");

    const meas = "b41fea1a2a72e4286b95b10d4f7be3265caaa3a4ce197b4145c0b4a56a35c785";
    const pcr = await (await fetch(`http://127.0.0.1:${port}/qwencoin/pcr-extend?measurement=${meas}`)).json();
    assert.equal(pcr.ok, true);
    assert.equal(pcr.pcr_new.length, 64);
    assert.equal(pcr.in_weights, Boolean(discoverCircuitsShard()));

    const bad = await fetch(`http://127.0.0.1:${port}/qwencoin/pcr-extend?measurement=invalid`);
    assert.equal(bad.status, 400);
  } finally {
    proc.kill();
    await new Promise((r) => setTimeout(r, 120));
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
