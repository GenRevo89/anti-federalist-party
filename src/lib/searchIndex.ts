export type SearchCategory =
  | "Flagship"
  | "Compare"
  | "Founders"
  | "Archive"
  | "Chapters"
  | "Documents"
  | "Cities";

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: SearchCategory;
  keywords?: string;
  badge?: string;
}

const CORE_PAGES: SearchEntry[] = [
  {
    id: "page-matrix",
    title: "3D Federal Expansion Matrix (1789–2026)",
    subtitle: "Interactive 3D map of 473 federal agencies, budgets, workforce & GAO audit failures",
    href: "/transparency/government",
    category: "Flagship",
    badge: "3D LIVE",
    keywords: "government map bureaucracy spending budget audit timeline 3d matrix expansion",
  },
  {
    id: "page-manifesto",
    title: "The Anti-Federalist Manifesto",
    subtitle: "Four-Act doctrine: Prophecy, Decentralization, Sovereign Citizen, Return of the Republic",
    href: "/manifesto",
    category: "Flagship",
    keywords: "doctrine philosophy constitution principles demands 17th amendment cbdc",
  },
  {
    id: "page-transparency",
    title: "On-Chain Transparency Protocol (EIP-2535)",
    subtitle: "Ethereum mainnet Diamond Standard architecture, 5 facets, Solidity schemas & FAQ",
    href: "/transparency",
    category: "Flagship",
    badge: "ON-CHAIN",
    keywords: "blockchain ethereum diamond standard solidity ledger audit treasury governance",
  },
  {
    id: "page-refutations",
    title: "Refuting the Federalist Papers",
    subtitle: "11 systematic, evidence-based rebuttals to Hamilton & Madison across 235 years",
    href: "/refuting-the-federalist-papers",
    category: "Flagship",
    keywords: "federalist 10 51 70 78 84 39 44 hamilton madison rebuttal critique",
  },
  {
    id: "page-archive",
    title: "The Anti-Federalist Papers Archive",
    subtitle: "85 foundational 1787–88 essays from Brutus, Federal Farmer, Centinel, Cato & more",
    href: "/library/papers",
    category: "Archive",
    keywords: "brutus federal farmer centinel cato agrippa john dewitt library historical texts",
  },
  {
    id: "page-chapters",
    title: "National Chapters Directory & US Map",
    subtitle: "Interactive map across 52 jurisdictions and 3,216 county chapters",
    href: "/chapters",
    category: "Chapters",
    keywords: "states counties local chapter map organize grassroots new mexico",
  },
  {
    id: "page-cities",
    title: "29,880-City Municipal Directory",
    subtitle: "Search any city or town in America to find your local Anti-Federalist chapter",
    href: "/cities",
    category: "Chapters",
    keywords: "municipality town city local vanguard search",
  },
  {
    id: "page-documents",
    title: "Official Documents & 50-State Ballot Access Playbook",
    subtitle: "11 compiled PDFs (Constitution, Charter, Activation Guide) + 52 state filing guides",
    href: "/documents",
    category: "Documents",
    keywords: "pdf constitution bylaws petition charter filing ballot access start chapter",
  },
  {
    id: "page-compare-parties",
    title: "Compare Parties — Anti-Federalist vs. Every Party",
    subtitle: "Issue-by-issue breakdowns against 11 American political parties and movements",
    href: "/compare/parties",
    category: "Compare",
    keywords: "democrat republican libertarian green constitution forward party comparison",
  },
  {
    id: "page-compare-politicians",
    title: "Compare Politicians — The Establishment Record",
    subtitle: "16 major political figures audited against Anti-Federalist constitutional standards",
    href: "/compare/politicians",
    category: "Compare",
    keywords: "trump biden harris desantis newsom sanders vance warren aoc rfk",
  },
  {
    id: "page-founders",
    title: "The Anti-Federalist Founders",
    subtitle: "13 biographical dossiers & modern essays on the architects of the Bill of Rights",
    href: "/founders",
    category: "Founders",
    keywords: "patrick henry george mason brutus jefferson madison paine bill of rights",
  },
  {
    id: "page-join",
    title: "Join the Movement",
    subtitle: "Volunteer, run for office, draft policy, or launch your local chapter",
    href: "/#join",
    category: "Flagship",
    badge: "ACTION",
    keywords: "signup join volunteer donate run for office newsletter",
  },
];

const PARTIES_INDEX: SearchEntry[] = [
  ["democrat", "Democratic Party", "Center-Left / Progressive"],
  ["republican", "Republican Party", "Center-Right / Conservative"],
  ["libertarian", "Libertarian Party", "Classical Liberal / Minarchist"],
  ["green", "Green Party", "Left / Eco-Socialist"],
  ["constitution", "Constitution Party", "Paleoconservative"],
  ["maga-movement", "MAGA Movement", "Right-Wing Populist"],
  ["democratic-socialists", "Democratic Socialists of America", "Democratic Socialism"],
  ["forward-party", "Forward Party", "Centrist Reform"],
  ["no-labels", "No Labels", "Bipartisan Centrist"],
  ["progressive-movement", "Progressive Movement", "Progressive Populist"],
  ["reform-party", "Reform Party", "Fiscal Populist"],
].map(([slug, name, sub]) => ({
  id: `party-${slug}`,
  title: `Anti-Federalist vs. ${name}`,
  subtitle: `Party comparison · ${sub}`,
  href: `/compare/parties/${slug}`,
  category: "Compare" as const,
}));

const POLITICIANS_INDEX: SearchEntry[] = [
  ["donald-trump", "Donald Trump", "47th President · Republican"],
  ["joe-biden", "Joe Biden", "46th President · Democrat"],
  ["kamala-harris", "Kamala Harris", "Former Vice President · Democrat"],
  ["ron-desantis", "Ron DeSantis", "Governor of Florida · Republican"],
  ["gavin-newsom", "Gavin Newsom", "Governor of California · Democrat"],
  ["bernie-sanders", "Bernie Sanders", "U.S. Senator · Independent"],
  ["mitch-mcconnell", "Mitch McConnell", "U.S. Senator · Republican"],
  ["nancy-pelosi", "Nancy Pelosi", "Former House Speaker · Democrat"],
  ["aoc", "Alexandria Ocasio-Cortez", "U.S. Representative · Democrat"],
  ["ted-cruz", "Ted Cruz", "U.S. Senator · Republican"],
  ["nikki-haley", "Nikki Haley", "Former UN Ambassador · Republican"],
  ["jd-vance", "JD Vance", "Vice President · Republican"],
  ["elizabeth-warren", "Elizabeth Warren", "U.S. Senator · Democrat"],
  ["mike-pence", "Mike Pence", "Former Vice President · Republican"],
  ["greg-abbott", "Greg Abbott", "Governor of Texas · Republican"],
  ["rfk-jr", "Robert F. Kennedy Jr.", "Independent / HHS"],
].map(([slug, name, sub]) => ({
  id: `pol-${slug}`,
  title: `Anti-Federalist vs. ${name}`,
  subtitle: `Record comparison · ${sub}`,
  href: `/compare/politicians/${slug}`,
  category: "Compare" as const,
}));

const FOUNDERS_INDEX: SearchEntry[] = [
  ["patrick-henry", "Patrick Henry", "Governor of Virginia · Demanded the Bill of Rights"],
  ["george-mason", "George Mason", "Father of the Bill of Rights · Refused to sign"],
  ["brutus", "Robert Yates (Brutus)", "Predicted judicial supremacy & unlimited consolidation"],
  ["federal-farmer", "Melancton Smith (Federal Farmer)", "Warned of aristocratic capture of Congress"],
  ["mercy-otis-warren", "Mercy Otis Warren", "Historian & conscience of the American Revolution"],
  ["george-clinton", "George Clinton (Cato)", "Governor of New York · Warned of imperial presidency"],
  ["samuel-adams", "Samuel Adams", "Organizer of the Revolution · Champion of local consent"],
  ["luther-martin", "Luther Martin", "Maryland Attorney General · Walked out of the Convention"],
  ["thomas-jefferson", "Thomas Jefferson", "Author of Declaration · Champion of decentralized republics"],
  ["james-madison", "James Madison", "Architect of the Constitution · Later championed states' rights"],
  ["george-washington", "George Washington", "Warned against partisan faction & foreign entanglements"],
  ["benjamin-franklin", "Benjamin Franklin", "Advocated a plural executive · 'A republic, if you can keep it'"],
  ["thomas-paine", "Thomas Paine", "Author of Common Sense · Government as a necessary evil"],
].map(([slug, name, sub]) => ({
  id: `founder-${slug}`,
  title: name,
  subtitle: sub,
  href: `/founders/${slug}`,
  category: "Founders" as const,
}));

const ARCHIVE_SERIES_INDEX: SearchEntry[] = [
  ["brutus", "Brutus Series (16 Papers)", "Robert Yates · Consolidation, standing armies & judicial supremacy"],
  ["federal-farmer", "Federal Farmer Series (18 Papers)", "Melancton Smith · Representation, aristocracy & the Bill of Rights"],
  ["centinel", "Centinel Series (24 Papers)", "Samuel Bryan · Unchecked power & elite capture"],
  ["cato", "Cato Series (7 Papers)", "George Clinton · The presidency as an elected monarchy"],
  ["agrippa", "Agrippa Series (18 Papers)", "James Winthrop · Commerce, diversity & state sovereignty"],
  ["john-dewitt", "John DeWitt Series (2 Papers)", "Consent of the governed & missing constitutional limits"],
].map(([id, title, subtitle]) => ({
  id: `series-${id}`,
  title,
  subtitle,
  href: `/library/papers#series-${id}`,
  category: "Archive" as const,
}));

const DOCUMENTS_INDEX: SearchEntry[] = [
  ["constitution.pdf", "Party Constitution (9 pages)", "Twelve-article foundational governing charter"],
  ["chapter-charter.pdf", "Chapter Charter Template (4 pages)", "Formal activation & founding member signatures"],
  ["activation-guide.pdf", "Chapter Activation Guide (7 pages)", "Five-phase playbook from zero to chartered chapter"],
  ["state-formation-packet.pdf", "State Formation Packet (7 pages)", "Official state-level recognition & filing packet"],
  ["ballot-access-petition.pdf", "Ballot Access Petition (4 pages)", "Standardized signature collection & circulator affidavit"],
  ["candidate-nomination.pdf", "Candidate Nomination Form (4 pages)", "Official endorsement & PAC-refusal affirmation form"],
].map(([file, title, subtitle]) => ({
  id: `doc-${file}`,
  title,
  subtitle: `PDF · ${subtitle}`,
  href: `/documents/${file}`,
  category: "Documents" as const,
}));

const STATES_INDEX: SearchEntry[] = [
  ["al", "Alabama", "alabama"], ["ak", "Alaska", "alaska"], ["az", "Arizona", "arizona"],
  ["ar", "Arkansas", "arkansas"], ["ca", "California", "california"], ["co", "Colorado", "colorado"],
  ["ct", "Connecticut", "connecticut"], ["de", "Delaware", "delaware"], ["dc", "District of Columbia", "district-of-columbia"],
  ["fl", "Florida", "florida"], ["ga", "Georgia", "georgia"], ["hi", "Hawaii", "hawaii"],
  ["id", "Idaho", "idaho"], ["il", "Illinois", "illinois"], ["in", "Indiana", "indiana"],
  ["ia", "Iowa", "iowa"], ["ks", "Kansas", "kansas"], ["ky", "Kentucky", "kentucky"],
  ["la", "Louisiana", "louisiana"], ["me", "Maine", "maine"], ["md", "Maryland", "maryland"],
  ["ma", "Massachusetts", "massachusetts"], ["mi", "Michigan", "michigan"], ["mn", "Minnesota", "minnesota"],
  ["ms", "Mississippi", "mississippi"], ["mo", "Missouri", "missouri"], ["mt", "Montana", "montana"],
  ["ne", "Nebraska", "nebraska"], ["nv", "Nevada", "nevada"], ["nh", "New Hampshire", "new-hampshire"],
  ["nj", "New Jersey", "new-jersey"], ["nm", "New Mexico", "new-mexico"], ["ny", "New York", "new-york"],
  ["nc", "North Carolina", "north-carolina"], ["nd", "North Dakota", "north-dakota"], ["oh", "Ohio", "ohio"],
  ["ok", "Oklahoma", "oklahoma"], ["or", "Oregon", "oregon"], ["pa", "Pennsylvania", "pennsylvania"],
  ["pr", "Puerto Rico", ""], ["ri", "Rhode Island", "rhode-island"], ["sc", "South Carolina", "south-carolina"],
  ["sd", "South Dakota", "south-dakota"], ["tn", "Tennessee", "tennessee"], ["tx", "Texas", "texas"],
  ["ut", "Utah", "utah"], ["vt", "Vermont", "vermont"], ["va", "Virginia", "virginia"],
  ["wa", "Washington", "washington"], ["wv", "West Virginia", "west-virginia"], ["wi", "Wisconsin", "wisconsin"],
  ["wy", "Wyoming", "wyoming"],
].flatMap(([code, name, docSlug]) => {
  const items: SearchEntry[] = [
    {
      id: `state-ch-${code}`,
      title: `${name} Chapters`,
      subtitle: code === "nm" ? "National Headquarters · County & municipal chapters" : `County & municipal chapters in ${name}`,
      href: `/chapters/${code}`,
      category: "Chapters",
      badge: code === "nm" ? "HQ" : code.toUpperCase(),
      keywords: `${name} ${code} county state chapter`,
    },
  ];
  if (docSlug) {
    items.push({
      id: `state-doc-${docSlug}`,
      title: `${name} Ballot Access & Filing Guide`,
      subtitle: `Statutory thresholds, deadlines & filing forms for ${name}`,
      href: `/documents/states/${docSlug}`,
      category: "Documents",
      keywords: `${name} ${code} ballot access petition filing statute`,
    });
  }
  return items;
});

export const STATIC_SEARCH_INDEX: SearchEntry[] = [
  ...CORE_PAGES,
  ...PARTIES_INDEX,
  ...POLITICIANS_INDEX,
  ...FOUNDERS_INDEX,
  ...ARCHIVE_SERIES_INDEX,
  ...DOCUMENTS_INDEX,
  ...STATES_INDEX,
];
