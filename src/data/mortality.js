/* ============ MORTALITY MODEL ============
   Options are ordered low risk -> high risk. `r` is the risk weight.
   `fix` appears in the findings list for any answer scoring 2 or 3.     */
const MORTQ = [
 {q:'Who pays for year three?',k:'Year-three funder', h:'Not the pilot. The year the novelty is gone and the invoices are not.',
  o:[{t:'One organization whose own P&L improves',r:0},
     {t:'A vendor selling software or subscriptions',r:0},
     {t:'A neutral industry body, association or central bank',r:1},
     {t:'A consortium of competitors splitting the cost',r:3,
      fix:'Name the one member who would fund year three alone if the others walked. If nobody would, you have a funding date, not a roadmap. Five of the seven failures here died at exactly this question.'}]},

 {q:'Whose budget visibly improves in year one?',k:'Year-one beneficiary', h:'Follow the money to a person, not a press release.',
  o:[{t:'One named executive’s cost line or revenue',r:0},
     {t:'Nobody’s — a regulator requires it regardless',r:0},
     {t:'Several firms, roughly evenly',r:2,
      fix:'Pick one participant and quantify their year-one saving in currency. Evenly shared benefit means evenly shared urgency, which means none.'},
     {t:'"The industry" — broad efficiency gains',r:3,
      fix:'Industry-wide efficiency is nobody’s bonus and nobody’s budget. Find a single P&L line that moves, or expect the enthusiasm to outlast the funding by about two years.'}]},

 {q:'Who operates the platform?',k:'Platform operator', h:'Ownership of the rails decides who is willing to ride them.',
  o:[{t:'A neutral utility or association nobody competes with',r:0},
     {t:'An independent vendor',r:1},
     {t:'Us — and our suppliers or customers join',r:2,
      fix:'This works only with real leverage: Walmart could require suppliers to join Food Trust. Confirm you have that power over the parties you need, because asking politely is a different plan.'},
     {t:'A direct competitor of the firms we need to join',r:3,
      fix:'This is what killed TradeLens — the software worked and the rivals still stayed away. Move operation to a neutral entity or an independent vendor before you ask competitors to hand over data.'}]},

 {q:'How many organizations must join before anyone gets value?',k:'Cold-start threshold', h:'The cold-start problem, stated honestly.',
  o:[{t:'One — it works standalone',r:0},
     {t:'Two — value is bilateral from day one',r:1},
     {t:'A handful (3–10)',r:2,
      fix:'Design so the first three participants get full value without the other seven. If they can’t, the first three won’t sign.'},
     {t:'Most of the industry',r:3,
      fix:'Find the bilateral version of this. If two parties cannot benefit alone, you are asking someone to fund a network that delivers nothing until their competitors also pay.'}]},

 {q:'What is the scope of the change?',k:'Scope of change', h:'The single most discriminating factor in the case set.',
  o:[{t:'Automate one specific process',r:0},
     {t:'Replace one system inside one firm',r:1},
     {t:'Replace shared market infrastructure',r:2,
      fix:'Shared-infrastructure replacement needs a mandate, a monopoly operator and roughly a decade. ASX had all three and still wrote off ~A$250m.'},
     {t:'Re-platform an entire industry’s workflow',r:3,
      fix:'Every survivor in the case set automates one narrow process; not one re-platformed an industry. Cut the scope to the single most painful reconciliation and ship that.'}]},

 {q:'What is the regulatory relationship?',k:'Regulatory posture', h:'A mandate is a tailwind. Needing permission is not.',
  o:[{t:'A regulation requires this — compliance is the driver',r:0},
     {t:'Regulation is neutral; we are free to proceed',r:1},
     {t:'We need a regulator’s approval or no-objection',r:2,
      fix:'Get the no-objection in writing before the production spend, not after. Budget for the possibility that the answer is "not yet" for three years.'},
     {t:'It only works if a law or rule changes',r:3,
      fix:'Diem had a world-class team, effectively unlimited capital, and a value proposition that required regulators to say yes. They said no. Treat the rule change as the actual project.'}]},

 {q:'What is funded right now?',k:'Funding in hand', h:'Not what was promised. What has a line item.',
  o:[{t:'A multi-year production budget, approved',r:0},
     {t:'Production budget contingent on pilot results',r:1},
     {t:'Pilot money only; year two unallocated',r:2,
      fix:'Pilots everywhere and committed funding nowhere is the exact epitaph of we.trade and Marco Polo. Secure the year-two line item while people are still excited.'},
     {t:'Innovation-lab budget with no owner in the business',r:3,
      fix:'Innovation-lab funding with no operating-business owner has a near-perfect failure record here. Find a business sponsor whose numbers improve, or treat this as research and label it as such.'}]},

 {q:'Is participation mandated or voluntary?',k:'Mandate vs voluntary', h:'For the parties you actually need, not the enthusiasts.',
  o:[{t:'Mandated — by regulation, association rule or our purchasing power',r:0},
     {t:'Strongly incentivized — they lose money by staying out',r:1},
     {t:'Voluntary, with a clear individual benefit',r:2,
      fix:'Workable, but model the join curve honestly and fund the project on the assumption that half your target list never signs.'},
     {t:'Voluntary, and the benefit only appears once everyone joins',r:3,
      fix:'This is the classic consortium trap: rational for everyone to pilot, rational for nobody to commit. Restructure so early joiners win, or secure a mandate from a body that can issue one.'}]},

 {q:'How concentrated is the stack you are betting on?',k:'Stack concentration', h:'Roadmap risk is a real cost, and 2025 proved it.',
  o:[{t:'Open source, multiple implementers, portable data',r:0},
     {t:'Open source with one dominant maintainer',r:1},
     {t:'One vendor, but data export is contractually guaranteed',r:2,
      fix:'Confirm the export format is documented and testable today, and rehearse the extraction once before you depend on it.'},
     {t:'One vendor’s proprietary stack; exit undefined',r:3,
      fix:'R3 moved its strategic centre of gravity to Solana in 2025–26 and Corda customers had to reprice their roadmaps. Define your exit cost and data-portability terms before you sign, while you still have leverage.'}]}
];

/* Historical cases coded against the same nine factors, from public reporting.
   `a` holds OPTION INDICES (not risk values) — score via MORTQ[i].o[a[i]].r.
   `y0`/`y1` are founding/shutdown years for the timeline, verified against the
   sources cited on the graveyard cards; survivors carry y0 only. `nl` marks
   Diem, which never launched. */
const CASES = [
 {n:'TradeLens',y0:2018,y1:2023,fate:'dead',s:'Fabric · 2018–2023',a:[1,3,3,3,3,1,0,3,3],
  w:'Well funded and technically sound. Operated by a carrier its rivals competed with — so the rivals never came.'},
 {n:'we.trade',y0:2017,y1:2022,fate:'dead',s:'Fabric · 2017–2022',a:[3,3,3,3,2,1,2,3,2],
  w:'Owned by the banks it served. When the shareholders stopped funding it, there was no other revenue line.'},
 {n:'Marco Polo',y0:2017,y1:2023,fate:'dead',s:'Corda · 2017–2023',a:[3,3,1,3,2,1,2,3,3],
  w:'Ran on pilot enthusiasm until a decisive funding round failed. Insolvent February 2023.'},
 {n:'Contour',y0:2017,y1:2023,fate:'dead',s:'Corda · 2017–2023',a:[3,3,1,3,2,1,2,3,3],
  w:'Digital letters of credit backed by global banks. Volumes never covered the cost of operating the network.'},
 {n:'B3i',y0:2016,y1:2022,fate:'dead',s:'Corda · 2016–2022',a:[3,3,3,3,2,1,2,3,3],
  w:'A consortium whose only customers were its own owners. Member insurers declined to reinvest.'},
 {n:'CHESS Replacement',y0:2017,y1:2022,fate:'dead',s:'DAML · 2017–2022',a:[0,0,0,3,3,2,0,0,3],
  w:'Funded, mandated and run by a monopoly — and it still failed, on scope and single-vendor risk alone. ~A$250m written down.'},
 {n:'Diem (Libra)',y0:2019,y1:2022,nl:1,fate:'dead',s:'Custom · 2019–2022',a:[3,2,2,2,3,3,0,2,3],
  w:'Unlimited capital and a value proposition that required regulators to say yes. They said no.'},
 {n:'Spunta',y0:2020,fate:'live',s:'Corda · live since 2020',a:[2,2,0,3,0,1,0,0,3],
  w:'A neutral banking association mandated one narrow reconciliation process. Needed almost every bank — and got them, because participation was not optional.'},
 {n:'Komgo',y0:2018,fate:'live',s:'GoQuorum lineage · live',a:[1,0,1,1,0,1,0,2,2],
  w:'Sells software to customers instead of asking competitors to fund a club. The only trade-finance survivor of its cohort.'},
 {n:'HQLAx',y0:2017,fate:'live',s:'Corda, moving to Canton · live',a:[1,0,1,1,0,2,0,1,3],
  w:'One narrow function — collateral ownership swaps — with bilateral value from the first two participants.'},
 {n:'Kinexys',y0:2020,fate:'live',s:'Permissioned EVM · live',a:[0,0,2,1,0,1,0,1,3],
  w:'One bank, one P&L, one decision-maker. No consortium to hold together and nobody else’s budget to wait on.'},
 {n:'IBM Food Trust',y0:2018,fate:'live',s:'Fabric · current status unconfirmed',a:[1,0,2,1,0,0,0,0,2],
  w:'An anchor buyer with enough purchasing power to require suppliers to join, solving the cold-start problem by fiat.'},
 {n:'MediLedger',y0:2017,fate:'live',s:'Permissioned EVM · live',a:[1,1,0,2,0,0,0,0,2],
  w:'US pharma serialization law made participation compulsory. The regulatory mandate was the business model; the sale of its DSCSA product-verification system to NABP was announced in 2023, and the network now runs contracts and chargebacks.'},
 {n:'The Coupon Bureau',y0:2020,fate:'live',s:'Hedera · live',a:[2,2,0,3,0,1,0,0,2],
  w:'An industry utility clearing one process under a mandated standard — the loyalty category’s only structural success.'}
];

const MORTMAX = MORTQ.reduce((t,q)=>t+Math.max(...q.o.map(o=>o.r)),0);
const BANDS=[
 {max:8, name:'Survivor profile', cls:'grn',
  lede:'Your structure resembles the projects still running: concentrated benefit, a funded owner, and value that does not wait on a committee. Five of the seven survivors scored in this band; none of the failures did. The remaining risk is execution, not shape.'},
 {max:13, name:'Mandate-dependent', cls:'amb',
  lede:'This is the genuinely ambiguous band — it holds both Spunta, which is alive, and CHESS Replacement, which was written down. Projects here tend to survive only when somebody can compel participation. If you have no mandate and no anchor buyer with leverage, treat this as the higher reading.'},
 {max:19, name:'Elevated risk', cls:'org',
  lede:'More failure traits than survivor traits. TradeLens scored here with real volume, real customers and a working product — none of which saved it. Fix the flagged factors below before the production commitment, not after the first pilot review.'},
 {max:99, name:'Graveyard profile', cls:'',
  lede:'This is the shape of five of the seven failures on record: competitors asked to jointly fund shared rails whose benefit is diffuse and whose value arrives only at full adoption. Every one of them had blue-chip backers and working software. Restructure the economics or do not start.'}
];
const bandFor=s=>BANDS.find(b=>s<=b.max);
