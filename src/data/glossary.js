/* ============ GLOSSARY ============
   Exec-grade definitions for the terms this page uses without ceremony. The
   test for an entry: could a smart executive who has never worked in this
   space read it once and follow the surrounding sentence? No jargon inside
   the definitions, no circular references.

   `t` is the canonical term; `alt` are additional surface forms to match.
   Longest match wins, so multi-word terms must not be shadowed by their
   own components (see glossary.js).                                        */
const GLOSSARY = [
 {t:'letter of credit', alt:['letters of credit'],
  d:'A bank’s written promise to pay a seller once shipping documents prove the goods went out. It lets two companies that have never met trade across borders — and it still runs largely on paper and couriers.'},
 {t:'DvP',
  d:'Delivery versus payment: the asset and the cash change hands in the same instant, or neither moves. It removes the risk that you pay and the other side doesn’t deliver.'},
 {t:'atomic settlement',
  d:'A transaction where every leg completes or the whole thing reverses. No partial states, so no half-finished trade to unwind manually.'},
 {t:'tokenization', alt:['tokenized','tokenizing'],
  d:'Issuing a claim on a real asset — a fund share, a bond, an invoice — as a digital record that can settle and move on its own rails, usually faster and in smaller pieces than the original.'},
 {t:'real-world assets', alt:['RWA'],
  d:'Conventional financial assets (treasuries, funds, credit, property) represented on a blockchain, as opposed to assets that only exist on-chain.'},
 {t:'stablecoin', alt:['stablecoins'],
  d:'A digital token designed to hold a constant value, usually one US dollar, backed by reserves. In practice it is the payment instrument; the blockchain underneath is a routing choice.'},
 {t:'CBDC',
  d:'Central bank digital currency: money issued directly by a central bank in digital form. Distinct from a stablecoin, which is issued by a private company.'},
 {t:'DePIN',
  d:'Decentralized physical infrastructure: paying independent operators in tokens to deploy real-world hardware — wireless hotspots, sensors, storage — instead of building the network yourself.'},
 {t:'consortium',
  d:'A group of companies, usually competitors, jointly operating shared infrastructure. The structure most enterprise blockchain projects chose, and the one most of them died inside.'},
 {t:'permissioned',
  d:'A network where every participant is known and admitted by someone. The opposite of permissionless, where anyone can join and transact without approval.'},
 {t:'permissionless',
  d:'A network anyone can join, read and write to without being approved first. Public chains like Ethereum and Bitcoin work this way.'},
 {t:'smart contract', alt:['smart contracts'],
  d:'Code stored on a blockchain that runs automatically when its conditions are met. Neither smart nor a contract — closer to a stored procedure that everyone can audit.'},
 {t:'finality',
  d:'The point at which a completed transaction can no longer be reversed. Different networks reach it in seconds or minutes, which matters enormously for settlement.'},
 {t:'validator', alt:['validators'],
  d:'A participant that checks transactions and helps agree the official order of events. Who is allowed to be one, and who chooses them, is the real trust question in any network.'},
 {t:'nostro',
  d:'An account a bank holds at another bank abroad to settle foreign payments. Money sits idle in these accounts worldwide, which is the cost cross-border blockchain projects target.'},
 {t:'custody',
  d:'Who holds the keys, and therefore who can actually move the asset. For regulated institutions this is a licensing question before it is a technical one.'},
 {t:'composability',
  d:'The ability of applications on the same network to plug into each other without permission, like Lego. It is why liquidity concentrates on a few public chains.'},
 {t:'on-ramp', alt:['off-ramp','on/off-ramp','on/off-ramps','ramps'],
  d:'The point where conventional money converts to digital tokens or back. Usually the slowest, most regulated and most expensive part of any payment corridor.'},
 {t:'serialization',
  d:'Giving every individual package a unique identifier so it can be traced through the supply chain. US pharmaceutical law requires it, which is why those blockchain projects had a mandate others lacked.'},
 {t:'Layer 2', alt:['L2','L2s'],
  d:'A secondary network that batches activity and posts summaries back to a main chain, cutting cost and increasing speed while inheriting the main chain’s security.'},
];
