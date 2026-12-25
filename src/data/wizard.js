/* ============ WIZARD CONFIG ============ */
const WIZQ = [
 {q:'Who needs to write to the ledger?', hint:'Not who reads it — who appends records.',
  opts:[
   {t:'One organization', s:'Just us, maybe across departments.', pts:{}, why:{}, flags:['single']},
   {t:'A known consortium', s:'Named suppliers, banks or partners with contracts.', pts:{fabric:3,corda:3,besu:3,hedera:1}, why:{fabric:'Writers are identified — permissioned membership fits',corda:'Writers are identified — permissioned membership fits',besu:'Writers are identified — permissioned membership fits'}},
   {t:'Open participation', s:'Anyone should be able to transact.', pts:{ethereum:3,solana:3,stellar:2,xrpl:2,bitcoin:2,hedera:1}, why:{ethereum:'Open participation demands a public chain',solana:'Open participation demands a public chain',bitcoin:'Open participation demands a public chain',stellar:'Open participation demands a public chain',xrpl:'Open participation demands a public chain'}}]},
 {q:'Do participants need to hide data from each other?', hint:'Regulators seeing everything is a separate, solvable problem.',
  opts:[
   {t:'Strictly — deals stay bilateral', s:'Counterparty A must never see B’s trades.', pts:{corda:3,fabric:2,besu:2}, why:{corda:'Point-to-point data distribution; no global broadcast',fabric:'Channels and private data collections isolate counterparties',besu:'Private-transaction support inside a permissioned EVM'}},
   {t:'Selectively — some shared, some private', s:'Common reference data plus private lanes.', pts:{fabric:3,besu:2,corda:2,hedera:1}, why:{fabric:'Channels give shared state with private lanes'}},
   {t:'No — transparency is fine or the point', s:'Auditability beats confidentiality here.', pts:{ethereum:2,solana:2,hedera:2,stellar:2,xrpl:2,bitcoin:1}, why:{ethereum:'Transparency requirement matches a public ledger',hedera:'Transparency requirement matches a public ledger'}}]},
 {q:'What primarily moves on the ledger?', hint:'Pick the center of gravity.',
  opts:[
   {t:'Payments & money movement', s:'Transfers, payouts, remittances, settlement cash.', pts:{stellar:3,xrpl:3,solana:3,bitcoin:2,ethereum:2,hedera:1}, why:{stellar:'Built for payment corridors and cash ramps',xrpl:'Built for corridor settlement and issued assets',solana:'Fee and speed profile suits high-volume payments'}},
   {t:'Tokenized assets', s:'Funds, bonds, securities, credit.', pts:{ethereum:3,stellar:2,solana:2,besu:2,corda:2,hedera:2,xrpl:1}, why:{ethereum:'Deepest tokenized-asset and collateral ecosystem',solana:'Token-2022 compliance controls target issuers',corda:'Proven regulated-asset workflows (SDX)'}},
   {t:'Records, events & provenance', s:'Custody trails, audit logs, attestations.', pts:{hedera:3,fabric:2,bitcoin:2,ethereum:1}, why:{hedera:'Consensus Service is purpose-built event logging',bitcoin:'Strongest neutral anchor for tamper-evidence',fabric:'Consortium record-keeping is the home turf'}},
   {t:'Multi-party workflow automation', s:'Approvals, obligations, shared process state.', pts:{fabric:3,corda:3,besu:2}, why:{fabric:'Chaincode models shared multiparty process state',corda:'Flows model bilateral obligations natively'}}]},
 {q:'What’s the regulatory posture?', hint:'What will compliance actually sign off on?',
  opts:[
   {t:'Validators must be identified entities', s:'Named, contractable operators only.', pts:{fabric:2,corda:2,besu:2,hedera:2,xrpl:1}, why:{fabric:'Named validators satisfy strict oversight',corda:'Named validators satisfy strict oversight',besu:'Named validators satisfy strict oversight',hedera:'Council governance gives named, accountable operators'}},
   {t:'Regulated, but public chains are acceptable', s:'Compliant issuance on open rails is fine.', pts:{ethereum:2,stellar:2,solana:2,xrpl:2,hedera:1}, why:{ethereum:'Regulated issuers already operate here (BUIDL, EIB)',stellar:'Registered funds have run here since 2021'}},
   {t:'Permissionless preferred', s:'Censorship resistance is a requirement.', pts:{bitcoin:3,ethereum:2,solana:1}, why:{bitcoin:'Maximum credible neutrality — no operator to pressure'}}]},
 {q:'Throughput requirement?', hint:'Honest peak load, not aspiration decks.',
  opts:[
   {t:'Modest — under ~100 tps', s:'Documents, settlements, approvals.', pts:{fabric:1,corda:1,besu:1,bitcoin:1,ethereum:1}, why:{}},
   {t:'High — thousands of tps, low latency', s:'Consumer scale, machine events, micro-rewards.', pts:{solana:3,hedera:2,stellar:2,xrpl:2,besu:1}, why:{solana:'Throughput class matches thousands of tps',hedera:'aBFT ordering sustains high event volume'}},
   {t:'Batch is fine — finality quality matters most', s:'Fewer, larger, irreversible settlements.', pts:{bitcoin:2,ethereum:1,corda:1,fabric:1}, why:{bitcoin:'Settlement assurance outweighs speed here'}}]},
 {q:'Do you need public liquidity & composability?', hint:'DeFi collateral, stablecoin rails, secondary markets.',
  opts:[
   {t:'Essential', s:'Assets must live where the liquidity is.', pts:{ethereum:3,solana:3,stellar:2,xrpl:1}, why:{ethereum:'Liquidity requirement points at the deepest public markets',solana:'Fast-growing venue for institutional liquidity'}, flags:['liq']},
   {t:'Irrelevant', s:'Closed network; no external markets.', pts:{fabric:2,corda:2,besu:2}, why:{fabric:'No liquidity need removes the case for public rails',corda:'No liquidity need removes the case for public rails'}, flags:['noliq']},
   {t:'Not now — maybe later', s:'Keep a bridge open.', pts:{besu:2,ethereum:1,solana:1,hedera:1}, why:{besu:'EVM compatibility keeps a public bridge path open'}}]},
 {q:'Where does your team’s skill sit?', hint:'Talent gravity is a real constraint.',
  opts:[
   {t:'Enterprise Java / Go', s:'Backend and integration heritage.', pts:{fabric:2,corda:2,besu:1}, why:{fabric:'Go/Java chaincode matches existing skills',corda:'Kotlin/Java CorDapps match existing skills'}},
   {t:'Solidity / EVM', s:'We’ve shipped smart contracts.', pts:{ethereum:2,besu:2,hedera:1}, why:{ethereum:'Solidity skills transfer directly',besu:'Solidity skills transfer directly to permissioned EVM'}},
   {t:'Rust', s:'Systems programmers on staff.', pts:{solana:2,stellar:1}, why:{solana:'Rust/Anchor is the native stack'}},
   {t:'None yet — we’d buy over build', s:'Vendors and SDKs, not core devs.', pts:{hedera:1,stellar:1,xrpl:1}, why:{}}]}
];
