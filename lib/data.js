// slug, title, description, contribution/role, year, industry, accent
export const LAUNCHED = [
["108-in-se","108 in-se","Static front end rebuilt for a yoga and recovery studio, with the live class schedule pulled from the booking system at build time so the page loads fast and never drifts out of date.","Headless Architecture · CI/CD","2026","Wellness Studio Website","#7d8b74"],
["sofa-store","Sofa Store","Vintage furniture showroom with a fast static catalogue, tuned image delivery and enquiry forms routed to monitored endpoints.","Web Performance · Infrastructure","2026","Furniture Showroom","#a98a68"],
["entrevue","Entrevue","High-volume editorial platform publishing around the clock, with server rendering, caching layers and monitoring across the publishing pipeline.","Platform Architecture · Observability","2026","Editorial Media Platform","#141414"]
];
export const BUILDING = [
["closer-connection","Closer Connection","Members app for an underground club with guest lists and ticketing, backed by secured APIs and staged TestFlight rollouts.","iOS · API Security","2026","iOS App","#2e2e2e"],
["nota-club","Nota Club","Music portal gathering artists and releases in one editorial space, built on services with automated content pipelines.","Full-Stack · Automation","2026","Music Platform","#4a4a52"],
["oleg-semak","Oleg Semak","Personal editorial site shaped around image and restraint, on hardened static infrastructure with privacy-friendly analytics.","Static Hosting · Security","2026","Personal / Editorial","#9b9488"]
];
const toObj = ([slug,title,desc,role,year,industry,accent],i,arr,building=false)=>({slug,title,desc,role,year,industry,accent,index:i+1,building});
export const WORK = [...LAUNCHED.map((w,i)=>toObj(w,i)), ...BUILDING.map((w,i)=>toObj(w,LAUNCHED.length+i,LAUNCHED,true))];
// Homepage showcase: the three launched projects.
export const FEATURED = ["108-in-se","sofa-store","entrevue"].map(s=>WORK.find(w=>w.slug===s));
// slug, title, meta line, tags
export const NOTES = [
["a-kindergarten-before-the-photo-shoot","A kindergarten, before the photo shoot","","Field notes"],
["dont-fight-the-clothes","Don't fight the clothes","","Field notes"],
["one-newsroom-two-surfaces","One newsroom, two surfaces","","Field notes"]
].map(([slug,title,meta,tags])=>({slug,title,meta,tags}));
export const NAV = [["Work","/work"],["Notes","/notes"],["About","/about"],["Contact","/contact"]];
