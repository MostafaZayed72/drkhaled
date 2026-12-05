import type { BlogPost } from '~/types/database'

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'cosmetic-thread-lift-non-surgical-guide',
    title_ar: 'الخيوط التجميلية لشد الوجه بدون جراحة: كيف تعمل وكم تدوم نتائجها؟',
    title_en: 'Non-Surgical Cosmetic Thread Lift: How It Works & How Long Results Last',
    excerpt_ar: 'تعرف على تقنية الخيوط التجميلية الحديثة لرفع الوجنتين وتحديد الفك وتحفيز الكولاجين الطبيعي دون تدخل جراحي.',
    excerpt_en: 'Discover how modern cosmetic threads lift sagging contours and stimulate natural collagen without surgery.',
    content_ar: `أصبحت الخيوط التجميلية من أكثر الإجراءات التجميلية طلباً في مصر والخليج وإيطاليا، لما تمنحه من شد فوري وطبيعي لملامح الوجه دون الحاجة إلى جراحة أو فترة نقاهة طويلة.\n\nكيف تعمل الخيوط التجميلية؟\nتُزرع خيوط طبية رفيعة وقابلة للامتصاص تحت الجلد بدقة متناهية لرفع الأنسجة المترهلة في منطقة الخدين، خط الفك، الرقبة، أو الحاجبين. وبجانب الشد الميكانيكي الفوري، تحفز الخيوط خلايا البشرة على إنتاج الكولاجين الطبيعي على مدار الأشهر التالية.\n\nأهم مميزات الخيوط التجميلية:\n• إجراء آمن يتم تحت التخدير الموضعي في وقت قصير.\n• نتائج فورية تتحسن تدريجياً مع تجدد الكولاجين.\n• الحفاظ على الملامح والتعبيرات الطبيعية للوجه دون مبالغة.\n\nمتى تظهر النتيجة المثالية؟\nيُلاحظ الشد الفوري بعد الجلسة مباشرة، وتكتمل النتيجة النهائية بعد أسابيع قليلة مع استمرار التحسن لمدة تتراوح بين 12 إلى 24 شهراً حسب نوع الخيوط وحالة البشرة.`,
    content_en: `Cosmetic thread lifts have become one of the most sought-after non-surgical procedures in Egypt, the Gulf, and Italy, offering immediate, natural facial lifting without surgical incisions or extended downtime.\n\nHow Do Cosmetic Threads Work?\nFine, biocompatible absorbable medical threads are gently placed beneath the skin to reposition sagging tissues along the cheeks, jawline, neck, or brows. Beyond immediate mechanical support, the threads stimulate natural collagen synthesis over the following months.\n\nKey Advantages:\n• Performed safely under local anesthesia in a brief session.\n• Immediate lift that continues improving as collagen regenerates.\n• Preserves natural facial harmony and expressions.\n\nHow Long Do Results Last?\nAn instant lift is visible right away, with optimal collagen-enhanced results lasting 12 to 24 months depending on skin quality and thread type.`,
    category_ar: 'الخيوط التجميلية',
    category_en: 'Thread Lifts',
    cover_image: '/images/about-clinic.jpg',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-2',
    slug: 'filler-vs-botox-difference-explained',
    title_ar: 'الفرق بين الفيلر والبوتوكس: متى نستخدم كلاً منهما للحصول على نتيجة طبيعية؟',
    title_en: 'Fillers vs. Botox: Understanding Each Procedure for Natural Results',
    excerpt_ar: 'توضيح علمي مبسط للفرق بين حقن الفيلر لتعويض الحجم وحقن البوتوكس لإرخاء التجاعيد التعبيرية.',
    excerpt_en: 'A clear medical breakdown of how dermal fillers restore volume while Botox softens dynamic expression lines.',
    content_ar: `يخلط الكثيرون بين حقن الفيلر وحقن البوتوكس رغم اختلاف آلية عمل كل منهما واستخداماته الطبية الدقيقة.\n\nأولاً: حقن البوتوكس:\nيعمل البوتوكس على إرخاء العضلات الدقيقة المسؤولة عن التجاعيد التعبيرية (مثل خطوط الجبهة، بين الحاجبين، وحول العينين)، مما يمنح الوجه مظهراً أكثر راحة وإشراقاً مع الحفاظ على التعبير الطبيعي عند الحقن بجرعات مدروسة.\n\nثانياً: حقن الفيلر:\nيعتمد الفيلر غالباً على حمض الهيالورونيك الطبيعي لتعويض الحجم المفقود مع التقدم في العمر، وتحديد ملامح الوجه مثل الشفاه، الخدود، خط الفك، وتحت العين.\n\nالخلاصة الطبية:\nالدمج المدروس بين الفيلر والبوتوكس حسب التقييم التشريحي للوجه هو سر النتيجة الطبيعية والمتوازنة دون مبالغة.`,
    content_en: `Many patients wonder about the difference between dermal fillers and Botox, even though each serves a distinct anatomical purpose.\n\n1. Botox Injections:\nBotox gently relaxes overactive facial muscles responsible for dynamic lines (forehead, frown lines, crow's feet), creating a refreshed look while preserving natural expression when dosed accurately.\n\n2. Dermal Fillers:\nMost modern fillers use hyaluronic acid to restore lost volume and refine facial contours such as lips, cheeks, under-eye hollows, and the jawline.\n\nThe Clinical Takeaway:\nCombining both procedures thoughtfully based on individual facial anatomy is the key to balanced, natural rejuvenation.`,
    category_ar: 'الحقن التجميلي',
    category_en: 'Injectables',
    cover_image: '/images/about-clinic.jpg',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-3',
    slug: 'skin-boosters-and-biorevitalization-glow',
    title_ar: 'إبر النضارة والسكين بوستر: سر الترطيب العميق وتجديد شباب البشرة',
    title_en: 'Skin Boosters & Biorevitalization: Deep Hydration & Youthful Glow',
    excerpt_ar: 'كيف تساعد إبر النضارة الحديثة في تحسين مرونة الجلد وتقليل الخطوط الدقيقة ومنح البشرة إشراقة صحية من الداخل.',
    excerpt_en: 'Learn how modern skin boosters improve elasticity, soften fine lines, and restore healthy radiance from within.',
    content_ar: `على عكس الكريمات السطحية التي تبقى على الطبقة الخارجية للجلد، تعمل إبر النضارة (Skin Boosters) على توصيل حمض الهيالورونيك والأحماض الأمينية والفيتامينات مباشرة إلى طبقات الأدمة العميقة.\n\nفوائد إبر النضارة:\n• ترطيب عميق وطويل الأمد للبشرة الجافة والمجهدة.\n• تحسين ملمس الجلد وتقليل المسام الواسعة والخطوط الرفيعة.\n• تحفيز إنتاج الكولاجين والإيلاستين بشكل طبيعي.\n\nمن هم المرشحون المثاليون؟\nتناسب إبر النضارة جميع الأعمار الراغبة في الوقاية من علامات الإجهاد أو استعادة حيوية البشرة في الوجه والرقبة واليدين.`,
    content_en: `Unlike topical creams that only sit on the surface, Skin Boosters deliver hyaluronic acid, amino acids, and antioxidants directly into the deeper dermal layers.\n\nKey Benefits:\n• Deep, long-lasting hydration for tired or dry skin.\n• Smoother skin texture and softened fine lines.\n• Natural stimulation of collagen and elastin.\n\nWho Is It For?\nSkin boosters are ideal for anyone seeking natural radiance and prevention across the face, neck, and hands.`,
    category_ar: 'العناية بالبشرة',
    category_en: 'Skin Rejuvenation',
    cover_image: '/images/about-clinic.jpg',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function useBlog() {
  const fetchPublishedPosts = async (limit?: number): Promise<BlogPost[]> => {
    return limit ? DEFAULT_BLOG_POSTS.slice(0, limit) : DEFAULT_BLOG_POSTS
  }

  const fetchPostBySlug = async (slug: string): Promise<BlogPost | null> => {
    return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null
  }

  return {
    fetchPublishedPosts,
    fetchPostBySlug,
  }
}
