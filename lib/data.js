// slug, title, description, contribution/role, year, industry, accent
export const LAUNCHED = [
["108-in-se","108 in-se","A bilingual site for a Kyiv yoga and recovery studio, rebuilt for search with a live class schedule and booking that stays on the page.","Headless Architecture · UX/UI Refinement","2026","Wellness Studio Website","#7d8b74"],
["hiklima","HiKlima","A personal site for a fashion stylist, built as a living archive where the photography is the interface.","Art Direction · UX/UI Design","2026","Personal Stylist","#E5B8C2"],
["shchekavytsia","Orgy on Shchekavytsia","A cultural memory project turning a Kyiv black-humor legend into an editorial archive.","Creative Direction · UX/UI Design","2026","Cultural Archive","#b8a888"],
["omar-harfouch","Omar Harfouch","A digital platform bringing together music, cultural projects, public appearances and the wider work of Omar Harfouch.","Creative Direction · UX/UI Design","2026","Cultural / Personal Platform","#8a7f70"],
["varta-project","Varta Project","A bilingual digital archive preserving the memory of war through personal stories, documentary films, news and press.","Creative Direction · UX/UI Design","2026","Cultural / Documentary Platform","#9a9484"],
["entrevue","Entrevue","A high-volume editorial platform built for continuous publishing, multilingual distribution and intelligent content operations.","Product Design · UX/UI Design","2026","Editorial Media Platform","#141414"],
["divenco","Divenco","A refined digital store for a Kyiv fashion label, designed to translate the character of the collection into an online experience.","Digital Art Direction · UX/UI Design","2026","Fashion E-commerce","#c9b8a3"],
["caustica","Caustica","A bold fashion e-commerce experience built around product imagery, attitude and unconventional interaction.","Digital Art Direction · UX/UI Design","2026","Fashion E-commerce","#D86445"],
["sofa-store","Sofa Store","A vintage furniture showroom, restored in Kyiv and presented piece by piece.","UX/UI Design · E-commerce Development","2026","Furniture Showroom","#a98a68"],
["walid-arfush","Walid Arfush","A personal editorial site for a media executive and public figure.","Creative Direction · UX/UI Design","2026","Personal / Editorial","#141414"],
["ater-architects","ater.architects","A bilingual portfolio for a Kyiv architecture and interior design studio, moved from Squarespace to a custom WordPress theme.","UX/UI Design · Custom WordPress Theme","2026","Architecture Studio Website","#b5b0a4"],
["777-pets","777 Pets","A playful e-commerce experience built around contemporary pet culture and everyday companionship.","UX/UI Design · E-commerce Development","2026","E-commerce","#e0a458"],
["the-esports-ads","The Esports Ads","A digital platform connecting brands with the rapidly evolving world of esports advertising.","UX/UI Design · Product Design","2026","Marketing Platform","#5a6b8a"],
["ymage-works","Ymage Works","A visual-first digital presence for a professional image-production and post-production service.","Digital Art Direction · UX/UI Design","2026","Creative Service","#7a7a7a"],
["archviz-world","Archviz World","A digital platform created around architectural visualisation, studios, projects and creative discovery.","Product Design · UX/UI Design","2026","Architecture Platform","#a8a294"],
["hata","Hata","A digital real-estate experience focused on making property discovery simpler, clearer and more human.","Product Design · UX/UI Design","2026","Real Estate Platform","#8fa08a"],
["entrevue-app","Entrevue App","The Entrevue.fr newsroom as a native iPhone and iPad app, built for continuous reading and breaking news.","Product Design · iOS Development","2026","Native iOS App","#141414"],
["pogo","Pogo","A scalable fashion retail platform combining product discovery, editorial content and commerce.","UX/UI Design · E-commerce Development","2026","Fashion E-commerce","#cbb9a6"],
["strum","Strum","A redesigned commerce platform focused on clearer product discovery, stronger search visibility and a more reliable shopping experience.","UX/UI Design · E-commerce Development","2026","E-commerce","#94908a"],
["barre-muse","Barre Muse","A digital wellness platform turning structured training programmes into a simple, premium member experience.","Product Design · UX/UI Design","2026","Wellness Platform","#d9c6b8"],
["mariana-shafro","Mariana Shafro","A focused personal digital presence designed around identity, work and visual storytelling.","Creative Direction · UX/UI Design","2026","Personal Brand","#b9a48e"],
["materials-in","Materials In","A minimalist digital portfolio giving the studio's projects, imagery and creative practice room to speak for themselves.","UX/UI Design · Development","2025","Creative Studio","#c4bfae"],
["aqyar-ceramics","Aqyar Ceramics","A tactile digital store translating the material character of handmade ceramics into a calm e-commerce experience.","UX/UI Design · E-commerce Development","2025","E-commerce","#b98d6e"],
["gidni-club","Gidni Club","A bold digital home for an executive-search firm finding leaders for decent companies.","UX/UI Implementation · Front-end Development","2025","Executive Search Platform","#3f4a44"],
["pray-for-me","Pray For Me","A digital support platform built around prayer requests, guidance and community participation.","Product Design · UX/UI Design","2025","Community Platform","#a9b4a0"],
["kulieva-emilia","Kulieva Emilia","An expressive personal website using motion, typography and interaction to turn a traditional portfolio into a more memorable digital experience.","Creative Direction · UX/UI Design","2024","Personal Brand","#c8a2b0"],
["purblack","Pur Black","A direct and conversion-focused commerce experience built around a distinctive premium product.","UX/UI Design · E-commerce Development","2024","E-commerce","#171717"],
["coated-silver","Coated Silver","A minimalist jewellery and fashion commerce experience placing product imagery and material detail at the centre of the interface.","UX/UI Design · E-commerce Development","2024","Fashion E-commerce","#c0c4c6"],
["appen","Appen","Digital product and web implementation work for a global technology company operating in the AI data ecosystem.","Front-end Development · CMS Development","2023","Technology","#6a7f96"],
["indigo","Indigo","A digital platform for a Ukrainian HR company, structuring services, expertise and content into a clearer online experience.","UX/UI Implementation · Development","2023","Platform","#7d8aa0"],
["1class","Pershyi Klas","A private kindergarten in Uman, introduced through an interactive 3D walk to a little mushroom house.","Creative Direction · UX/UI Design","2026","Kindergarten & School","#a8bf9a"],
["sn-media","SN Media","A contemporary media platform covering the people, companies and technologies shaping global information and influence.","Product Direction · UX/UI Design","2026","Media Platform","#8b93a0"]];
export const BUILDING = [
["closer-connection","Closer Connection","A members' app for an underground club — the guest list, tickets and the night itself.","Product Design · iOS Development","2026","iOS App","#2e2e2e"],
["nota-club","Nota Club","A music portal gathering artists, releases and the scene in one editorial space.","Product Design · Full-stack Development","2026","Music Platform","#4a4a52"],
["oleg-semak","Oleg Semak","A personal editorial site shaped around image, identity and restraint.","Creative Direction · UX/UI Design","2026","Personal / Editorial","#9b9488"]];
const toObj = ([slug,title,desc,role,year,industry,accent],i,arr,building=false)=>({slug,title,desc,role,year,industry,accent,index:i+1,building});
export const WORK = [...LAUNCHED.map((w,i)=>toObj(w,i)), ...BUILDING.map((w,i)=>toObj(w,LAUNCHED.length+i,LAUNCHED,true))];
export const FEATURED = ["hiklima","entrevue","sofa-store","walid-arfush"].map(s=>WORK.find(w=>w.slug===s));
// slug, title, meta line, tags
export const NOTES = [
["rebuilding-without-losing-what-it-earned","Rebuilding a website without losing what it has earned","3 December 2026 · 6 min read","Process · Migration · SEO"],
["a-studio-that-shows-the-stage","A studio site that shows the stage, not the shine","","Field notes"],["a-kindergarten-before-the-photo-shoot","A kindergarten, before the photo shoot","","Field notes"],
["the-same-school-two-websites","Same centre, two very different websites","","Field notes"],["rewriting-an-app-in-place","Rewriting an app in place","","Field notes"],
["a-public-figure-not-one-title","A public figure, not one title","","Field notes"],["dont-fight-the-clothes","Don't fight the clothes","","Field notes"],
["rarity-is-the-product","Rarity is the product","","Field notes"],["a-showroom-without-a-cart","A showroom without a cart","","Field notes"],
["real-screens-only","Real screens only","","Field notes"],["photography-as-the-interface","Photography as the interface","","Field notes"],
["privacy-as-a-product-decision","Privacy as a product decision","","Field notes"],["one-newsroom-two-surfaces","One newsroom, two surfaces","","Field notes"],
["an-archive-with-a-duty-of-care","An archive with a duty of care","","Field notes"],["book-without-leaving-the-page","Book without leaving the page","","Field notes"],
["moving-331-photographs","Moving 331 photographs","","Field notes"],["designing-a-joke-that-matters","Designing a joke that matters","","Field notes"],
["a-fitness-site-that-doesnt-shout","A fitness site that doesn't shout","","Field notes"],
["a-map-of-the-people-behind-the-renders","A map of the people behind the renders","","Field notes"],["clay-on-a-screen","Clay on a screen","","Field notes"]]
.map(([slug,title,meta,tags])=>({slug,title,meta,tags}));
export const NAV = [["Work","/work"],["Notes","/notes"],["About","/about"],["Contact","/contact"]];
