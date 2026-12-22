/** Privacy notice and terms. They describe only what this website does today. NOT LEGALLY REVIEWED: a Saudi lawyer must approve both languages before launch (docs/AUDIT-REPORT.md). */
import type { Lang } from '../i18n';
type Doc = { title: string; lead: string; description: string; sections: [string, string[]][] };
export const legal: Record<'privacy' | 'terms', Record<Lang, Doc>> = {
  privacy: {
    en: { title: 'Privacy notice', lead: 'What happens to your details when you use this website.', description: 'How the Airzone Group website handles your details: forms open your own WhatsApp or email app, and this website stores nothing.', sections: [
      ['Who this covers', ['This notice covers the Airzone Group website. Logistics enquiries are handled by Airzone Logistics and travel enquiries by Airzone Travel & Tourism.']],
      ['What this website collects', ['The cargo note, trip request and shipment update forms do not send anything to this website. They prepare a message and open it in your own WhatsApp or email app. We receive it only when you press send there.', 'Files you choose in a form stay on your device. Only their names are added to the message, and you attach the files yourself.', 'This website has no accounts, no advertising cookies and no analytics. It keeps one temporary note in your browser so that page changes look smooth, and it disappears when you close the tab.']],
      ['When you contact us', ['Once you send a message or call, we use your details to understand the request, reply, prepare a quotation and keep a record of the enquiry. We do not add you to marketing lists because you asked for a quotation.', 'Arranging a service may involve carriers, customs brokers, airlines, hotels or authorities. They receive the details needed for that service.', 'Please do not send passport copies, payment cards or other sensitive documents in a first message. The team will tell you what is needed and how to share it.']],
      ['Other companies involved', ['WhatsApp and your email provider handle messages under their own privacy terms. The company that hosts this website keeps technical records, such as network addresses and request times, to run and protect it.']],
      ['Your requests', ['You can ask what we hold about you, or ask us to correct or delete it, using the email address of the business you contacted. Both are on the contact page. Please say which enquiry it concerns so that we can find it.']],
    ] },
    ar: { title: 'إشعار الخصوصية', lead: 'ماذا يحدث لبياناتك عند استخدام هذا الموقع.', description: 'كيف يتعامل موقع مجموعة إيرزون مع بياناتك: تفتح النماذج تطبيق واتساب أو البريد لديك، ولا يحفظ الموقع أي بيانات.', sections: [
      ['ما الذي يشمله الإشعار', ['يشمل هذا الإشعار موقع مجموعة إيرزون. تتولى إيرزون للخدمات اللوجستية استفسارات اللوجستية، وتتولى إيرزون للسفر والسياحة استفسارات السفر.']],
      ['ما الذي يجمعه الموقع', ['لا ترسل نماذج الشحنة وطلب الرحلة وتحديث الشحنة أي شيء إلى هذا الموقع، بل تجهّز رسالة وتفتحها في تطبيق واتساب أو البريد لديك. ولا تصلنا إلا عندما تضغط إرسال هناك.', 'تبقى الملفات التي تختارها في النموذج على جهازك، وتُضاف أسماؤها فقط إلى الرسالة، وترفق أنت الملفات بنفسك.', 'لا توجد في الموقع حسابات ولا ملفات ارتباط إعلانية ولا أدوات تحليل. ويحفظ ملاحظة مؤقتة واحدة في متصفحك ليكون الانتقال بين الصفحات سلساً، وتختفي عند إغلاق الصفحة.']],
      ['عندما تتواصل معنا', ['بعد إرسال رسالتك أو اتصالك نستخدم بياناتك لفهم الطلب والرد عليه وإعداد عرض السعر والاحتفاظ بسجل الاستفسار. ولا نضيفك إلى قوائم تسويقية لأنك طلبت عرض سعر.', 'قد يتطلب ترتيب الخدمة مشاركة شركات النقل أو المخلصين الجمركيين أو شركات الطيران أو الفنادق أو الجهات المختصة، وتصلهم البيانات اللازمة لتلك الخدمة.', 'نرجو عدم إرسال صور الجوازات أو البطاقات البنكية أو أي مستندات حساسة في الرسالة الأولى. سيخبرك الفريق بالمطلوب وطريقة مشاركته.']],
      ['شركات أخرى مشاركة', ['يعالج واتساب ومزود بريدك الرسائل وفق شروط الخصوصية الخاصة بهما. وتحتفظ الشركة المستضيفة للموقع بسجلات تقنية، مثل عناوين الشبكة وأوقات الطلبات، لتشغيله وحمايته.']],
      ['طلباتك', ['يمكنك أن تسأل عن البيانات التي نحتفظ بها عنك أو أن تطلب تصحيحها أو حذفها عبر بريد الشركة التي تواصلت معها، والعنوانان في صفحة التواصل. يرجى ذكر الاستفسار المقصود لنتمكن من العثور عليه.']],
    ] } },
  terms: {
    en: { title: 'Website terms', lead: 'What this website is for, and where it stops.', description: 'Terms for using the Airzone Group website: general information, how quotations and trip requests work, and what authorities decide.', sections: [
      ['About this website', ['This website gives general information about Airzone Group and its two businesses, Airzone Logistics and Airzone Travel & Tourism. It is not an offer or a commitment to provide a service.']],
      ['Using the website', ['Use this website lawfully. Do not interfere with how it works or try to reach parts of it that are not public.']],
      ['Logistics services', ['Sending an enquiry does not create a booking. Scope, charges and responsibilities are set out in a written quotation, and availability is confirmed for each shipment. Work may involve carriers, partner-operated equipment and licensed customs brokers.', 'Customs release, duties, permits and inspection times are decided by the authorities. Information about regulations here is general and is not legal or customs advice.']],
      ['Travel services', ['Sending a trip request does not create a booking. Prices, availability and the conditions for changes, cancellations and refunds are confirmed in writing before you book. Visa decisions are made by the authorities concerned.']],
      ['Shipment updates', ['The shipment update form sends a message to our team. It is not live tracking.']],
      ['Photographs', ['Most photographs are illustrative. They do not show Airzone facilities, vehicles or staff unless we say so. Credits are on the photo credits page.']],
      ['Changes', ['Airzone Group may update this website and these terms from time to time.']],
    ] },
    ar: { title: 'شروط الموقع', lead: 'الغرض من هذا الموقع وحدوده.', description: 'شروط استخدام موقع مجموعة إيرزون: معلومات عامة، وكيفية عمل عروض الأسعار وطلبات الرحلات، وما تقرره الجهات المختصة.', sections: [
      ['عن هذا الموقع', ['يقدم هذا الموقع معلومات عامة عن مجموعة إيرزون وشركتيها إيرزون للخدمات اللوجستية وإيرزون للسفر والسياحة، ولا يُعد عرضاً أو التزاماً بتقديم خدمة.']],
      ['استخدام الموقع', ['يُستخدم الموقع بما يتوافق مع الأنظمة، دون تعطيل عمله أو محاولة الوصول إلى أجزاء غير عامة منه.']],
      ['الخدمات اللوجستية', ['إرسال الاستفسار لا يُنشئ حجزاً. يوضح عرض السعر المكتوب نطاق العمل والرسوم والمسؤوليات، ويُؤكَّد التوفر لكل شحنة. وقد يشمل العمل شركات نقل ومعدات يشغّلها شركاؤنا ومخلصين جمركيين مرخّصين.', 'الفسح الجمركي والرسوم والتصاريح وأوقات المعاينة تقررها الجهات المختصة. والمعلومات عن الأنظمة هنا عامة وليست استشارة قانونية أو جمركية.']],
      ['خدمات السفر', ['إرسال طلب الرحلة لا يُنشئ حجزاً. تُؤكَّد الأسعار والتوفر وشروط التعديل والإلغاء والاسترداد كتابياً قبل الحجز، وقرارات التأشيرات للجهات المعنية.']],
      ['تحديثات الشحنات', ['يرسل نموذج تحديث الشحنة رسالة إلى فريقنا، وليس خدمة تتبع مباشر.']],
      ['الصور', ['معظم الصور توضيحية، ولا تُظهر مرافق إيرزون أو مركباتها أو موظفيها ما لم نذكر ذلك. وحقوق الصور في صفحتها المخصصة.']],
      ['التعديلات', ['قد تحدّث مجموعة إيرزون هذا الموقع وهذه الشروط من وقت إلى آخر.']],
    ] } },
};
