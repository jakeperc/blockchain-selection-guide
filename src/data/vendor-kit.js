/* ============ VENDOR INTERROGATION KIT ============
   Ten questions for the vendor, not for you. The Mortality Model interrogates
   your project's structure; this interrogates the party selling you software.
   Each question is anchored to something documented in the graveyard above —
   `why` names the precedent, `good` and `bad` are the answer patterns to
   listen for. Advice, not reporting: no new factual claims live here.       */
const VK = [
 {q:'Who is paying to run this network in year three, and what happens if they stop?',
  why:'we.trade was owned by the banks it served. When shareholders declined to refinance, there was no other revenue line and the platform closed inside a month.',
  good:'A named operating budget with an owner, independent of pilot funding — or a straight software licence where you run the infrastructure and the vendor’s failure is survivable.',
  bad:'“The consortium will fund it once we hit scale.” Ask which member signs first, and what happens to your data if that member walks.'},

 {q:'Who operates the network, and do they compete with anyone I need to join it?',
  why:'TradeLens was technically sound, well funded, and operated by a carrier its rivals competed with. The rivals never came, and it wound down in 2023.',
  good:'A neutral utility, an industry association, or an independent vendor with no position in your market.',
  bad:'Any answer where the operator’s parent company sells against the participants you are counting on. Neutrality is a structure, not a promise.'},

 {q:'What percentage of what you just demoed is running in production today, with a named customer I can call?',
  why:'ASX paused its CHESS replacement in 2022 after an independent review found the software was not fit for purpose; roughly A$250m was written down. The demos had looked fine for years.',
  good:'A specific figure, a named reference, and a candid list of what is still roadmap.',
  bad:'“That module is in final testing.” Ask for the production date it was first promised, and how many times that date has moved.'},

 {q:'Give me a customer who left. What did leaving cost them, and how long did it take?',
  why:'Every vendor has churn; only some will discuss it. R3’s 2025–26 strategic move toward Solana forced Corda customers to reprice roadmaps they thought were settled.',
  good:'A real name, a real timeline, and a vendor who can describe the migration without flinching.',
  bad:'“Nobody has ever left.” Either untrue or the product is too young to know — both are answers.'},

 {q:'Show me the export. Not the format documentation — a real extract of my data, run today.',
  why:'Data portability written into a contract is a clause; data portability rehearsed is a capability. The difference only surfaces when you are already leaving.',
  good:'A live extract, a documented schema, and a willingness to repeat the exercise annually as an operational drill.',
  bad:'A specification instead of a file. If the export has never been run end-to-end, treat the exit as undefined.'},

 {q:'If I rebuild this on another stack in five years, what comes with me and what gets rewritten?',
  why:'Business logic is where lock-in actually lives. CorDapps, Solana programs and chaincode do not port to each other; token standards and plain records usually do.',
  good:'An honest split: assets and records migrate, application logic is a rewrite, here is the rough size of it.',
  bad:'“You will never want to leave.” The question is about the size of the rewrite, and every vendor knows the answer.'},

 {q:'What does a full production run cost at my volume — all in, including the parts that are not your invoice?',
  why:'Marco Polo and Contour both had working software and blue-chip members. Volumes never covered the cost of operating the networks, and both wound down in 2023.',
  good:'A model that includes infrastructure, integration, internal headcount, audit, and the ongoing cost of onboarding each new participant.',
  bad:'A per-transaction price with no operating model behind it. The licence is rarely the expensive part.'},

 {q:'Which regulator has seen this, and do you have their position in writing?',
  why:'Diem had exceptional engineering, effectively unlimited capital, and a value proposition that required regulators to say yes. They said no, and the assets were sold in 2022.',
  good:'A named supervisor, a written no-objection or an existing authorisation, and clarity about which jurisdictions it does not cover.',
  bad:'“We are in active dialogue.” Ask what happens to the plan if the answer is “not yet” for three years.'},

 {q:'How do the first two participants get full value before the other eight arrive?',
  why:'HQLAx works because a collateral swap needs exactly two parties. The projects that needed most of an industry before anyone benefited are the ones in the graveyard.',
  good:'A concrete bilateral use case, live, with the economics that work at two participants.',
  bad:'Value that only appears at critical mass. That is a request to fund your competitors’ onboarding.'},

 {q:'Make the case against yourself: when is a database the right answer here?',
  why:'The NIST test still holds — one trusted writer, no external verification need, no shared state means no chain. A vendor who cannot draw that line has stopped advising and started selling.',
  good:'A crisp description of where their product is the wrong tool, and what they would recommend instead.',
  bad:'An answer that finds a blockchain use case in every scenario. It tells you exactly how the next twelve months of advice will go.'}
];
