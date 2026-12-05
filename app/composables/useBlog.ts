import type { BlogPost } from '~/types/database'

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'dental-implants-guide-and-care',
    title_ar: 'دليلك الشامل لزراعة الأسنان: متى تحتاجها وكيف تدوم معك مدى الحياة؟',
    title_en: 'Your Complete Guide to Dental Implants: When You Need Them & How They Last a Lifetime',
    excerpt_ar: 'تعرف على خطوات زراعة الأسنان الحديثة بدون ألم، شروط نجاح الغرسة، وأهم نصائح العناية اليومية للحفاظ عليها.',
    excerpt_en: 'Learn about modern pain-free dental implant steps, success factors, and essential daily care tips.',
    content_ar: `فقدان سن أو أكثر لا يؤثر فقط على المظهر الجمالي للابتسامة، بل يمتد أثره إلى كفاءة المضغ، صحة عظام الفك، ومحاذاة الأسنان المجاورة.\n\nما هي زراعة الأسنان؟\nزراعة الأسنان هي الإجراء الطبي الأكثر تطوراً لتعويض الأسنان المفقودة من الجذر، حيث تُوضع غرسة من التيتانيوم الطبي الآمن داخل عظام الفك لتعمل كجذر صناعي ثابت يعلوه تاج خزفي يطابق الأسنان الطبيعية.\n\nأهم مميزات زراعة الأسنان:\n• تحافظ على عظام الفك وتمنع تآكلها مع الوقت.\n• لا تتطلب برد أو إضعاف الأسنان السليمة المجاورة كما في الجسور التقليدية.\n• تمنحك ثباتاً وراحة كاملة أثناء الأكل والكلام.\n\nكيف نضمن نجاح الزراعة في عيادتنا؟\n1. الفحص الرقمي الدقيق والأشعة ثلاثية الأبعاد لتقييم كثافة العظام.\n2. استخدام غرسات معتمدة عالمياً وتطبيق أعلى معايير التعقيم.\n3. المتابعة الدورية المنتظمة والاهتمام بتنظيف اللثة والأسنان يومياً بالفرشاة والخيط الطبي.`,
    content_en: `Losing one or more teeth affects not only your smile aesthetics, but also chewing efficiency, jawbone health, and the alignment of neighboring teeth.\n\nWhat Are Dental Implants?\nDental implants are the most advanced solution to replace missing teeth from the root. A biocompatible medical titanium post is placed gently into the jawbone, topped with a natural-looking ceramic crown.\n\nKey Benefits:\n• Preserves jawbone density and prevents bone resorption.\n• Protects adjacent healthy teeth without grinding them down.\n• Restores full natural chewing strength and confidence.\n\nHow We Ensure Long-Term Success:\n1. Precise digital diagnostics and 3D imaging to assess bone volume.\n2. Globally certified implant systems under strict sterilization.\n3. Regular check-ups and consistent daily brushing and flossing.`,
    category_ar: 'زراعة الأسنان',
    category_en: 'Dental Implants',
    cover_image: '/images/about-clinic.jpg',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-2',
    slug: 'painless-root-canal-therapy-facts',
    title_ar: 'علاج عصب الأسنان بدون ألم: كيف تطورت التقنيات الحديثة؟',
    title_en: 'Pain-Free Root Canal Therapy: How Modern Dental Tech Changed Everything',
    excerpt_ar: 'وداعاً للقلق من جلسات علاج الجذور؛ تعرف على الأجهزة الحديثة التي تجعل علاج العصب سريعاً ومريحاً في جلسة أو جلستين.',
    excerpt_en: 'Say goodbye to root canal anxiety—discover how modern rotary instruments and anesthesia make treatment fast and comfortable.',
    content_ar: `يرتبط علاج عصب الأسنان في أذهان الكثيرين بالخوف أو الألم، لكن التطور الكبير في طب الأسنان الحديث غيّر هذه الصورة تماماً.\n\nمتى نحتاج إلى علاج الجذور؟\nعندما يصل التسوس العميق إلى لب السن (العصب) أو يحدث التهاب نتيجة كسر أو صدمة، يصبح علاج العصب ضرورياً لإنقاذ السن الطبيعي بدلاً من خلعه.\n\nكيف أصبح العلاج مريحاً الآن؟\n• التخدير الموضعي الدقيق الذي يزيل الإحساس بالألم تماماً قبل البدء.\n• استخدام أجهزة الروتاري الحديثة ومحددات طول الجذر الرقمية (Apex Locator) لزيادة الدقة وتقليل وقت الجلسة.\n• الحشو الحراري المحكم للقنوات لمنع عودة البكتيريا مستقبلاً.\n\nنصيحة طبية:\nلا تنتظر حتى يشتد ألم الأسنان ليلاً؛ الفحص المبكر يحافظ على سنك الطبيعي بأقل تدخل ممكن.`,
    content_en: `Root canal treatment used to carry an unfair reputation for discomfort, yet modern dentistry has completely transformed the experience.\n\nWhen Is Root Canal Therapy Needed?\nWhen deep decay or a fracture reaches the tooth pulp, root canal therapy removes the infection and saves your natural tooth from extraction.\n\nWhy It Is Comfortable Today:\n• Targeted local anesthesia ensures a pain-free procedure.\n• Digital apex locators and rotary endodontics shorten chair time and boost precision.\n• Biocompatible sealing prevents reinfection.\n\nClinical Tip:\nDo not wait until tooth pain keeps you awake at night—early check-ups save natural teeth easily.`,
    category_ar: 'علاج الجذور',
    category_en: 'Endodontics',
    cover_image: '/images/hero-clinic.jpg',
    published: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-3',
    slug: 'teeth-whitening-vs-veneers-which-is-right',
    title_ar: 'تبييض الأسنان أم عدسات الفينير؟ أيهما الأنسب لابتسامتك؟',
    title_en: 'Teeth Whitening vs. Veneers: Which Option Is Right for Your Smile?',
    excerpt_ar: 'مقارنة طبية واضحة بين التبييض بالليزر وعدسات الفينير التجميلية من حيث الحالات المناسبة، العمر الافتراضي، والحفاظ على المينا.',
    excerpt_en: 'A clear clinical comparison between laser teeth whitening and porcelain veneers to help you choose safely.',
    content_ar: `يرغب الكثيرون في الحصول على ابتسامة أكثر إشراقاً وتناسقاً، وغالباً ما يطرحون السؤال: هل أختار التبييض أم الفينير؟\n\nأولاً: تبييض الأسنان الطبي:\nمناسب إذا كان شكل أسنانك ومحاذاة إطباقها جيدين، والمشكلة تقتصر فقط على اصفرار أو تصبغات سطحية ناتجة عن القهوة والشاي.\n• إجراء غير جراحي يحافظ على بنية السن بالكامل.\n• يمنح نتائج فورية وآمنة تحت إشراف الطبيب.\n\nثانياً: عدسات الفينير (Veneers):\nمناسبة إذا كان هناك تصبغات عميقة لا تستجيب للتبييض، أو فراغات بين الأسنان، أو تآكل وكسور بسيطة في الحواف.\n• تمنح تصميماً متكاملاً للابتسامة (Digital Smile Design).\n• تتميز بثبات اللون ومقاومة التصبغات لسنوات طويلة.\n\nالخلاصة:\nالكشف والتقييم الطبي هو الخطوة الأهم لاختيار الحل الذي يحقق الجمال دون الإضرار بصحة أسنانك.`,
    content_en: `Many patients seeking a brighter, more harmonious smile wonder whether to choose whitening or porcelain veneers.\n\n1. Professional Teeth Whitening:\nIdeal when your teeth alignment and shape are already good and you simply want to lift stains caused by coffee, tea, or aging.\n• Non-invasive and preserves 100% of your natural enamel.\n• Delivers fast, safe brightening under clinical supervision.\n\n2. Porcelain Veneers:\nIdeal for deep intrinsic discoloration, small gaps, worn edges, or minor shape asymmetries.\n• Enables customized Digital Smile Design.\n• Highly stain-resistant and long-lasting.\n\nThe Takeaway:\nA clinical consultation ensures you choose the safest option tailored to your enamel and smile goals.`,
    category_ar: 'تجميل الأسنان',
    category_en: 'Cosmetic Dentistry',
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
