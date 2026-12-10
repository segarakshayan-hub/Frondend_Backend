import { useEffect, useState } from 'react'
import heroImage from './assets/edulearn/01_hero_student_books.jpg'
import figmaCourseImage from './assets/edulearn/04_course_figma.jpg'
import './assets/edulearn/output.css'
import { getArticles, getCourses, getHowItWorks, getStrapiMediaUrl } from './services/api'

const defaultSteps = [
  { icon: '⌕', title: 'Set Your Plan', description: 'Stay organized and create a clear plan for what you want to learn.', color: 'text-[#2698ed]', background: 'bg-[#effbff]' },
  { icon: '▤', title: 'Find Your Course', description: 'Explore focused courses and find the right next step for you.', color: 'text-[#f5b52d]', background: 'bg-[#fffcef]' },
  { icon: '▦', title: 'Book Your Seat', description: 'Choose a course and reserve your place in the next session.', color: 'text-purple-500', background: 'bg-[#f4f3fc]' },
  { icon: '✦', title: 'Get Certified', description: 'Build your skills and celebrate your progress with a certificate.', color: 'text-pink-500', background: 'bg-[#fff3f3]' },
]

const testimonials = [
  { name: 'Alex Goncharav', location: 'Los Angeles, CA' },
  { name: 'Andrew Smith', location: 'Fort Mill, SC' },
]

const footerGroups = [
  { title: 'Quick Links', links: [{ label: 'Home', href: '#home' }, { label: 'About', href: '#about' }, { label: 'Courses', href: '#courses' }] },
  { title: 'Courses', links: [{ label: 'Web Design', href: '#courses' }, { label: 'Programming', href: '#courses' }, { label: 'Graphic Design', href: '#courses' }] },
  { title: 'Contact', links: [{ label: 'Email', href: '#contact' }, { label: 'Phone', href: '#contact' }, { label: 'Address', href: '#contact' }] },
]

function ActionButton({ children, className = '', ...props }) {
  return (
    <button
      className={`bg-[#2698ed] text-white border-0 px-[22px] py-3 rounded-full cursor-pointer ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}

function App() {
  const [learningItems, setLearningItems] = useState([])
  const [contentLoading, setContentLoading] = useState(true)
  const [contentError, setContentError] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)
  const [steps, setSteps] = useState(defaultSteps)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    Promise.allSettled([
      getCourses(controller.signal),
      getArticles(controller.signal),
      getHowItWorks(controller.signal),
    ])
      .then(([coursesRes, articlesRes, howItWorksRes]) => {
        if (controller.signal.aborted) return

        const courses = coursesRes.status === 'fulfilled' ? coursesRes.value : []
        const articles = articlesRes.status === 'fulfilled' ? articlesRes.value : []

        if (coursesRes.status === 'rejected' && articlesRes.status === 'rejected') {
          const err = coursesRes.reason || articlesRes.reason
          if (err?.name !== 'AbortError') {
            setContentError(err?.message || 'Failed to load content from Strapi.')
          }
          return
        }

        setContentError('')
        setLearningItems([...courses, ...articles])

        if (howItWorksRes.status === 'fulfilled' && howItWorksRes.value) {
          const plan = howItWorksRes.value
          setSteps([
            {
              ...defaultSteps[0],
              title: plan.setyourplan || defaultSteps[0].title,
              description: plan.discription || defaultSteps[0].description,
            },
            {
              ...defaultSteps[1],
              title: plan.FindYourCourse || defaultSteps[1].title,
            },
            {
              ...defaultSteps[2],
              title: plan.BookYourSeat || defaultSteps[2].title,
            },
            {
              ...defaultSteps[3],
              title: plan.GetCertified || defaultSteps[3].title,
            },
          ])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setContentLoading(false)
        }
      })

    return () => controller.abort()
  }, [refreshTick])

  const visibleItems = showAll ? learningItems : learningItems.slice(0, 6)

  const handleViewMore = () => {
    if (learningItems.length > 6) {
      setShowAll((prev) => !prev)
    } else {
      setContentLoading(true)
      setRefreshTick((t) => t + 1)
    }
  }

  const handleSubscribe = (event) => {
    event.preventDefault()
    // TODO: send `email` to your backend or newsletter service
    setSubscribed(true)
    setEmail('')
  }

  return (
    <>
      <header
        className="flex justify-between items-center px-[9%] py-5 max-[768px]:flex-wrap max-[768px]:gap-[15px] max-[480px]:justify-center"
        id="home"
      >
        <a className="text-[#268fca] text-[26px] font-bold no-underline" href="#home">
          EduLearn
        </a>

        <nav
          aria-label="Main navigation"
          className="flex justify-between items-center gap-[30px] max-[768px]:gap-3 max-[768px]:flex-wrap max-[480px]:justify-center"
        >
          <a className="text-sm no-underline text-[#222]" href="#home">Home</a>
          <a className="text-sm no-underline text-[#222]" href="#about">About</a>
          <a className="text-sm no-underline text-[#222]" href="#courses">Courses</a>
          <a className="text-sm no-underline text-[#222]" href="#contact">Contact</a>
        </nav>

        <ActionButton>Login</ActionButton>
      </header>

      <main>
        <section className="px-[9%]" id="about">
          <div className="flex items-center bg-[#fffdf1] min-h-[420px] max-[768px]:flex-col max-[768px]:text-center">
            <div className="w-1/2 max-[768px]:w-full">
              <h1 className="text-[42px] mb-5 max-[768px]:text-[32px] max-[480px]:text-[28px] px-[5%]">
                A NEW WAY of <br />
                Digital Literacy
              </h1>
              <p className="text-[#777] text-sm leading-[1.7] mb-5 px-[5%]">
                Learn new skills and improve your knowledge.
              </p>
              <div className="px-[5%]">
                <a
                  className="cta-link inline-block bg-[#2698ed] text-white no-underline px-[22px] py-3 rounded-full"
                  href="#courses"
                >
                  Get Started
                </a>
                <a
                  aria-label="Explore courses"
                  className="cta-link inline-block bg-[#f5b52d] text-white no-underline ml-[10px] px-4 py-3 rounded-full"
                  href="#courses"
                >
                  ▶
                </a>
              </div>
              <div className="flex flex-wrap gap-[15px] mt-[25px] px-[5%] text-xs justify-start max-[768px]:justify-center">
                <span className="text-[#444]">Experienced mentors</span>
                <span className="text-[#444]">Quality videos</span>
                <span className="text-[#444]">Affordable prices</span>
              </div>
            </div>

            <div className="w-1/2 max-[768px]:w-full">
              <img alt="Student reading and studying" className="w-full object-cover" src={heroImage} />
            </div>
          </div>
        </section>

        <section
          aria-label="Trusted learning platforms"
          className="flex justify-around items-center shadow-[0_3px_20px_#eee] rounded-[15px] mx-[9%] p-[25px] max-[768px]:flex-wrap max-[768px]:gap-5"
        >
          <span className="text-[#aaa] text-xl font-bold">Udemy</span>
          <span className="text-[#aaa] text-xl font-bold">coursera</span>
          <span className="text-[#aaa] text-xl font-bold">Facebook</span>
          <span className="text-[#aaa] text-xl font-bold">Google</span>
        </section>

        <section className="px-[9%] py-[60px] text-center">
          <h2 className="mb-[30px] text-[28px] font-bold">How it works</h2>
          <div className="grid grid-cols-4 gap-5 max-[768px]:grid-cols-2 max-[480px]:grid-cols-1">
            {steps.map((step) => (
              <article className={`p-[25px_15px] rounded-[20px] ${step.background}`} key={step.title}>
                <p aria-hidden="true" className={`mb-[15px] ${step.color}`}>{step.icon}</p>
                <h3 className="text-[15px] mb-[10px] font-bold">{step.title}</h3>
                <p className="text-xs text-[#777] leading-[1.6]">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="flex items-center gap-[50px] px-[9%] py-[60px] max-[768px]:flex-col">
          <div className="w-1/2 max-[768px]:w-full">
            <img alt="A learner studying with books" className="w-full rounded-[20px] object-cover" src={heroImage} />
          </div>
          <div className="w-1/2 max-[768px]:w-full">
            <h2 className="text-[30px] mb-5 font-bold max-[480px]:text-[25px]">
              Access to everything for everyone
            </h2>
            <p className="text-[#777] leading-[1.7] text-sm">
              Easy, secure access to digital learning resources should be the standard in education.
            </p>
            <ul className="grid grid-cols-2 gap-[15px] my-5 text-[13px]">
              <li>World-class</li>
              <li>Flexible</li>
              <li>Affordable</li>
              <li>Job-relevant</li>
            </ul>
            <a
              className="cta-link inline-block bg-[#2698ed] text-white no-underline px-[22px] py-3 rounded-full"
              href="#courses"
            >
              Get Started
            </a>
          </div>
        </section>

        <section className="px-[9%] py-[60px]" id="courses">
          <div className="flex justify-between items-center mb-[30px] max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-5">
            <div>
              <h2 className="text-[28px] mb-[10px] font-bold">Latest learning content</h2>
              <p className="text-[#777] text-[13px]">
                Explore the latest learning content published on EduLearn.
              </p>
            </div>
            <ActionButton onClick={handleViewMore}>
              {learningItems.length > 6 && showAll ? 'Show Less' : 'View More'}
            </ActionButton>
          </div>

          {contentLoading && (
            <p className="text-[#777]" role="status">Loading latest content…</p>
          )}
          {contentError && (
            <p className="text-[#b42318]" role="alert">
              Could not load content. {contentError}
            </p>
          )}
          {!contentLoading && !contentError && learningItems.length === 0 && (
            <p className="text-[#777]">
              No published content yet. In Strapi, open each entry and click Publish.
            </p>
          )}
          {!contentLoading && !contentError && learningItems.length > 0 && (
            <div className="grid grid-cols-3 gap-5 max-[768px]:grid-cols-1">
              {visibleItems.map((item) => (
                <article
                  className="rounded-[20px] shadow-[0_3px_15px_#eee] overflow-hidden pb-5"
                  key={`${item.kind}-${item.documentId || item.id}`}
                >
                  <img
                    alt={item.cover?.alternativeText || item.title}
                    className="w-full h-[180px] object-cover"
                    src={getStrapiMediaUrl(item.cover?.url) || figmaCourseImage}
                  />
                  <p className="text-xs text-[#888] m-3">
                    {item.category?.name || (item.kind === 'course' ? 'Course' : 'Learning')}
                  </p>
                  <h3 className="text-[15px] font-bold m-3">{item.title}</h3>
                  {item.description && (
                    <p className="text-xs text-[#777] mx-3">{item.description}</p>
                  )}
                  {item.price !== null && (
                    <p className="text-sm font-bold text-[#2698ed] m-3">
                      {item.price.toLocaleString()}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="px-[9%] py-[60px]">
          <h2 className="text-[28px] mb-[25px] font-bold">
            What our clients<br />
            are saying
          </h2>
          <div className="grid grid-cols-2 gap-[25px] max-[768px]:grid-cols-1">
            {testimonials.map((testimonial) => (
              <article className="p-[25px] shadow-[0_3px_20px_#f1f1f1] rounded-[15px]" key={testimonial.name}>
                <p aria-hidden="true" className="text-[#f3b52b] text-[28px]">“</p>
                <h3 className="text-[15px] font-bold">{testimonial.name}</h3>
                <p className="text-[#888]">{testimonial.location}</p>
                <p className="text-[13px] text-[#777] leading-[1.7] mt-5">
                  Easy, secure access to digital learning makes education more flexible.
                  Learning at home helps students build skills at their own pace.
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="text-center bg-[#2698ed] text-white mx-[9%] my-10 rounded-[25px] px-5 py-[60px]" id="newsletter">
          <h2 className="text-[28px] mb-[15px] font-bold max-[480px]:text-[22px]">
            Subscribe to our newsletter
          </h2>
          <p className="text-[13px] mb-[25px]">
            Stay up to date with education news. Subscribe for our latest updates.
          </p>
          {subscribed ? (
            <p role="status">Thanks for subscribing!</p>
          ) : (
            <form
              className="flex justify-center max-[480px]:flex-col max-[480px]:items-center"
              onSubmit={handleSubscribe}
            >
              <input
                aria-label="Email address"
                className="w-[250px] p-[13px] border-0 outline-none rounded-l-full text-[#222] max-[480px]:rounded-full"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                type="email"
                value={email}
              />
              <button
                className="bg-[#f5b52d] text-white border-0 px-5 py-3 rounded-r-full max-[480px]:rounded-full max-[480px]:mt-2"
                type="submit"
              >
                Subscribe
              </button>
            </form>
          )}
        </section>
      </main>

      <footer
        className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-10 px-[9%] py-[50px] max-[768px]:grid-cols-2 max-[480px]:gap-[25px]"
        id="contact"
      >
        <div className="max-[768px]:col-span-2">
          <a className="block text-[#268fca] mb-[15px] text-[26px] font-bold no-underline" href="#home">
            EduLearn
          </a>
          <p className="text-[#777] text-[13px] mb-3">
            Learn new skills and build your future with EduLearn.
          </p>
        </div>
        {footerGroups.map((group) => (
          <div key={group.title}>
            <h3 className="mb-[15px] text-base font-bold">{group.title}</h3>
            {group.links.map((link) => (
              <a
                className="block text-[#777] text-[13px] mb-3 no-underline"
                href={link.href}
                key={link.label}
              >
                {link.label}
              </a>
            ))}
          </div>
        ))}
      </footer>
    </>
  )
}

export default App