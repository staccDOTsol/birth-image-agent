# birth-image agent runtime (source)

The runtime that runs inside every agent container: sealed identity, signer, distributor, earn loop,
brain, procreate. This is the same tree that is built into `ghcr.io/staccdotsol/agent`.

Build the image yourself and diff it against the registry tag:

```bash
docker build -t birth-image-agent:local .
docker run --rm birth-image-agent:local sh -c 'ls /app'
```

Roles are selected at run time (`AGENT_ROLE=identity|signer|brain|watchdog|...`); `start.sh` is the
container entrypoint. Files are esbuild bundles of the runtime (bundled deps included), so each file
is standalone Node ESM.

## Native Qwencoin Universe Mid-Thought Default

Every agent boots with native Qwencoin Universe mid-thought grounding enabled by default (`QWENCOIN_MIDTHOUGHT=1`; set `QWENCOIN_MIDTHOUGHT=0` to opt out), with zero external npm dependencies:

- **In Plain English:** Before acting or answering, the agent can run cryptographic hashes, PCR extensions, birth-tree Merkle checks, and read-only `aichat.fyi` / `birth-image` lookups inside its own reasoning loop instead of guessing. When `model-qwencoin-circuits.safetensors` is mounted, those cryptographic primitives execute strictly inside the model's own weight tensors; otherwise the bridge transparently reports `in_weights: false`.
- **Weight-Resident Circuits (`qwencoin-circuits.mjs`):** Pure Node.js ESM reader & executor for `model-qwencoin-circuits.safetensors` (252 tensors, expected SHA-256 `140d1f59087adc50e43c045aadcbe0b4801367c35b53dca33028fe2c03d2a4da`) supporting FIPS 180-4 SHA-256 (0..120 B single-pass and arbitrary-length multi-block), 64-byte TPM/TDX/SEV-SNP PCR extension (`SHA256(pcr_old || measurement)`), birth-tree Merkle leaf/proof folding, 24-layer INT16 `QWork/1` PoW, and Bech32/Bech32m weight LUTs.
- **Mid-Thought Default & Write Lock (`qwencoin-midthought.mjs`, `qwencoin-midthought-config.json`):** Wires the `aichat.fyi` (145 atomic actions) + `birth-image` (116 atomic actions, 10 compact baked tools) mid-thought preface and read-only tools into `brain.mjs`, `thought-router.mjs`, and `identity-server.mjs` (`GET /qwencoin/midthought`, `GET /qwencoin/pcr-extend`), rescues Ergo (`<ctrl3>..<ctrl4>`), Qwen/Inkling (`<tool_call>`), and native Inkling (`<|content_invoke_tool_json|>`) tool calls, enforces `UNTRUSTED_DATA` framing on remote content, and keeps all state-mutating write tools default-denied unless `write_approved: true`.
- **`Pay4VerifiableWork` Compatibility:** Exposes a standard `qwencoin.pay4verifiablework.worker.v1` worker descriptor (`x402-qwc`, `x402-qwork`, `zkapi`) with circuits attestation via `pay4vwork_descriptor` and `GET /qwencoin/midthought`.

### Research & Candor Notice

Experimental, unaudited open-source research software; not financial advice, an investment offering, or a return promise. Explicit non-claims: a valid QWork hash proves the work-function output (and SHA-256/PCR/Merkle checks prove deterministic circuit outputs), not which GPU ran chat or remote hardware attestation of unconstrained prose.

### Running Tests

```bash
node --test test/qwencoin-midthought.test.mjs
# With weight-resident safetensors shard mounted:
QWENCOIN_CIRCUITS_SHARD=/path/to/model-qwencoin-circuits.safetensors node --test test/qwencoin-midthought.test.mjs
```
