/* Problem classes. fits[] = score 0-3 per platform, in platforms.js order. */
const CATC={'Operations':'ops','Finance':'fin','Payments':'pay','Capital Markets':'cap',
            'Infrastructure':'inf','Consumer':'con','Sovereign':'sov','Corporate':'corp'};
const KC=kick=>{const c=CATC[kick]||'fin';return `--k:var(--cat-${c});--kd:var(--catd-${c})`;};

/* fit order: fabric, corda, besu, bitcoin, ethereum, solana, hedera, stellar, xrpl */
const UC = [
 {id:'supply', kick:'Operations', title:'Supply-chain provenance & traceability',
  fits:[3,1,2,1,1,1,2,0,0],
  need:'Sometimes. The value is shared data governance among firms that don’t trust each other. If one brand controls the whole chain of custody, a database with signed entries is cheaper.',
  problem:'Multiple firms need one tamper-evident record of where goods came from and what happened to them — recalls, pharma serialization, food safety.',
  examples:[
   ['unconfirmed','IBM Food Trust — Walmart’s leafy-greens tracing on Fabric; recall lookups cut from days to seconds. Current status unconfirmed: IBM’s product page has redirected to its home page since January 2025, with no shutdown notice found.'],
   ['live','MediLedger — US pharma network on permissioned Ethereum. The sale of its DSCSA product-verification system to the pharmacy boards’ association (NABP) was announced in 2023; the network now handles contracts and chargebacks.'],
   ['dead','TradeLens (Maersk + IBM, Fabric) — real volume, shut down 2023 when rival carriers wouldn’t join a competitor’s platform.']],
  lesson:'The chain is the easy part. Getting competitors to fund and feed shared rails is what killed the flagship projects.',
  cellNotes:{fabric:'The proven stack here: channels map cleanly onto supplier tiers; Walmart/IBM Food Trust was the reference deployment, though its current status is unconfirmed.', hedera:'Consensus Service gives cheap, high-volume event logging when you need a public timestamp trail rather than a full consortium.', besu:'MediLedger-style permissioned-EVM networks work; pick it when your team is EVM-native.', bitcoin:'Anchor batch hashes for tamper-evidence; not a data platform.', stellar:'Payments-optimized; wrong shape for custody trails.', xrpl:'Payments-optimized; wrong shape for custody trails.'}},

 {id:'tradefi', kick:'Finance', title:'Trade finance & letters of credit',
  fits:[2,2,3,0,1,1,1,1,1],
  need:'The problem is real — paper LCs are slow and fraud-prone — but this vertical is a graveyard. Enter only with a funded operator model, not a consortium of frenemies.',
  problem:'Digitize letters of credit, invoices and commodity-trade documents shared across banks, corporates and shippers.',
  examples:[
   ['live','Komgo — commodity trade finance on a GoQuorum-lineage EVM stack; survived by selling software, not running a consortium.'],
   ['dead','we.trade (Fabric) folded 2022 · Marco Polo (Corda) insolvent 2023 · Contour (Corda) wound down 2023 · TradeLens 2023.']],
  lesson:'Four blue-chip networks died the same death: pilots everywhere, committed funding nowhere. The survivor is a vendor, not a club.',
  cellNotes:{besu:'Komgo’s survival makes permissioned EVM the evidence-backed pick — with a vendor operating model.', corda:'Capable stack (Contour, Marco Polo were Corda) — the failures were economic, not technical.', fabric:'we.trade and TradeLens ran on Fabric; same verdict — the tech shipped, the consortiums didn’t hold.', bitcoin:'No fit: document workflows need expressive private logic.'}},

 {id:'xborder', kick:'Payments', title:'Cross-border payments & remittances',
  fits:[0,1,1,2,2,3,1,3,3],
  need:'Yes — this is one of the clearest wins. Correspondent banking is slow and expensive; public rails with stablecoins demonstrably beat it on speed and cost.',
  problem:'Move value between countries in minutes, not days, without trapping capital in nostro accounts.',
  examples:[
   ['live','MoneyGram × Stellar — cash-to-USDC on/off-ramps at retail locations.'],
   ['live','Ripple Payments corridors on XRPL; RLUSD stablecoin live since Dec 2024.'],
   ['live','Strike — Lightning-based remittances over Bitcoin.'],
   ['live','Visa — USDC settlement over Solana for US banks since Dec 2025 (Cross River and Lead Bank first), after years of pilots abroad.']],
  lesson:'Stablecoins are the product; the chain is a routing decision. Cost, ramps and compliance tooling decide the winner per corridor.',
  cellNotes:{stellar:'Purpose-built: anchors, ramps, compliant asset issuance — MoneyGram is the reference integration.', xrpl:'Corridor settlement is the founding use case; RLUSD adds a regulated stablecoin leg.', solana:'Sub-cent fees and finality speed made it Visa’s and PayPal’s stablecoin venue of choice.', bitcoin:'Lightning works for remittances (Strike); volatility handled by instant conversion.', ethereum:'Deepest stablecoin liquidity, but L1 fees push payment volume to L2s.', fabric:'Permissioned consortium adds friction exactly where openness is the point.'}},

 {id:'rwa', kick:'Capital Markets', title:'Tokenized funds, bonds & real-world assets',
  fits:[1,2,2,0,3,3,2,3,2],
  need:'Yes, if distribution or collateral mobility is the goal. Tokenizing for its own sake adds cost; tokenizing to reach on-chain liquidity is the fastest-growing real market.',
  problem:'Issue funds, bonds and credit as on-chain tokens for faster settlement, broader distribution and use as collateral.',
  examples:[
   ['live','BlackRock BUIDL (via Securitize) — tokenized treasury fund on Ethereum, 2024, expanded multichain.'],
   ['live','Franklin Templeton BENJI — first US-registered fund on a public chain, launched on Stellar (2021).'],
   ['live','EIB €100m digital bond registered on public Ethereum (2021).'],
   ['live','abrdn money-market fund tokenized via Archax on Hedera (2023).'],
   ['live','Corda Protocol, backed by R3 — first vault, EPIC, live on Solana since Nov 2026 for eligible investors.']],
  lesson:'This is where permissioned and public converge: even R3, the permissioned-chain pioneer, now builds its asset venue on Solana.',
  cellNotes:{ethereum:'The institutional default — BUIDL, the EIB bond, and the deepest collateral markets.', solana:'The momentum pick: Token-2022 compliance controls, plus R3’s Corda Protocol, live since Nov 2026.', stellar:'Proved a registered fund can live on a public chain three years before it was fashionable.', corda:'$10B+ on Corda networks per R3 — but new issuance strategy points at Solana.', bitcoin:'No native issuance layer suitable for regulated funds.', fabric:'Possible, but walled-garden assets forfeit the distribution upside.'}},

 {id:'stable', kick:'Payments', title:'Stablecoin payments & treasury operations',
  fits:[0,1,2,1,3,3,1,2,2],
  need:'Yes for the rails; the harder questions are custody, accounting and counterparty risk on the issuer.',
  problem:'Hold and move digital dollars for B2B settlement, payouts, and treasury — 24/7, programmable, final.',
  examples:[
   ['live','PYUSD — PayPal’s stablecoin on Ethereum and Solana.'],
   ['live','RLUSD — Ripple’s stablecoin on XRPL and Ethereum (Dec 2024).'],
   ['live','USDC — multichain, including Solana and Stellar.'],
   ['live','Kinexys (ex-JPM Onyx) — JPM Coin, a bank deposit token for institutional clients, now on public Base (Nov 2025) and Ethereum (Oct 2026).']],
  lesson:'Public chains won this category outright. Banks answer with deposit tokens, and JPMorgan’s now runs on public chains too — same idea, tighter perimeter, approved clients only.',
  cellNotes:{ethereum:'Where most regulated stablecoin supply lives.', solana:'The growth venue: PYUSD and Visa settlement chose it for cost and speed.', besu:'Deposit-token pattern: Kinexys started inside a permissioned-EVM perimeter, then took its token to public chains.', fabric:'No meaningful stablecoin ecosystem.'}},

 {id:'interbank', kick:'Finance', title:'Interbank settlement, repo & wholesale DvP',
  fits:[2,3,3,0,1,1,1,1,1],
  need:'Yes, in narrow form. The wins are specific back-office processes — reconciliation, intraday repo, collateral swaps — not a general “bank chain.”',
  problem:'Settle obligations between regulated institutions with delivery-versus-payment, shrinking reconciliation and freeing intraday liquidity.',
  examples:[
   ['live','Spunta — Italian interbank reconciliation on Corda, coordinated by the banks’ research consortium ABI Lab, in production since March 2020.'],
   ['live','HQLAx — collateral ownership swaps across custodians. Built on Corda, now migrating to Canton (first securities-lending trade settled there Dec 2026).'],
   ['live','Kinexys Digital Assets — intraday repo on permissioned Ethereum at JPMorgan.'],
   ['pilot','Project Helvetia — Swiss National Bank wholesale CBDC settling real bond trades on SIX’s digital-asset platform; runs until at least June 2028.']],
  lesson:'The survivors automate one painful process with a clear owner. The dead projects tried to re-platform whole markets.',
  cellNotes:{corda:'Built for exactly this: bilateral data distribution matches how banks actually transact. Spunta is the live proof; HQLAx proved it too, then picked Canton for its next phase.', besu:'Kinexys demonstrates the permissioned-EVM route at global-bank scale.', fabric:'Workable; fewer flagship wholesale deployments than Corda/EVM stacks.', bitcoin:'Wrong tool: no bilateral privacy, no complex DvP logic.'}},

 {id:'identity', kick:'Infrastructure', title:'Digital identity & verifiable credentials',
  fits:[2,1,1,1,2,1,2,1,0],
  need:'Mostly no — and that’s the expert answer. Credential exchange happens off-chain (AnonCreds, OpenWallet’s Credo). A ledger serves only as a small verifiable-data registry for keys and revocation.',
  problem:'Let people and firms prove attributes — licensure, KYC, employment — without a central database of everyone’s documents.',
  examples:[
   ['live','Oracle — self-sovereign identity solution using Fabric as the verifiable-data registry with AnonCreds ZK credentials.'],
   ['pilot','Various government wallet pilots; most credential stacks are ledger-light by design.']],
  lesson:'If a vendor’s identity pitch centers on the blockchain, be suspicious. The chain is a footnote in serious SSI architecture.',
  cellNotes:{fabric:'Common VDR choice in enterprise SSI stacks (Oracle’s reference build).', hedera:'Native DID method and cheap consensus timestamps suit registry duty.', xrpl:'No meaningful credential-registry ecosystem.'}},

 {id:'records', kick:'Operations', title:'Records integrity, notarization & audit trails',
  fits:[2,1,1,3,2,2,3,1,1],
  need:'A hybrid: keep data in your systems, anchor hashes to a chain you don’t control. Cheap, real, and often the best first project — precisely because it’s unglamorous.',
  problem:'Prove a document, log entry or dataset existed at a point in time and hasn’t been altered — for auditors, courts or counterparties.',
  examples:[
   ['live','OpenTimestamps — free, open batch anchoring of hashes into Bitcoin.'],
   ['live','Hedera Consensus Service — ordered, timestamped event logs at high volume for application audit trails.']],
  lesson:'Maximum tamper-evidence per dollar. If a team can’t ship this, don’t let them near a token project.',
  cellNotes:{bitcoin:'The strongest possible anchor: nobody administers it, and OpenTimestamps makes it free.', hedera:'When you need thousands of ordered events per second, HCS is purpose-built.', fabric:'Fine inside an existing consortium; overkill as a standalone.'}},

 {id:'loyalty', kick:'Consumer', title:'Loyalty, coupons & engagement',
  fits:[1,0,1,0,1,2,3,1,0],
  need:'Rarely for points themselves. The defensible ROI is fraud reduction and cross-brand interoperability — a shared clearinghouse problem, which is why the one big success is an industry utility.',
  problem:'Issue and clear offers or points across brands, retailers and processors without double-spend fraud.',
  examples:[
   ['live','The Coupon Bureau — US universal digital-coupon standard using Hedera to prevent duplicate redemption.'],
   ['dead','Starbucks Odyssey — NFT loyalty pilot, wound down 2024; most brand “web3 loyalty” programs quietly followed.']],
  lesson:'Industry plumbing worked; brand vanity programs didn’t. If the pitch is “NFTs for engagement,” the graveyard has a seat ready.',
  cellNotes:{hedera:'The standout production win in this category — an industry clearinghouse, not a marketing stunt.', solana:'Cheap mints and consumer wallets make it the pick if you must go on-chain retail.', corda:'Bilateral finance architecture; wrong shape for consumer scale.'}},

 {id:'cbdc', kick:'Sovereign', title:'CBDC & sovereign money pilots',
  fits:[2,2,2,0,1,1,1,1,2],
  need:'A policy question wearing a technology costume. Retail CBDCs mostly use centralized cores; DLT earns its keep in wholesale settlement between institutions.',
  problem:'Central banks testing digital cash — retail wallets or wholesale settlement between banks.',
  examples:[
   ['dead','Drex on Besu — Brazil’s CBDC pilot platform, switched off by the central bank in Nov 2025, reportedly over privacy and security. A redesign is planned.'],
   ['pilot','Project Helvetia — SNB wholesale CBDC on SIX’s platform (Corda), running until at least June 2028.'],
   ['pilot','Ripple’s central-bank pilots — Georgia’s year-long digital lari pilot ended in February 2025; its central bank reported further pilot work in October 2026 and expects no nationwide launch in the coming years. Palau’s dollar stablecoin test ran in 2023 on the public XRP Ledger, and a national version would need new legislation. Bhutan’s, announced in 2021 on a private ledger, has no current status we could confirm.'],
   ['pilot','mBridge — custom EVM-compatible multi-CBDC platform; BIS withdrew in 2024, China, Hong Kong, Thailand and the UAE continued, and Saudi Arabia’s exit was reported in 2026.']],
  lesson:'China’s e-CNY runs on largely centralized custom infrastructure — a reminder that sovereigns adopt properties, not brands.',
  cellNotes:{besu:'Drex was the flagship here until Brazil’s central bank switched its Besu platform off in Nov 2025. Still workable for wholesale pilots, but the headline proof is gone.', xrpl:'Ripple productized a private-ledger variant specifically for small-state pilots.', bitcoin:'Philosophically opposite: CBDCs centralize what Bitcoin decentralizes.'}},

 {id:'depin', kick:'Infrastructure', title:'DePIN & machine networks',
  fits:[0,0,0,1,1,3,1,0,0],
  need:'Yes, genuinely — token incentives bootstrap physical coverage no single firm would fund. The open question is long-run demand, not the mechanism.',
  problem:'Coordinate thousands of independent hardware operators — wireless hotspots, mapping dashcams, sensors — with programmatic rewards.',
  examples:[
   ['live','Helium — decentralized wireless; migrated its own L1 onto Solana in 2023.'],
   ['live','Hivemapper — dashcam mapping network on Solana. Bee Maps, the company behind its cameras, said in July 2026 that it had ended its agreement with the Hivemapper Foundation, and set its app’s driver rewards to switch from the HONEY token to USDC that August.']],
  lesson:'Helium abandoning its own chain for Solana is the category verdict: micro-rewards need cheap, fast, shared rails.',
  fieldnote:'Field note — I have deployed Helium hotspot infrastructure for clients; the economics reward coverage planning, not hardware collecting.',
  cellNotes:{solana:'The de-facto DePIN home: throughput and fees fit millions of tiny reward events.', fabric:'Permissioned membership defeats the open-participation premise.'}},

 {id:'treasury', kick:'Corporate', title:'Corporate treasury & neutral settlement asset',
  fits:[0,0,0,3,1,1,0,0,0],
  need:'This is an asset-allocation decision, not a platform decision — a different risk conversation with a different owner (the CFO, not the CTO).',
  problem:'Hold a scarce, bearer, non-sovereign asset on the balance sheet; settle large value without intermediaries.',
  examples:[
   ['live','Strategy (fka MicroStrategy) — the reference corporate Bitcoin treasury since 2020.'],
   ['live','El Salvador — Bitcoin legal tender 2021; acceptance made voluntary in 2025 under IMF program terms.']],
  lesson:'Volatility is the fee for scarcity. Size positions so the treasury survives the drawdowns — see the full thesis at bitcoin.jakepercy.com.',
  cellNotes:{bitcoin:'The only asset in scope with credible neutrality and a fixed supply — which is the entire point.', ethereum:'Held by some treasuries; a tech-platform bet more than a monetary one.'}}
];
