/** Copy restates facts already published on the current site. Nothing here is a new claim. */
export type Service = { id: string; name: string; text: string; photo: string };
export const groups: { id: string; name: string; intro: string; services: Service[] }[] = [
  { id: 'customs', name: 'Customs and freight', intro: 'Paperwork, clearance and international legs, planned together.', services: [
    { id: 'customs-clearance', name: 'Customs clearance', photo: 'customs-clearance-cover', text: 'Import, export and temporary-admission clearance. We prepare and check the documents and coordinate with licensed customs brokers where required.' },
    { id: 'customs-documents', name: 'Customs documents and compliance', photo: 'container-yard', text: 'SABER, SASO, IECEE, SFDA and other requirements, checked against your product before the cargo moves.' },
    { id: 'freight', name: 'Air and sea freight', photo: 'container-ship', text: 'Air cargo, full and shared containers and project cargo, arranged through airlines, shipping lines and forwarding partners, with collection and delivery at each end.' },
    { id: 'exhibition', name: 'Exhibition cargo and ATA Carnet', photo: 'exhibition-stand', text: 'Temporary admission of stands, samples and equipment, delivery to the venue, and re-export after the event.' },
  ] },
  { id: 'road', name: 'Road transport', intro: 'From one carton across town to heavy equipment across a border.', services: [
    { id: 'gcc', name: 'GCC transportation', photo: 'semi-truck-open-road', text: 'Full-truckload and cross-border road freight within Saudi Arabia and to the UAE, Kuwait, Qatar, Bahrain and Oman.' },
    { id: 'heavy', name: 'Heavy transport and trailers', photo: 'multi-axle-flatbed-trailer', text: 'Flatbed and curtain-side trailers, heavy-duty trucks and oversized cargo, subject to available equipment and permits.' },
    { id: 'dayana', name: 'Dayana local delivery', photo: 'box-van-local-delivery', text: '5-metre and 7-metre delivery trucks and vans for local distribution and last-mile runs.' },
  ] },
  { id: 'storage', name: 'Storage', intro: 'Space for cargo between one journey and the next.', services: [
    { id: 'warehousing', name: 'Temperature-controlled warehousing', photo: 'warehousing-cover', text: 'Storage in Riyadh, Dammam, Jeddah and Jubail. Temperature ranges and space differ by site, so we confirm them for your product in writing.' },
    { id: 'destuffing', name: 'Container destuffing and handling', photo: 'port-cranes', text: 'Unloading, counting, palletising and storage after import, and container stuffing for export.' },
  ] },
];
export const vehicles = [
  { id: 'curtainside', name: 'Curtain-side trailer', best: 'Palletised and boxed general cargo', body: 'Covered body with sliding curtain sides, so pallets load from the side.' },
  { id: 'flatbed', name: 'Flatbed trailer', best: 'Steel, machinery and building materials', body: 'Open flat deck, loaded by crane or forklift from the side or above.' },
  { id: 'lowbed', name: 'Low-bed trailer', best: 'Heavy equipment and machinery', body: 'Low deck with rear ramps for heavy and tall equipment.' },
  { id: 'car-carrier', name: 'Car carrier', best: 'Cars and light vehicles', body: 'Two adjustable decks for moving vehicles between cities.' },
  { id: 'dayana-reefer', name: 'Refrigerated truck', best: 'Chilled and temperature-sensitive goods', body: 'Insulated box with a refrigeration unit. Temperature confirmed for each booking.' },
  { id: 'dayana-box', name: 'Closed-box truck', best: 'Cartons, pallets and store deliveries', body: 'Enclosed box that keeps consignments covered on city and regional runs.' },
  { id: 'dayana-open', name: 'Open-box truck', best: 'Bulky goods, materials and site deliveries', body: 'Open cargo body with a high frame for awkward loads.' },
  { id: 'cargo-van', name: 'Cargo van', best: 'Parcels, cartons and multi-drop routes', body: 'High-roof panel van for frequent smaller drops.' },
  { id: 'suzuki-carry', name: 'Suzuki Carry pickup', best: 'Small consignments and quick city runs', body: 'Compact pickup with a covered bed for narrow streets.' },
];
export const faqs: [string, string][] = [
  ['Does Airzone lodge the customs declaration?', 'We coordinate it. We prepare and check the documents and coordinate the steps. The declaration itself is lodged on ZATCA’s Fasah platform by the importer or a licensed customs broker, and the authorities decide on release, duties and timing.'],
  ['Which GCC countries can you deliver to by road?', 'Road freight can be arranged between Saudi Arabia and the UAE, Kuwait, Qatar, Bahrain and Oman. Vehicle availability, border procedures and the cargo itself are confirmed for each route before work begins.'],
  ['Do you own the aircraft and ships?', 'No. Air and sea freight is coordinated through airlines, shipping lines and forwarding partners, together with documents, customs and road delivery.'],
  ['What do you need from me to prepare a quotation?', 'The service, origin and destination, cargo type, weight and dimensions, and your target date. Mention any temperature or handling needs too. Send what you know and the team will ask for anything missing.'],
];
