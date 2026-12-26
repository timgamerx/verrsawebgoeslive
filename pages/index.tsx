import React, { useState, useEffect } from "react";
import { IoCheckmarkCircle, IoHelpCircle, IoArrowForward } from "react-icons/io5";
import Link from 'next/link';
import { useRouter } from 'next/router';
import SEO from '../components/SEO';
import Image from 'next/image'; 
import Head from 'next/head';
import { getActiveModerationExclusions } from '../lib/moderationExclusions';

export default function LandingPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [topCreators, setTopCreators] = useState<any[]>([]);
  const [loadingCreators, setLoadingCreators] = useState(true);
  const [trendingPosts, setTrendingPosts] = useState<any[]>([]);
  const [loadingTrending, setLoadingTrending] = useState(true);

  // Fetch top creators and trending posts
  useEffect(() => {
    const fetchTopCreators = async () => {
      try {
        setLoadingCreators(true);
        const { supabase } = await import('../components/supabase');
        const { excludedPostKeys, excludedUserIds } = await getActiveModerationExclusions();

        // Get top 8 creators by visible post count
        const { data, error } = await supabase
          .from('posts')
          .select('id, post_type, user_id')
          .not('user_id', 'is', null)
          .eq('published', true);
        if (error) throw error;

        const creatorMap = new Map<string, number>();
        data?.forEach((post: any) => {
          const userId = String(post.user_id || '');
          if (!userId || excludedUserIds.has(userId)) return;

          const postKey = `${post.id}_${post.post_type || 'article'}`;
          if (excludedPostKeys.has(postKey)) return;

          creatorMap.set(userId, (creatorMap.get(userId) || 0) + 1);
        });

        const topUserIds = Array.from(creatorMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([userId]) => userId);

        if (topUserIds.length === 0) {
          setTopCreators([]);
          setLoadingCreators(false);
          return;
        }

        const { data: profiles, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, username')
          .in('id', topUserIds);
        if (profileError) throw profileError;

        const visibleProfiles = (profiles || []).filter((profile: any) => !excludedUserIds.has(String(profile.id || '')));
        const creatorsWithCount = visibleProfiles.map((profile: any) => ({
          id: profile.id,
          name: profile.full_name || profile.username || 'Creator',
          img: profile.avatar_url || '/avatar.jpg',
          field: `${creatorMap.get(profile.id) || 0} posts`,
        })) || [];

        setTopCreators(creatorsWithCount);
      } catch (err) {
        console.error('Error fetching top creators:', err);
        setTopCreators([]);
      } finally {
        setLoadingCreators(false);
      }
    };


    const fetchTrendingPosts = async () => {
  try {
    setLoadingTrending(true);

    const { supabase } = await import("../components/supabase");

    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        title,
        content,
        description,
        cover_image_url,
        images, 
        thumbnail_url,
        video_url,
        category,
        view_count
      `)
      .order("view_count", { ascending: false })
      .limit(8);

    if (error) {
      console.error("Supabase error:", error);
      throw error;
    }

    console.log("Trending posts:", data);

    setTrendingPosts(data || []);
  } catch (err) {
    console.error("Error fetching trending posts:", err);
    setTrendingPosts([]);
  } finally {
    setLoadingTrending(false);
  }
};

    fetchTopCreators();
    fetchTrendingPosts();
  }, []);

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Content Creator",
      text: "Verrsa changed my life. I started earning from day one without needing thousands of followers. The platform truly supports emerging creators.",
      image: "/pixel4.jpg",
    },
    {
      name: "Michael Chen",
      role: "Podcast Host",
      text: "The monetization tools are incredible. I can finally focus on creating great content instead of worrying about reaching arbitrary follower thresholds.",
      image: "/podcast.jpg",
    },
    {
      name: "Amara Okafor",
      role: "Writer & Blogger",
      text: "As a creator from Nigeria, I love that Verrsa supports local payment methods. Getting paid is seamless and the 80% revenue share is unbeatable.",
      image: "/pixel9.jpg",
    },
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const features = [
    {
      title: "Post your articles easily",
      desc: "Publish your articles on Verrsa and let your pen do the talking while you earn real money.",
      img: "./post.jpg",
    },
    {
      title: "Earn from your contents",
      desc: "Create content, monetize and promote your contents, achieve a milestone and start earning.",
      img: "./earn.jpg",
    },
    {
      title: "Connect with likeminds",
      desc: "Verrsa gives you quick access to like minds and enable you communicate efficiently.",
      img: "./connect2.jpg",
    },
    {
      title: "Upload your podcasts",
      desc: "Our amazing features include uploading or hosting a podcast, talk show, etc.",
      img: "./podcast.jpg",
    },
    {
      title: "Keep track of your content",
      desc: "Monetize, promote, and keep track of your content progress on Verrsa.",
      img: "./track.jpg",
    },
  ];

  const faqs = [
    {
      question: "How can small creators earn without a large audience?",
      answer:
        "Verrsa enables creators to monetize from day one through gift-based monetization, article payments, and live stream donations. You don't need 1,000 subscribers or followers to start earning. Every piece of content you create can generate income.",
    },
    {
      question: "What percentage do creators earn from gifts?",
      answer:
        "Creators on Verrsa keep up to 80% of earnings from gifts and donations, with transparent payment processing. We believe in fair compensation for creators, which is why we maintain one of the highest creator revenue shares in the industry.",
    },
    {
      question: "Is Verrsa available globally?",
      answer:
        "Verrsa is a global platform available to creators everywhere. Creators can make payments and receive earnings seamlessly, with support for local payment methods that make transacting easy no matter where you are.",
    },
    {
      question: "How is Verrsa different from YouTube or TikTok?",
      answer:
        "Unlike YouTube's 1,000 subscriber and 4,000 watch hour requirements or TikTok's complex Creator Fund criteria, Verrsa lets creators earn immediately through direct payments, gifts, and content monetization with no minimum audience requirement. We're built specifically for every creators.",
    },
    {
      question: "What types of content can I create on Verrsa?",
      answer:
        "Verrsa supports articles, podcasts, live streaming, video content, and community posts. All content types can be monetized from day one, giving you multiple ways to earn and grow your audience.",
    },
    {
      question: "How quickly can I start earning on Verrsa?",
      answer:
        "You can work towards earning on Verrsa by creating valuable content, growing your audience, and engaging with the community. Publish articles, podcasts, videos, build communities, or host live broadcasts around your interests and creativity."
    },
    {
      question: "Does Verrsa work for micro-influencers?",
      answer:
        "Absolutely. Verrsa is designed specifically for micro-influencers and every creators. Whether you have 10 followers or 10,000, you can monetize your content effectively. Our platform values quality engagement over audience size.",
    },
    {
      question: "What payment methods does Verrsa support?",
      answer:
        "Verrsa supports multiple payment methods including bank transfers, mobile money, and digital wallets. We're constantly expanding our payment options to serve creators globally.",
    },
  ];

  const comparisons = [
    {
      platform: "YouTube",
      requirement: "1,000 subscribers + 4,000 watch hours",
      verrsaAdvantage: "No minimum audience required",
    },
    {
      platform: "TikTok",
      requirement: "10,000 followers for Creator Fund",
      verrsaAdvantage: "Earn from your first follower",
    },
    {
      platform: "Patreon",
      requirement: "Need existing audience elsewhere",
      verrsaAdvantage: "Built-in audience discovery",
    },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault() as void;
    
    if (!email) {
      setError("Please enter your email address");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      let data: any = {};
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        console.error('Unexpected response body:', text);
        throw new Error('Unexpected server response. Please try again.');
      }

      if (!res.ok) {
        setError(data.error || "Failed to subscribe. Please try again.");
        return;
      }

      setSubmitted(true);
      setSuccessMessage(data.message || "Thank you for subscribing!");
      setEmail("");
      
      // Reset form after 5 seconds
      setTimeout(() => {
        setSubmitted(false);
        setSuccessMessage("");
        setEmail("");
      }, 5000);
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      setError("Failed to subscribe. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      const params = new URLSearchParams(window.location.search);

      if (params.get("scrollTo") === "newsletter") {
        const timeout = setTimeout(() => {
          document.getElementById("newsletter")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });

          window.history.replaceState(null, "", "/");
        }, 3000);

        return () => clearTimeout(timeout);
      }
    }, []);

  return (
    <>
      <Head>
        <title>Verrsa - Create, Publish, Live, Earn</title>
        <meta
          name="google-site-verification"
          content="4WnVjWEkP5-rPUKeAW_xCSrOTq3VU3c2o9kPxfNbtVk"
        />
        <meta
          name="description"
          content="Verrsa is a creator platform for content creation and community
            building. Create and publish articles, podcasts, videos and posts,
            connect with communities, go live, grow your audience and monetize
            your creativity."
        />
        <meta
          property="og:title"
          content="Verrsa - Create, Publish, Live, Earn"
        />
        <meta
          property="og:description"
          content="Verrsa is a creator platform for content creation and community
            building. Create and publish articles, podcasts, videos and posts,
            connect with communities, go live, grow your audience and monetize
            your creativity."
        />
        <meta
          property="og:image"
          content="https://ik.imagekit.io/verrsa/verrsa-creators.jpg"
        />
      </Head>

      <SEO
        title="Verrsa - Create, Publish, Live, Earn"
        description="Verrsa is a creator platform for content creation and community
            building. Create and publish articles, podcasts, videos and posts,
            connect with communities, go live, grow your audience and monetize
            your creativity."
        keywords="creator platform, monetization, earn money online, articles, podcasts, live streaming, content creation, emerging creators, micro-influencers, social media, Verrsa, content creation, communities, community building, streaming, live streaming, live streaming platform, live streaming platforms, earn from videos, post videos, earn from videos, publish podcasts, earn from podcasts, write articles, earn from articles, creator monetization, creator platform, monetize without subscribers, live streaming Africa, creator earnings, YouTube alternative, micro influencer tools, gift-based monetization, emerging creators, creator platform Africa"
        url="https://verrsa.org"
        type="website"
        image="https://ik.imagekit.io/verrsa/verrsa-creators.jpg"
        publishedTime={new Date().toISOString()}
        modifiedTime={new Date().toISOString()}
        structuredData={{}}
      />
      <div style={styles.container}>
        <div style={styles.header}>
          <img
            src="/verrsa-logo.png"
            alt="Verrsa"
            style={styles.logo}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <button
            style={styles.signInButton}
            onClick={() => router.push("/auth")}
          >
            <span style={styles.signInButtonText}>Sign In</span>
          </button>
        </div>

        <div style={styles.heroSection}>
          <div style={styles.badge}>
            <span style={styles.badgeText}>
              Application is live on App Store and Playstore
            </span>
          </div>

          <div style={styles.appStoreBadges}>
            <a
              href="https://apps.apple.com/us/app/verrsa/id6756518229"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://ik.imagekit.io/te9biwxvl/app-store.png"
                alt="Download on App Store"
                style={{ ...styles.appStoreBadge, marginTop: "-2px" }}
              />
            </a>
            <a
              // href="https://play.google.com/store/apps/verrsa"
              href="https://play.google.com/store/apps/details?id=com.verrsaapp.verrsa"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                alt="Get it on Google Play"
                style={styles.playStoreBadge}
              />
            </a>
          </div>

          <h1
            className="max-w-[1000px] p-15 hidden md:block"
            style={styles.heroDesktopTitle}
          >
            Create, Publish, Go Live, and Earn
          </h1>
          <h1
            className="max-w-[400px] p-15 block md:hidden"
            style={styles.heroTitle}
          >
            Create, Publish, Go Live, and Earn
          </h1>
          <p style={styles.heroSubtitle}>
            Verrsa is a creator platform for content creation and community
            building. Create and publish articles, podcasts, videos and posts,
            connect with communities, go live, grow your audience and monetize
            your creativity.
          </p>

          {/* CTA Buttons */}
          <div style={styles.ctaContainer}>
            <button
              style={styles.primaryCta}
              onClick={() => router.push("/auth")}
            >
              <span style={styles.primaryCtaText}>Get Started</span>
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div style={styles.featuresSection}>
          <div style={styles.sectionBadge}>
            <span style={styles.sectionBadgeText}>FEATURES</span>
          </div>
          <h2 style={styles.sectionTitle}>Everything You Need to Succeed</h2>
          <div style={styles.featuresScroll}>
            {features.map((feature, idx) => (
              <div key={idx} style={styles.featureCard}>
                <img
                  src={feature.img}
                  alt={feature.title}
                  style={styles.featureImage}
                />
                <h3 style={styles.featureTitle}>{feature.title}</h3>
                <p style={styles.featureDesc}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Verrsa Creators */}
        <section className="bg-white py-10 mb-4">
          <h2 style={styles.sectionTitle}>Top Verrsa Creators</h2>

          <p className="text-gray-600 p-4 text-center max-w-2xl mx-auto">
            Here are some of our top creators who are making waves on Verrsa.
            You can be part of them with just few steps.
          </p>

          <div className="container mx-auto mt-8 px-4 sm:px-6 lg:px-8">
            {/* FIXED: Added grid-cols-2 for mobile, and grid-flow-row-dense so rows pack tightly */}
            <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-row-dense gap-6">
              {loadingCreators ? (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Loading creators...
                </div>
              ) : topCreators.length === 0 ? (
                /* CLEANED UP: Removed accidental grid layout classes from the error text wrapper */
                <div className="col-span-full text-center py-8 text-gray-500">
                  No creators found
                </div>
              ) : (
                topCreators.map((creator) => (
                  /* FIXED: row-span-2 creates the double-row height on mobile, drops back to single row on desktop */
                  <div
                    key={creator.id}
                    className="bg-blue-50 p-0 rounded-lg text-center flex flex-col justify-center row-span-2 md:row-span-1"
                  >
                    <Image
                      src={creator.img}
                      alt={creator.name}
                      width={200}
                      height={210}
                      className="mx-auto mb-4 rounded-lg object-cover"
                    />
                    <h3 className="text-xl font-medium text-black mb-1">
                      {creator.name}
                    </h3>
                    <p className="text-gray-600">{creator.field}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="bg-white py-10 mb-4">
          <h2 style={styles.sectionTitle}>Trending Contents</h2>
          <p className="text-gray-600 p-4 text-center max-w-2xl mx-auto">
            Discover the most popular and engaging content on Verrsa right now.
            See what&apos;s capturing the attention of our community.
          </p>
          <div className="container mx-auto mt-8 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {loadingTrending ? (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Loading trending contents...
                </div>
              ) : trendingPosts.length === 0 ? (
                <div className="col-span-full text-center py-8 text-gray-500">
                  No trending contents found
                </div>
              ) : (
                trendingPosts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-blue-50 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <Image
                      src={
                        post.cover_image_url ||
                        post.images?.[0]?.url ||
                        post.thumbnail_url ||
                        "/hero-image.jpg"
                      }
                      alt={post.title}
                      width={400}
                      height={250}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4">
                      <span className="text-xs text-cyan-600 font-medium">
                        {post.category || "General"}
                      </span>
                      <h3 className="text-lg font-regular tracking-tighter text-black mt-2 mb-2">
                        {post.title || post.content}
                      </h3>
                      <p className="text-gray-500 text-sm">
                        👁️ {post.view_count || 0} views
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="container mx-auto mt-16 px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-6 rounded-lg text-center max-w-3xl mx-auto relative">
              <h1 className="text-3xl font-semibold tracking-tighter text-black mb-28">
                Trusted by Content Creators
                <br />
                <span className="text-gray-500"> across the world</span>
              </h1>

              {/* Left Arrow */}
              <button
                onClick={prevTestimonial}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#00bfff] transition-colors text-3xl"
                aria-label="Previous testimonial"
              >
                ‹
              </button>

              {/* Right Arrow */}
              <button
                onClick={nextTestimonial}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#00bfff] transition-colors text-3xl"
                aria-label="Next testimonial"
              >
                ›
              </button>

              <Image
                src={testimonials[currentTestimonial].image}
                alt={testimonials[currentTestimonial].name}
                width={300}
                height={300}
                className="mx-auto mb-4 rounded-full"
              />
              <div className="text-2xl mb-4">⭐ ⭐ ⭐ ⭐ ⭐</div>
              <p className="text-gray-600 italic mb-4">
                &quot;{testimonials[currentTestimonial].text}&quot;
              </p>
              <h3 className="text-lg font-regular tracking-tighter text-black">
                - {testimonials[currentTestimonial].name},{" "}
                {testimonials[currentTestimonial].role}
              </h3>
            </div>
          </div>
        </section>

        <h1 className="hidden md:block flex justify-center items-center text-8xl font-semibold tracking-tighter text-gray-400 mb-[-108px] w-full text-center">
          Success Stories
        </h1>

        <h1 className="block md:hidden flex justify-center items-center text-5xl font-semibold tracking-tighter text-gray-400 mb-[-103px] w-full text-center">
          Success Stories
        </h1>

        {/* <div className="shadow-[0_10px_20px_rgba(0,0,0,0.15)] rounded-lg p-6 bg-white">
      </div>*/}

        <div className="h-px w-full bg-gray-300 shadow-lg box-shadow mt-24"></div>

        {/* Stats Section */}
        <div style={styles.statsSection}>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>80%</span>
            <span style={styles.statLabel}>Revenue Share</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statNumber}>$0</span>
            <span style={styles.statLabel}>Min. to Start</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statNumber}>Day 1</span>
            <span style={styles.statLabel}>Start Earning</span>
          </div>
        </div>

        {/* What is Verrsa Section */}
        <div style={styles.contentSection}>
          <div style={styles.sectionBadge}>
            <span style={styles.sectionBadgeText}>ABOUT VERRSA</span>
          </div>
          <h2 style={styles.sectionTitle}>What is Verrsa?</h2>
          <p style={styles.sectionText}>
            Verrsa is a creator platform for content creation and community
            building.
          </p>
          <p style={styles.sectionText}>
            Verrsa brings together writing, podcasts, video, live streaming, and
            communities in one platform.
          </p>
          <p style={styles.sectionText}>
            At Verrsa, we empower emerging creators, micro-influencers, corps
            members, university and senior secondary school students, small and
            micro businesses, entrepreneurs, Gen Zs and young adults with the
            tools and opportunities to understand how to grow their audiences
            and monetize their creativity.
          </p>
          <p style={styles.sectionText}>
            Featuring AI-powered tools to simplify content creation, inspire
            creativity, and help creators bring their ideas to life.
          </p>
          <p style={styles.sectionText}>
            VerrsaCoin - The reward coin for Verrsa creators and communities.
            Earn it by posting and engaging, withdraw or spend it to support the
            creators you love.
          </p>
          <p style={styles.sectionText}>
            Verrsa is where you can document your journey, discover useful
            information and spend your time on content that goes beyond viral
            memes and entertainment alone
          </p>
        </div>

        {/* Who is Verrsa for Section */}
        <div style={styles.contentSection}>
          <div style={styles.sectionBadge}>
            <span style={styles.sectionBadgeText}>FOR CREATORS</span>
          </div>
          <h2 style={styles.sectionTitle}>Who is Verrsa for?</h2>
          <div style={styles.audienceList}>
            <div style={styles.audienceItem}>
              <div style={styles.iconCircle}>
                <IoCheckmarkCircle size={24} color="#0EA5E9" />
              </div>
              <p style={styles.audienceText}>
                <strong style={styles.audienceBold}>Creators</strong> who want
                to monetize without 1,000 subscribers
              </p>
            </div>
            <div style={styles.audienceItem}>
              <div style={styles.iconCircle}>
                <IoCheckmarkCircle size={24} color="#0EA5E9" />
              </div>
              <p style={styles.audienceText}>
                <strong style={styles.audienceBold}>Micro-Influencers</strong>{" "}
                looking for fair revenue sharing and direct payments
              </p>
            </div>
            <div style={styles.audienceItem}>
              <div style={styles.iconCircle}>
                <IoCheckmarkCircle size={24} color="#0EA5E9" />
              </div>
              <p style={styles.audienceText}>
                <strong style={styles.audienceBold}>Creators</strong> needing
                localized payment methods and regional support
              </p>
            </div>
            <div style={styles.audienceItem}>
              <div style={styles.iconCircle}>
                <IoCheckmarkCircle size={24} color="#0EA5E9" />
              </div>
              <p style={styles.audienceText}>
                <strong style={styles.audienceBold}>
                  Writers & Podcasters
                </strong>{" "}
                who want to earn from articles and audio content
              </p>
            </div>
            <div style={styles.audienceItem}>
              <div style={styles.iconCircle}>
                <IoCheckmarkCircle size={24} color="#0EA5E9" />
              </div>
              <p style={styles.audienceText}>
                <strong style={styles.audienceBold}>Live Streamers</strong>{" "}
                seeking gift-based monetization and real-time earnings
              </p>
            </div>
          </div>
        </div>

        {/* How Verrsa Works Section */}
        <div style={styles.contentSection}>
          <div style={styles.sectionBadge}>
            <span style={styles.sectionBadgeText}>HOW IT WORKS</span>
          </div>
          <h2 style={styles.sectionTitle}>
            How Does Verrsa Monetization Work?
          </h2>
          <div style={styles.stepsList}>
            <div style={styles.stepItem}>
              <div style={styles.stepNumber}>
                <span style={styles.stepNumberText}>1</span>
              </div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Create Your Content</h3>
                <p style={styles.stepDesc}>
                  Publish articles, upload podcasts, or go live. All content
                  types are monetizable from the start.
                </p>
              </div>
            </div>
            <div style={styles.stepItem}>
              <div style={styles.stepNumber}>
                <span style={styles.stepNumberText}>2</span>
              </div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Earn Immediately</h3>
                <p style={styles.stepDesc}>
                  Receive gifts during live streams, earn from article views,
                  and get direct support from your audience. No minimum
                  followers needed.
                </p>
              </div>
            </div>
            <div style={styles.stepItem}>
              <div style={styles.stepNumber}>
                <span style={styles.stepNumberText}>3</span>
              </div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Keep 80% of Earnings</h3>
                <p style={styles.stepDesc}>
                  Verrsa creators keep up to 80% of their earnings. We believe
                  in fair compensation for your work.
                </p>
              </div>
            </div>
            <div style={styles.stepItem}>
              <div style={styles.stepNumber}>
                <span style={styles.stepNumberText}>4</span>
              </div>
              <div style={styles.stepContent}>
                <h3 style={styles.stepTitle}>Withdraw Anytime</h3>
                <p style={styles.stepDesc}>
                  Get your earnings through bank transfer, mobile money, or
                  digital wallets with flexible withdrawal options.
                </p>
              </div>
            </div>

            {/* <div style={styles.stepItem}>
            <div style={styles.stepNumber}>
              <span style={styles.stepNumberText}>5</span>
            </div>
            <div style={styles.stepContent}>
              <h3 style={styles.stepTitle}>Browse contents from creators</h3>
              <p style={styles.stepDesc}>
                Get to see many creative contents from various creators ranging from podcast, article and so on.
              </p>
            </div>
          </div>

          <div style={styles.stepItem}>
            <div style={styles.stepNumber}>
              <span style={styles.stepNumberText}>6</span>
            </div>
            <div style={styles.stepContent}>
              <h3 style={styles.stepTitle}>Connect with other creators</h3>
              <p style={styles.stepDesc}>
                Connect and collaborate with other creators on Verrsa to grow your network and opportunities.
              </p>
            </div>
          </div> */}
          </div>
        </div>

        {/* Comparison Section 
      <div style={styles.contentSection}>
        <div style={styles.sectionBadge}>
          <span style={styles.sectionBadgeText}>COMPARISON</span>
        </div>
        <h2 style={styles.sectionTitle}>Verrsa vs Other Platforms</h2>
        <p style={styles.sectionSubtext}>
          See how Verrsa compares to other creator platforms when it comes to
          monetization requirements:
        </p>
        <div style={styles.comparisonTable}>
          {comparisons.map((comp, idx) => (
            <div key={idx} style={styles.comparisonRow}>
              <div style={styles.comparisonPlatform}>
                <span style={styles.comparisonPlatformName}>
                  {comp.platform}
                </span>
                <span style={styles.comparisonRequirement}>
                  {comp.requirement}
                </span>
              </div>
              <IoArrowForward size={20} color="#0EA5E9" style={styles.comparisonArrow} />
              <div style={styles.comparisonVerrsa}>
                <div style={styles.comparisonVerrsaBadge}>
                  <span style={styles.comparisonVerrsaLabel}>Verrsa</span>
                </div>
                <span style={styles.comparisonAdvantage}>
                  {comp.verrsaAdvantage}
                </span>
              </div>
            </div>
          ))}
        </div> 

      </div> */}

        {/* Sign Up Section */}
        <section
          id="newsletter"
          className="relative bg-cyan-700 py-14 mt-15 mb-8 rounded-lg mx-4 md:mx-20 lg:mx-32 overflow-hidden"
        >
          {/* Decorative corner images inside the bg */}
          <div className="absolute bottom-0 left-0 w-24 h-24 md:w-32 md:h-40 z-0">
            <Image
              src="/pngwing.com.png"
              alt="decor-left"
              width={128}
              height={128}
              className="object-cover"
            />
          </div>
          <div className="absolute bottom-0 right-0 w-24 h-24 md:w-32 md:h-40 z-0 transform scale-x-[-1]">
            <Image
              src="/pngwing.com.png"
              alt="decor-right"
              width={128}
              height={128}
              className="object-cover"
            />
          </div>

          <div className="container relative z-10 mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold tracking-tighter text-white mb-1">
              Ready to get onboard with us?
            </h2>
            <p className="text-gray-200 max-w-2xl mx-auto mb-6">
              Step into a world of possibilities where your creativity, passion,
              and ideas find the platform they deserve.
            </p>
            <button
              onClick={() => router.push("/auth")}
              className="bg-cyan-400 text-white px-6 py-3 rounded-lg hover:bg-cyan-500"
            >
              Get Started
            </button>
          </div>

          {/* Newsletter Section */}
          <div style={styles.newsletterSection}>
            <h3 style={styles.newsletterTitle}>Stay Ahead with Verrsa</h3>
            <p style={styles.newsletterSubtitle}>
              Join our newsletter for creator tips, platform updates, and
              insights on writing, podcasting, video, and community growth.
            </p>

            <form style={styles.newsletterForm} onSubmit={handleSubmit}>
              {error && <div style={styles.errorMessage}>{error}</div>}
              {successMessage && (
                <div style={styles.successMessage}>{successMessage}</div>
              )}

              <input
                type="email"
                style={styles.emailInput}
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitted || loading}
                required
              />
              <button
                type="submit"
                style={{
                  ...styles.subscribeButton,
                  ...(submitted && styles.subscribeButtonDisabled),
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
                disabled={submitted || loading}
              >
                {loading
                  ? "Subscribing..."
                  : submitted
                    ? "Thank you!"
                    : "Subscribe"}
              </button>
            </form>
          </div>
        </section>

        {/* FAQ Section */}
        <div style={styles.faqSection}>
          <div style={styles.sectionBadge}>
            <span style={styles.sectionBadgeText}>FAQ</span>
          </div>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>
          <p style={styles.sectionSubtext}>
            Everything you need to know about monetizing your content on Verrsa
          </p>
          {faqs.map((faq, idx) => (
            <div key={idx} style={styles.faqItem}>
              <div style={styles.faqQuestion}>
                <IoHelpCircle size={22} color="#0EA5E9" />
                <h3 style={styles.faqQuestionText}>{faq.question}</h3>
              </div>
              <p style={styles.faqAnswer}>{faq.answer}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p
            style={{
              fontWeight: "500",
              color: "#000",
              marginLeft: 17,
              padding: "8px",
              marginTop: -30,
            }}
          >
            COMPANY
          </p>

          <div
            style={{
              marginTop: -10,
              marginLeft: 20,
              padding: "8px",
              flexDirection: "row",
              justifyContent: "space-between",
              display: "flex",
            }}
          >
            <Link
              href="/terms"
              style={{ color: "#6b6a6a", fontWeight: "400", fontSize: 14 }}
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              style={{
                color: "#6b6a6a",
                marginLeft: 10,
                fontWeight: "400",
                fontSize: 14,
              }}
            >
              Privacy Policy
            </Link>
          </div>

          <div
            style={{
              marginLeft: 20,
              padding: "8px",
              marginTop: -12,
              flexDirection: "row",
              justifyContent: "space-between",
              display: "flex",
            }}
          >
            <Link
              href="/community-guidelines"
              style={{ color: "#6b6a6a", fontWeight: "400", fontSize: 14 }}
            >
              Community Guidelines
            </Link>
            <a
              href="mailto:hello@verrsa.org"
              style={{
                color: "#6b6a6a",
                marginLeft: 10,
                fontWeight: "400",
                fontSize: 14,
              }}
            >
              Contact Us
            </a>
          </div>

          <div
            style={{
              marginTop: -10,
              marginLeft: 20,
              padding: "8px",
              flexDirection: "row",
              justifyContent: "space-between",
              display: "flex",
            }}
          >
            <Link
              href="#"
              style={{ color: "#6b6a6a", fontWeight: "400", fontSize: 14 }}
            >
              About Us
            </Link>
          </div>

          <p
            style={{
              marginLeft: 20,
              color: "#6b6a6a",
              fontWeight: "400",
              fontSize: 12,
              padding: "8px",
            }}
          >
            © {new Date().getFullYear()} Verrsa Technology Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#FFFFFF",
    fontFamily: "'Instrument Sans', sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#dcf6ff",
    padding: "20px 40px",
    borderBottom: "1px solid rgba(0, 0, 0, 0.05)",
    position: "sticky" as const,
    top: 0,
    marginBottom: 0,
    zIndex: 100,
  } as React.CSSProperties,
  logo: {
    width: "100px",
    height: "35px",
    objectFit: "contain" as const,
  } as React.CSSProperties,
  signInButton: {
    backgroundColor: "#00bfff",
    padding: "12px 24px",
    borderRadius: "8px",
    border: "none",
    marginRight: "-10px",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)",
    transition: "all 0.2s ease",
  },
  signInButtonText: {
    color: "#fff",
    fontSize: "15px",
    fontWeight: "500",
    fontFamily: "'Instrument Sans', sans-serif",
  },
  heroSection: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    backgroundColor: "#dcf6ff",
    padding: "80px 20px",
  } as React.CSSProperties,
  badge: {
    backgroundColor: "#F0F9FF",
    border: "1px solid #BAE6FD",
    borderRadius: "9999px",
    padding: "8px 20px",
    marginBottom: "32px",
    boxShadow: "0 2px 8px rgba(14, 165, 233, 0.1)",
  },
  badgeText: {
    letterSpacing: -0.6,
    fontSize: "15px",
    fontWeight: "400",
    color: "#0369A1",
    textAlign: "center" as const,
  } as React.CSSProperties,
  appStoreBadges: {
    display: "flex",
    gap: "16px",
    marginBottom: "44px",
  },
  appStoreBadge: {
    width: "153px",
    height: "55px",
    borderRadius: "8px",
  },
  playStoreBadge: {
    width: "153px",
    height: "50px",
    borderRadius: "8px",
  },
  heroDesktopTitle: {
    letterSpacing: -2.0,
    fontSize: "65px",
    fontWeight: "500",
    color: "#0F172A",
    textAlign: "center" as const,
    marginBottom: "14px",
    lineHeight: "56px",
  } as React.CSSProperties,
  heroTitle: {
    letterSpacing: -2.0,
    fontSize: "45px",
    fontWeight: "500",
    color: "#0F172A",
    textAlign: "center" as const,
    marginBottom: "7px",
    lineHeight: "50px",
  } as React.CSSProperties,
  heroSubtitle: {
    letterSpacing: -0.6,
    fontSize: "18px",
    fontWeight: "300",
    color: "#475569",
    textAlign: "center" as const,
    maxWidth: "750px",
    lineHeight: "26px",
    marginBottom: "48px",
  } as React.CSSProperties,
  ctaContainer: {
    display: "flex",
    gap: "16px",
    marginTop: "8px",
  },
  primaryCta: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px 32px",
    borderRadius: "12px",
    backgroundColor: "#00bfff",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(14, 165, 233, 0.3)",
    transition: "all 0.2s ease",
  },
  primaryCtaText: {
    color: "#fff",
    fontSize: "18px",
    fontWeight: "500",
    letterSpacing: "0.2px",
    fontFamily: "'Instrument Sans', sans-serif",
  },
  statsSection: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    margin: "48px 40px",
    padding: "32px",
    borderRadius: "24px",
    boxShadow: "0 4px 24px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(14, 165, 233, 0.1)",
  },
  statItem: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    flex: 1,
  } as React.CSSProperties,
  statNumber: {
    fontSize: "48px",
    fontWeight: "600",
    color: "#0EA5E9",
    letterSpacing: "-1px",
    marginBottom: "4px",
  },
  statLabel: {
    fontSize: "13px",
    fontWeight: "400",
    color: "#64748B",
    textAlign: "center" as const,
  } as React.CSSProperties,
  statDivider: {
    width: "1px",
    height: "40px",
    backgroundColor: "#E2E8F0",
  },
  contentSection: {
    backgroundColor: "#FFFFFF",
    margin: "0 40px 32px",
    padding: "48px",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
    border: "1px solid rgba(0, 0, 0, 0.04)",
  },
  sectionBadge: {
    margin: "0 auto 16px",
    backgroundColor: "#F0F9FF",
    padding: "8px 16px",
    borderRadius: "20px",
    border: "1px solid #BAE6FD",
    textAlign: "center" as const,
    width: "fit-content",
    display: "flex",
    justifyContent: "center",
  } as React.CSSProperties,
  sectionBadgeText: {
    fontSize: "11px",
    fontWeight: "400",
    color: "#0284C7",
    letterSpacing: "1.2px",
  },
  sectionTitle: {
    letterSpacing: -2.0,
    fontSize: "36px",
    fontWeight: "500",
    color: "#0F172A",
    marginBottom: "20px",
    textAlign: "center" as const,
  } as React.CSSProperties,
  sectionSubtext: {
    fontSize: "15px",
    color: "#64748B",
    textAlign: "center" as const,
    marginBottom: "32px",
    lineHeight: "26px",
    maxWidth: "600px",
    margin: "0 auto 32px",
  } as React.CSSProperties,
  sectionText: {
    fontSize: "15px",
    color: "#475569",
    lineHeight: "28px",
    marginBottom: "16px",
    textAlign: "center" as const,
    maxWidth: "700px",
    margin: "0 auto 16px",
  } as React.CSSProperties,
  audienceList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "20px",
    marginTop: "8px",
  } as React.CSSProperties,
  audienceItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
    backgroundColor: "#F8FAFC",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid #E2E8F0",
  },
  iconCircle: {
    width: "40px",
    height: "40px",
    borderRadius: "20px",
    backgroundColor: "#E0F2FE",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  audienceText: {
    flex: 1,
    fontSize: "15px",
    color: "#475569",
    lineHeight: "24px",
    margin: 0,
  },
  audienceBold: {
    fontWeight: "600",
    color: "#0F172A",
  },
  stepsList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "24px",
    marginTop: "8px",
  } as React.CSSProperties,
  stepItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "20px",
  },
  stepNumber: {
    width: "48px",
    height: "48px",
    borderRadius: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)",
    boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)",
    flexShrink: 0,
  },
  stepNumberText: {
    color: "#fff",
    fontSize: "20px",
    fontWeight: "400",
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: "8px",
    letterSpacing: "-0.3px",
    margin: "0 0 8px 0",
  } as React.CSSProperties,
  stepDesc: {
    fontSize: "15px",
    color: "#64748B",
    lineHeight: "24px",
    margin: 0,
  },
  comparisonTable: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "20px",
    marginTop: "8px",
  } as React.CSSProperties,
  comparisonRow: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: "20px",
    borderRadius: "16px",
    gap: "16px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
  },
  comparisonPlatform: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
  } as React.CSSProperties,
  comparisonPlatformName: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: "8px",
    display: "block",
  },
  comparisonRequirement: {
    fontSize: "13px",
    color: "#000",
    lineHeight: "18px",
    display: "block",
  },
  comparisonArrow: {
    margin: "0 8px",
    flexShrink: 0,
  },
  comparisonVerrsa: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
  } as React.CSSProperties,
  comparisonVerrsaBadge: {
    padding: "4px 12px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #ECFEFF 0%, #CFFAFE 100%)",
    width: "fit-content",
    marginBottom: "8px",
  },
  comparisonVerrsaLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#0369A1",
    letterSpacing: "0.1px",
  },
  comparisonAdvantage: {
    fontSize: "14px",
    color: "#059669",
    fontWeight: "400",
    lineHeight: "20px",
  },
  featuresSection: {
    marginBottom: "40px",
    marginTop: "40px",
    padding: "0 40px",
  },
  featuresScroll: {
    display: "flex",
    gap: "24px",
    overflowX: "auto" as const,
    padding: "8px 0 16px",
    scrollbarWidth: "none" as const,
    msOverflowStyle: "none" as const,
  } as React.CSSProperties,
  featureCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    minWidth: "340px",
    maxWidth: "340px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(0, 0, 0, 0.04)",
    overflow: "hidden",
  },
  featureImage: {
    width: "100%",
    height: "180px",
    objectFit: "cover" as const,
    backgroundColor: "#F1F5F9",
  } as React.CSSProperties,
  featureTitle: {
    fontSize: "20px",
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: "12px",
    letterSpacing: "-0.5px",
    padding: "20px 20px 0",
    margin: "0 0 12px 0",
  } as React.CSSProperties,
  featureDesc: {
    fontSize: "14px",
    color: "#64748B",
    lineHeight: "22px",
    padding: "0 20px 20px",
    margin: 0,
  },
  faqSection: {
    margin: "0 40px 80px",
    padding: "48px",
    backgroundColor: "#FFFFFF",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
    border: "1px solid rgba(0, 0, 0, 0.04)",
  },
  faqItem: {
    marginBottom: "32px",
    paddingBottom: "32px",
    borderBottom: "1px solid #F1F5F9",
  },
  faqQuestion: {
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
    marginBottom: "16px",
  } as React.CSSProperties,
  faqQuestionText: {
    flex: 1,
    fontSize: "18px",
    fontWeight: "600",
    color: "#0F172A",
    lineHeight: "26px",
    margin: 0,
  } as React.CSSProperties,
  faqAnswer: {
    fontSize: "15px",
    color: "#64748B",
    lineHeight: "26px",
    paddingLeft: "38px",
    margin: 0,
  },
  footer: {
    backgroundColor: "#F8FAFC",
    borderTop: "1px solid #E2E8F0",
    padding: "48px 20px",
    marginTop: "48px",
  },
  footerLinks: {
    display: "flex",
    flexWrap: "wrap" as const,
    justifyContent: "center",
    gap: "32px",
    marginBottom: "24px",
  } as React.CSSProperties,
  footerLink: {
    fontSize: "14px",
    color: "#475569",
    textDecoration: "none",
    transition: "color 0.2s ease",
  },
  copyright: {
    fontSize: "13px",
    color: "#94A3B8",
    textAlign: "center" as const,
    margin: 0,
  } as React.CSSProperties,
  newsletterSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
    padding: "40px 20px",
    textAlign: "center",
  } as React.CSSProperties,
  newsletterTitle: {
    fontSize: "24px",
    fontWeight: "600",
    color: "#fff",
    margin: "40px 0 -20px 0",
    letterSpacing: "-0.5px",
  },
  newsletterSubtitle: {
    fontSize: "15px",
    color: "#edf2f7",
    lineHeight: "24px",
    maxWidth: "500px",
    margin: 0,
  },
  newsletterForm: {
    display: "flex",
    gap: "12px",
    flexDirection: "column",
    width: "100%",
    maxWidth: "500px",
  } as React.CSSProperties,
  emailInput: {
    padding: "12px 16px",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    fontSize: "14px",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    color: "#1F2937",
    fontFamily: "'Instrument Sans', sans-serif",
    width: "100%",
    boxSizing: "border-box",
  } as React.CSSProperties,
  subscribeButton: {
    padding: "12px 24px",
    borderRadius: "8px",
    backgroundColor: "#22D3EE",
    border: "none",
    fontSize: "14px",
    fontWeight: "500",
    color: "#fff",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Instrument Sans', sans-serif",
  } as React.CSSProperties,
  subscribeButtonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
  errorMessage: {
    padding: "12px 16px",
    backgroundColor: "#FEE2E2",
    border: "1px solid #FECACA",
    borderRadius: "8px",
    color: "#991B1B",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box",
  } as React.CSSProperties,
  successMessage: {
    padding: "12px 16px",
    backgroundColor: "#DCFCE7",
    border: "1px solid #BBEF63",
    borderRadius: "8px",
    color: "#15803D",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box",
  } as React.CSSProperties,
};
