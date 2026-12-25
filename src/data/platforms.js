/* Nine platforms in fixed order. `fits` arrays in use-cases.js follow this order.
   `cx` is cost drivers + exit path: qualitative and architecture-derived only.
   No prices or licence figures — those move, and this page does not ship
   claims it cannot source. */
const PF = [
 {id:'fabric', cx:'You run the infrastructure: peers, ordering service, CAs, and the member-onboarding process that is the real recurring cost. Go and Java chaincode is portable as logic but not as deployment — data exports cleanly per channel, and the consortium agreements are usually harder to exit than the software.', name:'Hyperledger Fabric', code:'FAB', cat:'perm',
  kv:{Type:'Permissioned', Consensus:'Raft / SmartBFT (v3) · Fabric‑X + Arma BFT incubating', Contracts:'Chaincode — Go, Java, Node', Privacy:'Channels + private data collections', Governance:'LF Decentralized Trust (Linux Foundation)'},
  best:'Consortium track-and-trace and multiparty workflow where every writer is a known, permissioned entity.',
  watch:'You are the network. Consortium ops, member onboarding and incentive alignment are the hard part — not the software.'},
 {id:'corda', cx:'Commercial licensing plus JVM engineers, and a notary arrangement someone has to operate. Each party already holds its own data so extraction is straightforward, but CorDapp logic is Corda-specific — treat leaving as a rewrite, which is precisely what the 2025–26 strategy shift forced customers to price.', name:'R3 Corda', code:'COR', cat:'perm',
  kv:{Type:'Permissioned · pivoting public', Consensus:'Notary finality; point-to-point, no global broadcast', Contracts:'CorDapps — Kotlin / Java', Privacy:'Data reaches only parties to the deal', Governance:'R3 + R3 Foundation'},
  best:'Regulated financial workflows: Spunta reconciliation, SDX exchange, HQLAx collateral (now migrating to Canton) — R3 cites $10B+ in assets brought on-chain.',
  watch:'Strategic center of gravity moved to Solana in 2025–26: Corda Protocol went live there in Nov 2026, after an H1 target. HQLAx, a flagship Corda network, is moving to Canton. Price roadmap risk into any new build.'},
 {id:'besu', cx:'Open source, so cost is infrastructure and the validator operations you take on. The strongest exit story here: Solidity and EVM tooling move to any other EVM chain, public or private, which is what makes the “start permissioned, bridge later” path credible rather than aspirational.', name:'Besu / Permissioned EVM', code:'BESU', cat:'perm',
  kv:{Type:'Permissioned or public EVM', Consensus:'QBFT / IBFT (permissioned) or mainnet client', Contracts:'Solidity / EVM', Privacy:'Private tx (Tessera lineage); permissioned validators', Governance:'LFDT · GoQuorum lineage'},
  best:'EVM skills plus identified validators. The “start private, bridge public later” path. Brazil’s Drex CBDC pilot ran on it until the central bank switched that platform off in Nov 2025.',
  watch:'Privacy is bolted on rather than native, and privacy was a reported reason Drex’s Besu platform was shut down. If bilateral confidentiality is the whole point, compare Corda and Fabric first.'},
 {id:'bitcoin', cx:'You pay transaction fees and custody costs; there is no vendor and no licence. Nothing to exit from — the asset and the timestamps are portable by construction, and there is almost no application logic to strand.', name:'Bitcoin', code:'BTC', cat:'pub',
  kv:{Type:'Public · permissionless', Consensus:'Proof-of-Work', Contracts:'Script (deliberately limited) · Lightning for payments', Privacy:'Fully transparent ledger', Governance:'No owner · BIP process'},
  best:'Neutral settlement, treasury asset, timestamp anchoring. Maximum credible neutrality; minimum expressiveness.',
  watch:'Not an application platform. Most “build it on Bitcoin” pitches belong on another chain — or in a database.'},
 {id:'ethereum', cx:'Fees plus audit costs, and Solidity talent is the deepest market in the space. Contracts and token standards port across EVM chains and Layer 2s, so exit usually means changing venue rather than rebuilding — budget for a multi-layer stack from the start.', name:'Ethereum', code:'ETH', cat:'pub',
  kv:{Type:'Public · permissionless', Consensus:'Proof-of-Stake', Contracts:'Solidity / EVM', Privacy:'Transparent; privacy at app layer', Governance:'Ethereum Foundation + client teams'},
  best:'Default venue for tokenized assets and stablecoins: BlackRock’s BUIDL, the EIB’s 2021 digital bond, the deepest DeFi liquidity.',
  watch:'L1 fees push retail volume to L2s (out of scope here). Institutional stacks usually end up multi-layer — budget for it.'},
 {id:'solana', cx:'Sub-cent fees, but Rust and Anchor engineers cost more and take longer to hire. Programs do not port to the EVM, so leaving is a rewrite; the assets themselves move more easily than the code that manages them.', name:'Solana', code:'SOL', cat:'pub',
  kv:{Type:'Public · permissionless', Consensus:'PoS + Proof of History', Contracts:'Rust (Anchor) · Token-2022 transfer controls & confidential transfers', Privacy:'Transparent', Governance:'Solana Foundation'},
  best:'High-throughput payments and DePIN — and, since the R3 alliance, a serious institutional RWA venue (Visa USDC settlement for US banks, PYUSD, Corda Protocol live since Nov 2026).',
  watch:'Outage history is real, though much improved. Rust talent is scarcer than Solidity talent.'},
 {id:'hedera', cx:'Predictable published fees and no infrastructure to run, which is why finance teams like it. EVM contracts port outward, but native Token and Consensus Service integrations do not — and you are accepting the Council’s governance model for as long as you stay.', name:'Hedera', code:'HED', cat:'pub',
  kv:{Type:'Public · council-governed', Consensus:'Hashgraph aBFT', Contracts:'EVM + native Token & Consensus Services', Privacy:'Transparent · fair ordering', Governance:'Governing Council of large orgs · code open-sourced to LFDT as Hiero (2024)'},
  best:'High-volume audit logs, digital coupons and loyalty (The Coupon Bureau), tokenization where boards want named governors.',
  watch:'Council governance is a different trust model than permissionless consensus. Evaluate it against your actual threat model.'},
 {id:'stellar', cx:'Very low fees and a small operational footprint; the expensive part is anchor and compliance integration, not the ledger. Issued assets are portable and Soroban is Rust, so contract logic would need rebuilding elsewhere while the asset records would not.', name:'Stellar', code:'XLM', cat:'pub',
  kv:{Type:'Public · permissionless', Consensus:'Stellar Consensus Protocol (federated agreement)', Contracts:'Soroban — Rust (live 2024) + native assets', Privacy:'Transparent', Governance:'Stellar Development Foundation'},
  best:'Cross-border payments and cash on/off-ramps (MoneyGram), plus tokenized funds — Franklin Templeton’s BENJI started here.',
  watch:'Smaller DeFi and liquidity surface than Ethereum or Solana. Fine for issuance and payments; thin for composability.'},
 {id:'xrpl', cx:'Minimal fees and no infrastructure to operate. Issued assets and payment history export cleanly; the dependencies to weigh are the validator-list trust model and how much of your corridor tooling assumes Ripple’s stack.', name:'XRP Ledger', code:'XRPL', cat:'pub',
  kv:{Type:'Public · federated', Consensus:'Consensus via validator lists (UNL)', Contracts:'Native DEX & issued assets · EVM sidechain (2025)', Privacy:'Transparent', Governance:'Ripple + community validators'},
  best:'Payment corridors and issued-asset settlement — RLUSD (2024) — plus central-bank pilots: Georgia’s first ended in 2025 and Palau’s ran in 2023, neither leading to a national launch so far; Bhutan’s, on a private ledger, has no confirmed current status.',
  watch:'Ecosystem concentration around Ripple. Understand the validator-list trust assumptions before you rely on them.'}
];
const PFIDX = Object.fromEntries(PF.map((p,i)=>[p.id,i]));
const PFC=id=>`--c:var(--pf-${id});--cd:var(--pfd-${id})`;
