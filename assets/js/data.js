// ===== SAMPLE NEWS DATA =====

// Sample news articles data
const newsData = {
  // Breaking news items
  breakingNews: [
    {
      id: 'breaking-1',
      title: {
        en: "Major Economic Summit Concludes with Historic Trade Agreement",
        ne: "प्रमुख आर्थिक शिखर सम्मेलन ऐतिहासिक व्यापार सम्झौताको साथ सम्पन्न"
      },
      excerpt: {
        en: "World leaders reach groundbreaking trade agreement that promises to reshape global commerce and strengthen international economic cooperation.",
        ne: "विश्व नेताहरूले युगान्तकारी व्यापार सम्झौतामा पुगेका छन् जसले विश्वव्यापी वाणिज्यलाई नयाँ आकार दिने र अन्तर्राष्ट्रिय आर्थिक सहयोगलाई बलियो बनाउने वाचा गरेको छ।"
      },
      category: 'business',
      author: {
        name: 'Michael Chen',
        title: 'Economic Affairs Correspondent'
      },
      image: './assets/images/trade.jpg',
      imageCaption: {
        en: 'World leaders signing historic trade agreement at international economic summit',
        ne: 'अन्तर्राष्ट्रिय आर्थिक शिखर सम्मेलनमा ऐतिहासिक व्यापार सम्झौतामा हस्ताक्षर गर्दै विश्व नेताहरू'
      },
      timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
    },
    {
      id: 'breaking-2',
      title: {
        en: "Scientists Discover Revolutionary Clean Energy Technology",
        ne: "वैज्ञानिकहरूले क्रान्तिकारी स्वच्छ ऊर्जा प्रविधि पत्ता लगाए"
      },
      excerpt: {
        en: "Breakthrough research reveals new solar technology that could generate 300% more energy than current panels while reducing production costs significantly.",
        ne: "सफलताको अनुसन्धानले नयाँ सौर्य प्रविधिको खुलासा गरेको छ जसले हालका प्यानलहरू भन्दा ३०० प्रतिशत बढी ऊर्जा उत्पादन गर्न सक्छ र उत्पादन लागत उल्लेखनीय रूपमा घटाउन सक्छ।"
      },
      category: 'technology',
      author: {
        name: 'Dr. James Wilson',
        title: 'Science & Technology Reporter'
      },
      image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&h=250&fit=crop',
      imageCaption: {
        en: 'Advanced solar panel technology in research laboratory',
        ne: 'अनुसन्धान प्रयोगशालामा उन्नत सौर्य प्यानल प्रविधि'
      },
      timestamp: new Date(Date.now() - 45 * 60 * 1000) // 45 minutes ago
    },
    {
      id: 'breaking-3',
      title: {
        en: "International Peace Talks Show Promising Progress",
        ne: "अन्तर्राष्ट्रिय शान्ति वार्ताले आशाजनक प्रगति देखाएको छ"
      },
      excerpt: {
        en: "Diplomatic negotiations reach critical milestone as conflicting parties agree to comprehensive ceasefire and humanitarian aid corridors.",
        ne: "द्वन्द्वमा रहेका पक्षहरूले व्यापक युद्धविराम र मानवीय सहायता गलियारामा सहमति जनाएपछि कूटनीतिक वार्ताले महत्वपूर्ण मील ढुङ्गा पुगेको छ।"
      },
      category: 'international',
      author: {
        name: 'Ambassador Robert Taylor',
        title: 'International Affairs Correspondent'
      },
      image: './assets/images/peace.jpg',
      imageCaption: {
        en: 'Peace processes and negotiations in 2023 - Global overview of diplomatic efforts',
        ne: '२०२३ मा शान्ति प्रक्रिया र वार्ता - कूटनीतिक प्रयासहरूको विश्वव्यापी अवलोकन'
      },
      timestamp: new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
    }
  ],

  // Featured article
  featuredArticle: {
    id: 'featured-1',
    title: {
      en: "Climate Change Summit Reaches Groundbreaking Agreement on Carbon Emissions",
      ne: "जलवायु परिवर्तन शिखर सम्मेलनले कार्बन उत्सर्जनमा युगान्तकारी सम्झौता गर्यो"
    },
    excerpt: {
      en: "World leaders unite in unprecedented commitment to reduce global carbon emissions by 50% within the next decade, marking a historic moment in environmental policy.",
      ne: "विश्व नेताहरूले आगामी दशकमा विश्वव्यापी कार्बन उत्सर्जन ५०% कम गर्ने अभूतपूर्व प्रतिबद्धतामा एकजुट भएका छन्, जुन वातावरणीय नीतिमा एक ऐतिहासिक क्षण हो।"
    },
    content: {
      en: `<p>In a landmark decision that could reshape the global response to climate change, world leaders at the International Climate Summit have reached a comprehensive agreement to reduce carbon emissions by 50% over the next decade.</p>
      
      <p>The agreement, signed by representatives from 195 countries, includes binding commitments for developed nations to lead emission reductions while providing financial and technological support to developing countries.</p>
      
      <h2>Key Points of the Agreement</h2>
      
      <p>The historic accord includes several groundbreaking provisions:</p>
      
      <ul>
        <li>Mandatory 50% reduction in carbon emissions by 2034</li>
        <li>$100 billion annual fund for clean energy transition</li>
        <li>Technology sharing agreements between developed and developing nations</li>
        <li>Quarterly progress reviews and accountability measures</li>
      </ul>
      
      <blockquote>
        <p>"This agreement represents humanity's best hope for addressing the climate crisis. We have moved beyond promises to concrete, measurable action."</p>
        <cite>Dr. Sarah Chen, Lead Climate Negotiator</cite>
      </blockquote>
      
      <h3>Implementation Timeline</h3>
      
      <p>The agreement will be implemented in phases, with immediate action required from all signatory nations. The first phase focuses on transitioning away from fossil fuels, while subsequent phases will address carbon capture and renewable energy infrastructure.</p>`,
      
      ne: `<p>जलवायु परिवर्तनको विश्वव्यापी प्रतिक्रियालाई नयाँ आकार दिन सक्ने एक ऐतिहासिक निर्णयमा, अन्तर्राष्ट्रिय जलवायु शिखर सम्मेलनका विश्व नेताहरूले आगामी दशकमा कार्बन उत्सर्जन ५०% कम गर्ने व्यापक सम्झौतामा पुगेका छन्।</p>
      
      <p>१९५ देशका प्रतिनिधिहरूले हस्ताक्षर गरेको यो सम्झौतामा विकसित राष्ट्रहरूले उत्सर्जन कमीमा नेतृत्व गर्ने र विकासशील देशहरूलाई आर्थिक र प्राविधिक सहयोग प्रदान गर्ने बाध्यकारी प्रतिबद्धताहरू समावेश छन्।</p>
      
      <h2>सम्झौताका मुख्य बुँदाहरू</h2>
      
      <p>यो ऐतिहासिक सम्झौतामा धेरै युगान्तकारी प्रावधानहरू समावेश छन्:</p>
      
      <ul>
        <li>२०३४ सम्ममा कार्बन उत्सर्जनमा अनिवार्य ५०% कमी</li>
        <li>स्वच्छ ऊर्जा संक्रमणको लागि वार्षिक १०० बिलियन डलर कोष</li>
        <li>विकसित र विकासशील राष्ट्रहरूबीच प्रविधि साझेदारी सम्झौता</li>
        <li>त्रैमासिक प्रगति समीक्षा र जवाफदेहिता उपायहरू</li>
      </ul>
      
      <blockquote>
        <p>"यो सम्झौताले जलवायु संकटलाई सम्बोधन गर्ने मानवताको सबैभन्दा राम्रो आशालाई प्रतिनिधित्व गर्छ। हामी प्रतिज्ञाहरूबाट ठोस, मापनयोग्य कार्यमा सरेका छौं।"</p>
        <cite>डा. सारा चेन, मुख्य जलवायु वार्ताकार</cite>
      </blockquote>
      
      <h3>कार्यान्वयन समयतालिका</h3>
      
      <p>यो सम्झौता चरणबद्ध रूपमा कार्यान्वयन गरिनेछ, जसमा सबै हस्ताक्षरकर्ता राष्ट्रहरूबाट तत्काल कार्य आवश्यक छ। पहिलो चरणले जीवाश्म इन्धनबाट टाढा जानेमा केन्द्रित छ, जबकि पछिल्ला चरणहरूले कार्बन क्याप्चर र नवीकरणीय ऊर्जा पूर्वाधारलाई सम्बोधन गर्नेछ।</p>`
    },
    category: 'international',
    author: {
      name: 'Dr. Sarah Chen',
      title: 'Environmental Correspondent',
      avatar: 'assets/images/authors/sarah-chen.jpg'
    },
    image: 'assets/images/climate.jpeg',
    imageCaption: {
      en: 'Hands coming together to protect our planet - symbolizing global cooperation for environmental sustainability',
      ne: 'हाम्रो ग्रहको सुरक्षाका लागि एकसाथ आउँदै हातहरू - वातावरणीय दिगोपनका लागि विश्वव्यापी सहयोगको प्रतीक'
    },
    imageAlt: {
      en: 'Hands holding puzzle pieces forming Earth, representing environmental cooperation and sustainability',
      ne: 'पृथ्वी बनाउने पजल टुक्राहरू समातेका हातहरू, वातावरणीय सहयोग र दिगोपनको प्रतिनिधित्व गर्दै'
    },
    publishDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    readingTime: 8,
    tags: ['climate', 'environment', 'international', 'policy'],
    views: 15420,
    likes: 892
  },

  // Regular articles
  articles: [
    // Breaking news articles (full versions)
    {
      id: 'breaking-1',
      title: {
        en: "Major Economic Summit Concludes with Historic Trade Agreement",
        ne: "प्रमुख आर्थिक शिखर सम्मेलन ऐतिहासिक व्यापार सम्झौताको साथ सम्पन्न"
      },
      excerpt: {
        en: "World leaders reach groundbreaking trade agreement that promises to reshape global commerce and strengthen international economic cooperation.",
        ne: "विश्व नेताहरूले युगान्तकारी व्यापार सम्झौतामा पुगेका छन् जसले विश्वव्यापी वाणिज्यलाई नयाँ आकार दिने र अन्तर्राष्ट्रिय आर्थिक सहयोगलाई बलियो बनाउने वाचा गरेको छ।"
      },
      content: {
        en: `<p>In a historic moment for global economics, world leaders have successfully concluded the International Economic Summit with the signing of a comprehensive trade agreement that experts are calling the most significant economic pact in decades.</p>

        <p>The agreement, signed by representatives from over 50 countries, establishes new frameworks for international trade, reduces barriers to commerce, and creates mechanisms for enhanced economic cooperation between nations.</p>

        <p>"This agreement represents a new era of global economic partnership," said Summit Chairman Dr. Elena Rodriguez. "We've created a foundation for sustainable growth that benefits all participating nations."</p>

        <p>Key provisions of the agreement include:</p>
        <ul>
          <li>Reduction of trade tariffs by an average of 30% across participating countries</li>
          <li>Establishment of new digital commerce standards</li>
          <li>Enhanced protection for intellectual property rights</li>
          <li>Creation of a global economic stability fund</li>
          <li>Streamlined customs procedures for faster trade processing</li>
        </ul>

        <p>The agreement is expected to boost global GDP by an estimated 2.5% over the next five years and create millions of new jobs worldwide.</p>`,
        ne: `<p>विश्वव्यापी अर्थतन्त्रको लागि एक ऐतिहासिक क्षणमा, विश्व नेताहरूले सफलतापूर्वक अन्तर्राष्ट्रिय आर्थिक शिखर सम्मेलनलाई एक व्यापक व्यापार सम्झौताको हस्ताक्षरको साथ सम्पन्न गरेका छन् जसलाई विशेषज्ञहरूले दशकौंको सबैभन्दा महत्वपूर्ण आर्थिक सम्झौता भनिरहेका छन्।</p>

        <p>५० भन्दा बढी देशका प्रतिनिधिहरूले हस्ताक्षर गरेको यो सम्झौताले अन्तर्राष्ट्रिय व्यापारका लागि नयाँ ढाँचाहरू स्थापना गर्छ, वाणिज्यमा बाधाहरू घटाउँछ, र राष्ट्रहरूबीच बढेको आर्थिक सहयोगका लागि संयन्त्रहरू सिर्जना गर्छ।</p>`
      },
      category: 'business',
      author: {
        name: 'Michael Chen',
        title: 'Economic Affairs Correspondent'
      },
      image: './assets/images/trade.jpg',
      imageCaption: {
        en: 'World leaders signing the historic trade agreement at the International Economic Summit',
        ne: 'अन्तर्राष्ट्रिय आर्थिक शिखर सम्मेलनमा ऐतिहासिक व्यापार सम्झौतामा हस्ताक्षर गर्दै विश्व नेताहरू'
      },
      publishDate: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      readTime: 4,
      tags: ['economics', 'trade', 'international', 'summit', 'agreement'],
      views: 8750,
      likes: 425
    },
    {
      id: 'breaking-2',
      title: {
        en: "Scientists Discover Revolutionary Clean Energy Technology",
        ne: "वैज्ञानिकहरूले क्रान्तिकारी स्वच्छ ऊर्जा प्रविधि पत्ता लगाए"
      },
      excerpt: {
        en: "Breakthrough research reveals new solar technology that could generate 300% more energy than current panels while reducing production costs significantly.",
        ne: "सफलताको अनुसन्धानले नयाँ सौर्य प्रविधिको खुलासा गरेको छ जसले हालका प्यानलहरू भन्दा ३०० प्रतिशत बढी ऊर्जा उत्पादन गर्न सक्छ र उत्पादन लागत उल्लेखनीय रूपमा घटाउन सक्छ।"
      },
      content: {
        en: `<p>A team of international scientists has announced a revolutionary breakthrough in clean energy technology that could transform the global energy landscape and accelerate the transition to renewable power sources.</p>

        <p>The new technology, developed through a collaboration between MIT, Stanford University, and the European Energy Research Institute, utilizes advanced quantum dot solar cells that can capture and convert a much broader spectrum of sunlight into electricity.</p>

        <p>"This represents the most significant advancement in solar technology in over two decades," said Dr. Sarah Kim, lead researcher on the project. "We've essentially solved the efficiency problem that has limited solar energy adoption."</p>

        <p>Key features of the breakthrough technology include:</p>
        <ul>
          <li>300% increase in energy conversion efficiency</li>
          <li>50% reduction in manufacturing costs</li>
          <li>Ability to generate power even in low-light conditions</li>
          <li>Extended lifespan of 40+ years</li>
          <li>Recyclable materials reducing environmental impact</li>
        </ul>

        <p>The technology is expected to enter commercial production within the next 18 months, with major energy companies already expressing interest in licensing agreements.</p>`,
        ne: `<p>अन्तर्राष्ट्रिय वैज्ञानिकहरूको एक टोलीले स्वच्छ ऊर्जा प्रविधिमा एक क्रान्तिकारी सफलताको घोषणा गरेको छ जसले विश्वव्यापी ऊर्जा परिदृश्यलाई रूपान्तरण गर्न र नवीकरणीय ऊर्जा स्रोतहरूमा संक्रमणलाई तीव्रता दिन सक्छ।</p>

        <p>MIT, स्ट्यानफोर्ड विश्वविद्यालय, र युरोपेली ऊर्जा अनुसन्धान संस्थानबीचको सहयोगमा विकसित यो नयाँ प्रविधिले उन्नत क्वान्टम डट सौर्य कोशिकाहरू प्रयोग गर्छ जसले सूर्यको प्रकाशको धेरै फराकिलो स्पेक्ट्रमलाई विद्युतमा रूपान्तरण गर्न सक्छ।</p>`
      },
      category: 'technology',
      author: {
        name: 'Dr. James Wilson',
        title: 'Science & Technology Reporter'
      },
      image: './assets/images/energy.jpg',
      imageCaption: {
        en: 'Revolutionary quantum dot solar cells in the laboratory',
        ne: 'प्रयोगशालामा क्रान्तिकारी क्वान्टम डट सौर्य कोशिकाहरू'
      },
      publishDate: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      readTime: 5,
      tags: ['technology', 'solar', 'clean energy', 'science', 'innovation'],
      views: 12340,
      likes: 678
    },
    {
      id: 'breaking-3',
      title: {
        en: "International Peace Talks Show Promising Progress",
        ne: "अन्तर्राष्ट्रिय शान्ति वार्ताले आशाजनक प्रगति देखाएको छ"
      },
      excerpt: {
        en: "Diplomatic negotiations reach critical milestone as conflicting parties agree to comprehensive ceasefire and humanitarian aid corridors.",
        ne: "द्वन्द्वमा रहेका पक्षहरूले व्यापक युद्धविराम र मानवीय सहायता गलियारामा सहमति जनाएपछि कूटनीतिक वार्ताले महत्वपूर्ण मील ढुङ्गा पुगेको छ।"
      },
      content: {
        en: `<p>International peace negotiations have achieved a significant breakthrough as representatives from conflicting nations have agreed to implement a comprehensive ceasefire and establish humanitarian aid corridors in affected regions.</p>

        <p>The talks, mediated by the United Nations and supported by major world powers, have been ongoing for six months and represent the most promising development in the peace process to date.</p>

        <p>"Today marks a turning point in our efforts to bring lasting peace to the region," said UN Special Envoy Maria Santos. "The agreement demonstrates that dialogue and diplomacy can overcome even the most entrenched conflicts."</p>

        <p>Key elements of the agreement include:</p>
        <ul>
          <li>Immediate cessation of all military operations</li>
          <li>Establishment of safe corridors for humanitarian aid</li>
          <li>Release of civilian prisoners and detainees</li>
          <li>International monitoring of ceasefire compliance</li>
          <li>Framework for long-term peace negotiations</li>
        </ul>

        <p>The international community has pledged $2.5 billion in humanitarian aid to support affected populations and reconstruction efforts.</p>`,
        ne: `<p>द्वन्द्वमा रहेका राष्ट्रका प्रतिनिधिहरूले व्यापक युद्धविराम लागू गर्न र प्रभावित क्षेत्रहरूमा मानवीय सहायता गलियारा स्थापना गर्न सहमति जनाएपछि अन्तर्राष्ट्रिय शान्ति वार्ताले महत्वपूर्ण सफलता हासिल गरेको छ।</p>

        <p>संयुक्त राष्ट्र संघको मध्यस्थतामा र प्रमुख विश्व शक्तिहरूको समर्थनमा भइरहेको यो वार्ता छ महिनादेखि चलिरहेको छ र शान्ति प्रक्रियामा अहिलेसम्मकै सबैभन्दा आशाजनक विकास हो।</p>`
      },
      category: 'international',
      author: {
        name: 'Ambassador Robert Taylor',
        title: 'International Affairs Correspondent'
      },
      image: './assets/images/peace.jpg',
      imageCaption: {
        en: 'Peace processes and negotiations in 2023 - Global overview of diplomatic efforts',
        ne: '२०२३ मा शान्ति प्रक्रिया र वार्ता - कूटनीतिक प्रयासहरूको विश्वव्यापी अवलोकन'
      },
      publishDate: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      readTime: 4,
      tags: ['peace', 'diplomacy', 'international', 'ceasefire', 'humanitarian'],
      views: 9876,
      likes: 543
    },
    {
      id: 'article-archaeological',
      title: {
        en: "New Archaeological Discovery Rewrites Ancient History",
        ne: "नयाँ पुरातत्व खोजले प्राचीन इतिहासलाई पुनर्लेखन गर्यो"
      },
      excerpt: {
        en: "Groundbreaking archaeological findings in Egypt reveal previously unknown civilization that predates known ancient cultures by thousands of years.",
        ne: "इजिप्टमा भएको युगान्तकारी पुरातत्व खोजले हजारौं वर्ष पुरानो अज्ञात सभ्यताको खुलासा गरेको छ जुन ज्ञात प्राचीन संस्कृतिहरू भन्दा पुरानो छ।"
      },
      category: 'international',
      author: {
        name: 'Dr. Sarah Mitchell',
        title: 'Archaeology Correspondent'
      },
      image: './assets/images/history.jpg',
      imageCaption: {
        en: 'Ancient artifacts discovered at the archaeological site',
        ne: 'पुरातत्व स्थलमा फेला परेका प्राचीन कलाकृतिहरू'
      },
      content: {
        en: `<p>A team of international archaeologists has made a discovery that could fundamentally change our understanding of ancient history. The excavation site in Egypt's Western Desert has revealed evidence of a sophisticated civilization that existed thousands of years before previously known ancient cultures.</p>

        <p>The discovery includes advanced architectural structures, intricate pottery, and what appears to be an early form of written language that predates known writing systems. Carbon dating suggests these artifacts are over 7,000 years old, making them among the oldest evidence of organized civilization ever found.</p>

        <p>"This discovery challenges everything we thought we knew about the timeline of human civilization," said Dr. Sarah Mitchell, lead archaeologist on the project. "The level of sophistication we're seeing here suggests that complex societies developed much earlier than we previously believed."</p>

        <p>The site has yielded numerous artifacts including ceremonial objects, tools, and what appears to be astronomical instruments, suggesting the civilization had advanced knowledge of mathematics and astronomy. The team has also uncovered evidence of complex irrigation systems and urban planning.</p>

        <p>Further excavations are planned, and researchers expect the site will continue to yield important discoveries that will reshape our understanding of early human civilization and cultural development.</p>`,
        ne: `<p>अन्तर्राष्ट्रिय पुरातत्वविद्हरूको टोलीले एक खोज गरेको छ जसले प्राचीन इतिहासको हाम्रो बुझाइलाई मौलिक रूपमा परिवर्तन गर्न सक्छ। इजिप्टको पश्चिमी मरुभूमिमा रहेको उत्खनन स्थलले ज्ञात प्राचीन संस्कृतिहरू भन्दा हजारौं वर्ष अगाडि अस्तित्वमा रहेको परिष्कृत सभ्यताको प्रमाण प्रकट गरेको छ।</p>

        <p>यस खोजमा उन्नत वास्तुकला संरचनाहरू, जटिल माटोका भाँडाहरू, र ज्ञात लेखन प्रणालीहरू भन्दा पुरानो लिखित भाषाको प्रारम्भिक रूप समावेश छ। कार्बन डेटिङले यी कलाकृतिहरू ७,००० वर्ष भन्दा पुराना भएको सुझाव दिन्छ।</p>

        <p>"यो खोजले मानव सभ्यताको समयरेखाको बारेमा हामीले सोचेका सबै कुरालाई चुनौती दिन्छ," परियोजनाका मुख्य पुरातत्वविद् डा. सारा मिचेलले भनिन्। "यहाँ हामीले देखिरहेको परिष्कृतताको स्तरले जटिल समाजहरू हामीले पहिले विश्वास गरेको भन्दा धेरै पहिले विकसित भएको सुझाव दिन्छ।"</p>`
      },
      publishDate: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      readingTime: 4,
      tags: ['archaeology', 'history', 'discovery', 'egypt', 'civilization'],
      trending: true,
      featured: false,
      views: 15420,
      likes: 892,
      shares: 234,
      bookmarked: false
    },
    {
      id: 'article-stock-market',
      title: {
        en: "Stock Market Reaches All-Time High Amid Economic Recovery",
        ne: "आर्थिक सुधारका बीच शेयर बजारले सर्वकालीन उच्च रेकर्ड बनायो"
      },
      excerpt: {
        en: "Major U.S. indices hit record levels with Nasdaq surging over 1%, driven by tech giants and optimism over potential Fed rate cuts.",
        ne: "प्रमुख अमेरिकी सूचकांकहरूले रेकर्ड स्तर छुन्दै नास्डाक १% भन्दा बढी बढेको छ, प्रविधि कम्पनीहरू र फेडको दर कटौतीको आशावादीताले प्रेरित।"
      },
      category: 'business',
      author: {
        name: 'David Chen',
        title: 'Financial Markets Correspondent'
      },
      image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Stock market trading floor showing record-breaking performance',
        ne: 'रेकर्ड तोड्ने प्रदर्शन देखाउँदै शेयर बजार ट्रेडिंग फ्लोर'
      },
      content: {
        en: `<p>The stock market has reached an all-time high amid growing signs of economic recovery, with major U.S. indices such as the Dow Jones, S&P 500, and Nasdaq all hitting record levels. The Nasdaq led the rally, surging over 1%, driven by strong performances from major tech companies including NVIDIA, Microsoft, Meta, Alphabet, and Amazon.</p>

        <p>NVIDIA briefly crossed a $4 trillion market capitalization, highlighting the tech sector's dominant role in the current market upswing. This milestone underscores the continued investor confidence in artificial intelligence and semiconductor technologies that are driving the next wave of innovation.</p>

        <p>Investor optimism was further supported by the release of the Federal Reserve's June meeting minutes, which hinted at possible interest rate cuts in the near future—a move that could further fuel market momentum. The prospect of lower borrowing costs has energized both institutional and retail investors, contributing to the broad-based rally.</p>

        <p>Meanwhile, positive economic indicators such as increased mortgage applications and robust corporate earnings have reinforced confidence in the ongoing recovery. The housing market's resilience, combined with strong consumer spending patterns, suggests that the economic foundation remains solid despite previous concerns about inflation and recession risks.</p>

        <p>Despite geopolitical tensions and tariff threats, including proposed 200% duties on some Chinese imports, the overall market sentiment remains strong. Investors appear to be focusing on domestic growth prospects rather than international trade uncertainties, demonstrating remarkable market resilience.</p>

        <p>Additionally, merger and acquisition activity, like Merck's $10 billion purchase of Verona Pharma, signals growing corporate confidence. Such large-scale transactions indicate that companies are optimistic about future growth prospects and are willing to make significant investments in expansion and innovation.</p>

        <p>Altogether, the combination of tech-driven gains, favorable monetary policy outlook, and encouraging economic data has pushed the stock market to historic highs, reflecting investor belief in a sustained economic rebound. Market analysts suggest that this momentum could continue if economic indicators remain positive and corporate earnings meet expectations in the coming quarters.</p>`,
        ne: `<p>आर्थिक सुधारका बढ्दो संकेतहरूका बीच शेयर बजारले सर्वकालीन उच्च रेकर्ड बनाएको छ, डाउ जोन्स, एस एन्ड पी ५००, र नास्डाक जस्ता प्रमुख अमेरिकी सूचकांकहरूले रेकर्ड स्तर छुएका छन्। नास्डाकले १% भन्दा बढी वृद्धि गर्दै रैलीको नेतृत्व गर्यो, जुन एनभिडिया, माइक्रोसफ्ट, मेटा, अल्फाबेट र अमेजन लगायतका प्रमुख प्रविधि कम्पनीहरूको बलियो प्रदर्शनले प्रेरित गरेको हो।</p>

        <p>एनभिडियाले छोटकरीमा ४ ट्रिलियन डलरको बजार पूंजीकरण पार गर्यो, जसले वर्तमान बजार वृद्धिमा प्रविधि क्षेत्रको प्रभावशाली भूमिकालाई उजागर गर्छ। यो माइलस्टोनले कृत्रिम बुद्धिमत्ता र अर्धचालक प्रविधिहरूमा निरन्तर लगानीकर्ताको विश्वासलाई जोड दिन्छ।</p>

        <p>फेडरल रिजर्भको जुन बैठकको मिनेटहरूको रिलिजले लगानीकर्ताको आशावादीतालाई थप समर्थन गर्यो, जसले निकट भविष्यमा ब्याजदर कटौतीको सम्भावनालाई संकेत गर्यो। कम उधारो लागतको सम्भावनाले संस्थागत र खुद्रा दुवै लगानीकर्ताहरूलाई उत्साहित बनाएको छ।</p>

        <p>यसैबीच, बढेको मोर्टगेज आवेदन र बलियो कर्पोरेट आम्दानी जस्ता सकारात्मक आर्थिक सूचकहरूले चलिरहेको सुधारमा विश्वासलाई बलियो बनाएको छ। आवास बजारको लचिलोपन र बलियो उपभोक्ता खर्च ढाँचाले आर्थिक आधार बलियो रहेको सुझाव दिन्छ।</p>

        <p>भूराजनीतिक तनाव र केही चिनियाँ आयातमा प्रस्तावित २००% शुल्क सहितका ट्यारिफ धम्कीहरूका बावजुद, समग्र बजार भावना बलियो रहेको छ। लगानीकर्ताहरू अन्तर्राष्ट्रिय व्यापार अनिश्चितताहरू भन्दा घरेलु वृद्धि सम्भावनाहरूमा केन्द्रित देखिन्छन्।</p>

        <p>थप रूपमा, मर्कको वेरोना फार्माको १० बिलियन डलरको खरिद जस्ता मर्जर र अधिग्रहण गतिविधिहरूले बढ्दो कर्पोरेट विश्वासलाई संकेत गर्छ। यस्ता ठूला लेनदेनहरूले कम्पनीहरू भविष्यको वृद्धि सम्भावनाहरूको बारेमा आशावादी छन् भन्ने देखाउँछ।</p>`
      },
      publishDate: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      readingTime: 5,
      tags: ['stock-market', 'economy', 'nasdaq', 'nvidia', 'federal-reserve', 'business'],
      trending: true,
      featured: false,
      views: 28450,
      likes: 1247,
      shares: 389,
      bookmarked: false
    },
    {
      id: 'article-1',
      title: {
        en: "Revolutionary AI Technology Transforms Healthcare Diagnosis",
        ne: "क्रान्तिकारी एआई प्रविधिले स्वास्थ्य सेवा निदानलाई रूपान्तरण गर्यो"
      },
      excerpt: {
        en: "New artificial intelligence system can diagnose diseases with 95% accuracy, potentially saving millions of lives worldwide.",
        ne: "नयाँ कृत्रिम बुद्धिमत्ता प्रणालीले ९५% सटीकताका साथ रोगहरूको निदान गर्न सक्छ, जसले विश्वभर लाखौं जीवन बचाउन सक्छ।"
      },
      category: 'technology',
      author: {
        name: 'Dr. Michael Rodriguez',
        title: 'Technology Reporter'
      },
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop',
      imageCaption: {
        en: 'AI technology being used in medical diagnosis',
        ne: 'चिकित्सा निदानमा प्रयोग भइरहेको एआई प्रविधि'
      },
      publishDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      readingTime: 6,
      tags: ['ai', 'healthcare', 'technology', 'innovation'],
      trending: true,
      featured: false
    },
    // Nepal National News
    {
      id: 'nepal-national-1',
      title: {
        en: "Nepal's New Constitution Amendment Bill Passes Parliament",
        ne: "नेपालको नयाँ संविधान संशोधन विधेयक संसदबाट पारित"
      },
      excerpt: {
        en: "Historic constitutional amendment addressing citizenship and federal restructuring receives overwhelming support from lawmakers.",
        ne: "नागरिकता र संघीय पुनर्संरचनालाई सम्बोधन गर्ने ऐतिहासिक संवैधानिक संशोधनले सांसदहरूबाट व्यापक समर्थन पाएको छ।"
      },
      content: {
        en: `<p>In a landmark decision that marks a significant step forward for Nepal's democratic governance, Parliament has passed a crucial constitutional amendment bill with overwhelming bipartisan support. The amendment addresses long-standing issues related to citizenship rights and federal restructuring that have been debated since the constitution's adoption in 2015.</p>

        <p>The bill, which received 89% support from lawmakers, introduces progressive changes to citizenship provisions, making it easier for marginalized communities to obtain citizenship certificates. Additionally, it clarifies the roles and responsibilities of federal, provincial, and local governments, addressing confusion that has hindered effective governance.</p>

        <h3>Key Provisions of the Amendment</h3>
        <ul>
          <li>Simplified citizenship acquisition process for women and marginalized groups</li>
          <li>Clear delineation of federal, provincial, and local government powers</li>
          <li>Enhanced protection for minority rights and cultural preservation</li>
          <li>Streamlined judicial review process for constitutional matters</li>
        </ul>

        <blockquote>
          <p>"This amendment represents the collective will of the Nepali people to build a more inclusive and efficient federal democratic republic."</p>
          <cite>Hon. Speaker of Parliament</cite>
        </blockquote>

        <p>The amendment will now require ratification by at least four of the seven provincial assemblies before it becomes law. Political analysts expect smooth passage given the broad consensus achieved in the federal parliament.</p>`,

        ne: `<p>नेपालको लोकतान्त्रिक शासनका लागि महत्वपूर्ण कदम चिन्ह लगाउने ऐतिहासिक निर्णयमा, संसदले व्यापक द्विदलीय समर्थनका साथ महत्वपूर्ण संवैधानिक संशोधन विधेयक पारित गरेको छ। यो संशोधनले २०१५ मा संविधान अंगीकार गरेदेखि बहसमा रहेका नागरिकता अधिकार र संघीय पुनर्संरचनासँग सम्बन्धित दीर्घकालीन समस्याहरूलाई सम्बोधन गर्छ।</p>

        <p>सांसदहरूबाट ८९% समर्थन पाएको यो विधेयकले नागरिकता प्रावधानहरूमा प्रगतिशील परिवर्तनहरू ल्याएको छ, जसले सीमान्तकृत समुदायहरूलाई नागरिकता प्रमाणपत्र प्राप्त गर्न सजिलो बनाएको छ। थप रूपमा, यसले संघीय, प्रादेशिक र स्थानीय सरकारहरूको भूमिका र जिम्मेवारीहरू स्पष्ट पारेको छ।</p>

        <h3>संशोधनका मुख्य प्रावधानहरू</h3>
        <ul>
          <li>महिला र सीमान्तकृत समूहका लागि सरलीकृत नागरिकता प्राप्ति प्रक्रिया</li>
          <li>संघीय, प्रादेशिक र स्थानीय सरकारी शक्तिहरूको स्पष्ट विभाजन</li>
          <li>अल्पसंख्यक अधिकार र सांस्कृतिक संरक्षणको लागि बढाइएको सुरक्षा</li>
          <li>संवैधानिक मामिलाहरूको लागि सुव्यवस्थित न्यायिक समीक्षा प्रक्रिया</li>
        </ul>

        <blockquote>
          <p>"यो संशोधनले थप समावेशी र कुशल संघीय लोकतान्त्रिक गणतन्त्र निर्माण गर्ने नेपाली जनताको सामूहिक इच्छालाई प्रतिनिधित्व गर्छ।"</p>
          <cite>माननीय संसद् अध्यक्ष</cite>
        </blockquote>

        <p>यो संशोधन कानून बन्नु अघि सात प्रदेशमध्ये कम्तीमा चारवटा प्रादेशिक सभाबाट अनुमोदन आवश्यक पर्नेछ। संघीय संसदमा हासिल भएको व्यापक सहमतिलाई हेर्दा राजनीतिक विश्लेषकहरूले सहज पारित हुने अपेक्षा गरेका छन्।</p>`
      },
      category: 'national',
      author: {
        name: 'Rajesh Hamal',
        title: 'Political Correspondent',
        avatar: 'assets/images/authors/rajesh-hamal.jpg'
      },
      image: 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Nepal Parliament building during the historic constitutional amendment session',
        ne: 'ऐतिहासिक संवैधानिक संशोधन सत्रको दौरान नेपाल संसद भवन'
      },
      publishDate: new Date(Date.now() - 3 * 60 * 60 * 1000),
      readingTime: 7,
      tags: ['nepal', 'constitution', 'politics', 'democracy'],
      trending: true,
      featured: true
    },
    {
      id: 'nepal-national-2',
      title: {
        en: "Kathmandu Valley's Air Quality Shows Significant Improvement",
        ne: "काठमाडौं उपत्यकाको वायु गुणस्तरमा उल्लेखनीय सुधार"
      },
      excerpt: {
        en: "New environmental policies and electric vehicle adoption lead to 40% reduction in air pollution levels across the capital.",
        ne: "नयाँ वातावरणीय नीति र विद्युतीय सवारी साधनको अपनाउने कारण राजधानीभर वायु प्रदूषणको स्तरमा ४०% कमी आएको छ।"
      },
      content: {
        en: `<p>Kathmandu Valley has witnessed a remarkable transformation in air quality over the past year, with pollution levels dropping by 40% according to the latest report from the Department of Environment. This significant improvement comes as a result of comprehensive environmental policies and the rapid adoption of electric vehicles across the valley.</p>

        <p>The improvement is particularly notable during the winter months, traditionally the most polluted period due to temperature inversions and increased biomass burning. The PM2.5 levels, which regularly exceeded WHO guidelines by 300%, have now stabilized within acceptable ranges on most days.</p>

        <h3>Key Contributing Factors</h3>
        <ul>
          <li>Implementation of odd-even vehicle restrictions during peak pollution days</li>
          <li>Subsidized electric vehicle program increasing EV adoption by 250%</li>
          <li>Strict enforcement of construction dust control measures</li>
          <li>Promotion of public transportation and cycling infrastructure</li>
          <li>Industrial emission monitoring and penalties for violations</li>
        </ul>

        <blockquote>
          <p>"This achievement demonstrates that with political will and community participation, we can address even the most challenging environmental problems."</p>
          <cite>Dr. Bhushan Tuladhar, Environmental Scientist</cite>
        </blockquote>

        <p>The government plans to expand these successful initiatives to other major cities including Pokhara and Biratnagar, with the goal of achieving national air quality standards by 2025.</p>`,

        ne: `<p>वातावरण विभागको पछिल्लो प्रतिवेदन अनुसार प्रदूषणको स्तर ४०% घटेसँगै काठमाडौं उपत्यकाले गत वर्ष वायु गुणस्तरमा उल्लेखनीय रूपान्तरण देखेको छ। यो महत्वपूर्ण सुधार व्यापक वातावरणीय नीतिहरू र उपत्यकाभर विद्युतीय सवारी साधनहरूको द्रुत अपनाउने परिणाम हो।</p>

        <p>यो सुधार विशेष गरी जाडो महिनाहरूमा उल्लेखनीय छ, जुन तापक्रम उल्टो र बढेको बायोमास जलाउने कारण परम्परागत रूपमा सबैभन्दा प्रदूषित अवधि हो। PM2.5 स्तरहरू, जुन नियमित रूपमा WHO दिशानिर्देशहरू ३००% भन्दा बढी पार गर्थे, अब धेरैजसो दिनहरूमा स्वीकार्य दायरा भित्र स्थिर भएका छन्।</p>

        <h3>मुख्य योगदान कारकहरू</h3>
        <ul>
          <li>उच्च प्रदूषणका दिनहरूमा बिजोर-जोर सवारी साधन प्रतिबन्धको कार्यान्वयन</li>
          <li>अनुदानित विद्युतीय सवारी साधन कार्यक्रमले EV अपनाउने दर २५०% बढाएको</li>
          <li>निर्माण धुलो नियन्त्रण उपायहरूको कडा कार्यान्वयन</li>
          <li>सार्वजनिक यातायात र साइकल पूर्वाधारको प्रवर्द्धन</li>
          <li>औद्योगिक उत्सर्जन अनुगमन र उल्लङ्घनका लागि जरिवाना</li>
        </ul>

        <blockquote>
          <p>"यो उपलब्धिले देखाउँछ कि राजनीतिक इच्छाशक्ति र सामुदायिक सहभागिताले हामी सबैभन्दा चुनौतीपूर्ण वातावरणीय समस्याहरूलाई पनि सम्बोधन गर्न सक्छौं।"</p>
          <cite>डा. भूषण तुलाधर, वातावरणीय वैज्ञानिक</cite>
        </blockquote>

        <p>सरकारले २०२५ सम्ममा राष्ट्रिय वायु गुणस्तर मापदण्डहरू हासिल गर्ने लक्ष्यका साथ पोखरा र विराटनगर लगायत अन्य प्रमुख शहरहरूमा यी सफल पहलहरू विस्तार गर्ने योजना बनाएको छ।</p>`
      },
      category: 'national',
      author: {
        name: 'Sita Rai',
        title: 'Environment Reporter',
        avatar: 'assets/images/authors/sita-rai.jpg'
      },
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Clear skies over Kathmandu Valley showing improved air quality',
        ne: 'सुधारिएको वायु गुणस्तर देखाउँदै काठमाडौं उपत्यकामाथि सफा आकाश'
      },
      publishDate: new Date(Date.now() - 6 * 60 * 60 * 1000),
      readingTime: 6,
      tags: ['nepal', 'environment', 'kathmandu', 'pollution'],
      trending: true
    },
    // Nepal Sports News
    {
      id: 'nepal-sports-1',
      title: {
        en: "Nepal Cricket Team Qualifies for T20 World Cup After Historic Win",
        ne: "ऐतिहासिक जितपछि नेपाली क्रिकेट टोली T20 विश्वकपका लागि छनोट"
      },
      excerpt: {
        en: "Nepal's cricket team secures World Cup berth with stunning victory over UAE in the final qualifier, marking a golden moment in Nepali sports history.",
        ne: "अन्तिम छनोटमा UAE लाई शानदार जित दिएर नेपाली क्रिकेट टोलीले विश्वकप स्थान सुरक्षित गर्दै नेपाली खेलकुदको इतिहासमा सुनौलो क्षण सिर्जना गरेको छ।"
      },
      content: {
        en: `<p>In a moment that will be etched in Nepal's sporting history forever, the national cricket team has qualified for the T20 World Cup after a thrilling 6-wicket victory over the United Arab Emirates in the final qualifier match. The victory at the Tribhuvan University International Cricket Ground sent thousands of fans into euphoric celebrations across the nation.</p>

        <p>Captain Rohit Paudel's magnificent 78 not out and Kushal Bhurtel's explosive 45 off 28 balls were the highlights of Nepal's successful chase of 156 runs. The team reached the target with 8 balls to spare, triggering scenes of jubilation both on the field and in the packed stadium.</p>

        <h3>Match Highlights</h3>
        <ul>
          <li>UAE scored 155/7 in their 20 overs</li>
          <li>Nepal chased down the target in 18.4 overs</li>
          <li>Rohit Paudel remained unbeaten on 78 (52 balls, 6 fours, 3 sixes)</li>
          <li>Kushal Bhurtel's quickfire 45 set the foundation</li>
          <li>Sandeep Lamichhane took 3 crucial wickets</li>
        </ul>

        <blockquote>
          <p>"This is not just a victory for our team, but for every Nepali who has dreamed of seeing our flag at the World Cup. We have made history today."</p>
          <cite>Rohit Paudel, Nepal Cricket Team Captain</cite>
        </blockquote>

        <p>The qualification marks Nepal's first-ever appearance in a T20 World Cup, opening new horizons for cricket development in the country. The team will now prepare for the global tournament scheduled later this year in the West Indies and USA.</p>`,

        ne: `<p>नेपालको खेलकुदको इतिहासमा सधैंका लागि कुँदिने क्षणमा, राष्ट्रिय क्रिकेट टोलीले अन्तिम छनोट खेलमा संयुक्त अरब इमिरेट्सलाई रोमाञ्चक ६ विकेटले हराएर T20 विश्वकपका लागि छनोट भएको छ। त्रिभुवन विश्वविद्यालय अन्तर्राष्ट्रिय क्रिकेट मैदानमा भएको यो जितले देशभरका हजारौं फ्यानहरूलाई उत्साहजनक उत्सवमा मग्न तुल्यायो।</p>

        <p>कप्तान रोहित पौडेलको शानदार ७८ नटआउट र कुशल भुर्तेलको २८ बलमा विस्फोटक ४५ रन नेपालको १५६ रनको सफल पिछा गर्ने मुख्य आकर्षण थिए। टोलीले ८ बल बाँकी राखेर लक्ष्य पूरा गर्दै मैदान र भरिएको स्टेडियम दुवैमा उत्सवको दृश्य सिर्जना गर्यो।</p>

        <h3>खेलका मुख्य बुँदाहरू</h3>
        <ul>
          <li>UAE ले आफ्ना २० ओभरमा १५५/७ रन बनायो</li>
          <li>नेपालले १८.४ ओभरमा लक्ष्य पूरा गर्यो</li>
          <li>रोहित पौडेल ७८ रनमा अविजित रहे (५२ बल, ६ चौका, ३ छक्का)</li>
          <li>कुशल भुर्तेलको द्रुत ४५ रनले आधार तयार गर्यो</li>
          <li>सन्दीप लामिछानेले ३ महत्वपूर्ण विकेट लिए</li>
        </ul>

        <blockquote>
          <p>"यो केवल हाम्रो टोलीको जित मात्र नभएर विश्वकपमा हाम्रो झण्डा देख्ने सपना देख्ने हरेक नेपालीको जित हो। हामीले आज इतिहास रच्यौं।"</p>
          <cite>रोहित पौडेल, नेपाल क्रिकेट टोलीका कप्तान</cite>
        </blockquote>

        <p>यो छनोटले नेपालको T20 विश्वकपमा पहिलो पटकको सहभागितालाई चिन्ह लगाउँछ, जसले देशमा क्रिकेट विकासका लागि नयाँ क्षितिज खोलेको छ। टोलीले अब वेस्ट इन्डिज र अमेरिकामा यस वर्ष पछि तय भएको विश्वव्यापी प्रतियोगिताको तयारी गर्नेछ।</p>`
      },
      category: 'sports',
      author: {
        name: 'Deepak Bohara',
        title: 'Sports Correspondent',
        avatar: 'assets/images/authors/deepak-bohara.jpg'
      },
      image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Nepal cricket team celebrating their historic World Cup qualification',
        ne: 'ऐतिहासिक विश्वकप छनोट मनाउँदै नेपाली क्रिकेट टोली'
      },
      publishDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
      readingTime: 5,
      tags: ['nepal', 'cricket', 'worldcup', 'sports'],
      trending: true,
      featured: true
    },
    {
      id: 'nepal-sports-2',
      title: {
        en: "Everest Marathon 2024 Sees Record International Participation",
        ne: "सगरमाथा म्याराथन २०२४ मा रेकर्ड अन्तर्राष्ट्रिय सहभागिता"
      },
      excerpt: {
        en: "World's highest marathon attracts 500+ runners from 45 countries, showcasing Nepal's adventure tourism potential.",
        ne: "विश्वको सबैभन्दा उच्च म्याराथनले ४५ देशका ५००+ धावकहरूलाई आकर्षित गर्दै नेपालको साहसिक पर्यटन क्षमता प्रदर्शन गरेको छ।"
      },
      content: {
        en: `<p>The Everest Marathon 2024 has concluded with unprecedented success, attracting over 500 international runners from 45 countries to participate in the world's highest marathon. The event, starting from Everest Base Camp at 5,364 meters, has once again demonstrated Nepal's growing reputation as a premier adventure tourism destination.</p>

        <p>This year's marathon saw a 60% increase in international participation compared to 2023, with runners from countries including Japan, Germany, Australia, and the United States taking on the challenging 42.2-kilometer route through the Khumbu region.</p>

        <h3>Marathon Highlights</h3>
        <ul>
          <li>Winner: Pemba Sherpa (Nepal) - 3:50:23</li>
          <li>Women's Winner: Anna Schmidt (Germany) - 4:45:12</li>
          <li>Oldest participant: 68-year-old veteran from Japan</li>
          <li>Total elevation loss: 3,500 meters from start to finish</li>
          <li>Economic impact: $2.5 million for local communities</li>
        </ul>

        <blockquote>
          <p>"Running in the shadow of Everest while supporting local communities makes this marathon truly special. It's not just about the race, but about the incredible journey and cultural exchange."</p>
          <cite>Anna Schmidt, Marathon Winner</cite>
        </blockquote>

        <p>The event has generated significant economic benefits for local Sherpa communities, with participants staying in local teahouses and hiring local guides. The marathon also promotes environmental awareness, with all runners required to carry their waste back to base camp.</p>`,

        ne: `<p>सगरमाथा म्याराथन २०२४ अभूतपूर्व सफलताका साथ सम्पन्न भएको छ, जसले ४५ देशका ५०० भन्दा बढी अन्तर्राष्ट्रिय धावकहरूलाई विश्वको सबैभन्दा उच्च म्याराथनमा सहभागी हुन आकर्षित गरेको छ। ५,३६४ मिटर उचाइमा रहेको सगरमाथा आधार शिविरबाट सुरु हुने यो कार्यक्रमले एक पटक फेरि प्रमुख साहसिक पर्यटन गन्तव्यको रूपमा नेपालको बढ्दो प्रतिष्ठा प्रदर्शन गरेको छ।</p>

        <p>यस वर्षको म्याराथनले २०२३ को तुलनामा अन्तर्राष्ट्रिय सहभागितामा ६०% वृद्धि देख्यो, जसमा जापान, जर्मनी, अष्ट्रेलिया र संयुक्त राज्य अमेरिका लगायतका देशका धावकहरूले खुम्बु क्षेत्रको चुनौतीपूर्ण ४२.२ किलोमिटर मार्गमा भाग लिए।</p>

        <h3>म्याराथनका मुख्य बुँदाहरू</h3>
        <ul>
          <li>विजेता: पेम्बा शेर्पा (नेपाल) - ३:५०:२३</li>
          <li>महिला विजेता: अन्ना स्मिट (जर्मनी) - ४:४५:१२</li>
          <li>सबैभन्दा वृद्ध सहभागी: जापानका ६८ वर्षीय दिग्गज</li>
          <li>कुल उचाइ घटाउ: सुरुदेखि अन्त्यसम्म ३,५०० मिटर</li>
          <li>आर्थिक प्रभाव: स्थानीय समुदायका लागि २५ लाख डलर</li>
        </ul>

        <blockquote>
          <p>"स्थानीय समुदायहरूलाई सहयोग गर्दै सगरमाथाको छायामा दौडनुले यो म्याराथनलाई साँच्चै विशेष बनाउँछ। यो केवल दौडको बारेमा मात्र नभएर अविश्वसनीय यात्रा र सांस्कृतिक आदानप्रदानको बारेमा हो।"</p>
          <cite>अन्ना स्मिट, म्याराथन विजेता</cite>
        </blockquote>

        <p>यो कार्यक्रमले स्थानीय शेर्पा समुदायहरूका लागि महत्वपूर्ण आर्थिक फाइदाहरू उत्पन्न गरेको छ, सहभागीहरूले स्थानीय चिया घरहरूमा बसेर स्थानीय गाइडहरू भाडामा लिएका छन्। म्याराथनले वातावरणीय चेतनालाई पनि बढावा दिन्छ, सबै धावकहरूले आफ्ना फोहोरहरू आधार शिविरमा फिर्ता लैजान आवश्यक छ।</p>`
      },
      category: 'sports',
      author: {
        name: 'Mingma Sherpa',
        title: 'Adventure Sports Reporter',
        avatar: 'assets/images/authors/mingma-sherpa.jpg'
      },
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Marathon runners at Everest Base Camp with Mount Everest in the background',
        ne: 'पृष्ठभूमिमा सगरमाथासहित सगरमाथा आधार शिविरमा म्याराथन धावकहरू'
      },
      publishDate: new Date(Date.now() - 8 * 60 * 60 * 1000),
      readingTime: 6,
      tags: ['nepal', 'marathon', 'everest', 'tourism'],
      trending: true
    },
    {
      id: 'article-2',
      title: {
        en: "National Football Team Wins Championship After 20 Years",
        ne: "राष्ट्रिय फुटबल टोलीले २० वर्षपछि च्याम्पियनसिप जित्यो"
      },
      excerpt: {
        en: "Historic victory brings joy to millions of fans as the national team claims their first championship title in two decades.",
        ne: "ऐतिहासिक विजयले लाखौं प्रशंसकहरूमा खुशी ल्यायो किनकि राष्ट्रिय टोलीले दुई दशकमा आफ्नो पहिलो च्याम्पियनसिप उपाधि दाबी गर्यो।"
      },
      category: 'sports',
      author: {
        name: 'James Wilson',
        title: 'Sports Correspondent'
      },
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 6 * 60 * 60 * 1000),
      readingTime: 4,
      tags: ['football', 'championship', 'sports', 'victory'],
      trending: true,
      featured: false
    },
    // Nepal Business News
    {
      id: 'nepal-business-1',
      title: {
        en: "Nepal's Hydropower Exports to India Cross $100 Million Mark",
        ne: "नेपालको भारतमा जलविद्युत निर्यात १० करोड डलर पार"
      },
      excerpt: {
        en: "Historic milestone achieved as Nepal becomes net electricity exporter, generating significant revenue from clean energy exports to neighboring countries.",
        ne: "नेपाल शुद्ध विद्युत निर्यातकर्ता बन्दै छिमेकी देशहरूमा स्वच्छ ऊर्जा निर्यातबाट महत्वपूर्ण राजस्व उत्पादन गर्दै ऐतिहासिक कीर्तिमान हासिल गरेको छ।"
      },
      content: {
        en: `<p>Nepal has achieved a historic milestone in its energy sector, with hydropower exports to India crossing the $100 million mark for the first time. This achievement represents a fundamental shift in Nepal's energy landscape, transforming the country from a net electricity importer to a significant exporter of clean energy.</p>

        <p>The milestone was reached through the successful operation of several major hydropower projects, including the 456 MW Upper Tamakoshi, 144 MW Kali Gandaki A, and multiple smaller run-of-river projects. These facilities have not only met domestic demand but generated substantial surplus for export.</p>

        <h3>Key Export Statistics</h3>
        <ul>
          <li>Total export revenue: $102.5 million in fiscal year 2023-24</li>
          <li>Energy exported: 2,840 GWh to India</li>
          <li>Average export price: $0.036 per kWh</li>
          <li>Peak export capacity: 364 MW during monsoon season</li>
          <li>Number of cross-border transmission lines: 7 operational</li>
        </ul>

        <blockquote>
          <p>"This achievement validates our vision of Nepal as a regional energy hub. We are not just meeting our own needs but contributing to South Asia's energy security while generating valuable foreign exchange."</p>
          <cite>Hon. Minister of Energy, Water Resources and Irrigation</cite>
        </blockquote>

        <p>The success has attracted international investors, with several new hydropower projects worth over $2 billion currently under construction. The government aims to increase export capacity to 1,000 MW within the next five years, potentially generating over $300 million annually in export revenue.</p>`,

        ne: `<p>नेपालले आफ्नो ऊर्जा क्षेत्रमा ऐतिहासिक कीर्तिमान हासिल गरेको छ, भारतमा जलविद्युत निर्यात पहिलो पटक १० करोड डलर पार गरेको छ। यो उपलब्धिले नेपालको ऊर्जा परिदृश्यमा आधारभूत परिवर्तनलाई प्रतिनिधित्व गर्छ, देशलाई शुद्ध विद्युत आयातकर्ताबाट स्वच्छ ऊर्जाको महत्वपूर्ण निर्यातकर्तामा रूपान्तरण गर्दै।</p>

        <p>यो कीर्तिमान ४५६ मेगावाट माथिल्लो तामाकोशी, १४४ मेगावाट कालीगण्डकी ए, र धेरै साना रन-अफ-रिभर परियोजनाहरू सहित धेरै प्रमुख जलविद्युत परियोजनाहरूको सफल सञ्चालनबाट हासिल भएको हो। यी सुविधाहरूले घरेलु माग मात्र पूरा गरेनन् बल्कि निर्यातका लागि पर्याप्त अतिरिक्त उत्पादन गरेका छन्।</p>

        <h3>मुख्य निर्यात तथ्याङ्कहरू</h3>
        <ul>
          <li>कुल निर्यात राजस्व: आर्थिक वर्ष २०२३-२४ मा १०२.५ मिलियन डलर</li>
          <li>निर्यात गरिएको ऊर्जा: भारतमा २,८४० GWh</li>
          <li>औसत निर्यात मूल्य: प्रति kWh $०.०३६</li>
          <li>उच्चतम निर्यात क्षमता: मनसुन मौसममा ३६४ मेगावाट</li>
          <li>सीमापार प्रसारण लाइनहरूको संख्या: ७ सञ्चालनमा</li>
        </ul>

        <blockquote>
          <p>"यो उपलब्धिले क्षेत्रीय ऊर्जा केन्द्रको रूपमा नेपालको हाम्रो दृष्टिकोणलाई प्रमाणित गर्छ। हामी आफ्ना आवश्यकताहरू मात्र पूरा गरिरहेका छैनौं बल्कि मूल्यवान विदेशी मुद्रा उत्पादन गर्दै दक्षिण एसियाको ऊर्जा सुरक्षामा योगदान गरिरहेका छौं।"</p>
          <cite>माननीय ऊर्जा, जलस्रोत तथा सिँचाइ मन्त्री</cite>
        </blockquote>

        <p>यो सफलताले अन्तर्राष्ट्रिय लगानीकर्ताहरूलाई आकर्षित गरेको छ, हाल २ बिलियन डलरभन्दा बढी मूल्यका धेरै नयाँ जलविद्युत परियोजनाहरू निर्माणाधीन छन्। सरकारले आगामी पाँच वर्षभित्र निर्यात क्षमता १,००० मेगावाटसम्म बढाउने लक्ष्य राखेको छ, जसले वार्षिक ३०० मिलियन डलरभन्दा बढी निर्यात राजस्व उत्पादन गर्न सक्छ।</p>`
      },
      category: 'business',
      author: {
        name: 'Ramesh Khadka',
        title: 'Energy & Business Reporter',
        avatar: 'assets/images/authors/ramesh-khadka.jpg'
      },
      image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'Hydropower plant in Nepal contributing to record electricity exports',
        ne: 'रेकर्ड विद्युत निर्यातमा योगदान गर्ने नेपालको जलविद्युत आयोजना'
      },
      publishDate: new Date(Date.now() - 5 * 60 * 60 * 1000),
      readingTime: 6,
      tags: ['nepal', 'hydropower', 'energy', 'export'],
      trending: true,
      featured: true
    },
    {
      id: 'nepal-business-2',
      title: {
        en: "Nepal's IT Sector Exports Reach Record $200 Million",
        ne: "नेपालको आईटी क्षेत्रको निर्यात रेकर्ड २० करोड डलर पुग्यो"
      },
      excerpt: {
        en: "Booming technology sector drives economic growth as Nepali IT companies expand globally, creating thousands of high-skilled jobs.",
        ne: "नेपाली आईटी कम्पनीहरूले विश्वव्यापी विस्तार गर्दै हजारौं उच्च सीपयुक्त रोजगारी सिर्जना गर्दै फस्टाउँदो प्रविधि क्षेत्रले आर्थिक वृद्धिलाई गति दिएको छ।"
      },
      content: {
        en: `<p>Nepal's information technology sector has achieved a remarkable milestone, with IT exports reaching a record $200 million in the fiscal year 2023-24. This represents a 45% increase from the previous year and establishes Nepal as an emerging player in the global IT services market.</p>

        <p>The growth has been driven by a combination of factors including government support through the Digital Nepal Framework, increased investment in IT education, and the emergence of several world-class Nepali IT companies that have successfully penetrated international markets.</p>

        <h3>Sector Highlights</h3>
        <ul>
          <li>Total IT exports: $200 million (45% increase from 2022-23)</li>
          <li>Number of IT companies: 1,200+ registered</li>
          <li>Direct employment: 85,000+ professionals</li>
          <li>Major export destinations: USA (40%), Europe (35%), Asia (25%)</li>
          <li>Key services: Software development, digital marketing, data analytics</li>
        </ul>

        <blockquote>
          <p>"Nepal's IT sector is no longer just about outsourcing. We're developing innovative solutions and products that compete globally. Our young, talented workforce is our greatest asset."</p>
          <cite>Sunil Manandhar, President, Nepal Software Association</cite>
        </blockquote>

        <p>The government has announced plans to establish three new IT parks in Kathmandu, Pokhara, and Chitwan, with the goal of creating 200,000 IT jobs by 2030. Several international companies have also set up development centers in Nepal, attracted by the skilled workforce and competitive costs.</p>`,

        ne: `<p>नेपालको सूचना प्रविधि क्षेत्रले उल्लेखनीय कीर्तिमान हासिल गरेको छ, आर्थिक वर्ष २०२३-२४ मा आईटी निर्यात रेकर्ड २० करोड डलर पुगेको छ। यसले अघिल्लो वर्षको तुलनामा ४५% वृद्धिलाई प्रतिनिधित्व गर्छ र नेपाललाई विश्वव्यापी आईटी सेवा बजारमा उदीयमान खेलाडीको रूपमा स्थापना गर्छ।</p>

        <p>यो वृद्धि डिजिटल नेपाल फ्रेमवर्क मार्फत सरकारी सहयोग, आईटी शिक्षामा बढेको लगानी, र अन्तर्राष्ट्रिय बजारमा सफलतापूर्वक प्रवेश गरेका धेरै विश्वस्तरीय नेपाली आईटी कम्पनीहरूको उदय सहित कारकहरूको संयोजनबाट भएको हो।</p>

        <h3>क्षेत्रका मुख्य बुँदाहरू</h3>
        <ul>
          <li>कुल आईटी निर्यात: २० करोड डलर (२०२२-२३ बाट ४५% वृद्धि)</li>
          <li>आईटी कम्पनीहरूको संख्या: १,२००+ दर्ता</li>
          <li>प्रत्यक्ष रोजगारी: ८५,०००+ पेशेवरहरू</li>
          <li>मुख्य निर्यात गन्तव्यहरू: अमेरिका (४०%), युरोप (३५%), एसिया (२५%)</li>
          <li>मुख्य सेवाहरू: सफ्टवेयर विकास, डिजिटल मार्केटिङ, डाटा एनालिटिक्स</li>
        </ul>

        <blockquote>
          <p>"नेपालको आईटी क्षेत्र अब केवल आउटसोर्सिङको बारेमा मात्र छैन। हामी विश्वव्यापी रूपमा प्रतिस्पर्धा गर्ने नवाचार समाधान र उत्पादनहरू विकास गरिरहेका छौं। हाम्रो युवा, प्रतिभाशाली कार्यबल हाम्रो सबैभन्दा ठूलो सम्पत्ति हो।"</p>
          <cite>सुनिल मानन्धर, अध्यक्ष, नेपाल सफ्टवेयर संघ</cite>
        </blockquote>

        <p>सरकारले २०३० सम्ममा २ लाख आईटी रोजगारी सिर्जना गर्ने लक्ष्यका साथ काठमाडौं, पोखरा र चितवनमा तीनवटा नयाँ आईटी पार्क स्थापना गर्ने योजना घोषणा गरेको छ। दक्ष कार्यबल र प्रतिस्पर्धी लागतबाट आकर्षित भएर धेरै अन्तर्राष्ट्रिय कम्पनीहरूले नेपालमा विकास केन्द्रहरू स्थापना गरेका छन्।</p>`
      },
      category: 'business',
      author: {
        name: 'Anita Gurung',
        title: 'Technology & Business Correspondent',
        avatar: 'assets/images/authors/anita-gurung.jpg'
      },
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=450&fit=crop',
      imageCaption: {
        en: 'IT professionals working at a tech company in Kathmandu',
        ne: 'काठमाडौंको एक प्रविधि कम्पनीमा काम गर्ने आईटी पेशेवरहरू'
      },
      publishDate: new Date(Date.now() - 7 * 60 * 60 * 1000),
      readingTime: 5,
      tags: ['nepal', 'technology', 'IT', 'export'],
      trending: true
    },
    {
      id: 'article-3',
      title: {
        en: "Stock Market Reaches All-Time High Amid Economic Recovery",
        ne: "आर्थिक सुधारका बीच शेयर बजार सर्वकालीन उच्चमा पुग्यो"
      },
      excerpt: {
        en: "Major indices surge as investors show confidence in the ongoing economic recovery and corporate earnings growth.",
        ne: "चलिरहेको आर्थिक सुधार र कर्पोरेट आम्दानी वृद्धिमा लगानीकर्ताहरूले विश्वास देखाएपछि प्रमुख सूचकांकहरू बढेका छन्।"
      },
      category: 'business',
      author: {
        name: 'Emily Zhang',
        title: 'Financial Analyst'
      },
      image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 8 * 60 * 60 * 1000),
      readingTime: 5,
      tags: ['stocks', 'economy', 'finance', 'markets'],
      trending: false,
      featured: false
    },
    {
      id: 'article-4',
      title: {
        en: "New Archaeological Discovery Rewrites Ancient History",
        ne: "नयाँ पुरातत्व खोजले प्राचीन इतिहासलाई पुनर्लेखन गर्छ"
      },
      excerpt: {
        en: "Archaeologists uncover 5,000-year-old civilization that challenges our understanding of early human development.",
        ne: "पुरातत्वविद्हरूले ५,००० वर्ष पुरानो सभ्यता पत्ता लगाए जसले प्रारम्भिक मानव विकासको हाम्रो बुझाइलाई चुनौती दिन्छ।"
      },
      category: 'national',
      author: {
        name: 'Dr. Priya Sharma',
        title: 'Archaeology Correspondent'
      },
      image: './assets/images/history.jpg',
      publishDate: new Date(Date.now() - 12 * 60 * 60 * 1000),
      readingTime: 7,
      tags: ['archaeology', 'history', 'discovery', 'civilization'],
      trending: false,
      featured: false
    },
    {
      id: 'article-5',
      title: {
        en: "Celebrity Couple Announces Surprise Wedding in Private Ceremony",
        ne: "सेलिब्रिटी जोडीले निजी समारोहमा आश्चर्यजनक विवाहको घोषणा गरे"
      },
      excerpt: {
        en: "Hollywood stars surprise fans with intimate wedding ceremony attended by close family and friends only.",
        ne: "हलिउड ताराहरूले नजिकका परिवार र साथीहरू मात्र उपस्थित भएको घनिष्ठ विवाह समारोहले प्रशंसकहरूलाई आश्चर्यमा पारे।"
      },
      category: 'entertainment',
      author: {
        name: 'Lisa Thompson',
        title: 'Entertainment Reporter'
      },
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 16 * 60 * 60 * 1000),
      readingTime: 3,
      tags: ['celebrity', 'wedding', 'entertainment', 'hollywood'],
      trending: true,
      featured: false
    },
    {
      id: 'article-6',
      title: {
        en: "Space Mission Successfully Lands on Mars, Begins Scientific Research",
        ne: "अन्तरिक्ष मिसन सफलतापूर्वक मंगल ग्रहमा अवतरण, वैज्ञानिक अनुसन्धान सुरु"
      },
      excerpt: {
        en: "International space mission achieves historic milestone with successful Mars landing and deployment of research equipment.",
        ne: "अन्तर्राष्ट्रिय अन्तरिक्ष मिसनले सफल मंगल अवतरण र अनुसन्धान उपकरणको तैनातीसँगै ऐतिहासिक कोसेढुङ्गा हासिल गर्यो।"
      },
      category: 'technology',
      author: {
        name: 'Dr. Robert Kim',
        title: 'Space Correspondent'
      },
      image: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 20 * 60 * 60 * 1000),
      readingTime: 9,
      tags: ['space', 'mars', 'science', 'exploration'],
      trending: false,
      featured: false
    },
    {
      id: 'article-7',
      title: {
        en: "Government Announces Major Infrastructure Development Plan",
        ne: "सरकारले प्रमुख पूर्वाधार विकास योजनाको घोषणा गर्यो"
      },
      excerpt: {
        en: "Ambitious $50 billion infrastructure plan aims to modernize transportation, energy, and digital networks across the country.",
        ne: "महत्वाकांक्षी ५० बिलियन डलरको पूर्वाधार योजनाले देशभरका यातायात, ऊर्जा र डिजिटल नेटवर्कहरूलाई आधुनिकीकरण गर्ने लक्ष्य राखेको छ।"
      },
      category: 'national',
      author: {
        name: 'David Johnson',
        title: 'Political Reporter'
      },
      image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      readingTime: 6,
      tags: ['infrastructure', 'government', 'development', 'economy'],
      trending: false,
      featured: false
    },
    {
      id: 'article-8',
      title: {
        en: "Olympic Games Set New Viewership Records Worldwide",
        ne: "ओलम्पिक खेलहरूले विश्वव्यापी रूपमा नयाँ दर्शक संख्याको रेकर्ड बनायो"
      },
      excerpt: {
        en: "This year's Olympic Games attract over 4 billion viewers globally, making it the most-watched sporting event in history.",
        ne: "यस वर्षको ओलम्पिक खेलहरूले विश्वव्यापी रूपमा ४ बिलियनभन्दा बढी दर्शकहरूलाई आकर्षित गर्यो, जसले यसलाई इतिहासको सबैभन्दा धेरै हेरिने खेल कार्यक्रम बनायो।"
      },
      category: 'sports',
      author: {
        name: 'Anna Martinez',
        title: 'Sports Journalist'
      },
      image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=250&fit=crop',
      publishDate: new Date(Date.now() - 28 * 60 * 60 * 1000),
      readingTime: 4,
      tags: ['olympics', 'sports', 'records', 'viewership'],
      trending: true,
      featured: false
    }
  ]
};

// Enhanced comments data with advanced features
const commentsData = {
  'featured-1': [
    {
      id: 'comment-1',
      name: 'John Smith',
      email: 'john@example.com',
      website: 'https://johnsmith.com',
      text: 'This is a groundbreaking agreement! Finally, world leaders are taking concrete action on climate change.',
      date: new Date(Date.now() - 30 * 60 * 1000),
      approved: true,
      likes: 15,
      dislikes: 2,
      replies: [
        {
          id: 'reply-1',
          name: 'Sarah Johnson',
          email: 'sarah@example.com',
          text: 'I completely agree! This gives me hope for the future.',
          date: new Date(Date.now() - 25 * 60 * 1000),
          approved: true,
          likes: 8,
          dislikes: 0,
          parentId: 'comment-1'
        }
      ],
      avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=0d8abc&color=fff',
      location: 'New York, USA',
      verified: true
    },
    {
      id: 'comment-2',
      name: 'Maria Garcia',
      email: 'maria@example.com',
      website: '',
      text: 'I hope this agreement will be properly implemented. We\'ve seen too many promises broken in the past.',
      date: new Date(Date.now() - 45 * 60 * 1000),
      approved: true,
      likes: 23,
      dislikes: 5,
      replies: [],
      avatar: 'https://ui-avatars.com/api/?name=Maria+Garcia&background=e74c3c&color=fff',
      location: 'Madrid, Spain',
      verified: false
    },
    {
      id: 'comment-3',
      name: 'Dr. Ahmed Hassan',
      email: 'ahmed@university.edu',
      website: 'https://university.edu/ahmed',
      text: 'As an environmental scientist, I can say this agreement addresses many critical issues we\'ve been researching. The 50% reduction target is ambitious but achievable with proper implementation.',
      date: new Date(Date.now() - 60 * 60 * 1000),
      approved: true,
      likes: 45,
      dislikes: 1,
      replies: [
        {
          id: 'reply-2',
          name: 'Climate Activist',
          email: 'activist@greenworld.org',
          text: 'Thank you for your expert perspective, Dr. Hassan. What specific measures do you think will be most effective?',
          date: new Date(Date.now() - 50 * 60 * 1000),
          approved: true,
          likes: 12,
          dislikes: 0,
          parentId: 'comment-3'
        },
        {
          id: 'reply-3',
          name: 'Dr. Ahmed Hassan',
          email: 'ahmed@university.edu',
          text: 'Great question! I believe the technology sharing agreements and the $100 billion fund will be game-changers, especially for developing nations.',
          date: new Date(Date.now() - 40 * 60 * 1000),
          approved: true,
          likes: 18,
          dislikes: 0,
          parentId: 'comment-3'
        }
      ],
      avatar: 'https://ui-avatars.com/api/?name=Ahmed+Hassan&background=27ae60&color=fff',
      location: 'Cairo, Egypt',
      verified: true,
      badge: 'Expert'
    }
  ],
  'breaking-2': [
    {
      id: 'comment-tech-1',
      name: 'Tech Enthusiast',
      email: 'tech@example.com',
      website: 'https://techblog.com',
      text: 'This breakthrough in solar technology is exactly what we need! The 300% efficiency increase could revolutionize renewable energy adoption worldwide.',
      date: new Date(Date.now() - 20 * 60 * 1000),
      approved: true,
      likes: 32,
      dislikes: 1,
      replies: [
        {
          id: 'reply-tech-1',
          name: 'Solar Engineer',
          email: 'engineer@solar.com',
          text: 'As someone working in the solar industry, I can confirm this technology addresses our biggest efficiency challenges. Exciting times ahead!',
          date: new Date(Date.now() - 15 * 60 * 1000),
          approved: true,
          likes: 18,
          dislikes: 0,
          parentId: 'comment-tech-1'
        }
      ],
      avatar: 'https://ui-avatars.com/api/?name=Tech+Enthusiast&background=3498db&color=fff',
      location: 'Silicon Valley, USA',
      verified: false
    }
  ],
  'breaking-1': [
    {
      id: 'comment-trade-1',
      name: 'Economic Analyst',
      email: 'analyst@economics.org',
      website: 'https://globaleconomics.org',
      text: 'This trade agreement could be a game-changer for global commerce. The 30% tariff reduction alone will significantly boost international trade volumes.',
      date: new Date(Date.now() - 35 * 60 * 1000),
      approved: true,
      likes: 28,
      dislikes: 3,
      replies: [],
      avatar: 'https://ui-avatars.com/api/?name=Economic+Analyst&background=2ecc71&color=fff',
      location: 'London, UK',
      verified: true,
      badge: 'Economist'
    },
    {
      id: 'comment-trade-2',
      name: 'Small Business Owner',
      email: 'owner@smallbiz.com',
      website: '',
      text: 'As a small business owner who exports products internationally, I\'m hopeful this agreement will reduce the bureaucratic hurdles we face daily.',
      date: new Date(Date.now() - 50 * 60 * 1000),
      approved: true,
      likes: 15,
      dislikes: 0,
      replies: [
        {
          id: 'reply-trade-1',
          name: 'Trade Consultant',
          email: 'consultant@trade.com',
          text: 'The streamlined customs procedures mentioned in the agreement should definitely help small businesses like yours. Great news for entrepreneurs!',
          date: new Date(Date.now() - 40 * 60 * 1000),
          approved: true,
          likes: 8,
          dislikes: 0,
          parentId: 'comment-trade-2'
        }
      ],
      avatar: 'https://ui-avatars.com/api/?name=Small+Business+Owner&background=e74c3c&color=fff',
      location: 'Toronto, Canada',
      verified: false
    }
  ]
};

// Data management functions
const DataManager = {
  // Get breaking news
  getBreakingNews() {
    return newsData.breakingNews;
  },
  
  // Get featured article
  getFeaturedArticle() {
    return newsData.featuredArticle;
  },
  
  // Get articles by category
  getArticlesByCategory(category = 'all', limit = null) {
    let articles = newsData.articles;
    
    if (category !== 'all') {
      articles = articles.filter(article => article.category === category);
    }
    
    if (limit) {
      articles = articles.slice(0, limit);
    }
    
    return articles;
  },
  
  // Get trending articles
  getTrendingArticles(limit = null) {
    const trendingArticles = newsData.articles.filter(article => article.trending);
    return limit ? trendingArticles.slice(0, limit) : trendingArticles;
  },
  
  // Get latest articles
  getLatestArticles(limit = 12) {
    return newsData.articles
      .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
      .slice(0, limit);
  },
  
  // Get article by ID
  getArticleById(id) {
    if (id === newsData.featuredArticle.id) {
      return newsData.featuredArticle;
    }
    return newsData.articles.find(article => article.id === id);
  },
  
  // Get related articles
  getRelatedArticles(articleId, limit = 3) {
    const article = this.getArticleById(articleId);
    if (!article) return [];
    
    return newsData.articles
      .filter(a => a.id !== articleId && a.category === article.category)
      .slice(0, limit);
  },
  
  // Get comments for article
  getComments(articleId) {
    return commentsData[articleId] || [];
  },

  // Add comment
  addComment(articleId, comment) {
    if (!commentsData[articleId]) {
      commentsData[articleId] = [];
    }

    const newComment = {
      id: `comment-${Date.now()}`,
      ...comment,
      date: new Date(),
      approved: true,
      likes: 0,
      dislikes: 0,
      replies: [],
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.name)}&background=random&color=fff`,
      verified: false
    };

    commentsData[articleId].unshift(newComment);
    return newComment;
  },

  // Add reply to comment
  addReply(articleId, commentId, reply) {
    const comments = commentsData[articleId];
    if (!comments) return null;

    const comment = comments.find(c => c.id === commentId);
    if (!comment) return null;

    const newReply = {
      id: `reply-${Date.now()}`,
      ...reply,
      date: new Date(),
      approved: true,
      likes: 0,
      dislikes: 0,
      parentId: commentId,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(reply.name)}&background=random&color=fff`
    };

    if (!comment.replies) {
      comment.replies = [];
    }

    comment.replies.push(newReply);
    return newReply;
  },

  // Like/Unlike comment
  toggleCommentLike(articleId, commentId, isReply = false, replyId = null) {
    const comments = commentsData[articleId];
    if (!comments) return false;

    if (isReply && replyId) {
      // Handle reply like
      const comment = comments.find(c => c.id === commentId);
      if (!comment || !comment.replies) return false;

      const reply = comment.replies.find(r => r.id === replyId);
      if (!reply) return false;

      reply.likes = (reply.likes || 0) + 1;
      return true;
    } else {
      // Handle comment like
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return false;

      comment.likes = (comment.likes || 0) + 1;
      return true;
    }
  },

  // Dislike comment
  toggleCommentDislike(articleId, commentId, isReply = false, replyId = null) {
    const comments = commentsData[articleId];
    if (!comments) return false;

    if (isReply && replyId) {
      // Handle reply dislike
      const comment = comments.find(c => c.id === commentId);
      if (!comment || !comment.replies) return false;

      const reply = comment.replies.find(r => r.id === replyId);
      if (!reply) return false;

      reply.dislikes = (reply.dislikes || 0) + 1;
      return true;
    } else {
      // Handle comment dislike
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return false;

      comment.dislikes = (comment.dislikes || 0) + 1;
      return true;
    }
  },

  // Get comment statistics
  getCommentStats(articleId) {
    const comments = commentsData[articleId] || [];
    let totalComments = comments.length;
    let totalReplies = 0;

    comments.forEach(comment => {
      if (comment.replies) {
        totalReplies += comment.replies.length;
      }
    });

    return {
      totalComments,
      totalReplies,
      totalInteractions: totalComments + totalReplies
    };
  },
  
  // Search articles
  searchArticles(query, category = 'all') {
    const searchTerm = query.toLowerCase();
    let articles = [...newsData.articles];

    // Include featured article in search
    if (newsData.featuredArticle) {
      articles.unshift(newsData.featuredArticle);
    }

    // Filter by category if specified
    if (category !== 'all') {
      articles = articles.filter(article => article.category === category);
    }

    // Search in title, excerpt, content, tags, and author
    const results = articles.filter(article => {
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const title = article.title[currentLang].toLowerCase();
      const excerpt = article.excerpt[currentLang].toLowerCase();
      const tags = article.tags ? article.tags.join(' ').toLowerCase() : '';
      const author = article.author ? article.author.name.toLowerCase() : '';

      // Also search in content if available
      let content = '';
      if (article.content && article.content[currentLang]) {
        // Remove HTML tags for searching
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = article.content[currentLang];
        content = (tempDiv.textContent || tempDiv.innerText || '').toLowerCase();
      }

      return title.includes(searchTerm) ||
             excerpt.includes(searchTerm) ||
             content.includes(searchTerm) ||
             tags.includes(searchTerm) ||
             author.includes(searchTerm);
    });

    // Remove duplicates (in case featured article is also in articles array)
    const uniqueResults = results.filter((article, index, self) =>
      index === self.findIndex(a => a.id === article.id)
    );

    // Sort by relevance (title matches first, then excerpt, then content)
    return uniqueResults.sort((a, b) => {
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const aTitle = a.title[currentLang].toLowerCase();
      const bTitle = b.title[currentLang].toLowerCase();
      const aExcerpt = a.excerpt[currentLang].toLowerCase();
      const bExcerpt = b.excerpt[currentLang].toLowerCase();

      const aTitleMatch = aTitle.includes(searchTerm);
      const bTitleMatch = bTitle.includes(searchTerm);
      const aExcerptMatch = aExcerpt.includes(searchTerm);
      const bExcerptMatch = bExcerpt.includes(searchTerm);

      if (aTitleMatch && !bTitleMatch) return -1;
      if (!aTitleMatch && bTitleMatch) return 1;
      if (aExcerptMatch && !bExcerptMatch) return -1;
      if (!aExcerptMatch && bExcerptMatch) return 1;

      return 0;
    });
  }
};

// Export for global use
window.DataManager = DataManager;
window.newsData = newsData;
