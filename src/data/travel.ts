import { pair, type Lang } from '../i18n';
export const getTravel = (lang: Lang) => { const T = pair(lang); return {
  windows: [
    { id: T('Maldives', 'المالديف'), photo: 'maldives-villa', region: T('Indian Ocean', 'المحيط الهندي'), text: T('Atolls, lagoons and island resorts. Best for honeymoons and rest.', 'جزر مرجانية وبحيرات ومنتجعات. مثالية لشهر العسل والاسترخاء.') },
    { id: T('Istanbul', 'إسطنبول'), photo: 'istanbul-sunset', region: T('Türkiye', 'تركيا'), text: T('Mosques, bazaars and ferries on the Bosphorus. Best for families and first trips.', 'مساجد وأسواق وعبّارات في البوسفور. مثالية للعائلات والرحلة الأولى.') },
    { id: T('Paris', 'باريس'), photo: 'paris-eiffel-dusk', region: T('France', 'فرنسا'), text: T('The Eiffel Tower, museums and the Seine. Best for culture and cuisine.', 'برج إيفل والمتاحف ونهر السين. مثالية للثقافة والمطبخ.') },
    { id: T('London', 'لندن'), photo: 'london-big-ben', region: T('United Kingdom', 'المملكة المتحدة'), text: T('Landmarks, parks, theatre and shopping. Best for families and city breaks.', 'معالم وحدائق ومسارح وتسوق. مثالية للعائلات ورحلات المدن.') },
    { id: T('Kuala Lumpur', 'كوالالمبور'), photo: 'kuala-lumpur-towers', region: T('Malaysia', 'ماليزيا'), text: T('Skyline, food and easy trips to the islands. Best for families and honeymoons.', 'أبراج ومأكولات ورحلات سهلة إلى الجزر. مثالية للعائلات وشهر العسل.') },
    { id: T('Dubai', 'دبي'), photo: 'dubai-skyline', region: T('United Arab Emirates', 'الإمارات العربية المتحدة'), text: T('Skyline, shopping and family attractions. Best for short breaks.', 'ناطحات سحاب وتسوق ومعالم للعائلة. مثالية للعطلات القصيرة.') },
    { id: T('Santorini', 'سانتوريني'), photo: 'santorini-oia', region: T('Greece', 'اليونان'), text: T('Cliffside villages above the Aegean. Best for couples and photography.', 'قرى على المنحدرات فوق بحر إيجه. مثالية للأزواج والتصوير.') },
    { id: T('Bali', 'بالي'), photo: 'bali-terraces', region: T('Indonesia', 'إندونيسيا'), text: T('Terraces, temples and tropical coast. Best for nature and wellness.', 'مدرجات ومعابد وساحل استوائي. مثالية للطبيعة والاستجمام.') },
    { id: T('Tokyo', 'طوكيو'), photo: 'tokyo-night', region: T('Japan', 'اليابان'), text: T('Neighbourhoods, food and city lights. Best for first visits to Japan.', 'أحياء ومأكولات وأضواء المدينة. مثالية للزيارة الأولى لليابان.') },
  ],
  packages: [
    { place: T('Maldives', 'المالديف'), length: T('4 to 7 nights', '4 إلى 7 ليالٍ'), photo: 'maldives-island-villas', text: T('Island resorts, lagoon villas and slow days on the water, matched to the season and the occasion.', 'منتجعات الجزر وفلل البحيرات وأيام هادئة على الماء، بما يناسب الموسم والمناسبة.') },
    { place: T('Türkiye', 'تركيا'), length: T('4 to 11 nights', '4 إلى 11 ليلة'), photo: 'cappadocia', text: T('Istanbul, Cappadocia and the coast, combined into one route that fits your days and pace.', 'إسطنبول وكابادوكيا والساحل في مسار واحد يناسب أيامك وإيقاعك.') },
    { place: T('Bali', 'بالي'), length: T('8 or 10 days', '8 أو 10 أيام'), photo: 'bali-terraces', text: T('Rice terraces, beaches and villas, with transfers and stays arranged between each part of the island.', 'مدرجات الأرز والشواطئ والفلل، مع ترتيب التنقلات والإقامة بين أنحاء الجزيرة.') },
    { place: T('Abu Dhabi', 'أبوظبي'), length: T('3 or 5 days', '3 أو 5 أيام'), photo: 'abu-dhabi-mosque', text: T('Culture, family attractions and the waterfront. A short trip that is easy to plan from Saudi Arabia.', 'الثقافة ومعالم العائلة والواجهة البحرية. رحلة قصيرة يسهل التخطيط لها من المملكة.') },
  ],
  styles: [
    { name: T('Family trips', 'رحلات العائلة'), purpose: T('Family trip', 'رحلة عائلية'), photo: 'family-beach', text: T('Practical stays, a relaxed schedule and options for every child’s age.', 'إقامة عملية وجدول مريح وخيارات تناسب أعمار الأطفال.') },
    { name: T('Honeymoons', 'شهر العسل'), purpose: T('Honeymoon', 'شهر عسل'), photo: 'luxury-pool', text: T('Resorts, experiences and privacy, chosen for the season and your budget.', 'منتجعات وتجارب وخصوصية، تُختار وفق الموسم وميزانيتك.') },
    { name: T('Sports events', 'الفعاليات الرياضية'), purpose: T('Sports event', 'فعالية رياضية'), photo: 'sports-stadium', text: T('Travel, stays and transfers coordinated around the match date.', 'السفر والإقامة والتنقلات منسقة حول موعد المباراة.') },
    { name: T('Adventure', 'المغامرات'), purpose: T('Adventure', 'مغامرة'), photo: 'adventure-ridge', text: T('Outdoor trips planned around the season and safety requirements.', 'رحلات في الطبيعة مخططة وفق الموسم ومتطلبات السلامة.') },
  ],
  services: [
    { name: T('Flights and hotels', 'الطيران والفنادق'), text: T('Options compared for your dates and budget, then booked once you approve them.', 'نقارن الخيارات وفق تواريخك وميزانيتك، ثم نحجز بعد موافقتك.') },
    { name: T('Holiday packages', 'باقات العطلات'), text: T('Flights, stays, transfers and tours brought into one plan.', 'الطيران والإقامة والتنقلات والجولات في خطة واحدة.') },
    { name: T('Corporate travel', 'سفر الشركات'), text: T('Staff trips, meetings and changes kept in one place, with your approvals.', 'رحلات الموظفين والاجتماعات والتعديلات في مكان واحد وبموافقاتكم.') },
    { name: T('Umrah travel', 'سفر العمرة'), text: T('Travel arrangements for individuals, families and groups.', 'ترتيبات السفر للأفراد والعائلات والمجموعات.') },
    { name: T('Visa guidance', 'إرشادات التأشيرات'), text: T('Requirements explained and applications organised. The issuing authority decides.', 'نوضح المتطلبات وننظم الطلب، والقرار للجهة المصدرة.') },
    { name: T('Transfers and insurance', 'التنقلات والتأمين'), text: T('Airport pick-ups, and travel insurance on request.', 'الاستقبال من المطار، وتأمين السفر عند الطلب.') },
  ],
  purposes: [
    ['family', T('Family trip', 'رحلة عائلية')], ['honeymoon', T('Honeymoon', 'شهر عسل')], ['business', T('Business travel', 'سفر أعمال')], ['umrah', T('Umrah', 'عمرة')], ['sports', T('Sports event', 'فعالية رياضية')], ['adventure', T('Adventure', 'مغامرة')], ['luxury', T('Luxury travel', 'سفر فاخر')], ['medical', T('Medical travel', 'سفر علاجي')], ['other', T('Other', 'أخرى')],
  ] as [string, string][],
  faqs: [
    [T('Is my trip booked when I send a request?', 'هل تُحجز رحلتي فور إرسال الطلب؟'), T('No. Prices and availability are confirmed in a written proposal. Bookings are made only after you approve it and its change and cancellation terms.', 'لا. نؤكد السعر والتوفر في عرض مكتوب، ولا يتم الحجز إلا بعد موافقتك عليه وعلى شروط التعديل والإلغاء.')],
    [T('Can a trip be planned to my budget?', 'هل يمكن تخطيط الرحلة وفق ميزانيتي؟'), T('Yes. Share a budget range and your priorities, and we suggest options that balance experience, quality and cost.', 'نعم. شاركنا نطاق ميزانيتك وأولوياتك، ونقترح خيارات توازن بين التجربة والجودة والتكلفة.')],
    [T('Do you help with visas?', 'هل تساعدون في التأشيرات؟'), T('We explain the requirements for your destination and help you organise the application. The issuing authority decides, so approval and processing times cannot be guaranteed.', 'نوضح متطلبات وجهتك ونساعدك على تنظيم الطلب. القرار للجهة المصدرة، لذلك لا يمكن ضمان الموافقة أو مدة المعالجة.')],
    [T('Which destinations can you arrange?', 'ما الوجهات التي يمكنكم ترتيبها؟'), T('Most international destinations and trips within Saudi Arabia, subject to season and availability. Popular requests include the Maldives, Türkiye, Georgia, Bali, Italy, Japan, Switzerland and the UAE.', 'معظم الوجهات الدولية والرحلات داخل المملكة، وفق الموسم والتوفر. ومن الطلبات الشائعة المالديف وتركيا وجورجيا وبالي وإيطاليا واليابان وسويسرا والإمارات.')],
  ] as [string, string][],
}; };
