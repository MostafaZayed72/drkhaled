import type { BlogPost } from '~/types/database'

const ADMIN_SECRET = 'drkhaled-123456'

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-4',
    slug: 'daily-skincare-youthful-radiance-collagen-guide',
    title_ar: 'دليل العناية اليومية بالبشرة: أسرار النضارة، الترطيب، والحفاظ على الكولاجين الطبيعي',
    title_en: 'Daily Skincare Guide: Secrets to Hydration, Glow & Preserving Natural Collagen',
    excerpt_ar: 'نصائح طبية شاملة ومعلومات عامة للحفاظ على نضارة البشرة ومرونتها، والوقاية من علامات الإجهاد المبكر، مع أهم أسس تحفيز الكولاجين.',
    excerpt_en: 'Comprehensive medical tips for maintaining radiant, resilient skin, preventing early fatigue signs, and supporting natural collagen.',
    content_ar: `تبدأ صحة البشرة وإشراقتها من العادات اليومية البسيطة قبل أي إجراء تجميلي. فالحفاظ على مرونة الجلد ونضارته يعتمد على روتين متوازن يحمي مخزون الكولاجين الطبيعي ويمنح الوجه مظهراً حيوياً ومشرقاً في مختلف المراحل العمرية.\n\nأولاً: ركائز الروتين اليومي لصحة البشرة\n• التنظيف اللطيف: استخدام غسول مناسب لنوع البشرة صباحاً ومساءً لإزالة الشوائب دون تجريد الجلد من زيوته الطبيعية.\n• الترطيب العميق: اختيار مرطبات غنية بحمض الهيالورونيك والسيراميد للحفاظ على حاجز البشرة رطباً وممتلئاً.\n• الحماية من الشمس: تطبيق واقي الشمس يومياً هو الخطوة الأهم على الإطلاق لمنع تكسّر ألياف الكولاجين وظهور التصبغات والخطوط الرفيعة.\n\nثانياً: نمط الحياة وتغذية البشرة من الداخل\n• شرب كميات كافية من الماء يومياً لدعم مرونة الأنسجة وتقليل بهتان البشرة.\n• تناول أطعمة غنية بمضادات الأكسدة وفيتامين سي والبروتينات لدعم بناء الكولاجين الطبيعي.\n• الحصول على قسط كافٍ من النوم الليلي، حيث تنشط خلاله عمليات تجدد خلايا الجلد.\n\nثالثاً: متى نلجأ إلى جلسات العناية الطبية في العيادة؟\nعندما تحتاج البشرة إلى دعم إضافي لاستعادة الترطيب العميق أو تعزيز تماسك الأنسجة، توفر العيادات المتخصصة جلسات لطيفة وموجهة مثل إبر النضارة، الشد المائي، ومحفزات الكولاجين، والتي تُصمم حسب تقييم الطبيب لنوع البشرة واحتياجها الفعلي.\n\nالخلاصة:\nالاهتمام المستمر بالبشرة، إلى جانب التقييم الطبي الدقيق مع أ.د. خالد الشقنقيري بخبرة تمتد لأكثر من 25 عاماً في مصر والخليج وإيطاليا، يمنحك بشرة صحية وإطلالة طبيعية متوازنة تدوم طويلاً.`,
    content_en: `Healthy, radiant skin begins with consistent daily habits long before any cosmetic visit. Preserving skin elasticity and vitality relies on a balanced routine that protects your natural collagen reserves and keeps your complexion refreshed at every age.\n\n1. Core Pillars of Daily Skincare\n• Gentle Cleansing: Use a cleanser suited to your skin type morning and evening to remove impurities without stripping natural moisture.\n• Deep Hydration: Choose moisturizers enriched with hyaluronic acid and ceramides to keep the skin barrier supple and resilient.\n• Daily Sun Protection: Applying broad-spectrum sunscreen every day is the single most effective step to prevent collagen breakdown, pigmentation, and fine lines.\n\n2. Lifestyle & Inner Skin Nourishment\n• Stay well-hydrated throughout the day to support tissue elasticity and prevent dullness.\n• Include antioxidant-rich foods, vitamin C, and quality proteins to fuel natural collagen synthesis.\n• Prioritize restful night sleep, when skin cell renewal is at its peak.\n\n3. When Clinic Treatments Support Your Routine\nWhen skin needs an extra boost in deep hydration or firmness, specialized clinic care—such as skin boosters, Hydro-Lift, and collagen biostimulators—can be tailored by your physician to match your skin’s exact needs.\n\nThe Takeaway:\nConsistent daily care paired with an expert assessment by Prof. Dr. Khaled Al-Shaqanqiri—backed by over 25 years of experience in Egypt, the Gulf, and Italy—helps you maintain a naturally vibrant, healthy complexion.`,
    category_ar: 'العناية بالبشرة',
    category_en: 'Skincare Guide',
    cover_image: '/images/blog-skincare-seo.jpg',
    published: true,
    created_at: '2026-12-12T12:00:00.000Z',
    updated_at: '2026-12-12T12:00:00.000Z',
  },
  {
    id: 'post-1',
    slug: 'facial-palsy-aftermath-modern-aesthetic-treatment',
    title_ar: 'علاج آثار العصب السابع بأحدث التقنيات الطبية والتجميلية بدون جراحة',
    title_en: 'Treating Seventh Cranial Nerve (Bell’s Palsy) Aftermath with Modern Non-Surgical Techniques',
    excerpt_ar: 'كيف تساعد التقنيات التجميلية والطبية الحديثة في استعادة تناسق عضلات الوجه وعلاج عدم التماثل الناتج عن آثار العصب السابع بأمان تام.',
    excerpt_en: 'How modern aesthetic and medical protocols restore facial muscle balance and symmetry after seventh cranial nerve palsy safely.',
    content_ar: `قد يترك التهاب العصب السابع (شلل بيل) بعد التعافي الأولي بعض الآثار المزعجة لدى عدد من المرضى، مثل عدم تماثل الابتسامة، شد زائد في عضلات الجانب السليم، ارتخاء في جانب الوجه المصاب، أو انقباضات لا إرادية تؤثر على الراحة النفسية وتناسق الملامح.\n\nكيف نعالج آثار العصب السابع بأحدث التقنيات؟\nبفضل الخبرة الممتدة لأكثر من 25 عاماً في مصر والخليج وإيطاليا، يعتمد أ.د. خالد الشقنقيري على بروتوكول علاجي وتجميلي متكامل بدون جراحة لإعادة التوازن العضلي والجمالي للوجه:\n\n• التقييم التشريحي الدقيق لعضلات الوجه: تحديد العضلات المفرطة النشاط في الجانب السليم والعضلات التي تحتاج إلى دعم في الجانب المتأثر.\n• إعادة التوازن بالحقن الموجه الدقيق: تخفيف الشد العضلي الزائد في الجانب السليم وعلاج الحركات اللاإرادية بدقة متناهية.\n• دعم الأنسجة والعضلات بالغرز تحت الجلد: رفع الزوايا المرتخية (مثل زاوية الفم أو الخد أو الحاجب) بتقنية التدخل المحدود بدون أي جراحة.\n• تحسين جودة الأنسجة والجلد: استخدام محفزات الكولاجين والترطيب العميق لاستعادة مرونة وتناسق جانبي الوجه.\n\nالنتيجة:\nاستعادة تناسق الملامح والابتسامة بشكل طبيعي وآمن داخل العيادة بدون تدخل جراحي أو فترة نقاهة طويلة.`,
    content_en: `Even after initial recovery from Seventh Cranial Nerve palsy (Bell’s palsy), many patients experience lingering asymmetry, compensatory overactivity on the unaffected side, mild drooping, or involuntary muscle synkinesis that affects facial harmony and confidence.\n\nHow Modern Non-Surgical Techniques Restore Balance:\nBacked by over 25 years of clinical expertise across Egypt, the Gulf, and Italy, Prof. Dr. Khaled Al-Shaqanqiri applies an individualized, non-surgical protocol to restore natural facial symmetry:\n\n• Precise Facial Muscle Mapping: Evaluating both hyperactive muscles on the healthy side and weakened zones on the affected side.\n• Targeted Neuromodulation: Gently relaxing overcompensating muscles and minimizing involuntary contractions with micro-precision.\n• Subdermal Structural Support: Lifting drooping corners of the mouth, cheek, or brow using minimally invasive subdermal sutures without surgery.\n• Tissue & Skin Rejuvenation: Incorporating collagen biostimulators to improve dermal elasticity and facial harmony.\n\nThe Outcome:\nA balanced, natural-looking smile and facial symmetry achieved safely in-clinic without surgical downtime.`,
    category_ar: 'علاج آثار العصب السابع',
    category_en: 'Facial Nerve Care',
    cover_image: '/images/blog-facial-palsy.jpg',
    published: true,
    created_at: '2026-12-10T12:00:00.000Z',
    updated_at: '2026-12-10T12:00:00.000Z',
  },
  {
    id: 'post-2',
    slug: 'subdermal-face-neck-muscle-lift-local-anesthesia',
    title_ar: 'شد عضلات الوجه والرقبة بغرز من تحت الجلد بدون جراحة وبدون ألم (بنج إبرة موضعية)',
    title_en: 'Non-Surgical Face & Neck Muscle Lift via Subdermal Sutures Under Local Anesthesia',
    excerpt_ar: 'إجراء طبي بسيط داخل العيادة بتدخل محدود، يشد عضلات الوجه والرقبة من تحت الجلد بدون جراحة وبدون ألم باستخدام بنج إبرة موضعية فقط.',
    excerpt_en: 'A painless, minimally invasive in-clinic procedure lifting face and neck muscles from beneath the skin using local anesthesia only.',
    content_ar: `لم يعد شد ترهلات الوجه والرقبة يتطلب غرف عمليات أو شقوقاً جراحية أو تخديراً كلياً؛ فقد أصبح بالإمكان إجراء شد فعّال لعضلات الوجه والرقبة بتقنية التدخل المحدود (Minimally Invasive Procedure) داخل العيادة.\n\nما يميز تقنية الغرز من تحت الجلد مع أ.د. خالد الشقنقيري:\n• بدون أي جراحة: لا توجد شقوق جراحية أو ندبات ظاهرة أو خياطة خارجية.\n• بدون ألم وببنج إبرة موضعية فقط: يُجرى الإجراء بالكامل تحت تأثير تخدير موضعي بسيط بإبرة دقيقة، ليكون المريض في كامل راحته طوال الجلسة.\n• شد حقيقي للعضلات والأنسجة العميقة: تُوضع الغرز الطبية من تحت الجلد بدقة تشريحية لرفع عضلات الوجنتين، تحديد خط الفك، وشد الرقبة.\n• الحفاظ على الملامح الطبيعية: يظهر الشد متناسقاً وطبيعياً تماماً دون شد مبالغ فيه.\n• عودة سريعة للحياة اليومية: يمكن للمريض مغادرة العيادة وممارسة يومه بشكل طبيعي في نفس اليوم.\n\nلمن يناسب هذا الإجراء؟\nيناسب كل من يعاني من ترهل بسيط إلى متوسط في الوجه أو خط الفك أو الرقبة ويبحث عن نتيجة واضحة وآمنة بدون جراحة.`,
    content_en: `Lifting sagging face and neck contours no longer requires hospital operating rooms, surgical incisions, or general anesthesia. Modern minimally invasive subdermal techniques deliver effective muscle and tissue support comfortably in-clinic.\n\nWhy Patients Choose Subdermal Sutures Under Local Anesthesia:\n• Zero Surgery: No surgical cuts, no visible scars, and no external stitches.\n• Pain-Free Under Local Anesthesia: Performed comfortably using a simple local anesthetic micro-injection so you remain relaxed throughout.\n• True Deep Support: Fine medical sutures are placed subdermally with anatomical precision to lift cheek muscles, define the jawline, and tighten the neck.\n• Natural Facial Expressions: Restores youthful contours while preserving your authentic expressions.\n• Immediate Return to Daily Routine: Walk out of the clinic the same day with minimal recovery.\n\nWho Is It Ideal For?\nAnyone experiencing mild to moderate facial, jawline, or neck laxity seeking a safe, noticeable lift without surgery.`,
    category_ar: 'الغرز التجميلية',
    category_en: 'Subdermal Lift',
    cover_image: '/images/blog-subdermal-lift.jpg',
    published: true,
    created_at: '2026-12-10T12:00:00.000Z',
    updated_at: '2026-12-10T12:00:00.000Z',
  },
  {
    id: 'post-3',
    slug: 'hydro-lift-and-collagen-biostimulators',
    title_ar: 'الشد المائي ومحفزات الكولاجين: سر النضارة والشد الطبيعي للبشرة من الداخل',
    title_en: 'Hydro-Lift & Collagen Biostimulators: The Secret to Deep Hydration & Natural Tightening',
    excerpt_ar: 'تعرّف على تقنية الشد المائي الحديثة ودور محفزات الكولاجين في شد الجلد، ترطيبه بعمق، وتجديد شباب البشرة دون زيادة مصطنعة في الحجم.',
    excerpt_en: 'Discover how Hydro-Lift and collagen biostimulators deeply hydrate, tighten skin laxity, and rejuvenate naturally without artificial bulk.',
    content_ar: `يبحث الكثيرون عن بشرة مشدودة ومشرقة وحيوية دون تغيير ملامح الوجه أو إضافة حجم زائد، وهنا تبرز تقنية **الشد المائي** و**محفزات الكولاجين** كأحدث ما توصل إليه الطب التجميلي العالمي.\n\nأولاً: ما هو الشد المائي (Hydro-Lift)؟\nهو تقنية متطورة تعتمد على حقن مركبات عالية النقاء من حمض الهيالورونيك المرن في نقاط تشريحية محددة تحت الجلد، لتعمل كشبكة داعمة تمنح البشرة شداً لطيفاً وترطيباً عميقاً يدوم طويلاً.\n\nثانياً: ما دور محفزات الكولاجين (Collagen Biostimulators)؟\nتقوم محفزات الكولاجين بتنشيط الخلايا الليفية (Fibroblasts) داخل الأدمة لتنتج الكولاجين والإيلاستين الطبيعيين، مما يعالج ترهل الجلد الخفيف ويحسن سماكة وجودة البشرة تدريجياً.\n\nأبرز فوائد الجمع بين الشد المائي ومحفزات الكولاجين:\n• شد طبيعي ومرونة واضحة في بشرة الوجه والرقبة واليدين.\n• ترطيب عميق يقضي على الجفاف والبهتان والخطوط الرفيعة.\n• نتائج تدريجية تزداد جمالاً وثباتاً مع مرور الأسابيع.\n• أمان عالٍ ومظهر طبيعي 100% دون انتفاخ أو مبالغة.`,
    content_en: `Many patients want firmer, smoother, radiant skin without altering facial proportions or adding unnatural volume. This is exactly where **Hydro-Lift** and **Collagen Biostimulators** shine in modern aesthetic medicine.\n\n1. What Is Hydro-Lift?\nHydro-Lift uses ultra-pure, cohesive hyaluronic acid placed at targeted anatomical anchor points beneath the skin to create a gentle lifting matrix while delivering deep, long-lasting hydration.\n\n2. How Do Collagen Biostimulators Work?\nCollagen biostimulators activate your skin’s own fibroblasts to regenerate fresh natural collagen and elastin—improving skin density, firmness, and elasticity from within.\n\nKey Benefits of Combining Both:\n• Natural tightening and elasticity across the face, neck, and hands.\n• Deep cellular hydration that smooths fine lines and dullness.\n• Progressive, long-lasting improvement that looks completely natural.\n• High safety profile with zero artificial bulk.`,
    category_ar: 'الشد المائي والكولاجين',
    category_en: 'Hydro-Lift & Collagen',
    cover_image: '/images/blog-hydro-collagen.jpg',
    published: true,
    created_at: '2026-12-10T12:00:00.000Z',
    updated_at: '2026-12-10T12:00:00.000Z',
  },
]

export function useBlog() {
  const { supabase, isConfigured } = useSupabase()

  const fetchPublishedPosts = async (limit?: number): Promise<BlogPost[]> => {
    if (!isConfigured || !supabase) {
      return limit ? DEFAULT_BLOG_POSTS.slice(0, limit) : DEFAULT_BLOG_POSTS
    }

    let query = supabase
      .from('blog_posts')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query
    if (error) {
      return limit ? DEFAULT_BLOG_POSTS.slice(0, limit) : DEFAULT_BLOG_POSTS
    }

    const posts = (data ?? []) as BlogPost[]
    if (posts.length === 0) {
      return limit ? DEFAULT_BLOG_POSTS.slice(0, limit) : DEFAULT_BLOG_POSTS
    }
    return posts
  }

  const fetchPostBySlug = async (slug: string): Promise<BlogPost | null> => {
    if (!isConfigured || !supabase) {
      return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null
    }

    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .single()

    if (error) {
      return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null
    }
    return data as BlogPost
  }

  // Doctor Dashboard Methods
  const fetchAllPostsAdmin = async (): Promise<BlogPost[]> => {
    if (!isConfigured || !supabase) return []

    const { data, error } = await supabase.rpc('admin_get_posts', {
      p_secret: ADMIN_SECRET,
    })

    if (error) throw error
    return (data ?? []) as BlogPost[]
  }

  const upsertPost = async (post: Partial<BlogPost> & { id?: string }) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_upsert_post', {
      p_secret: ADMIN_SECRET,
      p_post: post,
    })

    if (error) throw error
  }

  const seedDefaultPosts = async () => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    for (const post of DEFAULT_BLOG_POSTS) {
      const { id: _id, ...rest } = post
      await upsertPost(rest)
    }
  }

  const deletePost = async (id: string) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_delete_post', {
      p_secret: ADMIN_SECRET,
      p_post_id: id,
    })

    if (error) throw error
  }

  return {
    isConfigured,
    fetchPublishedPosts,
    fetchPostBySlug,
    fetchAllPostsAdmin,
    upsertPost,
    seedDefaultPosts,
    deletePost,
  }
}
